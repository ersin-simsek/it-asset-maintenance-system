-- Includes both new and reopened records, even across concurrent transactions.
CREATE UNIQUE INDEX IF NOT EXISTS uq_one_open_record_per_device
    ON service_records (device_id) WHERE status <> 'RETURNED';
