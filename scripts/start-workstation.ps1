#Requires -Version 5.1
[CmdletBinding()]
param()

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$officialRepository = 'https://github.com/fagdiaz/OneITB.git'
$officialBranch = 'release/2026-11-19-etapa-final-code-freeze'

Import-Module (Join-Path $PSScriptRoot 'workstation-setup\OfflineKit.psm1') -Scope Local

function Get-OneItbInstallPlan {
    param(
        [Parameter(Mandatory = $true)][string]$Directory,
        [Parameter(Mandatory = $true)][ValidateSet('Sync', 'Configure', 'Offline')][string]$Mode,
        [string]$OfflineKitPath = ''
    )

    $folder = Get-Item -LiteralPath $Directory
    if (-not $folder.PSIsContainer -or $folder.PSProvider.Name -ne 'FileSystem') {
        throw 'Elegí una carpeta del disco.'
    }

    $root = $folder.FullName
    $hasProject = Test-OneItbProject -Root $root
    $action = $Mode
    if ($Mode -eq 'Configure' -and -not $hasProject) {
        throw 'No se encontró OneITB23 en esa carpeta. Elegí la raíz del proyecto.'
    }

    if ($Mode -eq 'Offline') {
        if ([IO.File]::Exists((Join-Path $root '.oneitb-offline-extract.lock'))) {
            throw 'Hay una extracción offline en curso o interrumpida. Verificá la carpeta antes de continuar.'
        }
        if (-not $hasProject -and (Get-ChildItem -LiteralPath $root -Force | Select-Object -First 1)) {
            throw 'La carpeta contiene archivos y no es OneITB23. Elegí una carpeta vacía u otra copia del proyecto.'
        }
        $kit = Find-OneItbOfflineKit -RepositoryRoot $root -ExplicitPath $OfflineKitPath
        $kitError = 'Elegí la carpeta del kit offline generado con Preparar-Kit-Offline.cmd.'
        if (-not $kit.Found) {
            throw $kitError
        }
        if (-not [string]::IsNullOrWhiteSpace($OfflineKitPath)) {
            $selectedKit = Resolve-Path -LiteralPath $OfflineKitPath -ErrorAction SilentlyContinue
            if ($null -eq $selectedKit -or $selectedKit.Path -ne $kit.KitRoot) {
                throw $kitError
            }
        }

        if (-not $hasProject) {
            if (-not $kit.SourceArchivePath -or -not $kit.ChecksumsPath) {
                throw 'Para instalar en una carpeta vacía, el kit necesita repo\OneITB23-source.zip y SHA256SUMS.txt.'
            }
            $action = 'OfflineExtract'
        }
        return [pscustomobject]@{ Root = $root; Action = $action; OfflineKitPath = $kit.KitRoot; OfflineKit = $kit }
    }

    if ($Mode -eq 'Sync') {
        if (Test-Path -LiteralPath (Join-Path $root '.git')) {
            if (-not $hasProject) { throw 'El repositorio elegido no parece ser OneITB23.' }
            $action = 'Pull'
        }
        elseif ($hasProject) {
            throw 'La carpeta contiene OneITB23 sin historial Git. Elegí «Solo configurar» o una carpeta vacía para descargar.'
        }
        elseif (Get-ChildItem -LiteralPath $root -Force | Select-Object -First 1) {
            throw 'La carpeta contiene archivos. Elegí una carpeta vacía para descargar directamente ahí.'
        }
        else {
            $action = 'Clone'
        }
    }

    return [pscustomobject]@{ Root = $root; Action = $action }
}

function Get-OneItbInstallPreview {
    param([Parameter(Mandatory = $true)][pscustomobject]$Plan)

    $details = switch ($Plan.Action) {
        'Clone' { "Descargar el repositorio oficial de GitHub ($officialBranch) directamente en esta carpeta." }
        'Pull' {
            'Actualizar en esta carpeta la rama actual desde su rama remota vinculada. Git solo avanzará si puede conservar tu historial y si la carpeta está limpia.'
        }
        'Configure' { 'Verificar y configurar el proyecto de esta carpeta.' }
        'Offline' {
            'Verificar y configurar OneITB23 en modo offline.'
            "Kit offline: $($Plan.OfflineKitPath)"
            'Antes de continuar, asegurate de que WSL2 y Docker Desktop estén activos.'
        }
        'OfflineExtract' {
            'Verificar el SHA-256 y extraer OneITB23 en la carpeta vacía.'
            "Origen: $(Join-Path $Plan.OfflineKitPath 'repo\OneITB23-source.zip')"
            'Antes de continuar, asegurate de que WSL2 y Docker Desktop estén activos.'
        }
    }
    return @(
        $details
        ''
        'Así quedará la carpeta:'
        $Plan.Root
        if (([IO.Path]::GetPathRoot($Plan.Root)) -match '^[A-Za-z]:\\$' -and
            ([IO.DriveInfo]::new([IO.Path]::GetPathRoot($Plan.Root))).DriveType -eq [IO.DriveType]::Removable) {
            'Aviso: el proyecto está en una unidad removible. Elegí una carpeta del disco local para continuar después de reiniciar.'
        }
        '    API Graphql\'
        '    FrontEnd\'
        '    scripts\'
        '    docker-compose.yml'
        ''
        'Luego se configurará el entorno y se abrirá la aplicación web cuando esté lista.'
    ) -join [Environment]::NewLine
}

# Vista previa confirmada -> revalidar el destino y el kit -> ejecutar el instalador de la copia local.
function Invoke-OneItbOfflineInstall {
    param([Parameter(Mandatory = $true)][pscustomobject]$Plan)

    $current = Get-OneItbInstallPlan -Directory $Plan.Root -Mode Offline -OfflineKitPath $Plan.OfflineKitPath
    if ($current.Action -ne $Plan.Action) { throw 'La carpeta cambió después de la vista previa. Volvé a elegirla.' }
    if ($current.Action -eq 'OfflineExtract') {
        Expand-OneItbSourceArchive -OfflineKit $current.OfflineKit -DestinationPath $current.Root
    }
    $setup = Join-Path $current.Root 'scripts\setup-workstation.ps1'
    if (-not (Test-Path -LiteralPath $setup -PathType Leaf)) { throw 'Falta scripts\setup-workstation.ps1 en la carpeta de destino.' }
    & $setup -OneClick -OfflineMode -OfflineKitPath $current.OfflineKitPath -RepositoryRoot $current.Root
}

function Get-OneItbGit {
    $toolsDirectory = Join-Path $PSScriptRoot 'workstation-setup'
    Import-Module (Join-Path $toolsDirectory 'ToolChecks.psm1') -Force
    Update-SessionPathFromRegistry
    $git = Get-Command git.exe -ErrorAction SilentlyContinue
    if ($git) { return $git.Source }

    if (-not (Get-Command winget.exe -ErrorAction SilentlyContinue)) {
        throw 'Instalá Git para Windows o habilitá WinGet para poder descargar el proyecto.'
    }
    $baseline = Get-Content -LiteralPath (Join-Path $toolsDirectory 'baseline-versions.json') -Raw | ConvertFrom-Json
    $tool = $baseline.Tools.Git
    $result = Invoke-WingetPackageInstall -PackageId $tool.CertifiedWingetId -DisplayName $tool.DisplayName -Version $tool.CertifiedVersion
    if (-not $result.Success -or $result.RebootRequired) {
        throw 'Git todavía no está listo. Completá su instalación y volvé a abrir este instalador.'
    }
    Update-SessionPathFromRegistry
    $git = Get-Command git.exe -ErrorAction SilentlyContinue
    if (-not $git) { throw 'Git no está disponible en esta sesión. Volvé a abrir el instalador.' }
    return $git.Source
}

function Invoke-OneItbRepositorySync {
    param(
        [Parameter(Mandatory = $true)][pscustomobject]$Plan,
        [Parameter(Mandatory = $true)][string]$Git,
        [string]$CloneUrl = $officialRepository,
        [string]$CloneBranch = $officialBranch
    )

    # Recheck the destination just before writing. It may have changed since the preview.
    $current = Get-OneItbInstallPlan -Directory $Plan.Root -Mode Sync
    if ($current.Action -ne $Plan.Action) { throw 'La carpeta cambió después de la vista previa. Volvé a elegirla.' }
    if ($Plan.Action -eq 'Clone') {
        & $Git clone --branch $CloneBranch -- $CloneUrl $Plan.Root | Out-Host
        if ($LASTEXITCODE -ne 0) { throw 'Git no pudo descargar el proyecto en la carpeta elegida.' }
    }
    else {
        $top = & $Git -C $Plan.Root rev-parse --show-toplevel
        if ($LASTEXITCODE -ne 0 -or [IO.Path]::GetFullPath($top) -ne $Plan.Root) {
            throw 'La carpeta elegida no es la raíz del repositorio Git.'
        }
        $branch = & $Git -C $Plan.Root branch --show-current
        if ($LASTEXITCODE -ne 0 -or -not $branch) { throw 'Elegí una rama local antes de actualizar.' }
        $upstream = & $Git -C $Plan.Root rev-parse --abbrev-ref --symbolic-full-name '@{upstream}' 2>$null
        if ($LASTEXITCODE -ne 0 -or -not $upstream) { throw 'La rama actual necesita una rama remota vinculada para poder actualizarse.' }
        $changes = @(& $Git -C $Plan.Root --no-optional-locks status --porcelain --untracked-files=all)
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo comprobar el estado del repositorio.' }
        if ($changes.Count -gt 0) {
            throw 'Hay cambios locales. Podés guardarlos en Git o volver al menú y elegir «Solo configurar el entorno».'
        }
        foreach ($operation in @('MERGE_HEAD', 'CHERRY_PICK_HEAD', 'REVERT_HEAD', 'rebase-merge', 'rebase-apply', 'sequencer')) {
            $metadata = & $Git -C $Plan.Root rev-parse --path-format=absolute --git-path $operation
            if ($LASTEXITCODE -ne 0 -or (Test-Path -LiteralPath $metadata)) {
                throw 'Hay una operación de Git pendiente. Terminala antes de actualizar.'
            }
        }

        Write-Host "Actualizando $branch desde $upstream en $($Plan.Root)"
        & $Git -C $Plan.Root pull --ff-only --no-rebase --no-autostash | Out-Host
        if ($LASTEXITCODE -ne 0) { throw 'Git no pudo avanzar la rama sin cambios de historial. Revisá el mensaje de Git.' }
    }
    if (-not (Test-OneItbProject -Root $Plan.Root)) {
        throw 'La carpeta resultante no contiene los archivos esperados de OneITB23.'
    }
}

# The planning and Git functions can also be loaded for unattended checks.
if ($MyInvocation.InvocationName -eq '.') { return }

Import-Module (Join-Path $PSScriptRoot 'workstation-setup\StackProvisioner.psm1') -Force
Add-Type -AssemblyName System.Windows.Forms
[System.Windows.Forms.Application]::EnableVisualStyles()
$defaultFolder = Split-Path -Parent $PSScriptRoot
if (-not (Test-OneItbProject -Root $defaultFolder)) {
    $defaultFolder = [Environment]::GetFolderPath([Environment+SpecialFolder]::DesktopDirectory)
    if (-not $defaultFolder -or -not [IO.Directory]::Exists($defaultFolder)) { $defaultFolder = "$env:SystemDrive\" }
}

while ($true) {
    Write-Host ''
    Write-Host '  [1] Online - Descargar o actualizar OneITB23 con Git'
    Write-Host '  [2] Online - Configurar una copia existente'
    Write-Host '  [3] Offline - Instalar en una carpeta vacía o configurar una copia existente'
    Write-Host '  [0] Salir'
    $choice = Read-Host 'Elegí una opción'
    if ($choice -eq '0' -or $null -eq $choice) { exit 0 }
    if ($choice -notin @('1', '2', '3')) { continue }

    $mode = switch ($choice) {
        '1' { 'Sync' }
        '2' { 'Configure' }
        '3' { 'Offline' }
    }

    $picker = New-Object System.Windows.Forms.FolderBrowserDialog
    try {
        $picker.SelectedPath = $defaultFolder
        $picker.ShowNewFolderButton = $mode -in @('Sync', 'Offline')
        $picker.Description = if ($mode -eq 'Sync') {
            'Elegí la raíz exacta del repo a actualizar o una carpeta vacía para descargar.'
        }
        elseif ($mode -eq 'Offline') { 'Elegí o creá una carpeta vacía, o elegí una copia existente de OneITB23.' }
        else { 'Elegí la carpeta que contiene el proyecto OneITB23.' }
        if ($picker.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) { continue }
        $defaultFolder = $picker.SelectedPath
    }
    finally { $picker.Dispose() }

    try {
        if ($mode -eq 'Offline') {
            $detectedKit = Find-OneItbOfflineKit -RepositoryRoot $defaultFolder
            $kitPicker = New-Object System.Windows.Forms.FolderBrowserDialog
            try {
                $kitPicker.ShowNewFolderButton = $false
                $kitPicker.Description = 'Elegí la carpeta del kit offline generado con Preparar-Kit-Offline.cmd.'
                if ($detectedKit.Found) { $kitPicker.SelectedPath = $detectedKit.KitRoot }
                if ($kitPicker.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) { continue }
                $plan = Get-OneItbInstallPlan -Directory $defaultFolder -Mode Offline -OfflineKitPath $kitPicker.SelectedPath
            }
            finally { $kitPicker.Dispose() }
        }
        else {
            $plan = Get-OneItbInstallPlan -Directory $defaultFolder -Mode $mode
        }

        $confirmation = [System.Windows.Forms.MessageBox]::Show(
            (Get-OneItbInstallPreview -Plan $plan), 'OneITB23 - Vista previa',
            [System.Windows.Forms.MessageBoxButtons]::OKCancel, [System.Windows.Forms.MessageBoxIcon]::Information,
            [System.Windows.Forms.MessageBoxDefaultButton]::Button2)
        if ($confirmation -ne [System.Windows.Forms.DialogResult]::OK) { continue }
        Assert-OneItbPortsAvailable
        if ($mode -eq 'Sync') {
            $git = Get-OneItbGit
            Invoke-OneItbRepositorySync -Plan $plan -Git $git
        }
        elseif ($mode -eq 'Offline') {
            Invoke-OneItbOfflineInstall -Plan $plan
            exit $LASTEXITCODE
        }
    }
    catch {
        Write-Host ('  ' + $_.Exception.Message) -ForegroundColor Yellow
        continue
    }

    $setup = Join-Path $plan.Root 'scripts\setup-workstation.ps1'
    if (-not (Test-Path -LiteralPath $setup -PathType Leaf)) {
        $setup = Join-Path $PSScriptRoot 'setup-workstation.ps1'
    }
    & $setup -OneClick -RepositoryRoot $plan.Root
    exit $LASTEXITCODE
}
