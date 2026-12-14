# Architecture, workflow and database model

Technical documentation in English. The main project documentation is available in
[English](../README.md), [Türkçe](../README.tr.md) and [Deutsch](../README.de.md).

## How the application is organised

React requests the REST API. Controllers validate input and map requests. Services apply
maintenance rules, Spring Data JPA persists entities and PostgreSQL stores the records.
The API uses structured validation and error responses.

```mermaid
flowchart LR
    UI["React"] --> API["Spring Boot REST API"]
    API --> SERVICE["Service Layer"]
    SERVICE --> JPA["Spring Data JPA"]
    JPA --> DB[("PostgreSQL")]
    API --> OPENAPI["OpenAPI / Swagger UI"]
```

## Maintenance workflow

A typical case starts at `RECEIVED`, moves to `IN_PROGRESS` or `WAITING_FOR_PART`, then
reaches `COMPLETED`. Completion requires a diagnosis and repair action. Recording the
handover marks it `RETURNED`. Returned records and their parts are read-only until an
explicit reopen with a reason, which restores `COMPLETED`.

The device is `UNDER_MAINTENANCE` when a record is open prior to completion, `REPAIRED`
after completion or reopening, and `ACTIVE` after return.

## Business rules

- Inventory numbers, and serial numbers when supplied, must be unique.
- A device with maintenance history cannot be deleted.
- A device cannot have more than one open service record at a time.

## Database model

Inventory and serial numbers are identified on the device. Service records hold status
and repair details, the handover holds delivery and return details, and service parts
hold quantity and unit cost.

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
