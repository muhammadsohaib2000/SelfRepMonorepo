Set-Location "..\..\isu-core-dotnet\src\SelfRep.EntityFrameworkCore"

Write-Host -ForegroundColor Magenta -Object "Drop Database"

dotnet ef database drop -f
