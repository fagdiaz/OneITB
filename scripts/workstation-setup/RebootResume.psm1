#Requires -Version 5.1
Set-StrictMode -Version Latest

$script:RunOnceRegistryPath = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\RunOnce'
$script:RunOnceValueName = 'OneITB23_WorkstationSetupResume'

function Get-OneItbSetupStatePath {
    [CmdletBinding()]
    param()

    $base = if (-not [string]::IsNullOrWhiteSpace($env:LOCALAPPDATA)) {
        $env:LOCALAPPDATA
    }
    else {
        [System.IO.Path]::GetTempPath()
    }

    return (Join-Path (Join-Path $base 'OneITB23') 'setup-state.json')
}

function Assert-NoForbiddenKeysRecursive {
    param([object]$Node)

    if ($null -eq $Node -or $Node -is [string] -or $Node.GetType().IsPrimitive) { return }
    $forbiddenPattern = '(?i)(password|secret|token|jwt|connectionstring|apikey|credential)'
    if ($Node -is [System.Collections.IDictionary]) {
        foreach ($k in $Node.Keys) {
            if (([string]$k) -match $forbiddenPattern) {
                throw "Operacion bloqueada: no se permite persistir '$k' en setup-state.json."
            }
            Assert-NoForbiddenKeysRecursive -Node $Node[$k]
        }
    }
    elseif ($Node -is [System.Management.Automation.PSCustomObject]) {
        foreach ($p in $Node.PSObject.Properties) {
            if (([string]$p.Name) -match $forbiddenPattern) {
                throw "Operacion bloqueada: no se permite persistir '$($p.Name)' en setup-state.json."
            }
            Assert-NoForbiddenKeysRecursive -Node $p.Value
        }
    }
    elseif ($Node -is [System.Collections.IEnumerable]) {
        foreach ($item in $Node) {
            Assert-NoForbiddenKeysRecursive -Node $item
        }
    }
}

function Save-OneItbSetupState {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][hashtable]$State
    )

    Assert-NoForbiddenKeysRecursive -Node $State

    $statePath = Get-OneItbSetupStatePath
    $dir = Split-Path -Parent $statePath
    if (-not (Test-Path -LiteralPath $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }

    $State['UpdatedAt'] = (Get-Date).ToString('o')
    $json = $State | ConvertTo-Json -Depth 5
    $tempPath = "$statePath.tmp.$PID"
    [System.IO.File]::WriteAllText($tempPath, $json, [System.Text.UTF8Encoding]::new($false))
    Move-Item -LiteralPath $tempPath -Destination $statePath -Force
    return $statePath
}

function Get-ValidatedStringProperty {
    param([object]$Obj, [string]$Name)
    if ($null -eq $Obj) { return $null }
    $prop = $Obj.PSObject.Properties[$Name]
    if ($null -eq $prop -or $null -eq $prop.Value) { return $null }
    if (-not ($prop.Value -is [string]) -or [string]::IsNullOrWhiteSpace($prop.Value)) {
        throw "Valor string invalido para '$Name' en setup-state.json."
    }
    return $prop.Value
}

function Get-ValidatedBoolProperty {
    param([object]$Obj, [string]$Name, [bool]$DefaultValue = $false)
    if ($null -eq $Obj) { return $DefaultValue }
    $prop = $Obj.PSObject.Properties[$Name]
    if ($null -eq $prop -or $null -eq $prop.Value) { return $DefaultValue }
    if ($prop.Value -is [bool]) { return $prop.Value }
    throw "Valor booleano invalido para '$Name' en setup-state.json."
}

function Get-ValidatedNonNegativeIntProperty {
    param([object]$Obj, [string]$Name, [int]$DefaultValue = 0)
    if ($null -eq $Obj) { return $DefaultValue }
    $prop = $Obj.PSObject.Properties[$Name]
    if ($null -eq $prop -or $null -eq $prop.Value) { return $DefaultValue }
    if (($prop.Value -is [int] -or $prop.Value -is [long]) -and [long]$prop.Value -ge 0 -and [long]$prop.Value -le [int]::MaxValue) {
        return [int]$prop.Value
    }
    throw "Valor entero no negativo invalido para '$Name' en setup-state.json."
}

function Get-OneItbSetupState {
    [CmdletBinding()]
    param()

    $statePath = Get-OneItbSetupStatePath
    if (-not (Test-Path -LiteralPath $statePath)) {
        return $null
    }

    try {
        $raw = [System.IO.File]::ReadAllText($statePath, [System.Text.UTF8Encoding]::new($false))
        $parsed = $raw | ConvertFrom-Json
        if ($null -eq $parsed -or -not ($parsed -is [System.Management.Automation.PSCustomObject])) { return $null }

        $repoRootObj = Get-ValidatedStringProperty -Obj $parsed -Name 'RepositoryRoot'
        $nextStageObj = Get-ValidatedStringProperty -Obj $parsed -Name 'NextStage'
        if ($null -eq $repoRootObj -or $null -eq $nextStageObj) { return $null }

        $installedProp = $parsed.PSObject.Properties['InstalledBeforeReboot']
        $installedList = @()
        if ($null -ne $installedProp -and $null -ne $installedProp.Value) {
            if ($installedProp.Value -is [string]) {
                $installedList = @($installedProp.Value)
            }
            elseif ($installedProp.Value -is [System.Array]) {
                foreach ($item in $installedProp.Value) {
                    if (-not ($item -is [string])) {
                        throw 'Elemento invalido en InstalledBeforeReboot.'
                    }
                    $installedList += $item
                }
            }
            else {
                throw 'Tipo invalido para InstalledBeforeReboot.'
            }
        }

        $policyProp = $parsed.PSObject.Properties['InstallPolicy']
        $installPolicy = 'CertifiedOffline'
        if ($null -ne $policyProp -and $null -ne $policyProp.Value) {
            if (-not ($policyProp.Value -is [string]) -or ($policyProp.Value -notin @('CertifiedOffline', 'LatestOnline'))) {
                throw 'Valor invalido para InstallPolicy en setup-state.json.'
            }
            $installPolicy = $policyProp.Value
        }

        $kitProp = $parsed.PSObject.Properties['OfflineKitPath']
        $offlineKitPath = ''
        if ($null -ne $kitProp -and $null -ne $kitProp.Value) {
            if (-not ($kitProp.Value -is [string])) {
                throw 'Valor invalido para OfflineKitPath en setup-state.json.'
            }
            $offlineKitPath = $kitProp.Value
        }

        return [pscustomobject]@{
            RepositoryRoot        = $repoRootObj
            NextStage             = $nextStageObj
            PendingReboot         = Get-ValidatedBoolProperty -Obj $parsed -Name 'PendingReboot' -DefaultValue $false
            InstalledBeforeReboot = $installedList
            SkipDocker            = Get-ValidatedBoolProperty -Obj $parsed -Name 'SkipDocker' -DefaultValue $false
            SkipBuild             = Get-ValidatedBoolProperty -Obj $parsed -Name 'SkipBuild' -DefaultValue $false
            OfflineMode           = Get-ValidatedBoolProperty -Obj $parsed -Name 'OfflineMode' -DefaultValue $false
            StartApp              = Get-ValidatedBoolProperty -Obj $parsed -Name 'StartApp' -DefaultValue $false
            OneClick              = Get-ValidatedBoolProperty -Obj $parsed -Name 'OneClick' -DefaultValue $false
            InstallPolicy         = $installPolicy
            OfflineKitPath        = $offlineKitPath
            ResumeAttempts        = Get-ValidatedNonNegativeIntProperty -Obj $parsed -Name 'ResumeAttempts' -DefaultValue 0
        }
    }
    catch {
        return $null
    }
}

function Clear-OneItbSetupState {
    [CmdletBinding()]
    param()

    $statePath = Get-OneItbSetupStatePath
    if (Test-Path -LiteralPath $statePath) {
        Remove-Item -LiteralPath $statePath -Force -ErrorAction SilentlyContinue
    }
}

function Test-WindowsRebootPending {
    [CmdletBinding()]
    param()

    $rebootKeys = @(
        'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootPending',
        'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired'
    )

    foreach ($key in $rebootKeys) {
        try {
            if (Test-Path -LiteralPath $key) {
                return $true
            }
        }
        catch {
            # Non-admin read fallback
        }
    }

    return $false
}

function Test-SafeScriptPathForRunOnce {
    [CmdletBinding()]
    param([Parameter(Mandatory = $true)][string]$Path)

    if ([string]::IsNullOrWhiteSpace($Path)) { return $false }
    if ($Path -match '["`$;&|<>`\r\n]') { return $false }
    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) { return $false }
    return $true
}

function Register-OneItbResumeOnBoot {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$SetupScriptPath,
        [Parameter(Mandatory = $true)][string]$RepositoryRoot,
        [string]$NextStage = 'ConfigureProjectAndDeps',
        [string[]]$InstalledBeforeReboot = @(),
        [switch]$SkipDocker,
        [switch]$SkipBuild,
        [switch]$OfflineMode,
        [switch]$StartApp,
        [switch]$OneClick,
        [ValidateSet('CertifiedOffline', 'LatestOnline')][string]$InstallPolicy = 'CertifiedOffline',
        [string]$OfflineKitPath = '',
        [int]$ResumeAttempts = 0
    )

    $resolvedScript = (Resolve-Path -LiteralPath $SetupScriptPath).Path
    if (-not (Test-SafeScriptPathForRunOnce -Path $resolvedScript)) {
        throw "Ruta de script invalida o insegura para RunOnce: $resolvedScript"
    }

    Save-OneItbSetupState -State @{
        RepositoryRoot        = (Resolve-Path -LiteralPath $RepositoryRoot).Path
        NextStage             = $NextStage
        PendingReboot         = $true
        InstalledBeforeReboot = @($InstalledBeforeReboot)
        SkipDocker            = [bool]$SkipDocker
        SkipBuild             = [bool]$SkipBuild
        OfflineMode           = [bool]$OfflineMode
        StartApp              = [bool]$StartApp
        OneClick              = [bool]$OneClick
        InstallPolicy         = $InstallPolicy
        OfflineKitPath        = $OfflineKitPath
        ResumeAttempts        = $ResumeAttempts
    } | Out-Null

    if (-not (Test-Path -LiteralPath $script:RunOnceRegistryPath)) {
        New-Item -Path $script:RunOnceRegistryPath -Force | Out-Null
    }

    $psExe = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
    $command = "`"$psExe`" -NoLogo -NoProfile -NoExit -ExecutionPolicy Bypass -File `"$resolvedScript`" -Resume"

    Set-ItemProperty -Path $script:RunOnceRegistryPath -Name $script:RunOnceValueName -Value $command -Type String
    return $command
}

function Unregister-OneItbResumeOnBoot {
    [CmdletBinding()]
    param()

    if (Test-Path -LiteralPath $script:RunOnceRegistryPath) {
        $prop = Get-ItemProperty -Path $script:RunOnceRegistryPath -Name $script:RunOnceValueName -ErrorAction SilentlyContinue
        if ($null -ne $prop) {
            Remove-ItemProperty -Path $script:RunOnceRegistryPath -Name $script:RunOnceValueName -Force -ErrorAction SilentlyContinue
        }
    }
}

Export-ModuleMember -Function @(
    'Get-OneItbSetupStatePath',
    'Save-OneItbSetupState',
    'Get-OneItbSetupState',
    'Clear-OneItbSetupState',
    'Test-WindowsRebootPending',
    'Test-SafeScriptPathForRunOnce',
    'Register-OneItbResumeOnBoot',
    'Unregister-OneItbResumeOnBoot'
)
