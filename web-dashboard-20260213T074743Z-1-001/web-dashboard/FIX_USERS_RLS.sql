-- Fix RLS policies on users table to allow dashboard to read driver info

-- Enable RLS on users table (if not already enabled)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow anonymous read access to users" ON users;
DROP POLICY IF EXISTS "Allow public read access to users" ON users;

-- Create policy to allow anonymous (dashboard) read access to user data
CREATE POLICY "Allow anonymous read access to users"
ON users
FOR SELECT
TO anon
USING (true);

-- Verify the policy was created
SELECT schemaname, tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE tablename = 'users';
