[English](README.md) | [Türkçe](README.tr.md) | [Deutsch](README.de.md)

# IT Asset & Maintenance Management System

Eine Full-Stack-Webanwendung zur Erfassung von Geräteannahme, Wartung, Reparaturen und Ersatzteilen.

## Projekthintergrund

Während meiner Tätigkeit in der IT-Abteilung der Universität Mersin habe ich beobachtet, dass die Annahme von Geräten und Reparaturvorgänge mit Papierformularen dokumentiert wurden.

Dieses Projekt entstand aus der Idee, diese Abläufe zu digitalisieren. Die Webanwendung ermöglicht die zentrale Verwaltung von Geräten, gemeldeten Fehlern, Reparaturen, Wartungsverläufen und Ersatzteilen.

Es handelt sich um ein eigenständiges Portfolio-Projekt, das von realen Arbeitsabläufen inspiriert wurde.

## Funktionen

- Geräte erfassen und das Inventar durchsuchen, filtern und sortieren. Zustand, Standort, zuständige Abteilung und Wartungsverlauf nachvollziehen.
- Einen Servicevorgang mit Übergabedaten, Fehler und Priorität anlegen. Diagnose, Reparaturmaßnahmen, zuständige Person und Rückgabe erfassen.
- Ersatzteile, Anzahl, Stückkosten und Summen verfolgen. Das Dashboard zeigt Kennzahlen, Prioritäten und aktuelle Vorgänge.
- Das Backend prüft Inventarnummern und angegebene Seriennummern auf Eindeutigkeit. Es verhindert das Löschen von Geräten mit Wartungsverlauf und mehrere offene Vorgänge pro Gerät.

## Screenshots

![Dashboard](docs/screenshots/dashboard.png)

[Geräteinventar](docs/screenshots/devices.png)

[Servicevorgänge](docs/screenshots/service-records.png)

[Details eines Servicevorgangs](docs/screenshots/service-record-details.png)

[Ersatzteile und Kosten](docs/screenshots/parts-management.png)

[Swagger UI](docs/screenshots/swagger-ui.png)

## Technologien

- Java 17, Spring Boot 4.1.0, Spring MVC, Spring Data JPA, Jakarta Bean Validation, Maven
- PostgreSQL 17, springdoc OpenAPI 3.1.0, Swagger UI
- JavaScript, React 19.2.8, React Router 7.18.2, Vite 8.2.1, Node.js 24
- JUnit, Mockito, Vitest 4.1.10, React Testing Library, ESLint

## Anwendungsarchitektur

React sendet Anfragen an die REST-API. Controller prüfen die Eingaben und leiten die Anfragen weiter. Die Services setzen die Wartungsregeln um. Spring Data JPA speichert die Entitäten in PostgreSQL. Die API liefert strukturierte Validierungs- und Fehlermeldungen.

```mermaid
flowchart LR
    UI["React"] --> API["Spring Boot REST API"]
    API --> SERVICE["Service Layer"]
    SERVICE --> JPA["Spring Data JPA"]
    JPA --> DB[("PostgreSQL")]
    API --> OPENAPI["OpenAPI / Swagger UI"]
```

## Wartungsablauf

Ein typischer Vorgang beginnt mit `RECEIVED`, durchläuft `IN_PROGRESS` oder `WAITING_FOR_PART` und erreicht `COMPLETED`. Der Abschluss setzt eine Diagnose und eine Reparaturmaßnahme voraus. Die erfasste Rückgabe setzt den Status auf `RETURNED`. Vorgang und Teile sind danach schreibgeschützt. Eine Wiedereröffnung mit Begründung setzt den Vorgang auf `COMPLETED` zurück.

Das Gerät hat vor dem Abschluss den Status `UNDER_MAINTENANCE`, nach Abschluss oder Wiedereröffnung `REPAIRED` und nach der Rückgabe `ACTIVE`.

## Datenbankmodell

Inventar- und Seriennummer gehören zum Gerät. Der Vorgang erfasst Status und Reparaturdetails, die Übergabe erfasst Annahme und Rückgabe, und die Teile erfassen Anzahl und Stückkosten.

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

## Erste Schritte

JDK 17, Node.js 24, PostgreSQL 17 und Git installieren. Das Repository klonen und die Datenbank mit einem PostgreSQL-Client anlegen.

```bash
git clone https://github.com/ersin-simsek/it-asset-maintenance-system.git
cd it-asset-maintenance-system
```

```sql
CREATE DATABASE it_asset_management;
```

Das lokale Backend verbindet sich als `postgres` mit `localhost:5432`. Im Backend-Terminal `DB_PASSWORD` auf das Passwort der lokalen Datenbank setzen. Den passenden Befehl im Stammverzeichnis des geklonten Repositorys ausführen.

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

Das Frontend in einem zweiten Terminal im Stammverzeichnis starten.

```bash
cd frontend
npm ci
npm run dev
```

Das Frontend läuft unter `http://localhost:5173`, die API unter `http://localhost:8080`. Hibernate aktualisiert beim Start das lokale Datenbankschema.

## API-Dokumentation

`http://localhost:8080/swagger-ui.html` öffnet die interaktive API-Dokumentation. Das OpenAPI-JSON liegt unter `http://localhost:8080/v3/api-docs`.

### API-Endpunkte

| Methode | Endpunkt |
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

## Tests

Der Quellcode enthält 18 JUnit-Backend-Tests und sechs Vitest-Komponententests. GitHub Actions führt beide Testsuiten, ESLint und den Produktionsbuild aus. [GitHub Actions](https://github.com/ersin-simsek/it-asset-maintenance-system/actions/workflows/ci.yml)

Für Backend-Tests in `backend/` den Befehl `./mvnw test` (`.\mvnw.cmd test` unter Windows) ausführen. In `frontend/` zuerst `npm ci`, anschließend `npm test`, `npm run lint` oder `npm run build` ausführen.

## Projektstruktur

- [`backend/`](backend/) · Spring-Boot-API, Servicelogik und Tests
- [`frontend/`](frontend/) · React-Seiten, Komponenten, API-Client und Tests
- [`docs/screenshots/`](docs/screenshots/) · Screenshots der Anwendung

[MIT-Lizenz](LICENSE)
