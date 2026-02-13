-- Fix queue_drivers.driver_id column type mismatch
-- The driver_id should be UUID to match users.uid

-- Step 1: Check current data type
SELECT 
    column_name, 
    data_type,
    udt_name
FROM information_schema.columns 
WHERE table_name = 'queue_drivers' 
  AND column_name = 'driver_id';

-- Step 2: Alter the column type from VARCHAR to UUID
-- This will only work if all existing driver_id values are valid UUIDs
ALTER TABLE queue_drivers 
ALTER COLUMN driver_id TYPE uuid USING driver_id::uuid;

-- Step 3: Verify the change
SELECT 
    column_name, 
    data_type,
    udt_name
FROM information_schema.columns 
WHERE table_name = 'queue_drivers' 
  AND column_name = 'driver_id';

-- Step 4: Test the join now works without casting
SELECT 
    qd.driver_id,
    qd.position,
    u.uid,
    u.full_name,
    u.vehicle_plate_number
FROM queue_drivers qd
LEFT JOIN users u ON qd.driver_id = u.uid
WHERE qd.queue_id IN (
    SELECT id FROM queues WHERE terminal_id = 5 AND is_active = true AND ended_at IS NULL
)
ORDER BY qd.position
LIMIT 5;
