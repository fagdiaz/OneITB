#Requires -Version 5.1
Set-StrictMode -Version Latest

function Update-SessionPathFromRegistry {
    [CmdletBinding()]
    param()

    $machinePath = [Environment]::GetEnvironmentVariable('Path', 'Machine')
    $userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
    $combined = @()
    foreach ($chunk in @($machinePath, $userPath, $env:Path)) {
        if (-not [string]::IsNullOrWhiteSpace($chunk)) {
            foreach ($entry in ($chunk -split ';')) {
                $trimmed = $entry.Trim()
                if ($trimmed -and ($combined -notcontains $trimmed)) {
                    $combined += $trimmed
                }
            }
        }
    }

    # Ensure global dotnet tools path is present
    $dotnetTools = Join-Path $env:USERPROFILE '.dotnet\tools'
    if ((Test-Path -LiteralPath $dotnetTools) -and ($combined -notcontains $dotnetTools)) {
        $combined += $dotnetTools
    }

    $env:Path = ($combined -join ';')
}

function Test-NodeVersionSupported {
    [CmdletBinding()]
    param([string]$RawVersion)

    if ($RawVersion -match '^v?(\d+)\.(\d+)\.(\d+)') {
        $maj = [int]$Matches[1]
        $min = [int]$Matches[2]
        if ($maj -eq 20 -and $min -ge 19) { return $true }
        if ($maj -eq 22 -and $min -ge 12) { return $true }
        if ($maj -gt 22) { return $true }
    }
    return $false
}

function Get-DockerDesktopExecutablePath {
    [CmdletBinding()]
    param()

    $candidates = @(
        (Join-Path $env:ProgramFiles 'Docker\Docker\Docker Desktop.exe'),
        (Join-Path ${env:ProgramFiles(x86)} 'Docker\Docker\Docker Desktop.exe'),
        (Join-Path $env:LOCALAPPDATA 'Docker\Docker Desktop.exe')
    )
    foreach ($candidate in $candidates) {
        if (-not [string]::IsNullOrWhiteSpace($candidate) -and (Test-Path -LiteralPath $candidate)) {
            return $candidate
        }
    }
    return $null
}

function Invoke-SafeNativeCheck {
    [CmdletBinding()]
    param(
        [string]$FilePath,
        [string[]]$Arguments
    )

    try {
        $ErrorActionPreference = 'Continue'
        $cmd = Get-Command $FilePath -ErrorAction Stop
        $out = & $cmd.Source @Arguments 2>&1
        return [pscustomobject]@{
            Found    = $true
            ExitCode = $LASTEXITCODE
            Output   = (($out | ForEach-Object { $_.ToString() }) -join "`n").Trim()
        }
    }
    catch {
        return [pscustomobject]@{
            Found    = $false
            ExitCode = -1
            Output   = $_.Exception.Message
        }
    }
}

function Get-WorkstationPrerequisites {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$RepositoryRoot
    )

    Update-SessionPathFromRegistry

    $backendProj = Join-Path $RepositoryRoot 'API Graphql\OneITB\GraphQL.csproj'
    $feDir = Join-Path $RepositoryRoot 'FrontEnd\OneItb-FE'
    $envFile = Join-Path $RepositoryRoot '.env'

    # 1. winget
    $wingetRes = Invoke-SafeNativeCheck -FilePath 'winget' -Arguments @('--version')
    $hasWinget = ($wingetRes.Found -and $wingetRes.ExitCode -eq 0)

    # 2. Git
    $gitRes = Invoke-SafeNativeCheck -FilePath 'git' -Arguments @('--version')
    $hasGit = ($gitRes.Found -and $gitRes.ExitCode -eq 0)

    # 3. .NET 8 SDK / Runtime
    $dotnetVerRes = Invoke-SafeNativeCheck -FilePath 'dotnet' -Arguments @('--version')
    $dotnetSdksRes = Invoke-SafeNativeCheck -FilePath 'dotnet' -Arguments @('--list-sdks')
    $dotnetRuntimesRes = Invoke-SafeNativeCheck -FilePath 'dotnet' -Arguments @('--list-runtimes')
    $hasNet8Runtime = ($dotnetRuntimesRes.Found -and ($dotnetRuntimesRes.Output -match 'Microsoft\.NETCore\.App 8\.'))
    $hasNet8Sdk = ($dotnetSdksRes.Found -and ($dotnetSdksRes.Output -match '(?m)^8\.'))
    $hasDotnet8 = ($dotnetVerRes.Found -and $dotnetVerRes.ExitCode -eq 0 -and ($hasNet8Sdk -or $hasNet8Runtime))
    $dotnetDetail = if ($hasDotnet8) {
        "SDK $($dotnetVerRes.Output) (.NET 8 activo)"
    }
    elseif ($dotnetVerRes.Found) {
        "Detectado $($dotnetVerRes.Output), falta runtime/SDK .NET 8"
    }
    else {
        'No instalado'
    }

    # 4. dotnet-ef (8.0.x)
    $efRes = Invoke-SafeNativeCheck -FilePath 'dotnet' -Arguments @('ef', '--version')
    $efVersion = ''
    if ($efRes.Found -and $efRes.ExitCode -eq 0) {
        $efLines = @($efRes.Output -split "`r?`n" | Where-Object { $_ -match '^\d+\.\d+' })
        $efVersion = if ($efLines.Count -gt 0) { $efLines[0].Trim() } else { 'instalado' }
    }
    $hasDotnetEf = ($efRes.Found -and $efRes.ExitCode -eq 0)

    # 5. Node.js & npm
    $nodeRes = Invoke-SafeNativeCheck -FilePath 'node' -Arguments @('--version')
    $npmRes = Invoke-SafeNativeCheck -FilePath 'npm.cmd' -Arguments @('--version')
    $nodeSupported = ($nodeRes.Found -and $nodeRes.ExitCode -eq 0 -and (Test-NodeVersionSupported -RawVersion $nodeRes.Output))
    $hasNpm = ($npmRes.Found -and $npmRes.ExitCode -eq 0)

    # 6. WSL2 & Docker Desktop
    $wslRes = Invoke-SafeNativeCheck -FilePath 'wsl.exe' -Arguments @('--status')
    $hasWsl = ($wslRes.Found -and $wslRes.ExitCode -eq 0)

    $dockerCliRes = Invoke-SafeNativeCheck -FilePath 'docker' -Arguments @('--version')
    $dockerExePath = Get-DockerDesktopExecutablePath
    $hasDockerInstalled = ($dockerCliRes.Found -and $dockerCliRes.ExitCode -eq 0) -or ($null -ne $dockerExePath)
    $dockerDesktopVersion = ''
    if (-not [string]::IsNullOrWhiteSpace($dockerExePath) -and (Test-Path -LiteralPath $dockerExePath -PathType Leaf)) {
        try {
            $verInfo = [System.Diagnostics.FileVersionInfo]::GetVersionInfo($dockerExePath)
            if (-not [string]::IsNullOrWhiteSpace($verInfo.ProductVersion)) {
                $dockerDesktopVersion = $verInfo.ProductVersion.Trim()
            }
            elseif (-not [string]::IsNullOrWhiteSpace($verInfo.FileVersion)) {
                $dockerDesktopVersion = $verInfo.FileVersion.Trim()
            }
        }
        catch {
            $dockerDesktopVersion = ''
        }
    }
    $dockerEngineRunning = $false
    if ($dockerCliRes.Found -and $dockerCliRes.ExitCode -eq 0) {
        $dockerInfoRes = Invoke-SafeNativeCheck -FilePath 'docker' -Arguments @('info', '--format', '{{.ServerVersion}}')
        $dockerEngineRunning = ($dockerInfoRes.ExitCode -eq 0 -and -not [string]::IsNullOrWhiteSpace($dockerInfoRes.Output))
    }

    # 7. HTTPS dev cert
    $certRes = Invoke-SafeNativeCheck -FilePath 'dotnet' -Arguments @('dev-certs', 'https', '--check', '--trust')
    $hasTrustedCert = ($certRes.Found -and $certRes.ExitCode -eq 0)

    # 8. Project dependencies
    $hasBackendRestore = Test-Path -LiteralPath (Join-Path $RepositoryRoot 'API Graphql\OneITB\obj\project.assets.json')
    $hasNodeModules = Test-Path -LiteralPath (Join-Path $feDir 'node_modules')

    # 9. .env & user-secrets (presence only; NEVER return secret values!)
    $envConfigured = $false
    if (Test-Path -LiteralPath $envFile) {
        $envText = [System.IO.File]::ReadAllText($envFile)
        $hasSaLine = ($envText -match '(?m)^ONEITB_SQL_SA_PASSWORD=(.+)$')
        if ($hasSaLine) {
            $val = $Matches[1].Trim()
            $envConfigured = (-not [string]::IsNullOrWhiteSpace($val) -and $val -ne 'Change_this_local_password_123!')
        }
    }

    $secretKeysPresent = @()
    if ($hasDotnet8 -and (Test-Path -LiteralPath $backendProj)) {
        $secRes = Invoke-SafeNativeCheck -FilePath 'dotnet' -Arguments @('user-secrets', 'list', '--project', $backendProj)
        if ($secRes.Found -and $secRes.ExitCode -eq 0) {
            foreach ($line in ($secRes.Output -split "`r?`n")) {
                if ($line -match '^([^=\s]+)\s*=') {
                    $secretKeysPresent += $Matches[1].Trim()
                }
            }
        }
    }
    $requiredSecrets = @('ConnectionStrings:DefaultConnection', 'Jwt:Key', 'Seed:DemoPassword')
    $missingSecrets = @($requiredSecrets | Where-Object { $secretKeysPresent -notcontains $_ })

    return [pscustomobject]@{
        HasWinget           = $hasWinget
        WingetVersion       = if ($hasWinget) { $wingetRes.Output } else { '' }
        HasGit              = $hasGit
        GitVersion          = if ($hasGit) { $gitRes.Output } else { '' }
        HasDotnet8          = $hasDotnet8
        DotnetDetail        = $dotnetDetail
        HasDotnetEf         = $hasDotnetEf
        DotnetEfVersion     = $efVersion
        HasNodeSupported    = $nodeSupported
        NodeVersion         = if ($nodeRes.Found) { $nodeRes.Output } else { '' }
        HasNpm              = $hasNpm
        NpmVersion          = if ($hasNpm) { $npmRes.Output } else { '' }
        HasWsl              = $hasWsl
        HasDockerInstalled   = $hasDockerInstalled
        DockerDesktopPath    = $dockerExePath
        DockerDesktopVersion = $dockerDesktopVersion
        DockerVersion        = if ($dockerCliRes.Found) { $dockerCliRes.Output } else { '' }
        DockerEngineRunning = $dockerEngineRunning
        HasTrustedCert      = $hasTrustedCert
        HasBackendRestore   = $hasBackendRestore
        HasNodeModules      = $hasNodeModules
        EnvConfigured       = $envConfigured
        MissingSecretKeys   = $missingSecrets
    }
}

function Invoke-WingetPackageInstall {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$PackageId,
        [Parameter(Mandatory = $true)][string]$DisplayName,
        [string]$Version = '',
        [switch]$Upgrade
    )

    $verb = if ($Upgrade) { 'upgrade' } else { 'install' }
    $argsList = @($verb, '--id', $PackageId, '--exact', '--source', 'winget', '--accept-package-agreements', '--accept-source-agreements', '--silent')
    if (-not [string]::IsNullOrWhiteSpace($Version) -and (-not $Upgrade)) {
        $argsList += @('--version', $Version)
        Write-Host "  -> Instalando $DisplayName ($PackageId v$Version certificado) via winget..." -ForegroundColor Cyan
    }
    else {
        Write-Host "  -> $(if($Upgrade){'Actualizando'}else{'Instalando'}) $DisplayName ($PackageId) via winget..." -ForegroundColor Cyan
    }

    & winget @argsList | Out-Host
    $ec = $LASTEXITCODE

    # AUD-04: If winget upgrade reports package ID not currently installed (-1978335212, e.g. jumping OpenJS.NodeJS.22 -> OpenJS.NodeJS.LTS), install the target package ID cleanly
    if ($Upgrade -and $ec -eq -1978335212) {
        Write-Host "  -> El paquete $PackageId corresponde a una rama distinta; ejecutando instalacion directa via winget..." -ForegroundColor Cyan
        $installArgs = @('install', '--id', $PackageId, '--exact', '--source', 'winget', '--accept-package-agreements', '--accept-source-agreements', '--silent')
        & winget @installArgs | Out-Host
        $ec = $LASTEXITCODE
    }

    # If a specific pinned patch was superseded on winget, retry latest compatible within the same certified PackageId
    if ($ec -ne 0 -and $ec -ne -1978335189 -and $ec -ne 3010 -and $ec -ne 1641 -and (-not [string]::IsNullOrWhiteSpace($Version)) -and (-not $Upgrade)) {
        Write-Host "  [WARN] Version exacta $Version no disponible en winget para $PackageId; instalando compatible de esa rama..." -ForegroundColor Yellow
        $fallbackArgs = @('install', '--id', $PackageId, '--exact', '--source', 'winget', '--accept-package-agreements', '--accept-source-agreements', '--silent')
        & winget @fallbackArgs | Out-Host
        $ec = $LASTEXITCODE
    }

    # 0 = installed, -1978335189 (0x8A15002B) = already installed / no applicable update, 3010/1641 = success reboot required
    if ($ec -eq 0 -or $ec -eq -1978335189) {
        return [pscustomobject]@{ Success = $true; RebootRequired = $false; ExitCode = $ec }
    }
    if ($ec -eq 3010 -or $ec -eq 1641) {
        return [pscustomobject]@{ Success = $true; RebootRequired = $true; ExitCode = $ec }
    }
    return [pscustomobject]@{ Success = $false; RebootRequired = $false; ExitCode = $ec }
}

function Install-SingleToolByPolicy {
    param(
        [pscustomobject]$ToolDef,
        [pscustomobject]$HardwareProfile,
        [pscustomobject]$Status,
        [pscustomobject]$OfflineKit,
        [string]$InstallPolicy,
        [switch]$UpgradeMode,
        [switch]$NonInteractive
    )

    $patterns = @($ToolDef.OfflineFilePatterns)

    # 1. Offline-First: prefer local verified installer in OfflineKit when in CertifiedOffline policy
    if ($InstallPolicy -eq 'CertifiedOffline' -and (-not $UpgradeMode) -and $null -ne $OfflineKit -and $OfflineKit.Found) {
        $localInstaller = Find-OfflineToolInstaller -OfflineKit $OfflineKit -FilePatterns $patterns
        if (-not [string]::IsNullOrWhiteSpace($localInstaller)) {
            $offRes = Install-OfflineToolBinary `
                -OfflineKit $OfflineKit `
                -InstallerPath $localInstaller `
                -DisplayName $ToolDef.DisplayName `
                -SilentArgs @($ToolDef.SilentArgs) `
                -NonInteractive:$NonInteractive
            return $offRes
        }
    }

    # 2. If offline and no local installer found -> actionable message
    if (-not $HardwareProfile.IsOnline) {
        return [pscustomobject]@{
            Success        = $false
            RebootRequired = $false
            ExitCode       = -1
            Error          = "Sin internet y falta el instalador offline de $($ToolDef.DisplayName) ($($patterns -join ' o ')). Genere el kit con scripts\Preparar-Kit-Offline.cmd en una PC con internet."
        }
    }

    if (-not $Status.HasWinget) {
        return [pscustomobject]@{
            Success        = $false
            RebootRequired = $false
            ExitCode       = -1
            Error          = "winget no esta disponible en este Windows. Instale 'App Installer' o prepare un kit offline con scripts\Preparar-Kit-Offline.cmd."
        }
    }

    # 3. Online install honoring user-authorized policy
    if ($InstallPolicy -eq 'LatestOnline') {
        $useUpgrade = [bool]$UpgradeMode -and ($ToolDef.LatestWingetId -eq $ToolDef.CertifiedWingetId)
        $wRes = Invoke-WingetPackageInstall -PackageId $ToolDef.LatestWingetId -DisplayName $ToolDef.DisplayName -Upgrade:$useUpgrade
        return [pscustomobject]@{
            Success        = $wRes.Success
            RebootRequired = $wRes.RebootRequired
            ExitCode       = $wRes.ExitCode
            Error          = if ($wRes.Success) { '' } else { "Fallo la instalacion/actualizacion de $($ToolDef.DisplayName) (codigo $($wRes.ExitCode))." }
        }
    }
    else {
        $wRes = Invoke-WingetPackageInstall -PackageId $ToolDef.CertifiedWingetId -DisplayName $ToolDef.DisplayName -Version $ToolDef.CertifiedVersion
        return [pscustomobject]@{
            Success        = $wRes.Success
            RebootRequired = $wRes.RebootRequired
            ExitCode       = $wRes.ExitCode
            Error          = if ($wRes.Success) { '' } else { "Fallo la instalacion certificada de $($ToolDef.DisplayName) (codigo $($wRes.ExitCode))." }
        }
    }
}

function Install-MissingWorkstationTools {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][pscustomobject]$Status,
        [Parameter(Mandatory = $true)][pscustomobject]$HardwareProfile,
        [pscustomobject]$Baseline = $null,
        [pscustomobject]$OfflineKit = $null,
        [ValidateSet('CertifiedOffline', 'LatestOnline')][string]$InstallPolicy = 'CertifiedOffline',
        [string[]]$UpgradeToolKeys = @(),
        [switch]$SkipDocker,
        [switch]$NonInteractive
    )

    if ($null -eq $Baseline) {
        $Baseline = Get-OneItbBaselineManifest
    }

    $installed = New-Object System.Collections.Generic.List[string]
    $errors = New-Object System.Collections.Generic.List[string]
    $needsReboot = $false

    $toolChecks = @(
        @{ Key = 'Git';     Missing = (-not $Status.HasGit);           Label = 'Git' },
        @{ Key = 'Dotnet8'; Missing = (-not $Status.HasDotnet8);       Label = '.NET 8 SDK' },
        @{ Key = 'NodeJs';  Missing = (-not $Status.HasNodeSupported); Label = 'Node.js' }
    )

    foreach ($tc in $toolChecks) {
        $doUpgrade = ($InstallPolicy -eq 'LatestOnline' -and (-not $tc.Missing) -and ($UpgradeToolKeys -contains $tc.Key))
        if ($tc.Missing -or $doUpgrade) {
            $res = Install-SingleToolByPolicy `
                -ToolDef $Baseline.Tools.($tc.Key) `
                -HardwareProfile $HardwareProfile `
                -Status $Status `
                -OfflineKit $OfflineKit `
                -InstallPolicy $InstallPolicy `
                -UpgradeMode:$doUpgrade `
                -NonInteractive:$NonInteractive
            if ($res.Success) {
                $installed.Add($tc.Label)
                if ($res.RebootRequired) { $needsReboot = $true }
            }
            else {
                $errors.Add($res.Error)
            }
        }
    }

    Update-SessionPathFromRegistry

    if (-not $Status.HasDotnetEf) {
        $dotnetCmd = Get-Command 'dotnet' -ErrorAction SilentlyContinue
        $efVer = $Baseline.Tools.DotnetEf.CertifiedVersion
        if ($null -ne $dotnetCmd) {
            $efInstalledOffline = $false
            $efRejected = $false
            if ($null -ne $OfflineKit -and $OfflineKit.Found -and (-not [string]::IsNullOrWhiteSpace($OfflineKit.ToolsDir))) {
                $efNupkg = Join-Path $OfflineKit.ToolsDir "dotnet-ef.$efVer.nupkg"
                if (Test-Path -LiteralPath $efNupkg -PathType Leaf) {
                    $efOk = Test-OfflineKitFileIntegrity -OfflineKit $OfflineKit -FilePath $efNupkg -NonInteractive:$NonInteractive
                    if ($efOk) {
                        Write-Host "  -> Instalando dotnet-ef $efVer desde kit offline (origen aislado)..." -ForegroundColor Cyan
                        # AUD-05: Isolate installation to local kit directory via temporary NuGet.Config
                        $config = New-TemporaryFile
                        $efExit = 1
                        try {
                            $source = [System.Security.SecurityElement]::Escape($OfflineKit.ToolsDir)
                            $xml = '<configuration><packageSources><clear/><add key="OneITBKit" value="{0}"/></packageSources></configuration>' -f $source
                            Set-Content -LiteralPath $config.FullName -Value $xml -Encoding UTF8 -ErrorAction Stop

                            $toolArgs = @('--global', 'dotnet-ef', '--version', $efVer, '--configfile', $config.FullName)
                            & dotnet tool install @toolArgs | Out-Host
                            if ($LASTEXITCODE -ne 0) {
                                & dotnet tool update @toolArgs | Out-Host
                            }
                            $efExit = $LASTEXITCODE
                        }
                        finally {
                            Remove-Item -LiteralPath $config.FullName -Force -ErrorAction SilentlyContinue
                        }
                        if ($efExit -eq 0) {
                            $installed.Add("dotnet-ef $efVer")
                            $efInstalledOffline = $true
                            Update-SessionPathFromRegistry
                        }
                    }
                    else {
                        $efRejected = $true
                        $errors.Add("Instalacion cancelada o rechazada por verificacion de integridad para dotnet-ef.$efVer.nupkg.")
                    }
                }
            }

            if ((-not $efInstalledOffline) -and (-not $efRejected)) {
                if ($HardwareProfile.IsOnline) {
                    Write-Host "  -> Instalando herramienta global dotnet-ef $efVer..." -ForegroundColor Cyan
                    & dotnet tool install --global dotnet-ef --version $efVer | Out-Host
                    if ($LASTEXITCODE -ne 0) {
                        & dotnet tool update --global dotnet-ef --version $efVer | Out-Host
                    }
                    if ($LASTEXITCODE -eq 0) {
                        $installed.Add("dotnet-ef $efVer")
                        Update-SessionPathFromRegistry
                    }
                    else {
                        $errors.Add("No se pudo instalar dotnet-ef $efVer globalmente.")
                    }
                }
                else {
                    $errors.Add("Sin internet y falta tools\dotnet-ef.$efVer.nupkg en el kit offline.")
                }
            }
        }
    }

    if (-not $SkipDocker) {
        # RES-01: Check and repair WSL2 independently even if Docker Desktop is already installed
        if (-not $Status.HasWsl) {
            if (-not $HardwareProfile.IsOnline) {
                if ($null -ne $OfflineKit -and $OfflineKit.PSObject.Properties['WslInstallerPath'] -and $OfflineKit.WslInstallerPath) {
                    try {
                        $msi = $OfflineKit.WslInstallerPath
                        if (-not (Test-OfflineKitFileIntegrity -OfflineKit $OfflineKit -FilePath $msi -NonInteractive) -or
                            (Get-FileHash -LiteralPath $msi -Algorithm SHA256).Hash -ne $Baseline.Tools.Wsl.InstallerSha256) {
                            throw 'El MSI difiere del SHA-256 oficial de Microsoft.'
                        }
                        $quotedMsi = "'" + $msi.Replace("'", "''") + "'"
                        $errors.Add((@(
                            "WSL2 no esta habilitado. MSI oficial x64 verificado: $msi",
                            'En PowerShell como administrador, ejecute manualmente:',
                            'dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart',
                            'dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /all /norestart',
                            'Reinicie manualmente para aplicar las caracteristicas. Luego ejecute como administrador:',
                            "msiexec.exe /i $quotedMsi /norestart",
                            'Verifique wsl.exe --status y vuelva a abrir el instalador.'
                        ) -join [Environment]::NewLine))
                    }
                    catch { $errors.Add("WSL2 pendiente. Contingencia rechazada: $($_.Exception.Message)") }
                }
                else {
                    $errors.Add('WSL2 no esta habilitado. Falta el MSI x64 de Microsoft.WSL en installers\WSL. Prepare el kit en una PC con internet.')
                }
            }
            else {
                Write-Host '  -> Habilitando subsistema WSL2 (requerido por Docker Desktop en Windows)...' -ForegroundColor Cyan
                try {
                    $wslExe = Join-Path $env:SystemRoot 'System32\wsl.exe'
                    $wsl = Start-Process -FilePath $wslExe -Verb RunAs -Wait -PassThru -ErrorAction Stop `
                        -ArgumentList @('--install', '--no-distribution')
                    if ($wsl.ExitCode -in @(0, 3010)) {
                        $installed.Add('WSL2')
                        $needsReboot = $true
                    }
                    else {
                        $errors.Add("Fallo wsl.exe --install (codigo $($wsl.ExitCode)).")
                    }
                }
                catch {
                    $errors.Add("No se pudo iniciar la instalacion elevada de WSL2: $($_.Exception.Message)")
                }
            }
        }

        $doDockerUpgrade = ($InstallPolicy -eq 'LatestOnline' -and $Status.HasDockerInstalled -and ($UpgradeToolKeys -contains 'DockerDesktop'))
        if ((-not $Status.HasDockerInstalled) -or $doDockerUpgrade) {
            $res = Install-SingleToolByPolicy `
                -ToolDef $Baseline.Tools.DockerDesktop `
                -HardwareProfile $HardwareProfile `
                -Status $Status `
                -OfflineKit $OfflineKit `
                -InstallPolicy $InstallPolicy `
                -UpgradeMode:$doDockerUpgrade `
                -NonInteractive:$NonInteractive
            if ($res.Success) {
                $installed.Add('Docker Desktop')
                if (-not $Status.HasDockerInstalled -or $res.RebootRequired) {
                    $needsReboot = $true
                }
            }
            else {
                $errors.Add($res.Error)
            }
        }
    }

    Update-SessionPathFromRegistry

    return [pscustomobject]@{
        InstalledTools = $installed.ToArray()
        NeedsReboot    = $needsReboot
        Errors         = $errors.ToArray()
    }
}

Export-ModuleMember -Function @(
    'Update-SessionPathFromRegistry',
    'Invoke-SafeNativeCheck',
    'Invoke-WingetPackageInstall',
    'Test-NodeVersionSupported',
    'Get-DockerDesktopExecutablePath',
    'Get-WorkstationPrerequisites',
    'Install-MissingWorkstationTools'
)
