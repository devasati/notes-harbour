<#
.SYNOPSIS
  Connects this Windows PC to the local Jenkins as the build agent "windows-pc" (ADR-0007).
.DESCRIPTION
  Downloads agent.jar from Jenkins, reads the agent's secret using the admin login, and runs the agent
  over WebSocket. Keep the window open while builds should run (or install it as a service later).
  Requires Java 17+ on PATH.
#>
$ErrorActionPreference = 'Stop'
$jenkins = 'http://localhost:8099'
$work = 'C:\jenkins-agent'
New-Item -ItemType Directory -Force -Path $work | Out-Null

$password = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'secrets\admin-password') -Raw).Trim()
$auth = 'Basic ' + [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes("admin:$password"))
$headers = @{ Authorization = $auth }

$jar = Join-Path $work 'agent.jar'
Invoke-WebRequest -UseBasicParsing -Uri "$jenkins/jnlpJars/agent.jar" -OutFile $jar

# Jenkins serves this as application/x-java-jnlp-file, which Windows PowerShell 5.1 returns as bytes: decode first.
$resp = Invoke-WebRequest -UseBasicParsing -Headers $headers -Uri "$jenkins/computer/windows-pc/jenkins-agent.jnlp"
$raw = if ($resp.Content -is [byte[]]) { [Text.Encoding]::UTF8.GetString($resp.Content) } else { $resp.Content }
[xml]$jnlp = $raw
$secret = $jnlp.jnlp.'application-desc'.argument[0]
if (-not $secret) { throw 'Could not read the agent secret from Jenkins.' }

Write-Host "Starting the Jenkins agent 'windows-pc' (work folder $work). Close this window to stop it."
& java -jar $jar -url "$jenkins/" -name windows-pc -secret $secret -webSocket -workDir $work
