-- Fix queue_drivers foreign key relationship issue
-- This ensures the foreign key to users table is properly configured

-- First, check if the constraint exists and drop it if needed
ALTER TABLE queue_drivers 
DROP CONSTRAINT IF EXISTS queue_drivers_user_id_fkey;

-- Recreate the foreign key constraint with proper configuration
ALTER TABLE queue_drivers
ADD CONSTRAINT queue_drivers_user_id_fkey 
FOREIGN KEY (user_id) 
REFERENCES users(id) 
ON DELETE CASCADE;

-- Ensure the column exists and is properly typed
-- (This should already be correct, but just in case)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'queue_drivers' 
        AND column_name = 'user_id'
    ) THEN
        ALTER TABLE queue_drivers ADD COLUMN user_id UUID REFERENCES users(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Refresh the schema cache
NOTIFY pgrst, 'reload schema';

-- Verify the foreign key exists
SELECT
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
  AND tc.table_name = 'queue_drivers'
  AND kcu.column_name = 'user_id';
