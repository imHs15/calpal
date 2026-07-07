# CalPal Local Static Web Server
# Serves the current directory on http://localhost:8000/

$port = 8000
$workspace = "d:\Harsh\capstone"

# Create the HTTP Listener
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")

try {
    $listener.Start()
    Write-Host "=============================================" -ForegroundColor Cyan
    Write-Host " CalPal Local server running!" -ForegroundColor Green
    Write-Host " URL: http://localhost:$port/" -ForegroundColor Green
    Write-Host " Press Ctrl+C in the terminal to stop." -ForegroundColor Yellow
    Write-Host "=============================================" -ForegroundColor Cyan
} catch {
    Write-Error "Failed to start server: $_"
    exit 1
}

# Server is managed by the agent task manager

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        
        $path = $request.Url.LocalPath
        if ($path -eq "/") { $path = "/index.html" }
        
        # Clean path and join with workspace
        $cleanPath = $path.Replace("/", [System.IO.Path]::DirectorySeparatorChar)
        if ($cleanPath.StartsWith([System.IO.Path]::DirectorySeparatorChar)) {
            $cleanPath = $cleanPath.Substring(1)
        }
        $localPath = Join-Path $workspace $cleanPath
        
        if (Test-Path $localPath -PathType Leaf) {
            $bytes = [System.IO.File]::ReadAllBytes($localPath)
            
            $ext = [System.IO.Path]::GetExtension($localPath).ToLower()
            $contentType = switch ($ext) {
                ".html" { "text/html; charset=utf-8" }
                ".css" { "text/css; charset=utf-8" }
                ".js" { "application/javascript; charset=utf-8" }
                ".json" { "application/json; charset=utf-8" }
                ".png" { "image/png" }
                ".jpg" { "image/jpeg" }
                ".jpeg" { "image/jpeg" }
                ".gif" { "image/gif" }
                ".svg" { "image/svg+xml; charset=utf-8" }
                ".ico" { "image/x-icon" }
                default { "application/octet-stream" }
            }
            
            # Write success headers and bytes
            $response.ContentType = $contentType
            $response.ContentLength64 = $bytes.Length
            $response.StatusCode = 200
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
            Write-Host "200 OK: $path ($contentType)" -ForegroundColor Gray
        } else {
            # 404 Not Found
            $errText = "404 Not Found: $path"
            $errBytes = [System.Text.Encoding]::UTF8.GetBytes($errText)
            $response.ContentType = "text/plain"
            $response.ContentLength64 = $errBytes.Length
            $response.StatusCode = 404
            $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
            Write-Host "404 Not Found: $path" -ForegroundColor Red
        }
        $response.OutputStream.Close()
    } catch {
        # Catch connection resets and other errors silently to keep server running
        if ($listener.IsListening) {
            Write-Host "Error handling request: $_" -ForegroundColor Yellow
        }
    }
}
