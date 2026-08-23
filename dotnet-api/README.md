# Tech&Tech Store API Handoff

This directory contains a .NET 10 API handoff scaffold for the Tech&Tech Academy storefront. It models catalog browsing, contact enquiries, and orders so the Node/tRPC service can be replaced or extended with an ASP.NET Core implementation when needed.

The current source uses an in-memory repository to demonstrate the API contract without external dependencies. For production, replace it with a persistent database repository, configure JWT validation at the API boundary, and integrate a certified payment-provider webhook before enabling live payments. Payment confirmation should mark orders as paid before issuing learning access.

## Run locally

```bash
dotnet run --project TechTech.Store.Api.csproj
```

The service exposes catalog, contact, and order endpoints under `/api`.
