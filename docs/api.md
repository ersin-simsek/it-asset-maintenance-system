# API documentation

Technical documentation in English. The main project documentation is available in
[English](../README.md), [Türkçe](../README.tr.md) and [Deutsch](../README.de.md).

Run the application locally (see the main README), then open:

- Interactive API: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`

## Endpoints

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

![Swagger UI](screenshots/swagger-ui.png)
