# Queue Display Dashboard - Setup Guide

## Overview
This is a real-time web dashboard that displays active queues, drivers, and passenger counts for the ScanPasada terminal system.

## Features
- Real-time updates using Supabase subscriptions
- Shows terminal name, active queues, and queued drivers
- Displays driver position, name, passenger count, and status
- Auto-refreshes every 30 seconds as backup
- Responsive design that works on various screen sizes
- Visual indicators for connection status

## Setup Instructions

### 1. Configure Supabase Connection

Open `queue-display.html` and update these values (around line 165):

```javascript
const SUPABASE_URL = 'YOUR_SUPABASE_URL_HERE';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY_HERE';
const TERMINAL_ID = 'YOUR_TERMINAL_ID_HERE'; // Or set to null to show all terminals
```

**Where to find these values:**
- `SUPABASE_URL`: Your Supabase project URL (e.g., `https://xxxxx.supabase.co`)
- `SUPABASE_ANON_KEY`: Your Supabase anonymous/public key
- `TERMINAL_ID`: The terminal name you want to display (e.g., `'Larkin Central Terminal'`) or `null` for all terminals

### 2. Enable Realtime in Supabase

Make sure Realtime is enabled for the required tables:

1. Go to your Supabase Dashboard
2. Navigate to Database → Replication
3. Enable replication for these tables:
   - `queues`
   - `queue_drivers`
   - `users` (for driver names)

### 3. Configure RLS Policies

The dashboard needs read access to these tables. Run this SQL in your Supabase SQL Editor:

```sql
-- Allow public read access to queues
CREATE POLICY "Allow public read access to active queues"
ON queues FOR SELECT
USING (status = 'active');

-- Allow public read access to queue_drivers
CREATE POLICY "Allow public read access to queue drivers"
ON queue_drivers FOR SELECT
USING (true);

-- Allow public read access to user names
CREATE POLICY "Allow public read access to user names"
ON users FOR SELECT
USING (true);
```

### 4. Deploy the Dashboard

#### Option A: Local Testing
1. Simply open `queue-display.html` in a web browser
2. The dashboard will load and connect to Supabase

#### Option B: Web Server Deployment
1. Upload `queue-display.html` to your web server
2. Access it via your domain (e.g., `https://yourdomain.com/queue-display.html`)

#### Option C: Supabase Storage (Recommended)
1. Go to Supabase Dashboard → Storage
2. Create a new public bucket called `public-dashboard`
3. Upload `queue-display.html`
4. Get the public URL and share it

## Customization

### Change Colors
Edit the CSS variables in the `<style>` section:
- Terminal name color: `.terminal-name { color: #a0ff00; }`
- Background gradient: `body { background: linear-gradient(...); }`
- Status badges: `.status-active`, `.status-loading`, etc.

### Change Refresh Rate
Modify line 285:
```javascript
setInterval(fetchQueueData, 30000); // 30000ms = 30 seconds
```

### Filter by Specific Terminal
Set the `TERMINAL_ID` constant to your terminal name:
```javascript
const TERMINAL_ID = 'Larkin Central Terminal';
```

## Troubleshooting

### Dashboard shows "Loading..." forever
- Check browser console for errors (F12)
- Verify Supabase URL and API key are correct
- Ensure RLS policies allow public read access

### Real-time updates not working
- Check that Realtime is enabled in Supabase Dashboard
- Verify replication is enabled for `queues` and `queue_drivers` tables
- Check browser console for subscription errors

### No queues displayed
- Verify there are active queues in your database
- Check the `TERMINAL_ID` filter matches your terminal names
- Ensure RLS policies allow reading the data

## Display on Large Screen

For best results on a TV or large monitor:
1. Open the HTML file in a browser
2. Press F11 for fullscreen mode
3. Set browser zoom to fit your screen (Ctrl + Plus/Minus)
4. Consider using a browser extension to prevent screen sleep

## Browser Compatibility

Tested and working on:
- Chrome/Edge (Recommended)
- Firefox
- Safari

## Security Notes

- The dashboard uses the Supabase anonymous key (safe for public use)
- RLS policies ensure only appropriate data is accessible
- No authentication required for read-only display
- Do not expose admin or service role keys in the HTML file
