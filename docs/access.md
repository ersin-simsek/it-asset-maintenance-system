# Local access and upgrades

Use synthetic data. The two accounts are configured at startup and use the Spring Security form login and session cookies. This local HTTP configuration is intended for loopback use. Do not expose it publicly. Keep .env out of Git. The PostgreSQL volume retains its initial password across restarts.

Before upgrading an existing database, back it up and check for open duplicates:

```sql
SELECT device_id, count(*) FROM service_records
WHERE status <> 'RETURNED' GROUP BY device_id HAVING count(*) > 1;
```

Review conflicting histories before starting the new version. Startup fails if PostgreSQL cannot build the unique index. No history is removed automatically.

## Smoke test

1. Open the application in a private window and verify the login screen.
2. Sign in as viewer. Confirm the device list loads and a write is denied. Both roles see the same controls.
3. Sign out and use editor to create a test device. Open a maintenance record and verify that another cannot be opened for that device.
4. Refresh /devices directly. Confirm the UI loads. Stop with `docker compose down` and start again to verify persistence.

API writes require a session and the header named by the authenticated GET /api/csrf response with its token value. The React client sends it automatically.
