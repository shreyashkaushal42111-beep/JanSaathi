# Deploy to Azure

Deploy the root Dockerfile to Azure Container Apps and store application data in Azure SQL Database. The instructions use Azure Container Registry and the Azure portal.

1. Create a resource group, an Azure Container Apps environment and an Azure Container Registry. For a private registry, configure a user-assigned managed identity with image pull access. [Azure guidance for managed registry access](https://learn.microsoft.com/en-us/azure/container-apps/managed-identity-image-pull)
2. Log in to Azure CLI and submit the build from the repository root. On Windows, install the CLI with `winget install -e --id Microsoft.AzureCLI`.

   ```text
   az login
   az acr build --registry <registry-name> --image jansaathi:v1 .
   ```

3. Create an Azure SQL logical server and a database named `JanSaathi`. Allow the Container Apps environment to reach the database through private networking or SQL firewall rules for its outbound IPs. Provision a database login with application read/write access and permissions to create tables and indexes for the startup migration. [Azure SQL firewall configuration](https://learn.microsoft.com/en-us/azure/azure-sql/database/firewall-configure?view=azuresql)
4. Create the container app with the image `<registry-name>.azurecr.io/jansaathi:v1`. Enable external HTTP ingress on target port `8080` and use HTTPS. For the demo, set minimum and maximum replicas to 1. Allow startup time for migrations and use `/health` as an HTTP readiness probe. [Container Apps health probes](https://learn.microsoft.com/azure/container-apps/health-probes)
5. Add Container Apps secrets and inject them as the following environment variables. Replace all connection-string placeholders and use a random JWT key of at least 32 bytes. [Container Apps secret references](https://learn.microsoft.com/en-us/azure/container-apps/manage-secrets)

   | Variable | Value |
   |---|---|
   | `SQL_CONNECTION` | `Server=tcp:<server>.database.windows.net,1433;Database=JanSaathi;User ID=<user>;Password=<password>;Encrypt=True;TrustServerCertificate=False;Connection Timeout=30` |
   | `JWT_KEY` | Random JWT signing key |
   | `ADMIN_EMAIL` | Seeded administrator email |
   | `ADMIN_PASSWORD` | Initial administrator password, 10–128 characters |

6. Deploy the revision. Check the log stream for migration and startup messages. Verify `/health`, open the app, and test citizen registration and the seeded administrator login. The seed keeps the existing administrator password after first startup.

For releases, build a new image tag and update the app revision. Keep the same JWT key to preserve active sessions and back up the database before schema changes.
