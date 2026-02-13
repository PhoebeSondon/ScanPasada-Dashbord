-- Fix queue_drivers foreign key - assuming column is driver_id not user_id
-- This matches the Android app's schema

-- Drop existing constraint if it exists
ALTER TABLE queue_drivers 
DROP CONSTRAINT IF EXISTS queue_drivers_driver_id_fkey;

ALTER TABLE queue_drivers 
DROP CONSTRAINT IF EXISTS queue_drivers_user_id_fkey;

-- Recreate the foreign key constraint with correct column name
-- The column should be driver_id referencing users(id)
ALTER TABLE queue_drivers
ADD CONSTRAINT queue_drivers_driver_id_fkey 
FOREIGN KEY (driver_id) 
REFERENCES users(id) 
ON DELETE CASCADE;

-- Refresh the schema cache
NOTIFY pgrst, 'reload schema';

-- Verify the foreign key exists
SELECT
    tc.constraint_name,
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND tc.table_name = 'queue_drivers';
