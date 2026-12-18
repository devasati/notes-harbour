<#
.SYNOPSIS
  Starts the Notes Harbour Jenkins controller in Docker (ADR-0007). Safe to run again.
.DESCRIPTION
  - Creates secrets\admin-password (random) if it does not exist.
  - Creates .env from .env.example with your repository URL.
  - Checks that secrets\github-token exists (you create it: docs/runbooks/jenkins.md).
  - Creates empty secrets\cloudflare-api-token and cloudflare-account-id if missing (docs/runbooks/website-deploy.md).
  - Builds and starts the container on http://localhost:8099.
.PARAMETER RepoUrl
  HTTPS URL of the private GitHub repository, e.g. https://github.com/<user>/notes-harbour.git
#>
param([Parameter(Mandatory = $true)][string]$RepoUrl)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

$secrets = Join-Path $PSScriptRoot 'secrets'
New-Item -ItemType Directory -Force -Path $secrets | Out-Null

$adminFile = Join-Path $secrets 'admin-password'
if (-not (Test-Path -LiteralPath $adminFile)) {
    $bytes = New-Object byte[] 24
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    $password = [Convert]::ToBase64String($bytes).TrimEnd('=').Replace('+', 'A').Replace('/', 'B')
    [System.IO.File]::WriteAllText($adminFile, $password)
    Write-Host "Created a random Jenkins admin password in $adminFile"
}

$tokenFile = Join-Path $secrets 'github-token'
if (-not (Test-Path -LiteralPath $tokenFile)) {
    throw "Missing $tokenFile. Create a fine-grained read-only GitHub token and save it there (docs/runbooks/jenkins.md, step 1)."
}
# Tokens pasted with a trailing newline would break authentication: store the bare value.
[System.IO.File]::WriteAllText($tokenFile, (Get-Content -LiteralPath $tokenFile -Raw).Trim())

# Cloudflare deploy secrets (docs/runbooks/website-deploy.md). Created empty if missing, so Jenkins starts
# before you have a token; an empty token makes the pipeline skip the staging deploy.
foreach ($name in 'cloudflare-api-token', 'cloudflare-account-id') {
    $file = Join-Path $secrets $name
    if (-not (Test-Path -LiteralPath $file)) {
        [System.IO.File]::WriteAllText($file, '')
        Write-Host "Created empty $file (fill it later to enable the staging deploy)"
    } else {
        $raw = Get-Content -LiteralPath $file -Raw
        [System.IO.File]::WriteAllText($file, $(if ($raw) { $raw.Trim() } else { '' }))
    }
}

[System.IO.File]::WriteAllText((Join-Path $PSScriptRoot '.env'), "GITHUB_REPO_URL=$RepoUrl`n")

docker compose up -d --build
if ($LASTEXITCODE -ne 0) { throw 'docker compose failed. Is Docker Desktop running?' }

Write-Host ''
Write-Host 'Jenkins is starting at http://localhost:8099 (first start takes a minute).'
Write-Host "User: admin    Password: in $adminFile"
Write-Host 'Next: connect this PC as the build agent with .\start-agent.ps1'
