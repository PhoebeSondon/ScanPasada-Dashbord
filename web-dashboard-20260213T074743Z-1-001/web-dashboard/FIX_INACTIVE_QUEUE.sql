-- COMPLETE FIX: Set terminal_id AND activate queues for Biñan Bayan Terminal
-- The queues have NULL terminal_id, so they don't show up in the dashboard

-- Fix queues that belong to Biñan Bayan Terminal but have NULL terminal_id
UPDATE queues
SET 
    terminal_id = 5,
    is_active = TRUE
WHERE name LIKE '%Biñan Bayan%'
  AND terminal_id IS NULL;

-- Also activate any existing queues that already have terminal_id = 5
UPDATE queues
SET is_active = TRUE
WHERE terminal_id = 5
  AND is_active = FALSE;

-- Verify the changes
SELECT id, name, terminal_id, is_active, ended_at, created_at
FROM queues
WHERE terminal_id = 5 OR name LIKE '%Biñan Bayan%';
