# IT-Inventar- und Wartungsmanagementsystem

[English](README.md) | [Deutsch](README.de.md)

Eine Full-Stack-Webanwendung zur Verwaltung von IT-Geräten und zur Dokumentation des gesamten Wartungsprozesses – von der Annahme eines Geräts bis zur Diagnose, Reparatur, Ersatzteilverwaltung und Rückgabe.

![Dashboard](docs/screenshots/dashboard.png)

## Projekthintergrund

Dieses Projekt basiert auf einem realen Arbeitsablauf, den ich während meiner Tätigkeit in der IT-Abteilung der Universität Mersin im Rahmen eines İŞKUR-Programms kennengelernt habe.

Computer, Monitore, Drucker und andere IT-Geräte wurden zur Reparatur oder Wartung in die Abteilung gebracht. Dabei mussten Geräteinformationen, Kontaktdaten, gemeldete Probleme, Diagnosen, Reparaturmaßnahmen, verwendete Ersatzteile und Rückgabeinformationen dokumentiert werden.

Die Anwendung digitalisiert diesen Prozess und erstellt für jedes Gerät eine nachvollziehbare Wartungshistorie.

## Hauptfunktionen

### Geräteverwaltung

- IT-Geräte erfassen, anzeigen und bearbeiten
- Eindeutige Inventar- und Seriennummern
- Gerätetyp, Marke, Modell und Abteilung
- Standort und verantwortliche Person
- Kaufdatum und Notizen
- Suche, Filterung und Sortierung
- Vollständige Wartungshistorie
- Geschützter Löschvorgang

### Wartungsverwaltung

- Geräte zur Wartung annehmen
- Kontaktdaten der übergebenden Person speichern
- Gemeldetes Problem und Priorität erfassen
- Techniker zuweisen
- Diagnose und durchgeführte Maßnahmen dokumentieren
- Übergabe- und Rückgabeinformationen verwalten
- Suche, Filterung und Sortierung
- Mehrere offene Wartungsvorgänge für dasselbe Gerät verhindern

### Wartungsstatus

```mermaid
stateDiagram-v2
    [*] --> RECEIVED
    RECEIVED --> IN_PROGRESS
    IN_PROGRESS --> WAITING_FOR_PART
    WAITING_FOR_PART --> IN_PROGRESS
    IN_PROGRESS --> COMPLETED
    WAITING_FOR_PART --> COMPLETED
    COMPLETED --> RETURNED
    RETURNED --> COMPLETED: Mit Begründung erneut öffnen
```

### Ersatzteile und Kosten

- Ersatzteile hinzufügen, bearbeiten und löschen
- Menge und Stückpreis speichern
- Gesamtkosten automatisch berechnen
- Änderungen nach der Geräterückgabe verhindern

### Dashboard

- Gerätestatistiken
- Wartungsstatistiken
- Prioritätsübersicht
- Zuletzt registrierte Geräte
- Zuletzt eröffnete Wartungsvorgänge

## Verwendete Technologien

### Backend

- Java 17
- Spring Boot 4.1.0
- Spring Web MVC
- Spring Data JPA
- Jakarta Bean Validation
- PostgreSQL 17
- Maven
- OpenAPI und Swagger UI

### Frontend

- React 19
- JavaScript
- Vite 8
- React Router
- Lucide React
- HTML und CSS

### Tests und Qualität

- JUnit 5
- Mockito
- Vitest
- React Testing Library
- ESLint
- Vite Production Build

Das Projekt enthält derzeit **24 erfolgreiche automatisierte Tests**:

- 18 Backend-Tests
- 6 Frontend-Tests

## Screenshots

### Geräteverwaltung

![Geräteverwaltung](docs/screenshots/devices.png)

### Wartungsvorgänge

![Wartungsvorgänge](docs/screenshots/service-records.png)

### Wartungsdetails

![Wartungsdetails](docs/screenshots/service-record-details.png)

### Ersatzteilverwaltung

![Ersatzteilverwaltung](docs/screenshots/parts-management.png)

### API-Dokumentation

![Swagger UI](docs/screenshots/swagger-ui.png)

## Lokale Installation

### Voraussetzungen

- Java 17
- Node.js
- PostgreSQL 17
- Git

### Datenbank erstellen

```sql
CREATE DATABASE it_asset_management;
```

### PostgreSQL-Passwort konfigurieren

Windows PowerShell:

```powershell
$env:DB_PASSWORD="postgresql_passwort"
```

### Backend starten

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Backend:

```text
http://localhost:8080
```

Swagger UI:

```text
http://localhost:8080/swagger-ui.html
```

### Frontend starten

```powershell
cd frontend
npm install
npm run dev
```

Frontend:

```text
http://localhost:5173
```

## Tests ausführen

Backend:

```powershell
cd backend
.\mvnw.cmd test
```

Frontend:

```powershell
cd frontend
npm test
npm run lint
npm run build
```

## Geplante Erweiterungen

- Spring Security
- JWT-Authentifizierung
- Benutzerkonten
- Rollen `ADMIN` und `TECHNICIAN`
- Rollenbasierte Berechtigungen
- Docker und Docker Compose
- GitHub Actions
- CI-Pipeline
- Deployment

## Autor

**Ersin Simsek**

Informatikstudent mit internationaler Studienerfahrung an der Technischen Universität Rzeszów und praktischer Erfahrung in der IT-Wartung an der Universität Mersin.

Eine ausführliche technische Dokumentation befindet sich in der [englischen README](README.md).