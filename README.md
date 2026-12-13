[English](README.md) | [Türkçe](README.tr.md) | [Deutsch](README.de.md)

# IT Asset & Maintenance Management System

A full-stack web application that digitises IT equipment intake, maintenance, repair and spare-parts tracking.

## Project Background

While working in the IT department at Mersin University, I observed that equipment deliveries and repair operations were documented using paper forms.

This project was inspired by the idea of digitising those processes. It brings equipment information, reported faults, repair records, maintenance history and spare-parts tracking together in a single web application.

The project is an independent portfolio application inspired by a real workplace workflow.

## Features

- Register devices and search, filter and sort inventory. Track condition, location, assigned department and maintenance history.
- Open a service record with delivery details, fault and priority. Record diagnosis, repair actions, technician and return details.
- Track replacement parts, quantities, unit costs and totals. The dashboard shows device and service counts, priority and recent activity.
- The backend validates unique inventory and supplied serial numbers, blocks deletion when maintenance history exists and prevents more than one open record per device.

## Screenshots

![Dashboard](docs/screenshots/dashboard.png)

[Device inventory](docs/screenshots/devices.png)

[Service records](docs/screenshots/service-records.png)

[Service record details](docs/screenshots/service-record-details.png)

[Parts and costs](docs/screenshots/parts-management.png)

[Swagger UI](docs/screenshots/swagger-ui.png)

## Technology Stack

- Java 17, Spring Boot 4.1.0, Spring MVC, Spring Data JPA, Jakarta Bean Validation, Maven
- PostgreSQL 17, springdoc OpenAPI 3.1.0, Swagger UI
- JavaScript, React 19.2.8, React Router 7.18.2, Vite 8.2.1, Node.js 24
- JUnit, Mockito, Vitest 4.1.10, React Testing Library, ESLint

## Application Architecture

React requests the REST API. Controllers validate input and map requests. Services apply maintenance rules, Spring Data JPA persists entities and PostgreSQL stores the records. The API uses structured validation and error responses.

```mermaid
flowchart LR
    UI["React"] --> API["Spring Boot REST API"]
    API --> SERVICE["Service Layer"]
    SERVICE --> JPA["Spring Data JPA"]
    JPA --> DB[("PostgreSQL")]
    API --> OPENAPI["OpenAPI / Swagger UI"]
```

## Maintenance Workflow

A typical case starts at `RECEIVED`, moves to `IN_PROGRESS` or `WAITING_FOR_PART`, then reaches `COMPLETED`. Completion requires a diagnosis and repair action. Record the handover to mark it `RETURNED`. Returned records and their parts are read-only until an explicit reopen with a reason, which restores `COMPLETED`.

The device is `UNDER_MAINTENANCE` when a record is open prior to completion, `REPAIRED` after completion or reopening, and `ACTIVE` after return.

## Database Model

Inventory and serial numbers are identified on the device. Service records hold status and repair details, handover holds delivery and return details, and service parts hold quantity and unit cost.

```mermaid
erDiagram
    DEVICE ||--o{ SERVICE_RECORD : has
    SERVICE_RECORD ||--|| HANDOVER : contains
    SERVICE_RECORD ||--o{ SERVICE_PART : uses

    DEVICE {
        bigint id PK
        varchar inventory_number UK
        varchar serial_number UK
        varchar type
        varchar status
        varchar brand
        varchar model
        varchar department
        varchar location
        varchar responsible_person
        date purchase_date
        varchar notes
    }

    SERVICE_RECORD {
        bigint id PK
        bigint device_id FK
        varchar reported_problem
        varchar diagnosis
        varchar action_taken
        varchar technician_name
        varchar priority
        varchar status
        timestamp opened_at
        timestamp completed_at
        varchar notes
    }

    HANDOVER {
        bigint id PK
        bigint service_record_id FK
        varchar delivered_by_first_name
        varchar delivered_by_last_name
        varchar phone_number
        varchar department
        timestamp delivery_date
        varchar returned_to
        timestamp return_date
        varchar notes
        varchar return_notes
    }

    SERVICE_PART {
        bigint id PK
        bigint service_record_id FK
        varchar part_name
        integer quantity
        decimal unit_cost
        varchar description
        timestamp created_at
    }
```

## Getting Started

Install JDK 17, Node.js 24, PostgreSQL 17 and Git. Clone the repository and create the database with a PostgreSQL client.

```bash
git clone https://github.com/ersin-simsek/it-asset-maintenance-system.git
cd it-asset-maintenance-system
```

```sql
CREATE DATABASE it_asset_management;
```

The local backend connects as `postgres` on `localhost:5432`. Set the `DB_PASSWORD` environment variable in the backend terminal to the password for your local database. Use one of the following commands from the root of the cloned repository.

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

Start the frontend in a second terminal from the repository root.

```bash
cd frontend
npm ci
npm run dev
```

The frontend starts at `http://localhost:5173` and the API at `http://localhost:8080`. Hibernate updates the local database schema at startup.

## API Documentation

Open `http://localhost:8080/swagger-ui.html` for the interactive API and `http://localhost:8080/v3/api-docs` for the OpenAPI JSON.

### API Endpoints

| Method | Endpoint |
| --- | --- |
| `GET, POST` | `/api/devices` |
| `GET, PUT, DELETE` | `/api/devices/{id}` |
| `GET, POST` | `/api/service-records` |
| `GET, PUT` | `/api/service-records/{id}` |
| `GET` | `/api/service-records/device/{deviceId}` |
| `GET` | `/api/service-records/{id}/handover` |
| `POST` | `/api/service-records/{id}/return` |
| `POST` | `/api/service-records/{id}/reopen` |
| `GET, POST` | `/api/service-records/{serviceRecordId}/parts` |
| `PUT, DELETE` | `/api/service-records/{serviceRecordId}/parts/{servicePartId}` |

## Testing

The source contains 18 JUnit backend tests and six Vitest component tests. GitHub Actions runs both suites, ESLint and a production build. [GitHub Actions](https://github.com/ersin-simsek/it-asset-maintenance-system/actions/workflows/ci.yml)

From the repository root, run the backend tests with `./mvnw test` in `backend/` (`.\mvnw.cmd test` on Windows). In `frontend/`, run `npm ci`, then `npm test`, `npm run lint` or `npm run build`.

## Project Structure

- [`backend/`](backend/) · Spring Boot API, service logic and tests
- [`frontend/`](frontend/) · React pages, components, API client and tests
- [`docs/screenshots/`](docs/screenshots/) · Application screenshots

[MIT license](LICENSE)
