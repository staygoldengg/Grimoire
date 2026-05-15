param(
	[switch]$DryRun
)

Write-Host "Vera's Grimoire approved execution wrapper"
Write-Host "Use the Tauri app to resolve command IDs through the registry instead of editing this script manually."

if ($DryRun) {
	Write-Host "Dry run requested. No system changes will be applied."
	exit 0
}

Write-Host "This script intentionally remains thin. Real execution is controlled by the Rust allowlist and registry seed."
powercfg /getactivescheme
