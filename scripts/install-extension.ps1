<#
  Packages the local-only Gyaneshor Blog Publisher extension as a .vsix file
  and installs it locally into VS Code (and prints manual install note for Antigravity).
  Never publishes to any marketplace.
#>

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$extDir = Join-Path $repoRoot "extensions\gyaneshor-blog-publisher"
$pkg = Get-Content -Raw (Join-Path $extDir "package.json") | ConvertFrom-Json
$version = $pkg.version
$vsixPath = Join-Path $extDir "gyaneshor-blog-publisher-$version.vsix"
$stageDir = Join-Path $env:TEMP "gyaneshor-blog-vsix-stage"

# Remove any previous .vsix builds in extension folder
Get-ChildItem -Path $extDir -Filter "*.vsix" -ErrorAction SilentlyContinue | Remove-Item -Force

if (Test-Path $stageDir) { Remove-Item $stageDir -Recurse -Force }
New-Item -ItemType Directory -Path (Join-Path $stageDir "extension") -Force | Out-Null

# Copy extension files into extension/
Copy-Item (Join-Path $extDir "package.json") (Join-Path $stageDir "extension\package.json") -Force
Copy-Item (Join-Path $extDir "src") (Join-Path $stageDir "extension\src") -Recurse -Force
Copy-Item (Join-Path $extDir "media") (Join-Path $stageDir "extension\media") -Recurse -Force

# Write [Content_Types].xml
$contentTypes = @'
<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension=".json" ContentType="application/json" />
  <Default Extension=".js" ContentType="application/javascript" />
  <Default Extension=".svg" ContentType="image/svg+xml" />
  <Default Extension=".png" ContentType="image/png" />
  <Default Extension=".md" ContentType="text/markdown" />
  <Default Extension=".vsixmanifest" ContentType="text/xml" />
</Types>
'@
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText((Join-Path $stageDir "[Content_Types].xml"), $contentTypes, $utf8NoBom)

# Write extension.vsixmanifest
$manifest = @"
<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011">
  <Metadata>
    <Identity Language="en-US" Id="gyaneshor-blog-publisher" Version="$version" Publisher="gyaneshor-local" />
    <DisplayName>Gyaneshor Blog Publisher (Local)</DisplayName>
    <Description xml:space="preserve">Local-only code editor extension with admin login to create, edit, delete, and publish blog posts directly to www.gyaneshor.com.np.</Description>
    <Tags>blog,markdown,local</Tags>
    <Categories>Other</Categories>
    <Properties>
      <Property Id="Microsoft.VisualStudio.Code.Engine" Value="^1.85.0" />
      <Property Id="Microsoft.VisualStudio.Code.ExtensionDependencies" Value="" />
      <Property Id="Microsoft.VisualStudio.Code.ExtensionPack" Value="" />
      <Property Id="Microsoft.VisualStudio.Code.LocalizedLanguages" Value="" />
      <Property Id="Microsoft.VisualStudio.Code.ExecutesCode" Value="true" />
    </Properties>
  </Metadata>
  <Installation>
    <InstallationTarget Id="Microsoft.VisualStudio.Code" />
  </Installation>
  <Dependencies />
  <Assets>
    <Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true" />
    <Asset Type="Microsoft.VisualStudio.Services.Icons.Default" Path="extension/media/icon.png" Addressable="true" />
  </Assets>
</PackageManifest>
"@
[System.IO.File]::WriteAllText((Join-Path $stageDir "extension.vsixmanifest"), $manifest, $utf8NoBom)

# Build zip then rename to .vsix
$tmpZip = Join-Path $env:TEMP "gyaneshor-blog-publisher-1.0.0.zip"
if (Test-Path $tmpZip) { Remove-Item $tmpZip -Force }
if (Test-Path $vsixPath) { Remove-Item $vsixPath -Force }

Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($stageDir, $tmpZip)
Move-Item $tmpZip $vsixPath -Force
Remove-Item $stageDir -Recurse -Force

Write-Host "Packaged local-only extension: $vsixPath" -ForegroundColor Green

# Install into VS Code if CLI is available
if (Get-Command code -ErrorAction SilentlyContinue) {
  Write-Host "Installing into VS Code..." -ForegroundColor Cyan
  code --install-extension $vsixPath --force
}

# Install into Antigravity IDE CLI if available
$agyIdeCmd = Join-Path $env:LOCALAPPDATA "Programs\Antigravity IDE\bin\antigravity-ide.cmd"
if (Get-Command antigravity-ide -ErrorAction SilentlyContinue) {
  Write-Host "Installing into Antigravity IDE..." -ForegroundColor Cyan
  antigravity-ide --install-extension $vsixPath --force
} elseif (Test-Path $agyIdeCmd) {
  Write-Host "Installing into Antigravity IDE..." -ForegroundColor Cyan
  & $agyIdeCmd --install-extension $vsixPath --force
} elseif (Get-Command antigravity -ErrorAction SilentlyContinue) {
  Write-Host "Installing into Antigravity..." -ForegroundColor Cyan
  antigravity --install-extension $vsixPath --force
} elseif (Get-Command agy -ErrorAction SilentlyContinue) {
  Write-Host "Installing via agy CLI..." -ForegroundColor Cyan
  agy --install-extension $vsixPath --force
} else {
  Write-Host ""
  Write-Host "To install inside Antigravity / VS Code UI:" -ForegroundColor Yellow
  Write-Host "  1. Open Extensions panel (Ctrl+Shift+X)"
  Write-Host "  2. Click '...' menu -> 'Install from VSIX...'"
  Write-Host "  3. Select: $vsixPath"
}
