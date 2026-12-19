[English](README.md) | [Türkçe](README.tr.md) | [Deutsch](README.de.md)

# IT Asset & Maintenance Management System

**[Try the live demo](https://ersin-simsek.github.io/it-asset-maintenance-system/)** · Explore devices, create a repair and add parts. This React demo uses sample data in memory. Refresh to reset. Run Docker Compose below to try the authenticated Spring Boot API and PostgreSQL.

While gaining practical experience in the IT department at Mersin University through an İŞKUR student programme, I noticed that equipment deliveries, maintenance and repairs were tracked using paper forms.

I wanted to make these processes easier to manage, so I decided to develop a web application. The application allows users to register equipment, track faults and repairs, view maintenance history and record replacement parts.

This is an independent portfolio project inspired by a real problem I observed. It is not an officially deployed university system.

![Dashboard showing device and maintenance summary](docs/screenshots/dashboard.png)

## What it does

- Register devices and search, filter and sort the inventory. Track condition, location, department and maintenance history.
- Open a service record with delivery details, the reported fault and its priority, then record the diagnosis, work done, technician and return.
- Keep a list of replacement parts with quantities and unit costs. The dashboard summarises devices, open work and recent activity.
- The backend checks that inventory (and serial, when given) numbers are unique, prevents deleting a device that has history, and allows only one open record per device.

## Technologies

Java 17 · Spring Boot 4.1.0 · React 19.2.8 · PostgreSQL 17 · Maven · Vite  
Full dependency versions: [Testing and dependency versions](docs/testing.md)

## Project structure

- `backend/` — Spring Boot API, service logic and tests
- `frontend/` — React pages, components, API client and tests
- `docs/screenshots/` — application screenshots

## Technical documentation (English)

- [Architecture, workflow and database model](docs/architecture.md)
- [API documentation](docs/api.md)
- [Testing](docs/testing.md)

More screenshots: [device inventory](docs/screenshots/devices.png) · [service records](docs/screenshots/service-records.png) · [service record details](docs/screenshots/service-record-details.png) · [parts and costs](docs/screenshots/parts-management.png) · [Swagger UI](docs/screenshots/swagger-ui.png)

## Docker Compose

Copy `.env.example` to `.env` in the repository root and set three different passwords. Run the command below and open http://localhost:8080. Sign in as `viewer` for read access or `editor` to make changes. For manual setup, export the same three variables in the backend terminal.

```bash
docker compose up --build
```

[Existing databases and login checks](docs/access.md)

## Running it locally

You need JDK 17, Node.js 24, PostgreSQL 17 and Git.

```bash
git clone https://github.com/ersin-simsek/it-asset-maintenance-system.git
cd it-asset-maintenance-system
```

Create the database, for example with a PostgreSQL client:

```sql
CREATE DATABASE it_asset_management;
```

The local backend connects as `postgres` on `localhost:5432`. Set `DB_PASSWORD` in the backend terminal to your local database password, then start the backend:

```powershell
$env:DB_PASSWORD = "your_local_password"
cd backend
.\mvnw.cmd spring-boot:run
```

```bash
export DB_PASSWORD="your_local_password"
cd backend
chmod +x mvnw
./mvnw spring-boot:run
```

In a second terminal, start the frontend:

```bash
cd frontend
npm ci
npm run dev
```

The frontend runs at `http://localhost:5173` and the API at `http://localhost:8080`. Hibernate updates the local database schema at startup. For the API pages and test commands, see [API documentation](docs/api.md) and [Testing](docs/testing.md).

[MIT license](LICENSE)
