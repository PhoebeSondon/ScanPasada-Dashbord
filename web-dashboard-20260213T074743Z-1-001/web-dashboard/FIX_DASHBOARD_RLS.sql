-- Fix RLS policies for dashboard to read queues, queue_drivers, and passenger_trips
-- Run this in your Supabase SQL Editor

-- Enable RLS on queues table (if not already enabled)
ALTER TABLE queues ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public read access to queues" ON queues;
DROP POLICY IF EXISTS "Allow public read access to queue_drivers" ON queue_drivers;
DROP POLICY IF EXISTS "Allow public read access to users for dashboard" ON users;
DROP POLICY IF EXISTS "Allow public read access to passenger_trips" ON passenger_trips;

-- Create policy to allow public (anonymous) read access to queues
CREATE POLICY "Allow public read access to queues"
ON queues
FOR SELECT
TO anon
USING (true);

-- Create policy to allow public read access to queue_drivers
CREATE POLICY "Allow public read access to queue_drivers"
ON queue_drivers
FOR SELECT
TO anon
USING (true);

-- Create policy to allow public read access to users (for driver names)
CREATE POLICY "Allow public read access to users for dashboard"
ON users
FOR SELECT
TO anon
USING (true);

-- Create policy to allow public read access to passenger_trips (for counts)
CREATE POLICY "Allow public read access to passenger_trips"
ON passenger_trips
FOR SELECT
TO anon
USING (true);

-- Verify the policies were created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename IN ('queues', 'queue_drivers', 'users', 'passenger_trips')
ORDER BY tablename, policyname;
