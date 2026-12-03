#Requires -Version 5.1
Set-StrictMode -Version Latest

function Test-InternetConnectivity {
    [CmdletBinding()]
    param(
        [int]$TimeoutMs = 2500
    )

    $endpoints = @(
        @{ Host = 'api.nuget.org'; Port = 443 },
        @{ Host = 'registry.npmjs.org'; Port = 443 }
    )

    foreach ($ep in $endpoints) {
        $client = $null
        try {
            $client = New-Object System.Net.Sockets.TcpClient
            $async = $client.BeginConnect($ep.Host, $ep.Port, $null, $null)
            if ($async.AsyncWaitHandle.WaitOne($TimeoutMs, $false) -and $client.Connected) {
                $client.EndConnect($async)
                return $true
            }
        }
        catch {
            # Continue to next probe
        }
        finally {
            if ($null -ne $client) { $client.Dispose() }
        }
    }

    return $false
}

function Get-WorkstationHardwareProfile {
    [CmdletBinding()]
    param(
        [string]$RepositoryRoot = (Get-Location).Path,
        [switch]$ForceOffline
    )

    $cpuCores = [Environment]::ProcessorCount
    $totalRamGb = 8.0
    $freeDiskGb = 0.0

    try {
        $cs = Get-CimInstance -ClassName Win32_ComputerSystem -ErrorAction Stop
        if ($cs.TotalPhysicalMemory -gt 0) {
            $totalRamGb = [Math]::Round($cs.TotalPhysicalMemory / 1GB, 1)
        }
    }
    catch {
        $totalRamGb = 8.0
    }

    try {
        $driveRoot = [System.IO.Path]::GetPathRoot((Resolve-Path -LiteralPath $RepositoryRoot).Path)
        $driveName = $driveRoot.TrimEnd('\').TrimEnd(':')
        $psDrive = Get-PSDrive -Name $driveName -ErrorAction Stop
        $freeDiskGb = [Math]::Round($psDrive.Free / 1GB, 1)
    }
    catch {
        $freeDiskGb = 0.0
    }

    $isOnline = if ($ForceOffline) { $false } else { Test-InternetConnectivity }

    # Classify hardware tier to exploit PC capabilities without saturating CPU/RAM
    if ($totalRamGb -lt 10.0 -or $cpuCores -le 4) {
        $tier = 'LowResource'
        $dotnetMaxCpu = [Math]::Max(1, [Math]::Min(2, $cpuCores))
        $disableParallelRestore = $true
        $npmMaxSockets = 4
        $staggerMs = 2500
        $wslMemoryGb = 2
        $tierLabel = 'Conservador (protege equipos con RAM/CPU acotados)'
    }
    elseif ($totalRamGb -lt 18.0 -or $cpuCores -le 8) {
        $tier = 'Standard'
        $dotnetMaxCpu = [Math]::Max(1, [Math]::Min(4, $cpuCores))
        $disableParallelRestore = $false
        $npmMaxSockets = 6
        $staggerMs = 1200
        $wslMemoryGb = 4
        $tierLabel = 'Balanceado (paralelismo controlado)'
    }
    else {
        $tier = 'High'
        $dotnetMaxCpu = [Math]::Max(1, [Math]::Min(8, $cpuCores))
        $disableParallelRestore = $false
        $npmMaxSockets = 10
        $staggerMs = 500
        $wslMemoryGb = 6
        $tierLabel = 'Alto rendimiento (paralelismo optimizado)'
    }

    return [pscustomobject]@{
        CpuCores                     = $cpuCores
        TotalRamGb                   = $totalRamGb
        FreeDiskGb                   = $freeDiskGb
        IsOnline                     = $isOnline
        Tier                         = $tier
        TierLabel                    = $tierLabel
        DotnetMaxCpuCount            = $dotnetMaxCpu
        DotnetDisableParallelRestore = $disableParallelRestore
        NpmMaxSockets                = $npmMaxSockets
        StartupStaggerMs             = $staggerMs
        RecommendedWslMemoryGb       = $wslMemoryGb
        DiskWarning                  = ($freeDiskGb -gt 0 -and $freeDiskGb -lt 10.0)
    }
}

function Write-SetupBanner {
    [CmdletBinding()]
    param(
        [string]$Title = 'Instalador y Verificador de Entorno OneITB23',
        [string]$Subtitle = 'ISFT N.º 197 · .NET 8 GraphQL + React 18 + SQL Server 2022'
    )

    Write-Host ''
    Write-Host '========================================================================' -ForegroundColor Cyan
    Write-Host "  $Title" -ForegroundColor White
    Write-Host "  $Subtitle" -ForegroundColor DarkCyan
    Write-Host '========================================================================' -ForegroundColor Cyan
}

function Write-StageHeader {
    [CmdletBinding()]
    param(
        [int]$Step,
        [int]$Total,
        [string]$Title
    )

    Write-Host ''
    Write-Host ("[{0}/{1}] {2}" -f $Step, $Total, $Title) -ForegroundColor Yellow
    Write-Host ('-' * 72) -ForegroundColor DarkGray
}

function Write-StatusLine {
    [CmdletBinding()]
    param(
        [ValidateSet('OK', 'WARN', 'MISS', 'INFO', 'FAIL')]
        [string]$Level,
        [string]$Label,
        [string]$Detail
    )

    $color = switch ($Level) {
        'OK'   { 'Green' }
        'WARN' { 'Yellow' }
        'MISS' { 'Red' }
        'FAIL' { 'Red' }
        default { 'Cyan' }
    }

    $tag = ('[{0,-4}]' -f $Level)
    Write-Host -NoNewline "  $tag " -ForegroundColor $color
    Write-Host -NoNewline ("{0,-28} " -f $Label) -ForegroundColor White
    Write-Host $Detail -ForegroundColor Gray
}

function Read-YesNoPrompt {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$Question,
        [bool]$DefaultYes = $true,
        [switch]$NonInteractive
    )

    if ($NonInteractive) {
        return $DefaultYes
    }

    $hint = if ($DefaultYes) { '[S/n]' } else { '[s/N]' }
    while ($true) {
        $answer = Read-Host "$Question $hint"
        if ([string]::IsNullOrWhiteSpace($answer)) {
            return $DefaultYes
        }
        $norm = $answer.Trim().ToLowerInvariant()
        if ($norm -in @('s', 'si', 'sí', 'y', 'yes')) { return $true }
        if ($norm -in @('n', 'no')) { return $false }
        Write-Host '  Respuesta invalida. Ingrese S (Si) o N (No).' -ForegroundColor Yellow
    }
}

Export-ModuleMember -Function @(
    'Test-InternetConnectivity',
    'Get-WorkstationHardwareProfile',
    'Write-SetupBanner',
    'Write-StageHeader',
    'Write-StatusLine',
    'Read-YesNoPrompt'
)
