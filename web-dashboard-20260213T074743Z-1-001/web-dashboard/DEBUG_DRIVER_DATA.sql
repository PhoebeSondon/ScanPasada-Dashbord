-- Debug query to check driver data and relationships
-- Run this in your Supabase SQL Editor to see what's actually in your database

-- 1. Check queue_drivers data for terminal 5
SELECT 
    qd.id as queue_driver_id,
    qd.queue_id,
    qd.driver_id,
    qd.position,
    qd.status,
    qd.joined_at,
    q.route_name,
    q.is_active,
    q.ended_at
FROM queue_drivers qd
JOIN queues q ON qd.queue_id = q.id
WHERE q.terminal_id = 5 
  AND q.is_active = true 
  AND q.ended_at IS NULL
ORDER BY q.id, qd.position;

-- 2. Check if users exist for these driver_ids
SELECT 
    qd.driver_id,
    qd.position,
    u.uid as user_uid,
    u.full_name,
    u.email,
    u.vehicle_plate_number,
    u.user_type,
    CASE 
        WHEN u.uid IS NULL THEN 'USER NOT FOUND'
        WHEN u.full_name IS NULL THEN 'MISSING full_name'
        WHEN u.vehicle_plate_number IS NULL THEN 'MISSING vehicle_plate_number'
        ELSE 'OK'
    END as status
FROM queue_drivers qd
LEFT JOIN users u ON qd.driver_id::text = u.uid::text
WHERE qd.queue_id IN (
    SELECT id FROM queues WHERE terminal_id = 5 AND is_active = true AND ended_at IS NULL
)
ORDER BY qd.position;

-- 3. Check all columns in users table
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'users' 
  AND table_schema = 'public'
ORDER BY ordinal_position;

-- 4. Check sample users data (first 5 users)
SELECT 
    uid, 
    full_name, 
    email, 
    vehicle_plate_number, 
    user_type,
    created_at
FROM users 
ORDER BY created_at DESC
LIMIT 5;

-- 5. Check if there are any drivers (user_type = 'driver')
SELECT 
    uid,
    full_name,
    email,
    vehicle_plate_number,
    user_type
FROM users
WHERE user_type = 'driver'
LIMIT 5;
