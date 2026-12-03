#Requires -Version 5.1
Set-StrictMode -Version Latest

function New-RandomStrongSecret {
    [CmdletBinding()]
    param(
        [int]$ByteLength = 48,
        [switch]$SqlFriendly
    )

    $bytes = New-Object byte[] $ByteLength
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try {
        $rng.GetBytes($bytes)
    }
    finally {
        $rng.Dispose()
    }

    if ($SqlFriendly) {
        # Guarantees SQL Server complexity (upper, lower, digit, symbol) without shell/dotenv/connection-string breaking chars
        $hex = ([System.BitConverter]::ToString($bytes) -replace '-', '').Substring(0, 16)
        return "Itb!9$($hex)aZ"
    }

    return [Convert]::ToBase64String($bytes)
}

function ConvertFrom-SecureStringToPlain {
    [CmdletBinding()]
    param([Parameter(Mandatory = $true)][System.Security.SecureString]$Secure)

    $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($Secure)
    try {
        return [System.Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
    }
    finally {
        [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
    }
}

function Format-DotEnvValue {
    param([Parameter(Mandatory = $true)][string]$Value)

    # Escape '$' as '$$' so Docker Compose does not interpolate password substrings as variables
    $escaped = $Value.Replace('$', '$$')
    if ($escaped -match '[\s#"'']') {
        $escaped = '"' + $escaped.Replace('\', '\\').Replace('"', '\"') + '"'
    }
    return $escaped
}

function ConvertFrom-DotEnvValue {
    param([string]$Raw)

    if ([string]::IsNullOrEmpty($Raw)) { return '' }
    $v = $Raw.Trim()
    if ($v.Length -ge 2 -and $v.StartsWith('"') -and $v.EndsWith('"')) {
        $v = $v.Substring(1, $v.Length - 2).Replace('\"', '"').Replace('\\', '\')
    }
    return $v.Replace('$$', '$')
}

function Set-DotnetUserSecretsFromMap {
    param(
        [Parameter(Mandatory = $true)][string]$ProjectPath,
        [Parameter(Mandatory = $true)][hashtable]$SecretsMap
    )

    if ($SecretsMap.Count -eq 0) { return }

    # SEC-02: Pass secrets via UTF-8 stdin JSON so values never appear in process command-line arguments
    $jsonPayload = $SecretsMap | ConvertTo-Json -Compress
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = (Get-Command 'dotnet' -ErrorAction Stop).Source
    $psi.Arguments = "user-secrets set --project `"$ProjectPath`""
    $psi.UseShellExecute = $false
    $psi.RedirectStandardInput = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.StandardOutputEncoding = [System.Text.Encoding]::UTF8
    $psi.StandardErrorEncoding = [System.Text.Encoding]::UTF8

    $proc = New-Object System.Diagnostics.Process
    $proc.StartInfo = $psi
    try {
        [void]$proc.Start()
        $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
        $writer = New-Object System.IO.StreamWriter($proc.StandardInput.BaseStream, $utf8NoBom)
        $writer.Write($jsonPayload)
        $writer.Flush()
        $writer.Close()
        $stdout = $proc.StandardOutput.ReadToEnd()
        $stderr = $proc.StandardError.ReadToEnd()
        $proc.WaitForExit()
        if ($proc.ExitCode -ne 0) {
            throw "Fallo dotnet user-secrets set (codigo $($proc.ExitCode)): $($stderr.Trim())"
        }
    }
    finally {
        $proc.Dispose()
    }
}

function Initialize-LocalSecretsConfigured {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$RepositoryRoot,
        [Parameter(Mandatory = $true)][pscustomobject]$Status,
        [switch]$NonInteractive
    )

    $envExample = Join-Path $RepositoryRoot '.env.example'
    $envPath = Join-Path $RepositoryRoot '.env'
    $backendProj = Join-Path $RepositoryRoot 'API Graphql\OneITB\GraphQL.csproj'

    $saPassword = $null

    if (-not $Status.EnvConfigured) {
        if (-not (Test-Path -LiteralPath $envExample)) {
            throw "Falta la plantilla $envExample en el repositorio."
        }

        if ($NonInteractive) {
            $saPassword = New-RandomStrongSecret -ByteLength 16 -SqlFriendly
        }
        else {
            Write-Host ''
            Write-Host '  Configuracion local de contrasena SA para SQL Server Docker (.env ignorado por Git):' -ForegroundColor Cyan
            Write-Host '  Deje vacio y presione Enter para generar una contrasena aleatoria segura automaticamente.' -ForegroundColor DarkGray
            $secInput = Read-Host '  Contrasena SQL SA (oculta)' -AsSecureString
            $plainInput = ConvertFrom-SecureStringToPlain -Secure $secInput
            if ([string]::IsNullOrWhiteSpace($plainInput)) {
                $saPassword = New-RandomStrongSecret -ByteLength 16 -SqlFriendly
                Write-Host '  -> Contrasena SA generada automaticamente con entropia criptografica.' -ForegroundColor Green
            }
            else {
                $saPassword = $plainInput
            }
        }

        $serializedSa = Format-DotEnvValue -Value $saPassword
        $template = [System.IO.File]::ReadAllText($envExample, [System.Text.UTF8Encoding]::new($false))
        $updated = [regex]::Replace(
            $template,
            '(?m)^ONEITB_SQL_SA_PASSWORD=.*$',
            [System.Text.RegularExpressions.MatchEvaluator]{ param($m) "ONEITB_SQL_SA_PASSWORD=$serializedSa" }
        )
        [System.IO.File]::WriteAllText($envPath, $updated, [System.Text.UTF8Encoding]::new($false))
        Write-Host '  [OK] Archivo .env local creado/actualizado (protegido por .gitignore).' -ForegroundColor Green
    }
    elseif (Test-Path -LiteralPath $envPath) {
        $existingEnv = [System.IO.File]::ReadAllText($envPath, [System.Text.UTF8Encoding]::new($false))
        if ($existingEnv -match '(?m)^ONEITB_SQL_SA_PASSWORD=(.+)$') {
            $saPassword = ConvertFrom-DotEnvValue -Raw $Matches[1]
        }
    }

    if ($Status.MissingSecretKeys.Count -gt 0) {
        Write-Host '  -> Configurando dotnet user-secrets faltantes via stdin (sin exponer argumentos)...' -ForegroundColor Cyan
        $secretsToWrite = @{}

        if ($Status.MissingSecretKeys -contains 'ConnectionStrings:DefaultConnection') {
            if ([string]::IsNullOrWhiteSpace($saPassword)) {
                throw 'No se pudo derivar ONEITB_SQL_SA_PASSWORD desde .env para armar ConnectionStrings:DefaultConnection.'
            }
            # SEC-03: Use SqlConnectionStringBuilder so passwords with ';' or quotes are safely escaped
            $csb = New-Object System.Data.SqlClient.SqlConnectionStringBuilder
            $csb['Server'] = '127.0.0.1,1433'
            $csb['Database'] = 'OneItb'
            $csb['User Id'] = 'sa'
            $csb['Password'] = $saPassword
            $csb['TrustServerCertificate'] = $true
            $csb['Encrypt'] = $true
            $secretsToWrite['ConnectionStrings:DefaultConnection'] = $csb.ConnectionString
        }

        if ($Status.MissingSecretKeys -contains 'Jwt:Key') {
            $secretsToWrite['Jwt:Key'] = New-RandomStrongSecret -ByteLength 48
        }

        if ($Status.MissingSecretKeys -contains 'Seed:DemoPassword') {
            $demoPw = $null
            if ($NonInteractive) {
                $demoPw = New-RandomStrongSecret -ByteLength 16 -SqlFriendly
            }
            else {
                Write-Host '  Configuracion local de Seed:DemoPassword (contrasena de cuentas demo locales):' -ForegroundColor Cyan
                Write-Host '  Deje vacio y presione Enter para generar una contrasena aleatoria segura.' -ForegroundColor DarkGray
                $secDemo = Read-Host '  Contrasena demo local (oculta)' -AsSecureString
                $plainDemo = ConvertFrom-SecureStringToPlain -Secure $secDemo
                $demoPw = if ([string]::IsNullOrWhiteSpace($plainDemo)) {
                    New-RandomStrongSecret -ByteLength 16 -SqlFriendly
                }
                else {
                    $plainDemo
                }
            }
            $secretsToWrite['Seed:DemoPassword'] = $demoPw
        }

        Set-DotnetUserSecretsFromMap -ProjectPath $backendProj -SecretsMap $secretsToWrite
        Write-Host '  [OK] dotnet user-secrets locales inicializados (fuera del repositorio).' -ForegroundColor Green
    }
}

function Restore-ProjectDependencies {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$RepositoryRoot,
        [Parameter(Mandatory = $true)][pscustomobject]$HardwareProfile,
        [Parameter(Mandatory = $true)][pscustomobject]$Status,
        [pscustomobject]$OfflineKit = $null,
        [ValidateSet('CertifiedOffline', 'LatestOnline')][string]$InstallPolicy = 'CertifiedOffline'
    )

    $backendProj = Join-Path $RepositoryRoot 'API Graphql\OneITB\GraphQL.csproj'
    $feDir = Join-Path $RepositoryRoot 'FrontEnd\OneItb-FE'
    $certTrusted = [bool]$Status.HasTrustedCert

    # 1. HTTPS development certificate
    if (-not $certTrusted) {
        Write-Host '  -> Verificando y confiando certificado HTTPS local de .NET...' -ForegroundColor Cyan
        & dotnet dev-certs https --trust 2>&1 | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
        if ($LASTEXITCODE -eq 0) {
            $certTrusted = $true
        }
        else {
            Write-Host '  [WARN] No se pudo confiar el certificado HTTPS automaticamente (puede aceptarlo manualmente en el navegador).' -ForegroundColor Yellow
        }
    }

    # 2. Backend NuGet restore (Offline-First with OfflineKit cache support)
    $kitNuget = if ($null -ne $OfflineKit -and $OfflineKit.Found -and (-not [string]::IsNullOrWhiteSpace($OfflineKit.NugetCacheDir))) { $OfflineKit.NugetCacheDir } else { '' }
    $localNuget = Join-Path $env:USERPROFILE '.nuget\packages'
    $backendRestored = $false

    if (-not [string]::IsNullOrWhiteSpace($kitNuget) -and ((-not $HardwareProfile.IsOnline) -or $InstallPolicy -eq 'CertifiedOffline')) {
        Write-Host "  -> Restaurando backend desde cache precargado del kit offline ($kitNuget)..." -ForegroundColor Cyan
        $restoreArgs = @('restore', $backendProj, '--source', $kitNuget, '--ignore-failed-sources')
        if ($HardwareProfile.DotnetDisableParallelRestore) { $restoreArgs += '--disable-parallel' }
        & dotnet @restoreArgs 2>&1 | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
        if ($LASTEXITCODE -eq 0) {
            $backendRestored = $true
        }
        elseif (-not $HardwareProfile.IsOnline) {
            throw 'Fallo restore offline de NuGet desde el kit precargado (faltan paquetes en nuget-cache).'
        }
        else {
            Write-Host '  [WARN] El kit offline no cubrio todos los paquetes NuGet; completando desde internet...' -ForegroundColor Yellow
        }
    }

    if (-not $backendRestored) {
        if ($HardwareProfile.IsOnline) {
            $restoreArgs = @('restore', $backendProj)
            if ($HardwareProfile.DotnetDisableParallelRestore) { $restoreArgs += '--disable-parallel' }
            Write-Host ("  -> Ejecutando dotnet $($restoreArgs -join ' ')...") -ForegroundColor Cyan
            & dotnet @restoreArgs 2>&1 | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
            if ($LASTEXITCODE -ne 0) {
                throw 'Fallo dotnet restore del backend.'
            }
        }
        elseif ($Status.HasBackendRestore) {
            Write-Host '  [OK] Cache NuGet del backend ya presente (modo offline).' -ForegroundColor Green
        }
        else {
            if (-not (Test-Path -LiteralPath $localNuget)) {
                throw 'Sin conexion a internet y sin cache local de NuGet. Prepare un kit offline con scripts\Preparar-Kit-Offline.cmd o conecte internet una vez.'
            }
            Write-Host '  -> Modo offline: restaurando backend desde cache local de NuGet...' -ForegroundColor Cyan
            $restoreArgs = @('restore', $backendProj, '--source', $localNuget, '--ignore-failed-sources')
            if ($HardwareProfile.DotnetDisableParallelRestore) { $restoreArgs += '--disable-parallel' }
            & dotnet @restoreArgs 2>&1 | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
            if ($LASTEXITCODE -ne 0) {
                throw 'Fallo restore offline de NuGet (faltan paquetes en cache local).'
            }
        }
    }

    # 3. Frontend npm ci (adaptive maxsockets & OfflineKit cache support)
    $kitNpm = if ($null -ne $OfflineKit -and $OfflineKit.Found -and (-not [string]::IsNullOrWhiteSpace($OfflineKit.NpmCacheDir))) { $OfflineKit.NpmCacheDir } else { '' }
    if ($Status.HasNodeModules -and (-not $HardwareProfile.IsOnline)) {
        Write-Host '  [OK] node_modules ya presente en FrontEnd/OneItb-FE (modo offline).' -ForegroundColor Green
    }
    else {
        Push-Location $feDir
        try {
            $npmArgs = @('ci', "--maxsockets=$($HardwareProfile.NpmMaxSockets)", '--no-audit', '--no-fund')
            if (-not [string]::IsNullOrWhiteSpace($kitNpm)) {
                $npmArgs += @('--cache', $kitNpm, '--prefer-offline')
                Write-Host "  -> Instalando dependencias Frontend usando cache precargado del kit ($kitNpm)..." -ForegroundColor Cyan
            }
            if (-not $HardwareProfile.IsOnline) {
                $npmArgs += '--offline'
                if ([string]::IsNullOrWhiteSpace($kitNpm)) {
                    Write-Host '  -> Modo offline: intentando npm ci --offline desde cache local de npm...' -ForegroundColor Cyan
                }
            }
            elseif ([string]::IsNullOrWhiteSpace($kitNpm)) {
                Write-Host "  -> Instalando dependencias Frontend (npm ci --maxsockets=$($HardwareProfile.NpmMaxSockets))..." -ForegroundColor Cyan
            }
            & npm.cmd @npmArgs 2>&1 | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
            if ($LASTEXITCODE -ne 0) {
                throw 'Fallo npm ci en FrontEnd/OneItb-FE. Si esta sin internet, prepare el kit con scripts\Preparar-Kit-Offline.cmd.'
            }
        }
        finally {
            Pop-Location
        }
    }

    return [pscustomobject]@{
        CertTrusted = $certTrusted
    }
}

function Start-DockerAndDatabase {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$RepositoryRoot,
        [Parameter(Mandatory = $true)][pscustomobject]$HardwareProfile,
        [string]$DockerDesktopPath = '',
        [pscustomobject]$OfflineKit = $null,
        [pscustomobject]$Baseline = $null,
        [ValidateSet('CertifiedOffline', 'LatestOnline')][string]$InstallPolicy = 'CertifiedOffline',
        [switch]$NonInteractive,
        [int]$DockerWaitSeconds = 120,
        [int]$SqlWaitSeconds = 180
    )

    # 1. Ensure Docker Engine is running
    $engineReady = $false
    & docker info *> $null
    if ($LASTEXITCODE -eq 0) {
        $engineReady = $true
    }
    else {
        if (-not [string]::IsNullOrWhiteSpace($DockerDesktopPath) -and (Test-Path -LiteralPath $DockerDesktopPath)) {
            Write-Host '  -> Iniciando Docker Desktop en segundo plano y esperando al motor...' -ForegroundColor Cyan
            Start-Process -FilePath $DockerDesktopPath | Out-Null
        }
        else {
            Write-Host '  -> Esperando que el motor Docker responda...' -ForegroundColor Cyan
        }

        $elapsed = 0
        while ($elapsed -lt $DockerWaitSeconds) {
            Start-Sleep -Seconds 3
            $elapsed += 3
            Write-Progress -Activity 'Iniciando Docker Engine' -Status "Esperando respuesta ($elapsed/$DockerWaitSeconds s)..." -PercentComplete ([Math]::Min(100, [int](($elapsed * 100) / $DockerWaitSeconds)))
            & docker info *> $null
            if ($LASTEXITCODE -eq 0) {
                $engineReady = $true
                break
            }
        }
        Write-Progress -Activity 'Iniciando Docker Engine' -Completed
    }

    if (-not $engineReady) {
        throw "Docker Engine no respondio dentro de $DockerWaitSeconds segundos. Abra Docker Desktop manualmente y reintente con -Resume."
    }

    # 2. Load prepackaged SQL Server 2022 Docker image from OfflineKit if not already present locally
    $sqlImage = if ($null -ne $Baseline -and (-not [string]::IsNullOrWhiteSpace($Baseline.SqlDockerImage))) { $Baseline.SqlDockerImage } else { 'mcr.microsoft.com/mssql/server:2022-latest' }
    & docker image inspect $sqlImage *> $null
    $hasLocalSqlImage = ($LASTEXITCODE -eq 0)
    if (-not $hasLocalSqlImage -and $null -ne $OfflineKit -and $OfflineKit.Found -and (-not [string]::IsNullOrWhiteSpace($OfflineKit.DockerSqlTarPath))) {
        $tarVerified = Test-OfflineKitFileIntegrity -OfflineKit $OfflineKit -FilePath $OfflineKit.DockerSqlTarPath -NonInteractive:$NonInteractive
        if (-not $tarVerified) {
            throw 'Carga de imagen Docker cancelada o rechazada por verificacion de integridad.'
        }
        Write-Host "  -> Cargando imagen SQL Server 2022 desde kit offline ($($OfflineKit.DockerSqlTarPath))..." -ForegroundColor Cyan
        & docker load -i $OfflineKit.DockerSqlTarPath 2>&1 | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
        if ($LASTEXITCODE -ne 0) {
            throw "Fallo docker load desde '$($OfflineKit.DockerSqlTarPath)' (codigo $LASTEXITCODE)."
        }
        $hasLocalSqlImage = $true
    }

    # 3. Start SQL Server 2022 container (offline-aware: --pull never when offline or local certified image already loaded)
    Push-Location $RepositoryRoot
    try {
        if ((-not $HardwareProfile.IsOnline) -or ($InstallPolicy -eq 'CertifiedOffline' -and $hasLocalSqlImage)) {
            Write-Host '  -> Levantando SQL Server 2022 con imagen local (docker compose up -d --pull never)...' -ForegroundColor Cyan
            & docker compose up -d --pull never 2>&1 | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
        }
        else {
            Write-Host '  -> Levantando contenedor SQL Server 2022 (docker compose up -d)...' -ForegroundColor Cyan
            & docker compose up -d 2>&1 | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
        }
        if ($LASTEXITCODE -ne 0) {
            throw 'Fallo docker compose up -d. Verifique .env, puerto 1433 libre e imagen local mcr.microsoft.com/mssql/server:2022-latest.'
        }
    }
    finally {
        Pop-Location
    }

    # 3. Wait for oneitb23-sql healthcheck == healthy
    $sqlHealthy = $false
    $elapsed = 0
    while ($elapsed -lt $SqlWaitSeconds) {
        $health = (& docker inspect --format='{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' oneitb23-sql 2>$null)
        if ($health -eq 'healthy') {
            $sqlHealthy = $true
            break
        }
        Start-Sleep -Seconds 3
        $elapsed += 3
        Write-Progress -Activity 'Esperando SQL Server 2022 (oneitb23-sql)' -Status "Estado: $health ($elapsed/$SqlWaitSeconds s)..." -PercentComplete ([Math]::Min(100, [int](($elapsed * 100) / $SqlWaitSeconds)))
    }
    Write-Progress -Activity 'Esperando SQL Server 2022 (oneitb23-sql)' -Completed

    if (-not $sqlHealthy) {
        throw "El contenedor oneitb23-sql no alcanzo estado healthy en $SqlWaitSeconds segundos."
    }
    Write-Host '  [OK] SQL Server 2022 (oneitb23-sql) activo y saludable en 127.0.0.1:1433.' -ForegroundColor Green

    # 4. Build Debug with bounded CPU count first so dotnet ef uses --no-build (HW-01 & OFF-01)
    $dataProj = Join-Path $RepositoryRoot 'API Graphql\Data\Data.csproj'
    $startupProj = Join-Path $RepositoryRoot 'API Graphql\OneITB\GraphQL.csproj'
    Write-Host "  -> Compilando artefacto de migraciones (-m:$($HardwareProfile.DotnetMaxCpuCount))..." -ForegroundColor Cyan
    & dotnet build $startupProj --no-restore "-m:$($HardwareProfile.DotnetMaxCpuCount)"
    if ($LASTEXITCODE -ne 0) {
        throw 'Fallo la compilacion previa a migraciones EF Core.'
    }

    Write-Host '  -> Aplicando migraciones EF Core (dotnet ef database update --no-build)...' -ForegroundColor Cyan
    & dotnet ef database update --no-build --project $dataProj --startup-project $startupProj
    if ($LASTEXITCODE -ne 0) {
        throw 'Fallo dotnet ef database update. Verifique ConnectionStrings:DefaultConnection en dotnet user-secrets.'
    }
    Write-Host '  [OK] Esquema de base de datos sincronizado (38 migraciones EF Core).' -ForegroundColor Green
}

function Invoke-FinalVerificationBuild {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$RepositoryRoot,
        [Parameter(Mandatory = $true)][pscustomobject]$HardwareProfile
    )

    $backendProj = Join-Path $RepositoryRoot 'API Graphql\OneITB\GraphQL.csproj'
    $feDir = Join-Path $RepositoryRoot 'FrontEnd\OneItb-FE'

    Write-Host "  -> Compilando Backend .NET 8 Release (-m:$($HardwareProfile.DotnetMaxCpuCount))..." -ForegroundColor Cyan
    & dotnet build $backendProj -c Release --no-restore "-m:$($HardwareProfile.DotnetMaxCpuCount)"
    if ($LASTEXITCODE -ne 0) {
        throw 'Fallo la compilacion del Backend (.NET 8 Release).'
    }

    Write-Host '  -> Compilando Frontend React 18 / Vite...' -ForegroundColor Cyan
    Push-Location $feDir
    try {
        & npm.cmd run build
        if ($LASTEXITCODE -ne 0) {
            throw 'Fallo la compilacion del Frontend (vite build).'
        }
    }
    finally {
        Pop-Location
    }

    Write-Host '  [OK] Compilacion dual-stack (Backend .NET 8 + Frontend Vite) completada en verde.' -ForegroundColor Green
}

function Wait-LocalHttpReady {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$Url,
        [int]$TimeoutSeconds = 90
    )

    # PS-01 & QA-01: Compatible with Windows PowerShell 5.1 (.NET Framework) and requires HTTP 2xx
    $uri = [Uri]$Url
    $elapsed = 0
    while ($elapsed -lt $TimeoutSeconds) {
        $resp = $null
        try {
            $req = [System.Net.HttpWebRequest]::Create($uri)
            $req.Method = 'GET'
            $req.Timeout = 3000
            $req.ReadWriteTimeout = 3000
            if ($uri.Scheme -eq 'https' -and $uri.IsLoopback) {
                $req.ServerCertificateValidationCallback = {
                    param($sender, $cert, $chain, $sslPolicyErrors)
                    return $true
                }
            }
            $resp = [System.Net.HttpWebResponse]$req.GetResponse()
            $code = [int]$resp.StatusCode
            if ($code -ge 200 -and $code -lt 300) {
                return $true
            }
        }
        catch {
            # Keep polling until service is ready with 2xx
        }
        finally {
            if ($null -ne $resp) { $resp.Dispose() }
        }
        Start-Sleep -Seconds 2
        $elapsed += 2
    }

    return $false
}

function Start-FullApplicationStack {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string]$RepositoryRoot,
        [Parameter(Mandatory = $true)][pscustomobject]$HardwareProfile
    )

    $backendDir = Join-Path $RepositoryRoot 'API Graphql\OneITB'
    $feDir = Join-Path $RepositoryRoot 'FrontEnd\OneItb-FE'
    $psExe = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'

    Write-Host ''
    Write-Host '  Iniciando stack completo de forma escalonada (SQL -> Backend API -> Frontend Web)...' -ForegroundColor Cyan

    # SEC-01, OFF-01 & HW-01: Guarantee prebuilt artifact with bounded CPU count & --no-restore before launching
    $backendProj = Join-Path $backendDir 'GraphQL.csproj'
    $releaseDll = Join-Path $backendDir 'bin\Release\net8.0\GraphQL.dll'
    $debugDll = Join-Path $backendDir 'bin\Debug\net8.0\GraphQL.dll'

    $beRunCmd = $null
    if (Test-Path -LiteralPath $releaseDll) {
        $beRunCmd = '$Host.UI.RawUI.WindowTitle = ''OneITB23 Backend API (.NET 8)''; dotnet run -c Release --no-build --launch-profile OneITB'
    }
    elseif (Test-Path -LiteralPath $debugDll) {
        $beRunCmd = '$Host.UI.RawUI.WindowTitle = ''OneITB23 Backend API (.NET 8)''; dotnet run --no-build --launch-profile OneITB'
    }
    else {
        Write-Host "  -> Preparando binario Backend con CPU acotado (-m:$($HardwareProfile.DotnetMaxCpuCount), --no-restore)..." -ForegroundColor Cyan
        & dotnet build $backendProj -c Release --no-restore "-m:$($HardwareProfile.DotnetMaxCpuCount)" 2>&1 | ForEach-Object {
            Write-Host "    $_" -ForegroundColor DarkGray
        }
        if ($LASTEXITCODE -ne 0) {
            throw 'No se pudo compilar el Backend antes del arranque (--no-restore).'
        }
        $beRunCmd = '$Host.UI.RawUI.WindowTitle = ''OneITB23 Backend API (.NET 8)''; dotnet run -c Release --no-build --launch-profile OneITB'
    }

    Start-Process -FilePath $psExe -WorkingDirectory $backendDir -ArgumentList @('-NoLogo', '-NoExit', '-Command', $beRunCmd) | Out-Null

    Write-Host '  -> Esperando que el Backend API responda HTTP 200 en https://localhost:44397/health/live ...' -ForegroundColor Cyan
    $beReady = Wait-LocalHttpReady -Url 'https://localhost:44397/health/live' -TimeoutSeconds 90
    if ($beReady) {
        Write-Host '  [OK] Backend API activo en https://localhost:44397/graphql' -ForegroundColor Green
    }
    else {
        Write-Host '  [FAIL] El Backend no respondio HTTP 200 a tiempo; revise la ventana "OneITB23 Backend API".' -ForegroundColor Red
    }

    Start-Sleep -Milliseconds $HardwareProfile.StartupStaggerMs

    $feRunCmd = '$Host.UI.RawUI.WindowTitle = ''OneITB23 Frontend Web (React + Vite)''; npm.cmd run dev'
    Start-Process -FilePath $psExe -WorkingDirectory $feDir -ArgumentList @('-NoLogo', '-NoExit', '-Command', $feRunCmd) | Out-Null

    Write-Host '  -> Esperando que el Frontend responda HTTP 200 en http://localhost:5173 ...' -ForegroundColor Cyan
    $feReady = Wait-LocalHttpReady -Url 'http://localhost:5173' -TimeoutSeconds 60
    if ($feReady) {
        Write-Host '  [OK] Frontend Web activo en http://localhost:5173' -ForegroundColor Green
        Start-Process 'http://localhost:5173' | Out-Null
    }
    else {
        Write-Host '  [FAIL] El Frontend no respondio HTTP 200 a tiempo; revise la ventana "OneITB23 Frontend Web".' -ForegroundColor Red
    }

    $allReady = ($beReady -and $feReady)
    Write-Host ''
    if ($allReady) {
        Write-Host '========================================================================' -ForegroundColor Green
        Write-Host '  OneITB23 en ejecucion:' -ForegroundColor White
        Write-Host '    - Aplicacion Web : http://localhost:5173' -ForegroundColor Cyan
        Write-Host '    - API GraphQL    : https://localhost:44397/graphql' -ForegroundColor Cyan
        Write-Host '    - SQL Server     : 127.0.0.1:1433 (contenedor oneitb23-sql)' -ForegroundColor Cyan
        Write-Host '  Para detener el sistema, cierre las dos ventanas de consola abiertas.' -ForegroundColor DarkGray
        Write-Host '========================================================================' -ForegroundColor Green
    }
    else {
        Write-Host '========================================================================' -ForegroundColor Yellow
        Write-Host '  ARRANQUE PARCIAL O INCOMPLETO - REVISE LAS VENTANAS DE CONSOLA' -ForegroundColor Yellow
        Write-Host ("    - Backend API (44397)  : " + $(if ($beReady) { 'OK' } else { 'NO RESPONDIO 200' })) -ForegroundColor Gray
        Write-Host ("    - Frontend Web (5173)  : " + $(if ($feReady) { 'OK' } else { 'NO RESPONDIO 200' })) -ForegroundColor Gray
        Write-Host '========================================================================' -ForegroundColor Yellow
    }

    return [pscustomobject]@{
        BackendReady  = $beReady
        FrontendReady = $feReady
        AllReady      = $allReady
    }
}

Export-ModuleMember -Function @(
    'New-RandomStrongSecret',
    'Format-DotEnvValue',
    'ConvertFrom-DotEnvValue',
    'Initialize-LocalSecretsConfigured',
    'Restore-ProjectDependencies',
    'Start-DockerAndDatabase',
    'Invoke-FinalVerificationBuild',
    'Wait-LocalHttpReady',
    'Start-FullApplicationStack'
)
