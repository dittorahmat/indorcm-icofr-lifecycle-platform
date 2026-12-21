<#
.SYNOPSIS
    Creates a new git worktree with branch and links node_modules automatically.
.EXAMPLE
    .\scripts\worktree-new.ps1 -Branch "perf/my-feature" -Path "..\my-worktree"
#>
param(
    [Parameter(Mandatory=$true)]
    [string]$Branch,
    [Parameter(Mandatory=$false)]
    [string]$Path,
    [Parameter(Mandatory=$false)]
    [ValidateSet(1, 2, 3)]
    [int]$Slot,
    [Alias('BaseBranch')]
    [string]$Base = "HEAD"
)

$ErrorActionPreference = "Stop"

# Pre-flight check: ensure at least 1.5 GB of free disk space before checkout
$drive = (Get-Item (Get-Location)).PSDrive
$freeBytes = if ($drive -and $drive.Free) { $drive.Free } else {
    try { [System.IO.DriveInfo]::new($drive.Name).AvailableFreeSpace } catch { $null }
}
if ($freeBytes -ne $null -and $freeBytes -lt 1.5GB) {
    $freeMb = [math]::Round($freeBytes / 1MB, 2)
    throw "Pre-flight failed: Insufficient disk space on drive $($drive.Name): ($freeMb MB free). At least 1.5 GB required to create a new worktree safely."
}

if (-not $Path) {
    if ($Slot) {
        $Path = "..\icofr$Slot"
    } else {
        throw "Either -Path or -Slot (1, 2, or 3) must be provided."
    }
}

$branchExists = $false
git show-ref --verify --quiet "refs/heads/$Branch"
if ($LASTEXITCODE -eq 0) {
    $branchExists = $true
}

if ($branchExists) {
    Write-Host "Creating git worktree at $Path on existing branch $Branch..." -ForegroundColor Cyan
    git worktree add $Path $Branch
} else {
    Write-Host "Creating git worktree at $Path on branch $Branch from $Base..." -ForegroundColor Cyan
    git worktree add -b $Branch $Path $Base
}

$rootNodeModules = Join-Path (Get-Location) "node_modules"
$targetNodeModules = Join-Path $Path "node_modules"

if (Test-Path $rootNodeModules) {
    Write-Host "Linking node_modules junction to $targetNodeModules..." -ForegroundColor Cyan
    cmd /c mklink /J "$targetNodeModules" "$rootNodeModules"
}

Write-Host "Worktree ready at $Path" -ForegroundColor Green
