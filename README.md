# IT Asset & Maintenance Management System

[English](README.md) | [Deutsch](README.de.md)

![Java](https://img.shields.io/badge/Java-17-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.0-6DB33F)
![React](https://img.shields.io/badge/React-19-61DAFB)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1)
![Tests](https://img.shields.io/badge/Tests-24%20Passing-brightgreen)
![OpenAPI](https://img.shields.io/badge/OpenAPI-3.1-85EA2D)
[![CI](https://github.com/ersin-simsek/it-asset-maintenance-system/actions/workflows/ci.yml/badge.svg)](https://github.com/ersin-simsek/it-asset-maintenance-system/actions/workflows/ci.yml)

A full-stack web application for managing IT assets and tracking their complete maintenance lifecycle—from initial delivery to the IT department through diagnosis, repair, parts usage and final return.

[View screenshots](#screenshots) · [Run locally](#getting-started) · [Explore the API](#api-documentation)

**Try a maintenance scenario.** Register a device, open a service record, and track the diagnosis and repair. Add a replacement part to see the cost update, then mark the repair complete and record the return. The API prevents duplicate open service records and protects returned records from edits.

![Application Dashboard](docs/screenshots/dashboard.png)

## Table of Contents

- [Project Background](#project-background)
- [Key Features](#key-features)
- [Business Rules](#business-rules)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Maintenance Workflow](#maintenance-workflow)
- [Database Model](#database-model)
- [Screenshots](#screenshots)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Roadmap](#roadmap)
- [Author](#author)

## Project Background

This project was inspired by a real workflow I observed while working at the Mersin University IT Department through an İŞKUR program.

Computers, monitors, printers and other IT assets were delivered to the department for repair or maintenance. The process required tracking device information, the person delivering the device, the reported problem, diagnosis, repair actions, replacement parts, technician assignments and final return information.

The application digitizes this workflow and provides a structured history for every registered asset.

## Key Features

### Device Management

- Register and manage IT assets
- Unique inventory number validation
- Unique serial number validation
- Device type, brand, model and department tracking
- Location and responsible person information
- Purchase date and device notes
- Detailed device view
- Complete maintenance history
- Search across multiple device fields
- Filter by status, device type and department
- Sort by registration order, inventory number and brand
- Protected deletion workflow
- Devices with maintenance history cannot be deleted

### Maintenance Management

- Receive registered devices for maintenance
- Record the person who delivered the device
- Store phone number, department and handover notes
- Assign maintenance priority
- Record reported problems
- Assign technicians
- Add diagnosis and repair actions
- Track maintenance notes
- View initial handover and return information
- Search, filter and sort service records
- Prevent multiple open service records for the same device

### Maintenance Workflow

- `RECEIVED`
- `IN_PROGRESS`
- `WAITING_FOR_PART`
- `COMPLETED`
- `RETURNED`

### Parts and Cost Management

- Add parts and materials to service records
- Edit recorded parts
- Delete recorded parts
- Track quantity and unit cost
- Automatically calculate line totals
- Automatically calculate total parts cost
- Prevent modifications after a device has been returned

### Dashboard

- Total device count
- Device status statistics
- Total service record count
- Maintenance status statistics
- High and critical priority counts
- Recently registered devices
- Recently opened service records

### Validation and Error Handling

- Frontend field validation
- Backend Jakarta Bean Validation
- Field-specific validation feedback
- Duplicate inventory and serial number errors
- Maintenance workflow rule validation
- Consistent JSON error responses
- Loading, empty and error states

## Business Rules

The application enforces important maintenance rules on the backend:

- Inventory numbers must be unique.
- Serial numbers must be unique when provided.
- A device with maintenance history cannot be deleted.
- A device cannot have more than one open service record.
- Diagnosis is required before completing a repair.
- Action taken is required before completing a repair.
- Only completed service records can be returned.
- Returned service records cannot be edited.
- Returned records may only be reopened with a mandatory reason.
- Parts belonging to returned service records cannot be added, edited or deleted.
- Device status is synchronized with maintenance status changes.

## Technology Stack

### Backend

- Java 17
- Spring Boot 4.1.0
- Spring Web MVC
- Spring Data JPA
- Jakarta Bean Validation
- PostgreSQL 17
- Maven
- springdoc OpenAPI
- Swagger UI

### Frontend

- React 19
- JavaScript
- Vite 8
- React Router
- Lucide React
- HTML5
- CSS3
- Fetch API

### Testing and Quality

- JUnit 5
- Mockito
- Spring Boot Test
- Vitest
- React Testing Library
- Testing Library User Event
- ESLint
- Vite production build

## Application Architecture

```mermaid
flowchart LR
    UI["React Frontend"] --> API["Spring Boot REST API"]
    API --> SERVICE["Service Layer"]
    SERVICE --> REPOSITORY["Spring Data JPA"]
    REPOSITORY --> DB[("PostgreSQL")]
    API --> DOCS["OpenAPI / Swagger UI"]
```

The backend follows a layered architecture:

- **Controller layer:** Exposes REST endpoints.
- **Service layer:** Implements business rules and transactions.
- **Repository layer:** Handles database access through Spring Data JPA.
- **Entity layer:** Represents the relational data model.
- **DTO layer:** Defines validated request models.
- **Exception layer:** Produces consistent API error responses.

## Maintenance Workflow

```mermaid
stateDiagram-v2
    [*] --> RECEIVED
    RECEIVED --> IN_PROGRESS
    IN_PROGRESS --> WAITING_FOR_PART
    WAITING_FOR_PART --> IN_PROGRESS
    IN_PROGRESS --> COMPLETED
    WAITING_FOR_PART --> COMPLETED
    COMPLETED --> RETURNED
    RETURNED --> COMPLETED: Reopen with reason
```

Device status changes automatically during the workflow:

| Maintenance event | Device status |
|---|---|
| Service record created | `UNDER_MAINTENANCE` |
| Repair completed | `REPAIRED` |
| Device returned | `ACTIVE` |
| Returned record reopened | `REPAIRED` |

## Database Model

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

## Screenshots

### Device Management

Search, filter, sort and manage registered IT assets.

![Device Management](docs/screenshots/devices.png)

### Service Records

Track reported problems, technicians, priorities and maintenance statuses.

![Service Records](docs/screenshots/service-records.png)

### Maintenance Details

Review diagnosis, repair actions, technician information and maintenance notes.

![Maintenance Details](docs/screenshots/service-record-details.png)

### Parts and Materials

Record replacement parts and automatically calculate maintenance costs.

![Parts Management](docs/screenshots/parts-management.png)

### API Documentation

Interactive OpenAPI documentation generated with springdoc and Swagger UI.

![Swagger UI](docs/screenshots/swagger-ui.png)

## API Documentation

When the backend is running, Swagger UI is available at:

```text
http://localhost:8080/swagger-ui.html
```

The generated OpenAPI JSON document is available at:

```text
http://localhost:8080/v3/api-docs
```

Swagger UI provides:

- Endpoint groups
- Request schemas
- Response schemas
- Validation constraints
- HTTP status descriptions
- Interactive API execution

## Testing

The project currently includes **24 automated tests**:

- 18 backend tests
- 6 frontend component tests

### Backend coverage

- Device uniqueness rules
- Device deletion protection
- Device not-found handling
- Maintenance completion validation
- Device return workflow
- Returned record protection
- Reopen workflow
- Duplicate open service record prevention
- Service part creation
- Service part cost calculation
- Service part editing
- Service part deletion
- Returned record part protection

Run backend tests:

```powershell
cd backend
.\mvnw.cmd test
```

### Frontend coverage

- Device form validation
- Service record form validation
- Automatic department selection
- Dashboard statistics
- Parts cost display
- Returned record UI protection

Run frontend tests:

```powershell
cd frontend
npm test
```

Run lint:

```powershell
npm run lint
```

Create a production build:

```powershell
npm run build
```

## Getting Started

### Prerequisites

Install the following software:

- Java 17
- Node.js
- PostgreSQL 17
- Git
- IntelliJ IDEA or another Java IDE

### 1. Clone the repository

```bash
git clone https://github.com/ersin-simsek/it-asset-maintenance-system.git
cd it-asset-maintenance-system
```

### 2. Create the PostgreSQL database

Open pgAdmin or `psql` and create the database:

```sql
CREATE DATABASE it_asset_management;
```

The application uses the following local connection by default:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/it_asset_management
spring.datasource.username=postgres
```

### 3. Configure the database password

The PostgreSQL password is not stored in the repository.

On Windows PowerShell, set the environment variable for the current session:

```powershell
$env:DB_PASSWORD="your_postgresql_password"
```

To save it permanently for your Windows user:

```powershell
setx DB_PASSWORD "your_postgresql_password"
```

Open a new terminal after using `setx`.

On Linux or macOS:

```bash
export DB_PASSWORD="your_postgresql_password"
```

### 4. Run the backend

Windows:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Linux or macOS:

```bash
cd backend
./mvnw spring-boot:run
```

The backend runs at:

```text
http://localhost:8080
```

Hibernate creates and updates the required tables automatically.

### 5. Run the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

## Project Structure

```text
it-asset-maintenance-system/
├── backend/
│   ├── src/main/java/com/ersinsimsek/itassetmanagement/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── exception/
│   │   ├── repository/
│   │   └── service/
│   ├── src/main/resources/
│   ├── src/test/
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── test/
│   ├── package.json
│   └── vite.config.js
├── docs/
│   └── screenshots/
├── .gitignore
└── README.md
```

## API Endpoints

### Devices

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/devices` | List all devices |
| `GET` | `/api/devices/{id}` | Get a device |
| `POST` | `/api/devices` | Create a device |
| `PUT` | `/api/devices/{id}` | Update a device |
| `DELETE` | `/api/devices/{id}` | Delete a device without maintenance history |

### Service Records

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/service-records` | List all service records |
| `GET` | `/api/service-records/{id}` | Get a service record |
| `GET` | `/api/service-records/device/{deviceId}` | Get device maintenance history |
| `POST` | `/api/service-records` | Receive a device for maintenance |
| `PUT` | `/api/service-records/{id}` | Update maintenance progress |
| `GET` | `/api/service-records/{id}/handover` | Get handover information |
| `POST` | `/api/service-records/{id}/return` | Return a completed device |
| `POST` | `/api/service-records/{id}/reopen` | Reopen a returned record |

### Service Parts

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/service-records/{serviceRecordId}/parts` | List service parts |
| `POST` | `/api/service-records/{serviceRecordId}/parts` | Add a service part |
| `PUT` | `/api/service-records/{serviceRecordId}/parts/{servicePartId}` | Update a service part |
| `DELETE` | `/api/service-records/{serviceRecordId}/parts/{servicePartId}` | Delete a service part |

## Roadmap

Planned professional extensions:

- Spring Security
- JWT authentication
- User accounts
- `ADMIN` and `TECHNICIAN` roles
- Role-based backend authorization
- Role-based frontend controls
- Dashboard charts
- Pagination
- Dockerfiles
- Docker Compose
- GitHub Actions
- Automated CI pipeline
- Production deployment

## Author

**Ersin Simsek**

Computer Engineering student with international study experience at Rzeszów University of Technology and practical IT maintenance experience at Mersin University.

This project was developed as a portfolio project for software development, IT systems and dual study opportunities.
