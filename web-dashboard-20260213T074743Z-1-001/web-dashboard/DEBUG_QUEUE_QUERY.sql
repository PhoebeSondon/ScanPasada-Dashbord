-- Run this query in Supabase SQL Editor to check your queue data

-- Check all queues for Biñan Bayan Terminal
SELECT 
    id,
    queue_name,
    route_name,
    terminal_id,
    is_active,
    ended_at,
    created_at
FROM queues
WHERE terminal_id = '4c378ab9-3d7f-4a0c-8e5f-9b2e1d6c8a7f'
ORDER BY created_at DESC;

-- If you see queues but they're not showing, check:
-- 1. is_active should be TRUE
-- 2. ended_at should be NULL

-- To fix queues that should be active:
-- UPDATE queues 
-- SET is_active = true, ended_at = NULL
-- WHERE terminal_id = '4c378ab9-3d7f-4a0c-8e5f-9b2e1d6c8a7f'
-- AND ended_at IS NULL;
