Set-Location "..\..\isu-core-dotnet\src\SelfRep.EntityFrameworkCore"

Write-Host -ForegroundColor Magenta -Object "Create Database"

dotnet ef database update
