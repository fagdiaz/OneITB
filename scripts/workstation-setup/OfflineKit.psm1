#Requires -Version 5.1
Set-StrictMode -Version Latest

function Get-OneItbBaselineManifest {
    [CmdletBinding()]
    param(
        [string]$ManifestPath = ''
    )

    if ([string]::IsNullOrWhiteSpace($ManifestPath)) {
        $ManifestPath = Join-Path $PSScriptRoot 'baseline-versions.json'
    }
    if (-not (Test-Path -LiteralPath $ManifestPath -PathType Leaf)) {
        throw "No se encontro el manifiesto de versiones certificadas en: $ManifestPath"
    }

    $raw = [System.IO.File]::ReadAllText($ManifestPath, [System.Text.UTF8Encoding]::new($false))
    $parsed = $raw | ConvertFrom-Json
    if ($null -eq $parsed -or $null -eq $parsed.Tools) {
        throw "El archivo baseline-versions.json es invalido o esta incompleto."
    }
    return $parsed
}

function Test-NoReparsePointInSubtree {
    param(
        [Parameter(Mandatory = $true)][string]$FilePath,
        [Parameter(Mandatory = $true)][string]$RootPath
    )

    $rootNorm = $RootPath.TrimEnd('\')
    $current = $FilePath.TrimEnd('\')
    while ($true) {
        $item = Get-Item -LiteralPath $current -Force -ErrorAction Stop
        if ($item.PSProvider.Name -ne 'FileSystem') {
            return $false
        }
        if (($item.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0) {
            return $false
        }
        if ($current.Equals($rootNorm, [System.StringComparison]::OrdinalIgnoreCase)) {
            break
        }
        $parent = Split-Path -Parent $current
        if ([string]::IsNullOrWhiteSpace($parent) -or $parent.Equals($current, [System.StringComparison]::OrdinalIgnoreCase)) {
            return $false
        }
        $current = $parent.TrimEnd('\')
    }
    return $true
}

function Find-OneItbOfflineKit {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$RepositoryRoot,
        [string]$ExplicitPath = ''
    )

    $candidates = New-Object System.Collections.Generic.List[string]
    if (-not [string]::IsNullOrWhiteSpace($ExplicitPath)) {
        $candidates.Add($ExplicitPath)
    }
    if (-not [string]::IsNullOrWhiteSpace($env:ONEITB_OFFLINE_KIT)) {
        $candidates.Add($env:ONEITB_OFFLINE_KIT)
    }
    $candidates.Add((Join-Path $RepositoryRoot 'offline-kit'))
    $parentDir = Split-Path -Parent $RepositoryRoot
    if (-not [string]::IsNullOrWhiteSpace($parentDir)) {
        $candidates.Add((Join-Path $parentDir 'offline-kit'))
        $candidates.Add((Join-Path $parentDir 'OneITB23-OfflineKit'))
    }

    # Auto-discover kit on removable USB/pendrive roots without raising errors
    try {
        $drives = [System.IO.DriveInfo]::GetDrives() | Where-Object { $_.DriveType -eq [System.IO.DriveType]::Removable -and $_.IsReady }
        foreach ($drv in $drives) {
            $candidates.Add((Join-Path $drv.RootDirectory.FullName 'OneITB23-OfflineKit'))
            $candidates.Add((Join-Path $drv.RootDirectory.FullName 'offline-kit'))
        }
    }
    catch {
        # Ignore inaccessible drives
    }

    foreach ($cand in $candidates) {
        if ([string]::IsNullOrWhiteSpace($cand)) { continue }
        if (-not (Test-Path -LiteralPath $cand -PathType Container)) { continue }

        $resolved = (Resolve-Path -LiteralPath $cand -ErrorAction SilentlyContinue)
        if ($null -eq $resolved) { continue }
        $kitPath = $resolved.Path
        $installersDir = Join-Path $kitPath 'installers'
        $nugetDir = Join-Path $kitPath 'nuget-cache'
        $npmDir = Join-Path $kitPath 'npm-cache'
        $dockerDir = Join-Path $kitPath 'docker-images'
        $toolsDir = Join-Path $kitPath 'tools'
        $sumsFile = Join-Path $kitPath 'SHA256SUMS.txt'

        # AUD-02: Recursive check filtering strictly .exe / .msi binaries (never counting .yaml manifests)
        $hasInstallers = (Test-Path -LiteralPath $installersDir -PathType Container) -and (@(Get-ChildItem -LiteralPath $installersDir -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.Extension -in @('.exe', '.msi') } | Select-Object -First 1).Count -gt 0)
        $hasNuget = (Test-Path -LiteralPath $nugetDir -PathType Container) -and (@(Get-ChildItem -LiteralPath $nugetDir -Recurse -File -Filter '*.nupkg' -ErrorAction SilentlyContinue | Select-Object -First 1).Count -gt 0)
        $hasNpm = (Test-Path -LiteralPath $npmDir -PathType Container) -and (@(Get-ChildItem -LiteralPath $npmDir -ErrorAction SilentlyContinue | Select-Object -First 1).Count -gt 0)
        $sqlTar = Join-Path $dockerDir 'mssql-2022.tar'
        $hasDockerTar = Test-Path -LiteralPath $sqlTar -PathType Leaf
        $hasTools = (Test-Path -LiteralPath $toolsDir -PathType Container) -and (@(Get-ChildItem -LiteralPath $toolsDir -File -Filter '*.nupkg' -ErrorAction SilentlyContinue | Select-Object -First 1).Count -gt 0)

        if ($hasInstallers -or $hasNuget -or $hasNpm -or $hasDockerTar -or $hasTools) {
            return [pscustomobject]@{
                Found            = $true
                KitRoot          = $kitPath
                InstallersDir    = if ($hasInstallers) { $installersDir } else { '' }
                NugetCacheDir    = if ($hasNuget) { $nugetDir } else { '' }
                NpmCacheDir      = if ($hasNpm) { $npmDir } else { '' }
                DockerSqlTarPath = if ($hasDockerTar) { $sqlTar } else { '' }
                ToolsDir         = if ($hasTools) { $toolsDir } else { '' }
                ChecksumsPath    = if (Test-Path -LiteralPath $sumsFile -PathType Leaf) { $sumsFile } else { '' }
            }
        }
    }

    return [pscustomobject]@{
        Found            = $false
        KitRoot          = ''
        InstallersDir    = ''
        NugetCacheDir    = ''
        NpmCacheDir      = ''
        DockerSqlTarPath = ''
        ToolsDir         = ''
        ChecksumsPath    = ''
    }
}

function Test-OfflineKitFileIntegrity {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][pscustomobject]$OfflineKit,
        [Parameter(Mandatory = $true)][string]$FilePath,
        [switch]$NonInteractive
    )

    if (-not $OfflineKit.Found -or [string]::IsNullOrWhiteSpace($OfflineKit.KitRoot)) {
        return $false
    }

    if (-not (Test-Path -LiteralPath $FilePath -PathType Leaf)) {
        throw "Bloqueo de seguridad: el archivo objetivo no existe o no es un archivo regular: '$FilePath'."
    }

    $resolvedKit = (Resolve-Path -LiteralPath $OfflineKit.KitRoot -ErrorAction Stop).Path.TrimEnd('\')
    $resolvedFile = (Resolve-Path -LiteralPath $FilePath -ErrorAction Stop).Path
    if (-not $resolvedFile.StartsWith($resolvedKit + '\', [System.StringComparison]::OrdinalIgnoreCase)) {
        throw "Bloqueo de seguridad: el archivo '$resolvedFile' esta fuera del directorio del kit offline '$resolvedKit'."
    }

    # AUD-03: Block NTFS symlinks / directory junctions (ReparsePoint) anywhere from file up to KitRoot
    if (-not (Test-NoReparsePointInSubtree -FilePath $resolvedFile -RootPath $resolvedKit)) {
        throw "Bloqueo de seguridad: se detecto un enlace simbolico o junction (ReparsePoint) en la ruta '$resolvedFile'."
    }

    $relPath = $resolvedFile.Substring($resolvedKit.Length + 1).Replace('\', '/')

    if (-not [string]::IsNullOrWhiteSpace($OfflineKit.ChecksumsPath) -and (Test-Path -LiteralPath $OfflineKit.ChecksumsPath -PathType Leaf)) {
        $resolvedSums = (Resolve-Path -LiteralPath $OfflineKit.ChecksumsPath -ErrorAction Stop).Path
        if (-not $resolvedSums.StartsWith($resolvedKit + '\', [System.StringComparison]::OrdinalIgnoreCase) -or (-not (Test-NoReparsePointInSubtree -FilePath $resolvedSums -RootPath $resolvedKit))) {
            throw "Bloqueo de seguridad: SHA256SUMS.txt es invalido o contiene un enlace simbolico (ReparsePoint)."
        }

        $lines = [System.IO.File]::ReadAllLines($resolvedSums)
        $expectedHash = $null
        foreach ($line in $lines) {
            $trimmed = $line.Trim()
            if ([string]::IsNullOrWhiteSpace($trimmed) -or $trimmed.StartsWith('#')) { continue }
            if ($trimmed -match '^([0-9a-fA-F]{64})\s+\*?(.+)$') {
                $rawRel = $Matches[2].Trim().Replace('\', '/')
                # AUD-03: Reject rooted paths or parent traversal ('..') instead of stripping with TrimStart('./')
                if ($rawRel.StartsWith('/') -or $rawRel -match '^[A-Za-z]:' -or $rawRel -match '(^|/)\.\.(/|$)') {
                    continue
                }
                $candidateRel = ($rawRel -replace '^\./', '')
                if ($candidateRel.Equals($relPath, [System.StringComparison]::OrdinalIgnoreCase)) {
                    $expectedHash = $Matches[1].ToLowerInvariant()
                    break
                }
            }
        }

        if ($null -eq $expectedHash) {
            throw "Integridad rechazada: '$relPath' no figura en SHA256SUMS.txt del kit offline."
        }

        $actualHash = (Get-FileHash -LiteralPath $resolvedFile -Algorithm SHA256).Hash.ToLowerInvariant()
        if ($actualHash -ne $expectedHash) {
            throw "Integridad rechazada: el hash SHA-256 de '$relPath' no coincide con SHA256SUMS.txt."
        }
        return $true
    }

    if ($NonInteractive) {
        throw "Modo desatendido bloqueado: falta SHA256SUMS.txt en '$resolvedKit' para verificar '$relPath'."
    }

    Write-Host "  [WARN] El kit offline no incluye SHA256SUMS.txt para verificar '$relPath'." -ForegroundColor Yellow
    $ans = Read-Host '  Desea continuar igualmente bajo su responsabilidad? [s/N]'
    if ($ans.Trim().ToLowerInvariant() -in @('s', 'si', 'y', 'yes')) {
        return $true
    }
    return $false
}

function Find-OfflineToolInstaller {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][pscustomobject]$OfflineKit,
        [Parameter(Mandatory = $true)][string[]]$FilePatterns
    )

    if (-not $OfflineKit.Found -or [string]::IsNullOrWhiteSpace($OfflineKit.InstallersDir)) {
        return $null
    }

    # AUD-02: Recursive search across installers/ matching any certified pattern (.exe / .msi only)
    $allBinaries = @(Get-ChildItem -LiteralPath $OfflineKit.InstallersDir -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.Extension -in @('.exe', '.msi') } | Sort-Object Name -Descending)
    foreach ($pat in $FilePatterns) {
        if ([string]::IsNullOrWhiteSpace($pat)) { continue }
        foreach ($bin in $allBinaries) {
            if ($bin.Name -like $pat) {
                return $bin.FullName
            }
        }
    }
    return $null
}

function Format-ProcessArgToken {
    param([string]$Token)
    if ($Token -match '\s' -and (-not ($Token.StartsWith('"') -and $Token.EndsWith('"')))) {
        return '"' + $Token.Replace('"', '\"') + '"'
    }
    return $Token
}

function Install-OfflineToolBinary {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][pscustomobject]$OfflineKit,
        [Parameter(Mandatory = $true)][string]$InstallerPath,
        [Parameter(Mandatory = $true)][string]$DisplayName,
        [string[]]$SilentArgs = @(),
        [switch]$NonInteractive
    )

    $verified = Test-OfflineKitFileIntegrity -OfflineKit $OfflineKit -FilePath $InstallerPath -NonInteractive:$NonInteractive
    if (-not $verified) {
        return [pscustomobject]@{ Success = $false; RebootRequired = $false; ExitCode = -1; Error = "Instalacion cancelada o rechazada por verificacion de integridad para $DisplayName." }
    }

    $ext = [System.IO.Path]::GetExtension($InstallerPath).ToLowerInvariant()
    Write-Host "  -> Instalando $DisplayName desde kit offline ($([System.IO.Path]::GetFileName($InstallerPath)))..." -ForegroundColor Cyan

    # AUD-07: Quote arguments containing spaces, use System32\msiexec.exe, and handle UAC/launch exceptions cleanly
    $quotedSilent = @($SilentArgs | ForEach-Object { Format-ProcessArgToken -Token $_ })
    $proc = $null
    try {
        if ($ext -eq '.msi') {
            $msiExe = Join-Path $env:SystemRoot 'System32\msiexec.exe'
            $msiArgs = @('/i', "`"$InstallerPath`"") + $quotedSilent
            $proc = Start-Process -FilePath $msiExe -ArgumentList $msiArgs -Wait -PassThru -ErrorAction Stop
        }
        elseif ($ext -eq '.exe') {
            if ($quotedSilent.Count -gt 0) {
                $proc = Start-Process -FilePath $InstallerPath -ArgumentList $quotedSilent -Wait -PassThru -ErrorAction Stop
            }
            else {
                $proc = Start-Process -FilePath $InstallerPath -Wait -PassThru -ErrorAction Stop
            }
        }
        else {
            return [pscustomobject]@{ Success = $false; RebootRequired = $false; ExitCode = -1; Error = "Extension de instalador no soportada: $ext" }
        }
    }
    catch {
        return [pscustomobject]@{ Success = $false; RebootRequired = $false; ExitCode = -1; Error = "No se pudo ejecutar el instalador offline de $DisplayName ($($_.Exception.Message))." }
    }

    $ec = $proc.ExitCode
    if ($ec -eq 0) {
        return [pscustomobject]@{ Success = $true; RebootRequired = $false; ExitCode = $ec; Error = '' }
    }
    if ($ec -eq 3010 -or $ec -eq 1641) {
        return [pscustomobject]@{ Success = $true; RebootRequired = $true; ExitCode = $ec; Error = '' }
    }
    return [pscustomobject]@{ Success = $false; RebootRequired = $false; ExitCode = $ec; Error = "El instalador offline de $DisplayName finalizo con codigo $ec." }
}

function ConvertTo-ComparableVersion {
    param([string]$Raw)
    if ([string]::IsNullOrWhiteSpace($Raw)) { return $null }
    if ($Raw -match '(\d+)\.(\d+)(?:\.(\d+))?') {
        $maj = [int]$Matches[1]
        $min = [int]$Matches[2]
        $pat = if ($Matches[3]) { [int]$Matches[3] } else { 0 }
        return [version]::new($maj, $min, $pat)
    }
    return $null
}

function Get-WingetOnlineLatestVersion {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$PackageId,
        [int]$TimeoutMs = 9000
    )

    # AUD-06: Strict package ID allowlist and explicit --source winget
    if ($PackageId -notmatch '^[A-Za-z0-9._-]+$') { return '' }

    $wingetCmd = Get-Command 'winget' -ErrorAction SilentlyContinue
    if ($null -eq $wingetCmd) { return '' }

    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $wingetCmd.Source
    $psi.Arguments = "show --id `"$PackageId`" --exact --source winget --accept-source-agreements"
    $psi.UseShellExecute = $false
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.StandardOutputEncoding = [System.Text.Encoding]::UTF8
    $psi.CreateNoWindow = $true

    $proc = New-Object System.Diagnostics.Process
    $proc.StartInfo = $psi
    try {
        [void]$proc.Start()
        $outTask = $proc.StandardOutput.ReadToEndAsync()
        $errTask = $proc.StandardError.ReadToEndAsync()
        if (-not $proc.WaitForExit($TimeoutMs)) {
            try { $proc.Kill() } catch { }
            return ''
        }
        $stdout = $outTask.GetAwaiter().GetResult()
        [void]$errTask.GetAwaiter().GetResult()
        if ($proc.ExitCode -ne 0 -or [string]::IsNullOrWhiteSpace($stdout)) { return '' }
        if ($stdout -match '(?m)^(?:Versi.n|Version):\s*([0-9][^\r\n]*)\r?$') {
            return $Matches[1].Trim()
        }
        return ''
    }
    catch {
        return ''
    }
    finally {
        $proc.Dispose()
    }
}

function Get-OnlineUpdateComparison {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][pscustomobject]$Status,
        [Parameter(Mandatory = $true)][pscustomobject]$Baseline,
        [switch]$SkipDocker
    )

    # AUD-04: Compare Docker Desktop version (not Engine CLI 29.x) against Docker Desktop baseline 4.x
    $dockerInstalledVer = if ($Status.PSObject.Properties['DockerDesktopVersion'] -and (-not [string]::IsNullOrWhiteSpace($Status.DockerDesktopVersion))) {
        $Status.DockerDesktopVersion
    }
    else {
        ''
    }

    $items = New-Object System.Collections.Generic.List[pscustomobject]
    $specs = @(
        @{ Key = 'Git';           Installed = $Status.GitVersion;      Present = $Status.HasGit },
        @{ Key = 'Dotnet8';       Installed = $Status.DotnetDetail;    Present = $Status.HasDotnet8 },
        @{ Key = 'NodeJs';        Installed = $Status.NodeVersion;     Present = $Status.HasNodeSupported },
        @{ Key = 'DockerDesktop'; Installed = $dockerInstalledVer;     Present = $Status.HasDockerInstalled }
    )

    foreach ($sp in $specs) {
        if ($sp.Key -eq 'DockerDesktop' -and $SkipDocker) { continue }
        $toolDef = $Baseline.Tools.($sp.Key)
        $latestOnline = Get-WingetOnlineLatestVersion -PackageId $toolDef.LatestWingetId
        if ([string]::IsNullOrWhiteSpace($latestOnline)) { continue }

        $certifiedVer = ConvertTo-ComparableVersion -Raw $toolDef.CertifiedVersion
        $onlineVer = ConvertTo-ComparableVersion -Raw $latestOnline
        $installedVer = ConvertTo-ComparableVersion -Raw $sp.Installed

        $newerThanCertified = ($null -ne $certifiedVer -and $null -ne $onlineVer -and $onlineVer -gt $certifiedVer)
        $newerThanInstalled = ($sp.Present -and $null -ne $installedVer -and $null -ne $onlineVer -and $onlineVer -gt $installedVer)

        if ($newerThanCertified) {
            $items.Add([pscustomobject]@{
                Key                = $sp.Key
                DisplayName        = $toolDef.DisplayName
                InstalledRaw       = if ($sp.Present -and (-not [string]::IsNullOrWhiteSpace($sp.Installed))) { $sp.Installed } elseif ($sp.Present) { 'Instalado' } else { 'No instalado' }
                CertifiedVersion   = $toolDef.CertifiedVersion
                LatestOnline       = $latestOnline
                NewerThanCertified = $newerThanCertified
                NewerThanInstalled = $newerThanInstalled
                MissingLocally     = (-not $sp.Present)
            })
        }
    }

    return [pscustomobject]@{
        HasNewerOnline = ($items.Count -gt 0)
        Items          = $items.ToArray()
    }
}

function Select-InstallUpdatePolicy {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][pscustomobject]$HardwareProfile,
        [Parameter(Mandatory = $true)][pscustomobject]$OfflineKit,
        [Parameter(Mandatory = $true)][pscustomobject]$UpdateComparison,
        [int]$MissingToolCount = 0,
        [switch]$NonInteractive
    )

    if (-not $HardwareProfile.IsOnline) {
        return [pscustomobject]@{
            Policy          = 'CertifiedOffline'
            UpgradeToolKeys = @()
            Reason          = 'Sin conexion a internet: modo offline-first automatico.'
        }
    }

    if (-not $UpdateComparison.HasNewerOnline) {
        return [pscustomobject]@{
            Policy          = 'CertifiedOffline'
            UpgradeToolKeys = @()
            Reason          = 'Las versiones certificadas coinciden con las disponibles en linea.'
        }
    }

    # Only offer upgrading existing tools that genuinely have a newer online version than what is installed
    $upgradeCandidates = @($UpdateComparison.Items | Where-Object { (-not $_.MissingLocally) -and $_.NewerThanInstalled } | ForEach-Object { $_.Key })

    Write-Host ''
    Write-Host '========================================================================' -ForegroundColor Yellow
    Write-Host '  AVISO: HAY ACTUALIZACIONES MAS RECIENTES QUE LAS PRECARGADAS' -ForegroundColor Yellow
    Write-Host '========================================================================' -ForegroundColor Yellow
    foreach ($it in $UpdateComparison.Items) {
        Write-Host ("  - {0,-28} | Instalada: {1,-14} | Precargada: {2,-9} | Internet: {3}" -f $it.DisplayName, $it.InstalledRaw, $it.CertifiedVersion, $it.LatestOnline) -ForegroundColor White
    }
    Write-Host ''
    Write-Host '  Instalar versiones mas nuevas que las certificadas puede generar' -ForegroundColor Yellow
    Write-Host '  conflictos de compatibilidad (por ejemplo con .NET 8, EF Core 8.0.6' -ForegroundColor Yellow
    Write-Host '  o Vite/Node 22 LTS). Por seguridad se recomienda el Modo Certificado.' -ForegroundColor Yellow
    if ($OfflineKit.Found) {
        Write-Host "  Kit offline detectado en: $($OfflineKit.KitRoot)" -ForegroundColor Cyan
    }
    Write-Host ''
    Write-Host '  Elija como desea continuar:' -ForegroundColor White
    Write-Host '    [1] RECOMENDADO - Solo lo necesario/certificado (equivalente a offline, sin conflictos)' -ForegroundColor Green
    Write-Host '    [2] AUTORIZAR   - Instalar versiones mas recientes desde internet (bajo su riesgo)' -ForegroundColor Yellow

    if ($NonInteractive) {
        Write-Host '  [INFO] Modo desatendido: aplicando opcion [1] (Modo Certificado Seguro).' -ForegroundColor Cyan
        return [pscustomobject]@{
            Policy          = 'CertifiedOffline'
            UpgradeToolKeys = @()
            Reason          = 'Default seguro en modo desatendido.'
        }
    }

    while ($true) {
        $choice = Read-Host '  Seleccione una opcion [1/2] (Enter = 1 Recomendado)'
        $c = $choice.Trim()
        if ([string]::IsNullOrWhiteSpace($c) -or $c -eq '1') {
            return [pscustomobject]@{
                Policy          = 'CertifiedOffline'
                UpgradeToolKeys = @()
                Reason          = 'Autorizado por usuario: solo linea base certificada/offline.'
            }
        }
        if ($c -eq '2') {
            $confirm = Read-Host '  Confirma que autoriza instalar las versiones mas recientes de internet? [s/N]'
            if ($confirm.Trim().ToLowerInvariant() -in @('s', 'si', 'y', 'yes')) {
                return [pscustomobject]@{
                    Policy          = 'LatestOnline'
                    UpgradeToolKeys = $upgradeCandidates
                    Reason          = 'Autorizado explicitamente por usuario: versiones mas recientes de internet.'
                }
            }
            Write-Host '  Volviendo a seleccion de opcion...' -ForegroundColor Gray
            continue
        }
        Write-Host '  Opcion invalida. Ingrese 1 (Recomendado) o 2.' -ForegroundColor Yellow
    }
}

function Export-OneItbOfflineKit {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$RepositoryRoot,
        [Parameter(Mandatory = $true)][string]$DestinationPath,
        [switch]$SkipInstallers,
        [switch]$SkipDockerImage
    )

    $baseline = Get-OneItbBaselineManifest
    if (-not (Test-Path -LiteralPath $DestinationPath)) {
        New-Item -ItemType Directory -Path $DestinationPath -Force | Out-Null
    }
    $dest = (Resolve-Path -LiteralPath $DestinationPath -ErrorAction Stop).Path.TrimEnd('\')

    $installersDir = Join-Path $dest 'installers'
    $toolsDir = Join-Path $dest 'tools'
    $nugetDir = Join-Path $dest 'nuget-cache'
    $npmDir = Join-Path $dest 'npm-cache'
    $dockerDir = Join-Path $dest 'docker-images'
    foreach ($d in @($installersDir, $toolsDir, $nugetDir, $npmDir, $dockerDir)) {
        if (-not (Test-Path -LiteralPath $d)) { New-Item -ItemType Directory -Path $d -Force | Out-Null }
    }

    $exportErrors = New-Object System.Collections.Generic.List[string]

    # 1. Copy certified baseline manifest
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'baseline-versions.json') -Destination (Join-Path $dest 'baseline-versions.json') -Force

    # 2. Download certified tool installers via winget download --download-directory (AUD-01 & AUD-02)
    if (-not $SkipInstallers) {
        $wingetCmd = Get-Command 'winget' -ErrorAction SilentlyContinue
        if ($null -eq $wingetCmd) {
            $exportErrors.Add('winget no esta disponible en este equipo; no se pudieron descargar instaladores .exe/.msi.')
        }
        else {
            foreach ($k in @('Git', 'Dotnet8', 'NodeJs', 'DockerDesktop')) {
                $t = $baseline.Tools.$k
                $toolSubDir = Join-Path $installersDir $k
                if (-not (Test-Path -LiteralPath $toolSubDir)) { New-Item -ItemType Directory -Path $toolSubDir -Force | Out-Null }

                Write-Host "  -> Descargando instalador certificado $($t.DisplayName) ($($t.CertifiedWingetId) v$($t.CertifiedVersion))..." -ForegroundColor Cyan
                & winget download --id $t.CertifiedWingetId --version $t.CertifiedVersion --exact --source winget --download-directory $toolSubDir --accept-package-agreements --accept-source-agreements 2>&1 | ForEach-Object {
                    Write-Host "    $_" -ForegroundColor DarkGray
                }
                if ($LASTEXITCODE -ne 0) {
                    Write-Host "  [WARN] Version exacta $($t.CertifiedVersion) no disponible para $($t.CertifiedWingetId); intentando ultima compatible de esa rama..." -ForegroundColor Yellow
                    & winget download --id $t.CertifiedWingetId --exact --source winget --download-directory $toolSubDir --accept-package-agreements --accept-source-agreements 2>&1 | ForEach-Object {
                        Write-Host "    $_" -ForegroundColor DarkGray
                    }
                    if ($LASTEXITCODE -ne 0) {
                        $exportErrors.Add("Fallo winget download para $($t.DisplayName) ($($t.CertifiedWingetId), codigo $LASTEXITCODE).")
                        continue
                    }
                }

                $downloadedBins = @(Get-ChildItem -LiteralPath $toolSubDir -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.Extension -in @('.exe', '.msi') })
                if ($downloadedBins.Count -eq 0) {
                    $exportErrors.Add("winget download finalizo sin generar un binario .exe/.msi para $($t.DisplayName).")
                }
            }
        }
    }

    # 3. Export dotnet-ef 8.0.6 nupkg with timeout & partial cleanup (AUD-08)
    $efVer = $baseline.Tools.DotnetEf.CertifiedVersion
    $efNupkgPath = Join-Path $toolsDir "dotnet-ef.$efVer.nupkg"
    if (-not (Test-Path -LiteralPath $efNupkgPath)) {
        try {
            $efUrl = "https://api.nuget.org/v3-flatcontainer/dotnet-ef/$efVer/dotnet-ef.$efVer.nupkg"
            Write-Host "  -> Descargando paquete offline dotnet-ef $efVer..." -ForegroundColor Cyan
            Invoke-WebRequest -Uri $efUrl -OutFile $efNupkgPath -UseBasicParsing -TimeoutSec 60
        }
        catch {
            if (Test-Path -LiteralPath $efNupkgPath) {
                Remove-Item -LiteralPath $efNupkgPath -Force -ErrorAction SilentlyContinue
            }
            $exportErrors.Add("No se pudo descargar dotnet-ef.$efVer.nupkg ($($_.Exception.Message)).")
        }
    }

    # 4. Snapshot NuGet packages required by OneITB23 (AUD-01: verify exit code)
    $backendProj = Join-Path $RepositoryRoot 'API Graphql\OneITB\GraphQL.csproj'
    if (Test-Path -LiteralPath $backendProj) {
        Write-Host '  -> Empaquetando cache local de NuGet para restauracion offline...' -ForegroundColor Cyan
        & dotnet restore $backendProj --packages $nugetDir 2>&1 | ForEach-Object {
            Write-Host "    $_" -ForegroundColor DarkGray
        }
        if ($LASTEXITCODE -ne 0) {
            $exportErrors.Add("Fallo dotnet restore al empaquetar nuget-cache (codigo $LASTEXITCODE).")
        }
    }

    # 5. Snapshot npm offline cache (AUD-01: verify exit code)
    $feDir = Join-Path $RepositoryRoot 'FrontEnd\OneItb-FE'
    if (Test-Path -LiteralPath (Join-Path $feDir 'package-lock.json')) {
        Write-Host '  -> Empaquetando cache offline de npm (FrontEnd/OneItb-FE)...' -ForegroundColor Cyan
        Push-Location $feDir
        try {
            & npm.cmd ci --cache $npmDir --prefer-offline --no-audit --no-fund 2>&1 | ForEach-Object {
                Write-Host "    $_" -ForegroundColor DarkGray
            }
            if ($LASTEXITCODE -ne 0) {
                $exportErrors.Add("Fallo npm ci al empaquetar npm-cache (codigo $LASTEXITCODE).")
            }
        }
        finally {
            Pop-Location
        }
    }

    # 6. Export SQL Server 2022 Docker image tarball
    if (-not $SkipDockerImage) {
        $sqlImage = $baseline.SqlDockerImage
        $tarPath = Join-Path $dockerDir $baseline.SqlDockerTarName
        & docker info *> $null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  -> Exportando imagen Docker $sqlImage a $($baseline.SqlDockerTarName)..." -ForegroundColor Cyan
            $dockerImageAvailable = $false
            & docker image inspect $sqlImage *> $null
            if ($LASTEXITCODE -eq 0) {
                $dockerImageAvailable = $true
            }
            else {
                & docker pull $sqlImage 2>&1 | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
                if ($LASTEXITCODE -eq 0) {
                    $dockerImageAvailable = $true
                }
                else {
                    $exportErrors.Add("Fallo docker pull de $sqlImage (codigo $LASTEXITCODE).")
                }
            }
            if ($dockerImageAvailable) {
                & docker save -o $tarPath $sqlImage 2>&1 | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
                if ($LASTEXITCODE -ne 0) {
                    if (Test-Path -LiteralPath $tarPath) { Remove-Item -LiteralPath $tarPath -Force -ErrorAction SilentlyContinue }
                    $exportErrors.Add("Fallo docker save de $sqlImage (codigo $LASTEXITCODE).")
                }
            }
        }
        else {
            $exportErrors.Add('Docker Engine no esta activo: no se pudo exportar mssql-2022.tar.')
        }
    }

    # 7. Generate SHA256SUMS.txt recursively with true relative paths (AUD-02)
    Write-Host '  -> Generando manifiesto criptografico SHA256SUMS.txt...' -ForegroundColor Cyan
    $hashLines = New-Object System.Collections.Generic.List[string]
    foreach ($sub in @('installers', 'tools', 'docker-images')) {
        $subPath = Join-Path $dest $sub
        if (-not (Test-Path -LiteralPath $subPath)) { continue }
        $files = @(Get-ChildItem -LiteralPath $subPath -Recurse -File -ErrorAction SilentlyContinue | Sort-Object FullName)
        foreach ($f in $files) {
            $h = (Get-FileHash -LiteralPath $f.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
            $rel = $f.FullName.Substring($dest.Length + 1).Replace('\', '/')
            $hashLines.Add("$h  $rel")
        }
    }
    [System.IO.File]::WriteAllLines((Join-Path $dest 'SHA256SUMS.txt'), $hashLines, [System.Text.UTF8Encoding]::new($false))

    return [pscustomobject]@{
        KitRoot       = $dest
        HashedFiles   = $hashLines.Count
        ChecksumsPath = (Join-Path $dest 'SHA256SUMS.txt')
        Errors        = $exportErrors.ToArray()
        Success       = ($exportErrors.Count -eq 0)
    }
}

Export-ModuleMember -Function @(
    'Get-OneItbBaselineManifest',
    'Find-OneItbOfflineKit',
    'Test-OfflineKitFileIntegrity',
    'Find-OfflineToolInstaller',
    'Install-OfflineToolBinary',
    'ConvertTo-ComparableVersion',
    'Get-WingetOnlineLatestVersion',
    'Get-OnlineUpdateComparison',
    'Select-InstallUpdatePolicy',
    'Export-OneItbOfflineKit'
)
