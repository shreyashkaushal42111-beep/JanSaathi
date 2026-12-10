FROM node:24-bookworm-slim AS frontend
WORKDIR /src
COPY ui/package*.json ./
RUN npm ci
COPY ui/ ./
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS publish
WORKDIR /src
COPY api/JanSaathi.csproj ./
RUN dotnet restore
COPY api/ ./
RUN dotnet publish -c Release --no-restore -o /out
COPY --from=frontend /src/dist/ui/browser/ /out/wwwroot/

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=publish /out/ ./
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080
USER $APP_UID
ENTRYPOINT ["dotnet", "JanSaathi.dll"]
