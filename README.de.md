[English](README.md) | [Türkçe](README.tr.md) | [Deutsch](README.de.md)

# IT Asset & Maintenance Management System

**[Live-Demo öffnen](https://ersin-simsek.github.io/it-asset-maintenance-system/)** · Geräte ansehen, Reparaturen erfassen und Ersatzteile hinzufügen. Die React-Demo verwendet Beispieldaten im Arbeitsspeicher. Beim Neuladen werden Änderungen zurückgesetzt. Für Anmeldung, Spring Boot und PostgreSQL siehe Docker Compose weiter unten.

Während meiner praktischen Tätigkeit in der IT-Abteilung der Universität Mersin im Rahmen eines İŞKUR-Studentenprogramms habe ich beobachtet, dass Geräteübergaben, Wartungen und Reparaturen mit Papierformularen dokumentiert wurden.

Ich wollte diese Abläufe einfacher gestalten und habe deshalb eine Webanwendung entwickelt. Mit der Anwendung können Geräte erfasst, Störungen und Reparaturen verfolgt sowie Wartungsverläufe und verwendete Ersatzteile eingesehen werden.

Das Projekt ist ein eigenständiges Portfolio-Projekt, das aus einer beobachteten praktischen Anforderung entstanden ist. Es ist kein offiziell eingesetztes System der Universität.

![Dashboard mit Übersicht zu Geräten und Wartung](docs/screenshots/dashboard.png)

## Was die Anwendung tut

- Geräte erfassen und das Inventar durchsuchen, filtern und sortieren. Zustand, Standort, Abteilung und Wartungsverlauf lassen sich nachvollziehen.
- Einen Vorgang mit Übergabedaten, gemeldeter Störung und Priorität anlegen und anschließend Diagnose, durchgeführte Arbeit, Techniker und Rückgabe erfassen.
- Ersatzteile mit Anzahl und Stückkosten auflisten. Das Dashboard fasst Geräte, offene Vorgänge und letzte Aktivitäten zusammen.
- Das Backend prüft die Eindeutigkeit von Inventar- (und, falls angegeben, Serien-)Nummern, verhindert das Löschen von Geräten mit Verlauf und lässt pro Gerät nur einen offenen Vorgang zu.

## Technologien

Java 17 · Spring Boot 4.1.0 · React 19.2.8 · PostgreSQL 17 · Maven · Vite  
Alle Versionsangaben: [Tests und Abhängigkeitsversionen](docs/testing.md)

## Projektstruktur

- `backend/` — Spring-Boot-API, Service-Logik und Tests
- `frontend/` — React-Seiten, Komponenten, API-Client und Tests
- `docs/screenshots/` — Screenshots der Anwendung

## Technische Dokumentation (Englisch)

- [Architektur, Ablauf und Datenbankmodell](docs/architecture.md)
- [API-Dokumentation](docs/api.md)
- [Tests](docs/testing.md)

Weitere Screenshots: [Geräteinventar](docs/screenshots/devices.png) · [Servicevorgänge](docs/screenshots/service-records.png) · [Details eines Vorgangs](docs/screenshots/service-record-details.png) · [Ersatzteile und Kosten](docs/screenshots/parts-management.png) · [Swagger UI](docs/screenshots/swagger-ui.png)

## Docker Compose

Kopiere `.env.example` im Stammverzeichnis nach `.env` und setze drei unterschiedliche Passwörter. Starte den folgenden Befehl und öffne http://localhost:8080. Melde dich als `viewer` zum Lesen oder als `editor` zum Bearbeiten an. Setze bei manueller Installation alle drei Variablen im Backend-Terminal.

```bash
docker compose up --build
```

[Bestehende Datenbanken und Anmeldetests](docs/access.md)

## Lokal starten

Benötigt werden JDK 17, Node.js 24, PostgreSQL 17 und Git.

```bash
git clone https://github.com/ersin-simsek/it-asset-maintenance-system.git
cd it-asset-maintenance-system
```

Die Datenbank z. B. mit einem PostgreSQL-Client anlegen:

```sql
CREATE DATABASE it_asset_management;
```

Das lokale Backend verbindet sich als `postgres` mit `localhost:5432`. Im Backend-Terminal `DB_PASSWORD` auf das Passwort der lokalen Datenbank setzen und das Backend starten:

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

In einem zweiten Terminal das Frontend starten:

```bash
cd frontend
npm ci
npm run dev
```

Das Frontend läuft unter `http://localhost:5173`, die API unter `http://localhost:8080`. Hibernate aktualisiert beim Start das lokale Datenbankschema. API-Seiten und Testbefehle stehen in der [API-Dokumentation](docs/api.md) und unter [Tests](docs/testing.md).

[MIT-Lizenz](LICENSE)
