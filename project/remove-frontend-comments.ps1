$frontendDir = "C:\vendor-management\vms-frontend\project"

# Get all relevant files (exclude node_modules, dist, and other build artifacts)
$sourceFiles = @()
$sourceFiles += Get-ChildItem -Path "$frontendDir\src" -Filter "*.js" -Recurse
$sourceFiles += Get-ChildItem -Path "$frontendDir\src" -Filter "*.ts" -Recurse  
$sourceFiles += Get-ChildItem -Path "$frontendDir\src" -Filter "*.jsx" -Recurse
$sourceFiles += Get-ChildItem -Path "$frontendDir\src" -Filter "*.tsx" -Recurse

# Include config files from root
$configFiles = @()
$configFiles += Get-ChildItem -Path $frontendDir -Filter "*.js" | Where-Object { $_.DirectoryName -eq $frontendDir }
$configFiles += Get-ChildItem -Path $frontendDir -Filter "*.ts" | Where-Object { $_.DirectoryName -eq $frontendDir }
$configFiles += Get-ChildItem -Path $frontendDir -Filter "*.html" | Where-Object { $_.DirectoryName -eq $frontendDir }

$allFiles = $sourceFiles + $configFiles

Write-Host "Found $($allFiles.Count) files to process"

foreach ($file in $allFiles) {
    Write-Host "Processing: $($file.Name)"
    $content = Get-Content -Path $file.FullName -Raw
    $originalContent = $content
    
    if (-not $content) {
        Write-Host "  File is empty, skipping"
        continue
    }
    
    $fileExtension = $file.Extension.ToLower()
    
    # Handle HTML files differently
    if ($fileExtension -eq ".html") {
        # Remove HTML comments
        $content = $content -replace '<!--[\s\S]*?-->', ''
        Write-Host "  Processed HTML comments"
    } else {
        # Handle JS/TS/JSX/TSX files
        $lines = $content -split "`n"
        $processedLines = @()
        $inMultilineComment = $false
        $inJSXMultilineComment = $false
        
        foreach ($line in $lines) {
            $processedLine = $line
            
            # Handle /* */ multiline comments
            if ($inMultilineComment) {
                if ($line -match '\*/') {
                    $processedLine = $line -replace '^.*\*/', ''
                    $inMultilineComment = $false
                } else {
                    $processedLine = ''
                }
            } elseif ($line -match '/\*') {
                if ($line -match '/\*.*\*/') {
                    # Single line multiline comment
                    $processedLine = $line -replace '/\*.*\*/', ''
                } else {
                    # Start of multiline comment
                    $processedLine = $line -replace '/\*.*$', ''
                    $inMultilineComment = $true
                }
            }
            
            # Handle JSX comments {/* */} for JSX/TSX files
            if ($fileExtension -eq ".jsx" -or $fileExtension -eq ".tsx") {
                if ($inJSXMultilineComment) {
                    if ($line -match '\*/}') {
                        $processedLine = $line -replace '^.*\*/}', ''
                        $inJSXMultilineComment = $false
                    } else {
                        $processedLine = ''
                    }
                } elseif ($line -match '\{/\*') {
                    if ($line -match '\{/\*.*\*/\}') {
                        # Single line JSX comment
                        $processedLine = $processedLine -replace '\{/\*.*\*/\}', ''
                    } else {
                        # Start of multiline JSX comment
                        $processedLine = $processedLine -replace '\{/\*.*$', ''
                        $inJSXMultilineComment = $true
                    }
                }
            }
            
            # Clean up empty JSX expressions that may result from comment removal
            if ($fileExtension -eq ".jsx" -or $fileExtension -eq ".tsx") {
                $processedLine = $processedLine -replace '\{\s*\}', ''
                $processedLine = $processedLine -replace '^\s*\{\s*\}\s*$', ''
            }
            
            # Remove single line comments // (avoid URLs like https://)
            if (-not $inMultilineComment -and -not $inJSXMultilineComment) {
                # Simple approach: remove // comments that are not in strings and not part of URLs
                if ($processedLine -match '^([^"''`]*(?:["\''`][^"''`]*["\''`][^"''`]*)*)//' -and $processedLine -notmatch '://' -and $processedLine -notmatch 'https?://') {
                    $processedLine = ($processedLine -split '//')[0]
                }
            }
            
            # Only add non-empty lines or preserve important empty lines
            if ($processedLine.Trim() -ne '' -or ($processedLine -eq '' -and $line -eq '')) {
                $processedLines += $processedLine.TrimEnd()
            }
        }
        
        # Join lines back together and clean up excessive empty lines
        $content = $processedLines -join "`n"
        $content = $content -replace '\n\s*\n\s*\n+', "`n`n"
        $content = $content.Trim()
    }
    
    # Only write if content actually changed
    if ($content -ne $originalContent.Trim()) {
        Set-Content -Path $file.FullName -Value $content -Encoding UTF8
        Write-Host "  Comments removed and file updated"
    } else {
        Write-Host "  No changes needed"
    }
}

Write-Host "`nProcessing complete! Comments removed from frontend files in $frontendDir"
