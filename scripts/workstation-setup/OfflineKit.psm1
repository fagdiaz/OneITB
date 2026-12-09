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

    $rootNorm = [IO.Path]::GetFullPath($RootPath).TrimEnd('\')
    $current = [IO.Path]::GetFullPath($FilePath)
    while ($true) {
        if (([IO.File]::GetAttributes($current) -band [IO.FileAttributes]::ReparsePoint) -ne 0) {
            return $false
        }
        if ($current.TrimEnd('\').Equals($rootNorm, [StringComparison]::OrdinalIgnoreCase)) {
            return $true
        }
        $parent = [IO.Directory]::GetParent($current)
        if ($null -eq $parent) { return $false }
        $current = $parent.FullName
    }
}

function Test-OneItbProject {
    param([Parameter(Mandatory = $true)][string]$Root)

    foreach ($file in @('API Graphql\OneITB\GraphQL.csproj', 'FrontEnd\OneItb-FE\package.json', 'docker-compose.yml')) {
        if (-not (Test-Path -LiteralPath (Join-Path $Root $file) -PathType Leaf)) { return $false }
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
    # Modulo del lanzador -> priorizar su propio kit, incluso si el destino esta en otro disco.
    $launcherRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
    foreach ($root in @($launcherRoot, $RepositoryRoot)) {
        if ([IO.File]::Exists((Join-Path $root 'repo\OneITB23-source.zip')) -or
            [IO.File]::Exists((Join-Path $root 'SHA256SUMS.txt'))) {
            $candidates.Add($root)
        }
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
        if ([IO.File]::Exists((Join-Path $kitPath '.oneitb-export.lock'))) { continue }
        $installersDir = Join-Path $kitPath 'installers'
        $nugetDir = Join-Path $kitPath 'nuget-cache'
        $npmDir = Join-Path $kitPath 'npm-cache'
        $dockerDir = Join-Path $kitPath 'docker-images'
        $toolsDir = Join-Path $kitPath 'tools'
        $sumsFile = Join-Path $kitPath 'SHA256SUMS.txt'
        $archivePath = Join-Path $kitPath 'repo\OneITB23-source.zip'
        $commitPath = Join-Path $kitPath 'repo\SOURCE_COMMIT.txt'
        $hasArchive = Test-Path -LiteralPath $archivePath -PathType Leaf

        # AUD-02: Recursive check filtering strictly .exe / .msi binaries (never counting .yaml manifests)
        $hasInstallers = (Test-Path -LiteralPath $installersDir -PathType Container) -and (@(Get-ChildItem -LiteralPath $installersDir -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.Extension -in @('.exe', '.msi') } | Select-Object -First 1).Count -gt 0)
        $hasNuget = (Test-Path -LiteralPath $nugetDir -PathType Container) -and (@(Get-ChildItem -LiteralPath $nugetDir -Recurse -File -Filter '*.nupkg' -ErrorAction SilentlyContinue | Select-Object -First 1).Count -gt 0)
        $hasNpm = (Test-Path -LiteralPath $npmDir -PathType Container) -and (@(Get-ChildItem -LiteralPath $npmDir -ErrorAction SilentlyContinue | Select-Object -First 1).Count -gt 0)
        $sqlTar = Join-Path $dockerDir 'mssql-2022.tar'
        $hasDockerTar = Test-Path -LiteralPath $sqlTar -PathType Leaf
        $hasTools = (Test-Path -LiteralPath $toolsDir -PathType Container) -and (@(Get-ChildItem -LiteralPath $toolsDir -File -Filter '*.nupkg' -ErrorAction SilentlyContinue | Select-Object -First 1).Count -gt 0)

        if ($hasArchive -or $hasInstallers -or $hasNuget -or $hasNpm -or $hasDockerTar -or $hasTools) {
            $wsl = (Get-OneItbBaselineManifest).Tools.Wsl
            $wslPath = Join-Path $installersDir ('WSL\' + [IO.Path]::GetFileName($wsl.InstallerUrl))
            return [pscustomobject]@{
                Found            = $true
                KitRoot          = $kitPath
                InstallersDir    = if ($hasInstallers) { $installersDir } else { '' }
                NugetCacheDir    = if ($hasNuget) { $nugetDir } else { '' }
                NpmCacheDir      = if ($hasNpm) { $npmDir } else { '' }
                DockerSqlTarPath = if ($hasDockerTar) { $sqlTar } else { '' }
                ToolsDir         = if ($hasTools) { $toolsDir } else { '' }
                ChecksumsPath    = if (Test-Path -LiteralPath $sumsFile -PathType Leaf) { $sumsFile } else { '' }
                SourceArchivePath = if ($hasArchive) { $archivePath } else { '' }
                SourceCommitPath  = if (Test-Path -LiteralPath $commitPath -PathType Leaf) { $commitPath } else { '' }
                WslInstallerPath  = if (Test-Path -LiteralPath $wslPath -PathType Leaf) { $wslPath } else { '' }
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
        SourceArchivePath = ''
        SourceCommitPath  = ''
        WslInstallerPath  = ''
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
    $volumeRoot = [IO.Path]::GetPathRoot($resolvedFile)
    if (-not (Test-NoReparsePointInSubtree -FilePath $resolvedFile -RootPath $volumeRoot)) {
        throw "Bloqueo de seguridad: se detecto un enlace simbolico o junction (ReparsePoint) en la ruta '$resolvedFile'."
    }

    $relPath = $resolvedFile.Substring($resolvedKit.Length + 1).Replace('\', '/')

    if (-not [string]::IsNullOrWhiteSpace($OfflineKit.ChecksumsPath) -and (Test-Path -LiteralPath $OfflineKit.ChecksumsPath -PathType Leaf)) {
        $resolvedSums = (Resolve-Path -LiteralPath $OfflineKit.ChecksumsPath -ErrorAction Stop).Path
        if (-not $resolvedSums.StartsWith($resolvedKit + '\', [System.StringComparison]::OrdinalIgnoreCase) -or (-not (Test-NoReparsePointInSubtree -FilePath $resolvedSums -RootPath $volumeRoot))) {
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
                    if ($null -ne $expectedHash) { throw "Entrada duplicada en SHA256SUMS.txt para '$relPath'." }
                    $expectedHash = $Matches[1].ToLowerInvariant()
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

# Entrada ZIP -> validar nombres Windows y atributos antes de materializar la ruta.
function Get-OneItbZipRelativePath {
    param($Entry)

    $name = $Entry.FullName.Replace('\', '/')
    $relative = $name -replace '/$', ''
    $unixType = ($Entry.ExternalAttributes -shr 16) -band 0xf000
    if (($Entry.ExternalAttributes -band [IO.FileAttributes]::ReparsePoint) -or
        $unixType -notin @(0, 0x4000, 0x8000)) {
        throw "Entrada ZIP con enlace o tipo especial: $name"
    }
    foreach ($part in $relative.Split('/')) {
        if (-not $part -or $part -match '[<>:"|?*\x00-\x1f]|[. ]$' -or
            $part -match '^(CON|PRN|AUX|NUL|CONIN\$|CONOUT\$|(?:COM|LPT)[0-9\u00b9\u00b2\u00b3]) *(?:\.|$)') {
            throw "Ruta ZIP no permitida: $name"
        }
    }
    return $relative
}

# Directorio de la entrada -> comprobar ancestros y registrar solo carpetas creadas por esta extraccion.
function Initialize-OneItbExtractionDirectory {
    param([string]$Directory, [string]$VolumeRoot, $Created)

    if ([IO.Directory]::Exists($Directory)) {
        if (-not (Test-NoReparsePointInSubtree -FilePath $Directory -RootPath $VolumeRoot)) {
            throw "Se rechazo un ReparsePoint en el destino: $Directory"
        }
        return
    }
    Initialize-OneItbExtractionDirectory -Directory ([IO.Path]::GetDirectoryName($Directory)) -VolumeRoot $VolumeRoot -Created $Created
    [void][IO.Directory]::CreateDirectory($Directory)
    $Created.Add($Directory)
}

# ZIP del kit -> verificar SHA-256 con el archivo bloqueado -> extraer en una carpeta vacia.
function Expand-OneItbSourceArchive {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][pscustomobject]$OfflineKit,
        [Parameter(Mandatory = $true)][string]$DestinationPath
    )

    $root = (Get-Item -LiteralPath $DestinationPath -Force -ErrorAction Stop).FullName
    $volume = [IO.Path]::GetPathRoot($root)
    if (-not (Test-NoReparsePointInSubtree -FilePath $root -RootPath $volume)) {
        throw "Se rechazo un ReparsePoint en el destino: $root"
    }
    if ([IO.Directory]::GetFileSystemEntries($root).Length) { throw 'La carpeta de destino debe estar vacia.' }
    $archive = Join-Path $OfflineKit.KitRoot 'repo\OneITB23-source.zip'
    if ($OfflineKit.SourceArchivePath -ne $archive -or $OfflineKit.ChecksumsPath -ne (Join-Path $OfflineKit.KitRoot 'SHA256SUMS.txt')) {
        throw 'El kit necesita repo\OneITB23-source.zip y SHA256SUMS.txt en sus ubicaciones originales.'
    }
    if (-not (Test-NoReparsePointInSubtree $archive ([IO.Path]::GetPathRoot($archive)))) {
        throw "Se rechazo un ReparsePoint en la fuente: $archive"
    }
    $prefix = $root.TrimEnd('\') + '\'
    $files = [Collections.Generic.List[string]]::new()
    $dirs = [Collections.Generic.List[string]]::new()
    Add-Type -AssemblyName System.IO.Compression,System.IO.Compression.FileSystem
    $lease = $null
    $stream = [IO.File]::OpenRead($archive)
    try {
        if (-not (Test-OfflineKitFileIntegrity -OfflineKit $OfflineKit -FilePath $archive -NonInteractive)) {
            throw 'No se pudo verificar el SHA-256 del archivo fuente.'
        }
        $lease = [IO.FileStream]::new((Join-Path $root '.oneitb-offline-extract.lock'), [IO.FileMode]::CreateNew,
            [IO.FileAccess]::Write, [IO.FileShare]::None, 4096, [IO.FileOptions]::DeleteOnClose)
        if ([IO.Directory]::GetFileSystemEntries($root).Length -ne 1) { throw 'La carpeta de destino dejo de estar vacia.' }
        $zip = [IO.Compression.ZipArchive]::new($stream, [IO.Compression.ZipArchiveMode]::Read)
        try {
            foreach ($entry in $zip.Entries) {
                $relative = Get-OneItbZipRelativePath $entry
                $path = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $relative))
                if (-not $path.StartsWith($prefix, [StringComparison]::OrdinalIgnoreCase)) {
                    throw "Ruta ZIP fuera del destino: $relative"
                }
                if ($entry.FullName -match '[/\\]$') {
                    Initialize-OneItbExtractionDirectory $path $volume $dirs
                    continue
                }
                Initialize-OneItbExtractionDirectory ([IO.Path]::GetDirectoryName($path)) $volume $dirs
                $output = [IO.File]::Open($path, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::None)
                try {
                    $files.Add($path)
                    $inputStream = $entry.Open()
                    try { $inputStream.CopyTo($output) } finally { $inputStream.Dispose() }
                }
                finally { $output.Dispose() }
            }
            if (-not (Test-OneItbProject -Root $root) -or
                -not [IO.File]::Exists([IO.Path]::Combine($root, 'scripts\setup-workstation.ps1'))) {
                throw 'El ZIP no contiene el proyecto OneITB23 y su instalador.'
            }
        }
        finally { $zip.Dispose() }
    }
    catch {
        # Fallo -> deshacer solo escrituras propias, sin borrado recursivo ni seguimiento de enlaces.
        foreach ($file in $files) {
            if (Test-NoReparsePointInSubtree $file $volume) { [IO.File]::Delete($file) }
        }
        for ($i = $dirs.Count - 1; $i -ge 0; $i--) {
            if (Test-NoReparsePointInSubtree $dirs[$i] $volume) { [IO.Directory]::Delete($dirs[$i], $false) }
        }
        throw
    }
    finally {
        if ($null -ne $lease) { $lease.Dispose() }
        $stream.Dispose()
    }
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
            $proc = Start-Process -FilePath $msiExe -Verb RunAs -ArgumentList $msiArgs -Wait -PassThru -ErrorAction Stop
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

# HEAD limpio -> validar el ZIP de Git -> publicar fuente, scripts portables y procedencia del mismo corte.
function Export-OneItbSourceSnapshot {
    param([string]$RepositoryRoot, [string]$Destination)

    $top = & git -C $RepositoryRoot rev-parse --show-toplevel
    if ($LASTEXITCODE -ne 0 -or [IO.Path]::GetFullPath($top) -ne $RepositoryRoot) {
        throw 'Para generar el kit, elija la raiz de una copia Git de OneITB23.'
    }
    $sha = & git -C $RepositoryRoot rev-parse --verify 'HEAD^{commit}'
    if ($LASTEXITCODE -ne 0 -or $sha -notmatch '^[0-9a-f]{40,64}$') { throw 'No se pudo identificar HEAD.' }
    $branch = & git -C $RepositoryRoot branch --show-current
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo identificar la rama.' }
    if (-not $branch) { $branch = '(HEAD separado)' }
    $changes = @(& git -C $RepositoryRoot --no-optional-locks status --porcelain --untracked-files=all)
    if ($LASTEXITCODE -ne 0 -or $changes.Count -gt 0) {
        throw 'La exportacion requiere un arbol Git limpio. Hay cambios locales o no se pudo leer su estado.'
    }

    Add-Type -AssemblyName System.IO.Compression,System.IO.Compression.FileSystem
    $tempZip = [IO.Path]::GetTempFileName()
    try {
        & git -C $RepositoryRoot archive --format=zip --output $tempZip $sha
        if ($LASTEXITCODE -ne 0) { throw "Fallo git archive para $sha." }
        $zip = [IO.Compression.ZipFile]::OpenRead($tempZip)
        try {
            $required = @('API Graphql/OneITB/GraphQL.csproj', 'FrontEnd/OneItb-FE/package.json', 'docker-compose.yml',
                'scripts/start-workstation.ps1', 'scripts/setup-workstation.ps1', 'scripts/Instalar-OneITB23.cmd',
                'scripts/workstation-setup/baseline-versions.json', 'scripts/workstation-setup/OfflineKit.psm1',
                'scripts/workstation-setup/HardwareProfile.psm1', 'scripts/workstation-setup/ToolChecks.psm1',
                'scripts/workstation-setup/StackProvisioner.psm1', 'scripts/workstation-setup/RebootResume.psm1')
            foreach ($name in $required) {
                if ($null -eq $zip.GetEntry($name)) { throw "Falta '$name' en el commit $sha." }
            }
            foreach ($entry in $zip.Entries) {
                $name = Get-OneItbZipRelativePath $entry
                if ($name -match '(^|/)(\.git|node_modules|bin|obj|\.ssh|\.aws)(/|$)' -or
                    $name -match '(^|/)(\.env(?:\.(?!example$)[^/]*)?|secrets\.json|credentials(?:\.json)?|id_(?:rsa|ed25519))$' -or
                    $name -match '(^|/)(inyectar-secretos\.ps1|Credenciales[^/]*\.txt)$|\.(?:pfx|p12|pem|key|snk)$|/DataProtection-Keys[^/]*/key-[^/]+\.xml$') {
                    throw "Archivo no distribuible en el commit $sha ($name)."
                }
            }
            $currentHead = & git -C $RepositoryRoot rev-parse HEAD
            if ($LASTEXITCODE -ne 0 -or $currentHead -ne $sha) { throw 'HEAD cambio durante la exportacion.' }

            $scriptTree = Join-Path $Destination 'scripts'
            if ([IO.Directory]::Exists($scriptTree)) {
                foreach ($file in (Get-ChildItem -LiteralPath $scriptTree -Recurse -Force -File -ErrorAction Stop)) {
                    $name = $file.FullName.Substring($Destination.TrimEnd('\').Length + 1).Replace('\', '/')
                    if ($null -eq $zip.GetEntry($name)) { throw "El destino contiene '$name' ajeno al corte. Elija otro destino." }
                }
            }
            # Corte validado -> invalidar sumas anteriores antes de reemplazar el contenido del kit.
            [IO.File]::Delete((Join-Path $Destination 'SHA256SUMS.txt'))
            $repoDir = [IO.Directory]::CreateDirectory((Join-Path $Destination 'repo')).FullName
            [IO.File]::WriteAllLines((Join-Path $repoDir 'SOURCE_COMMIT.txt'), [string[]]@(
                "SHA=$sha", "Branch=$branch", "ExportedUtc=$([DateTime]::UtcNow.ToString('o'))", 'WorkingTree=clean'
            ))
            foreach ($entry in $zip.Entries) {
                if (-not $entry.FullName.StartsWith('scripts/') -or -not $entry.Name) { continue }
                $path = [IO.Path]::Combine($Destination, $entry.FullName)
                [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($path))
                [IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $path, $true)
            }
        }
        finally { $zip.Dispose() }
        [IO.File]::Copy($tempZip, (Join-Path $repoDir 'OneITB23-source.zip'), $true)
        [IO.File]::Copy((Join-Path $scriptTree 'Instalar-OneITB23.cmd'), (Join-Path $Destination 'Instalar-OneITB23.cmd'), $true)
        [IO.File]::Copy((Join-Path $scriptTree 'workstation-setup\baseline-versions.json'), (Join-Path $Destination 'baseline-versions.json'), $true)
    }
    finally { [IO.File]::Delete($tempZip) }
}

# MSI x64 oficial -> contrastar con el hash publicado por Microsoft -> guardar la version fijada.
function Save-OneItbWslInstaller {
    param($Tool, [string]$InstallersDir)

    $dir = [IO.Directory]::CreateDirectory((Join-Path $InstallersDir 'WSL')).FullName
    $path = Join-Path $dir ([IO.Path]::GetFileName($Tool.InstallerUrl))
    if ([IO.File]::Exists($path) -and (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash -eq $Tool.InstallerSha256) { return }
    $tempFile = [IO.Path]::GetTempFileName()
    try {
        $ProgressPreference = 'SilentlyContinue'
        Invoke-WebRequest -Uri $Tool.InstallerUrl -OutFile $tempFile -UseBasicParsing -TimeoutSec 300 -ErrorAction Stop
        if ((Get-FileHash -LiteralPath $tempFile -Algorithm SHA256).Hash -ne $Tool.InstallerSha256) {
            throw 'El MSI descargado difiere del SHA-256 oficial.'
        }
        [IO.File]::Copy($tempFile, $path, $true)
    }
    finally { [IO.File]::Delete($tempFile) }
}

function Export-OneItbOfflineKit {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$RepositoryRoot,
        [Parameter(Mandatory = $true)][string]$DestinationPath,
        [switch]$SkipInstallers,
        [switch]$SkipDockerImage
    )

    $ErrorActionPreference = 'Stop'
    $RepositoryRoot = (Get-Item -LiteralPath $RepositoryRoot).FullName
    $dest = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($DestinationPath)
    $dest = [IO.DirectoryInfo]::new($dest).FullName
    if ($dest -eq $RepositoryRoot -or (Test-OneItbProject $dest) -or
        ($dest.StartsWith($RepositoryRoot + '\', [StringComparison]::OrdinalIgnoreCase) -and
        $dest -ne (Join-Path $RepositoryRoot 'offline-kit'))) {
        throw 'Elija offline-kit o una carpeta del pendrive fuera del arbol de fuentes.'
    }
    $ancestor = [IO.DirectoryInfo]::new($dest)
    while (-not $ancestor.Exists) {
        $ancestor = $ancestor.Parent
        if ($null -eq $ancestor) { throw "La unidad de destino no esta disponible: $dest" }
    }
    if (-not (Test-NoReparsePointInSubtree $ancestor.FullName ([IO.Path]::GetPathRoot($dest)))) {
        throw 'Se rechazo un ReparsePoint en el destino del kit.'
    }
    [void][IO.Directory]::CreateDirectory($dest)
    if ([IO.Directory]::GetFileSystemEntries($dest).Length -gt 0 -and
        -not [IO.File]::Exists((Join-Path $dest 'SHA256SUMS.txt')) -and
        -not [IO.File]::Exists((Join-Path $dest 'repo\SOURCE_COMMIT.txt'))) {
        throw 'El destino contiene archivos ajenos a un kit reconocido. Elija una carpeta vacia.'
    }
    if (Get-ChildItem -LiteralPath $dest -Force -Recurse -Attributes ReparsePoint | Select-Object -First 1) {
        throw 'Se rechazo un ReparsePoint en el destino del kit.'
    }
    $lease = [IO.FileStream]::new((Join-Path $dest '.oneitb-export.lock'), [IO.FileMode]::OpenOrCreate,
        [IO.FileAccess]::Write, [IO.FileShare]::None, 4096, [IO.FileOptions]::DeleteOnClose)
    try {
        Write-OneItbOfflineKitContents -RepositoryRoot $RepositoryRoot -Destination $dest -SkipInstallers:$SkipInstallers -SkipDockerImage:$SkipDockerImage
    }
    finally { $lease.Dispose() }
}

# Destino reservado -> empaquetar el corte limpio y sus dependencias -> emitir las sumas de la exportacion.
function Write-OneItbOfflineKitContents {
    param([string]$RepositoryRoot, [string]$Destination, [switch]$SkipInstallers, [switch]$SkipDockerImage)

    $dest = $Destination
    Export-OneItbSourceSnapshot -RepositoryRoot $RepositoryRoot -Destination $dest
    $baseline = Get-OneItbBaselineManifest -ManifestPath (Join-Path $dest 'baseline-versions.json')

    $installersDir = Join-Path $dest 'installers'
    $toolsDir = Join-Path $dest 'tools'
    $nugetDir = Join-Path $dest 'nuget-cache'
    $npmDir = Join-Path $dest 'npm-cache'
    $dockerDir = Join-Path $dest 'docker-images'
    foreach ($d in @($installersDir, $toolsDir, $nugetDir, $npmDir, $dockerDir)) {
        if (-not (Test-Path -LiteralPath $d)) { New-Item -ItemType Directory -Path $d -Force | Out-Null }
    }

    $exportErrors = New-Object System.Collections.Generic.List[string]

    # 2. Download certified tool installers via winget download --download-directory (AUD-01 & AUD-02)
    if (-not $SkipInstallers) {
        try { Save-OneItbWslInstaller -Tool $baseline.Tools.Wsl -InstallersDir $installersDir }
        catch { $exportErrors.Add("Fallo la descarga exacta de Microsoft.WSL x64 $($baseline.Tools.Wsl.CertifiedVersion): $($_.Exception.Message)") }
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
                & winget download --id $t.CertifiedWingetId --version $t.CertifiedVersion --exact --source winget --download-directory $toolSubDir --accept-package-agreements --accept-source-agreements | Out-Host
                if ($LASTEXITCODE -ne 0) {
                    Write-Host "  [WARN] Version exacta $($t.CertifiedVersion) no disponible para $($t.CertifiedWingetId); intentando ultima compatible de esa rama..." -ForegroundColor Yellow
                    & winget download --id $t.CertifiedWingetId --exact --source winget --download-directory $toolSubDir --accept-package-agreements --accept-source-agreements | Out-Host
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
        & dotnet restore $backendProj --packages $nugetDir | Out-Host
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
            & npm.cmd ci --cache $npmDir --prefer-offline --no-audit --no-fund | Out-Host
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
        if ((Invoke-SafeNativeCheck -FilePath 'docker.exe' -Arguments @('info')).ExitCode -eq 0) {
            Write-Host "  -> Exportando imagen Docker $sqlImage a $($baseline.SqlDockerTarName)..." -ForegroundColor Cyan
            $dockerImageAvailable = $false
            if ((Invoke-SafeNativeCheck -FilePath 'docker.exe' -Arguments @('image', 'inspect', $sqlImage)).ExitCode -eq 0) {
                $dockerImageAvailable = $true
            }
            else {
                & docker pull $sqlImage | Out-Host
                if ($LASTEXITCODE -eq 0) {
                    $dockerImageAvailable = $true
                }
                else {
                    $exportErrors.Add("Fallo docker pull de $sqlImage (codigo $LASTEXITCODE).")
                }
            }
            if ($dockerImageAvailable) {
                & docker save -o $tarPath $sqlImage | Out-Host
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
    foreach ($sub in @('Instalar-OneITB23.cmd', 'baseline-versions.json', 'scripts', 'repo\OneITB23-source.zip',
            'repo\SOURCE_COMMIT.txt', 'installers', 'tools', 'docker-images')) {
        $subPath = Join-Path $dest $sub
        if (-not (Test-Path -LiteralPath $subPath)) { continue }
        $files = if ([IO.File]::Exists($subPath)) { Get-Item -LiteralPath $subPath } else {
            Get-ChildItem -LiteralPath $subPath -Recurse -File -Force -ErrorAction Stop | Sort-Object FullName
        }
        foreach ($f in $files) {
            $h = (Get-FileHash -LiteralPath $f.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
            $rel = $f.FullName.Substring($dest.TrimEnd('\').Length + 1).Replace('\', '/')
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
    'Test-OneItbProject',
    'Expand-OneItbSourceArchive',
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
