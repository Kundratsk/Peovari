# Peovari

Peovari is an Estonian party-tent rental website with a booking request flow and an admin area for managing rental items, availability, bookings, and product images.

The public site is in Estonian. This repository contains the Next.js frontend and the ASP.NET Core API.

## Features

- Public rental catalogue, pricing, gallery, and contact information
- Availability calendar and booking requests
- Admin sign-in with role-based access
- Rental item and inventory management
- Booking search, status management, and admin calendar
- Product image upload, primary image selection, and deletion
- Booking and status email notifications when SMTP is configured

## Technology

- Frontend: Next.js 16, React 19, TypeScript, Tailwind CSS
- Backend: ASP.NET Core on .NET 10
- Data: Entity Framework Core 10 and SQL Server
- Authentication: ASP.NET Core Identity

## Requirements

- Windows for the default SQL Server LocalDB development setup
- .NET 10 SDK
- Node.js 20.9 or later and npm
- SQL Server LocalDB
- Entity Framework Core CLI (dotnet-ef 10.x) for database migrations

The API uses LocalDB only in the Development environment. To use another SQL Server instance, provide a ConnectionStrings:DefaultConnection value through .NET user secrets or an environment variable.

## Run locally

### 1. Configure HTTPS and the admin account

Trust the local ASP.NET Core development certificate:

~~~powershell
dotnet dev-certs https --trust
~~~

From the repository root, set credentials for the local admin account. Use your own email and a unique password that meets the Identity password policy (at least 12 characters with upper-case, lower-case, a digit, and a symbol):

~~~powershell
dotnet user-secrets set "AdminSettings:Email" "you@example.com" --project Peovari/Peovari.Api
dotnet user-secrets set "AdminSettings:Password" "replace-with-a-unique-password-123!" --project Peovari/Peovari.Api
~~~

The API creates the admin account and database roles at startup when both values are present. User secrets stay outside the repository.

### 2. Create or update the database

Use the EF Core CLI version that matches the project packages (10.0.15). Install it if it is missing:

~~~powershell
dotnet tool install --global dotnet-ef --version 10.0.15
~~~

If dotnet-ef is already installed at another version, update it:

~~~powershell
dotnet tool update --global dotnet-ef --version 10.0.15
~~~

From the Peovari directory, apply the checked-in migrations:

~~~powershell
$env:ASPNETCORE_ENVIRONMENT = "Development"
dotnet ef database update --project Peovari.Data --startup-project Peovari.Api
~~~

### 3. Start the API

From the Peovari directory:

~~~powershell
dotnet run --project Peovari.Api --launch-profile https
~~~

The API is available at https://localhost:7082. The OpenAPI document is available at https://localhost:7082/openapi/v1.json in Development.

### 4. Start the frontend

In another terminal:

~~~powershell
cd frontend
Copy-Item .env.example .env.local
npm ci
npm run dev -- --experimental-https
~~~

Open https://localhost:3000. The local frontend origin and API address are set in .env.example and Peovari/Peovari.Api/appsettings.Development.json.

## Manual review flow

1. Open /admin/login and sign in with the local admin credentials configured above.
2. Open **Renditooted** and create a rental item with a name, description, daily prices, and a quantity greater than zero.
3. Optionally upload a JPG, PNG, or WebP image and set it as the primary image.
4. Open **Broneeri**, select the item and an available date range, then submit a booking request.
5. Confirm that the request appears in **Broneeringud** and the **Kalender**.
6. Change the booking status and check that availability updates. Pending and confirmed bookings reserve inventory.
7. Check the public catalogue and booking calendar to confirm the item and availability are visible.

The booking flow creates a pending request; it does not take payment or automatically confirm a booking.

## Email configuration

Email is optional for local review. Without SMTP settings, booking data is still saved, but notification delivery is not verified and may fail.

Configure these values with .NET user secrets before starting the API:

~~~powershell
dotnet user-secrets set "EmailSettings:Host" "smtp.example.com" --project Peovari/Peovari.Api
dotnet user-secrets set "EmailSettings:Port" "587" --project Peovari/Peovari.Api
dotnet user-secrets set "EmailSettings:Username" "your-smtp-user" --project Peovari/Peovari.Api
dotnet user-secrets set "EmailSettings:Password" "your-smtp-password" --project Peovari/Peovari.Api
dotnet user-secrets set "EmailSettings:FromEmail" "bookings@example.com" --project Peovari/Peovari.Api
dotnet user-secrets set "EmailSettings:FromName" "Peovari" --project Peovari/Peovari.Api
dotnet user-secrets set "EmailSettings:AdminEmail" "you@example.com" --project Peovari/Peovari.Api
dotnet user-secrets set "EmailSettings:UseStartTls" "true" --project Peovari/Peovari.Api
~~~

Use the SMTP provider's supported host, port, and TLS mode. Do not commit credentials.

## Build and static checks

Frontend:

~~~powershell
cd frontend
npm run lint
npx tsc --noEmit --incremental false
npm run build
~~~

Backend:

~~~powershell
cd Peovari
dotnet build Peovari.slnx -m:1
~~~

There are currently no automated backend or end-to-end test projects. The manual review flow above is provided for local verification.

## Current limitations

- The public booking form submits a quantity of one.
- Email delivery depends on a working SMTP account and has not been verified in this repository.
- Product images are stored on the API server's local filesystem.
- LocalDB is Windows-specific; other environments need a SQL Server connection string.
- No production hosting configuration is included.

## Repository layout

~~~text
frontend/                 Next.js website and admin interface
Peovari/Peovari.Api/      ASP.NET Core API and HTTP controllers
Peovari/Peovari.Core/     Domain models, DTOs, and service contracts
Peovari/Peovari.Data/     EF Core context and SQL Server migrations
Peovari/Peovari.ApplicationServices/
                          Booking, rental, image, and email services
~~~
