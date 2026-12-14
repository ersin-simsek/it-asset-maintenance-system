# Testing and dependency versions

Technical documentation in English. The main project documentation is available in
[English](../README.md), [Türkçe](../README.tr.md) and [Deutsch](../README.de.md).

## Tests

The source contains 18 JUnit backend tests and six Vitest component tests. GitHub Actions
runs both suites, ESLint and a production build:
[GitHub Actions](https://github.com/ersin-simsek/it-asset-maintenance-system/actions/workflows/ci.yml)

From the repository root, run the backend tests with `./mvnw test` in `backend/`
(`.\mvnw.cmd test` on Windows). In `frontend/`, run `npm ci`, then `npm test`,
`npm run lint` or `npm run build`.

## Dependency versions used in this repository

- Java 17, Spring Boot 4.1.0, Spring MVC, Spring Data JPA, Jakarta Bean Validation, Maven
- PostgreSQL 17, springdoc OpenAPI 3.1.0, Swagger UI
- JavaScript, React 19.2.8, React Router 7.18.2, Vite 8.2.1 (see `frontend/package-lock.json`), Node.js 24
- JUnit, Mockito, Vitest 4.1.10, React Testing Library, ESLint

Versions come from `backend/pom.xml` and `frontend/package.json` / `package-lock.json`.
