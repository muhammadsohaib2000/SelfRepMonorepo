FROM mcr.microsoft.com/dotnet/sdk:7.0 AS build
WORKDIR /app
COPY . .
RUN dotnet restore

RUN dotnet build "SelfRep.sln" -c Release -o /app/build

FROM build AS publish

RUN dotnet publish "src/SelfRep.Web.Host/SelfRep.Web.Host.csproj" -c Debug -o /app/publish --no-restore
ENV ASPNETCORE_ENVIRONMENT=Staging
RUN touch "src/SelfRep.Web.Host/appsettings.json"
RUN cat "src/SelfRep.Web.Host/appsettings.Staging.json" > "src/SelfRep.Web.Host/appsettings.json"
RUN dotnet tool install --global dotnet-ef --version 7.0.1
ENV PATH $PATH:/root/.dotnet/tools
RUN dotnet-ef database update --project src/SelfRep.EntityFrameworkCore/SelfRep.EntityFrameworkCore.csproj --configuration Debug --verbose

FROM mcr.microsoft.com/dotnet/aspnet:7.0
WORKDIR /app
EXPOSE 5000
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "/app/SelfRep.Web.Host.dll"]

