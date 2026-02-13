# Scan Pasada - Web Dashboard

A real-time web dashboard for monitoring terminal queues, drivers, and passenger counts.

## Features

- **Real-time Updates**: Live monitoring of queue status, driver positions, and passenger counts
- **Terminal Selection**: Switch between different terminals
- **Queue Management**: View active queues with driver lists and passenger counts
- **Driver Tracking**: Monitor driver positions, status, and join times
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Auto-refresh**: Automatic data refresh every 5 seconds
- **Connection Status**: Visual indicators for connection health

## Quick Start

### 1. Configuration (Already Done!)

Your Supabase credentials are already configured in `config.js`:
- URL: `https://ieewhtukdhvmiayeebid.supabase.co`
- Anon Key: Configured ✓

### 2. Run the Dashboard

You have several options to run the dashboard locally:

#### Option A: Using Python (Recommended)
```bash
cd "ScanPasadav2/web-dashboard"
python -m http.server 8000
```
Then open: http://localhost:8000

#### Option B: Using Node.js
```bash
cd "ScanPasadav2/web-dashboard"
npx http-server -p 8000
```
Then open: http://localhost:8000

#### Option C: Using PHP
```bash
cd "ScanPasadav2/web-dashboard"
php -S localhost:8000
```
Then open: http://localhost:8000

#### Option D: Just open the file
Simply double-click `index.html` (may have CORS issues with some browsers)

### 3. Using the Dashboard

1. Open the dashboard in your browser
2. The dashboard automatically loads data for "Biñan Bayan Terminal"
3. View real-time queue information, drivers, and passenger counts
4. The dashboard auto-refreshes every 5 seconds
5. Click the "Refresh" button to manually update data

**Note**: This dashboard is configured to show only "Biñan Bayan Terminal" data. To change the terminal, edit `fixedTerminalName` in `config.js`.

## Files Overview

- **index.html** - Main dashboard interface
- **styles.css** - Styling and responsive design
- **config.js** - Configuration (Supabase credentials and settings)
- **dashboard.js** - Core application logic and real-time updates
- **README.md** - This file

## Dashboard Features Explained

### Terminal Information Card
Shows:
- Terminal name
- Number of active queues
- Total drivers in all queues
- Total passengers across all queues

### Queue Cards
Each queue displays:
- Queue name and route
- Current status (Waiting, Loading, On Trip, Completed)
- List of drivers with their positions
- Number of passengers
- Driver join times

### Real-time Updates
The dashboard automatically updates when:
- A new queue is created
- A driver joins or leaves a queue
- A passenger boards
- Queue status changes

## Configuration Options

You can customize the dashboard behavior in `config.js`:

```javascript
const DASHBOARD_CONFIG = {
    refreshInterval: 5000,        // Auto-refresh interval (5 seconds)
    autoRefresh: true,           // Enable/disable auto-refresh
    maxDriversPerQueue: 10,      // Max drivers shown per queue card
    showEmptyQueues: true        // Show queues with no drivers
};
```

## Database Requirements

The dashboard expects these Supabase tables:
- `terminals` - Terminal information
- `queues` - Queue data with terminal relationships
- `queue_drivers` - Driver positions in queues
- `users` - User information (drivers)
- `passenger_trips` - Passenger boarding data

## Troubleshooting

### Dashboard shows "No Active Queues"
- Make sure you have terminals in your database
- Ensure queues have `status = 'active'`
- Check that queues are linked to the selected terminal

### Connection Error
- Verify your internet connection
- Check that Supabase credentials are correct
- Ensure RLS policies allow read access (see below)

### Data not updating
- Check browser console for errors (F12)
- Verify real-time subscriptions are enabled in Supabase
- Ensure RLS policies allow real-time access

## Row Level Security (RLS) Policies

For the dashboard to work, you need to allow public read access to these tables. Run this SQL in your Supabase SQL Editor:

```sql
-- Allow public read access to terminals
CREATE POLICY "Allow public read access" ON terminals
FOR SELECT USING (true);

-- Allow public read access to queues
CREATE POLICY "Allow public read access" ON queues
FOR SELECT USING (true);

-- Allow public read access to queue_drivers
CREATE POLICY "Allow public read access" ON queue_drivers
FOR SELECT USING (true);

-- Allow public read access to users (for driver names)
CREATE POLICY "Allow public read access" ON users
FOR SELECT USING (true);

-- Allow public read access to passenger_trips
CREATE POLICY "Allow public read access" ON passenger_trips
FOR SELECT USING (true);
```

**Note**: These policies allow anyone to read the data. For production, you may want to restrict access based on authentication or IP address.

## Deployment Options

### Option 1: Netlify (Easiest)
1. Create account at https://netlify.com
2. Drag and drop the `web-dashboard` folder
3. Your dashboard is live!

### Option 2: Vercel
1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel` in the web-dashboard folder
3. Follow the prompts

### Option 3: GitHub Pages
1. Create a GitHub repository
2. Push the web-dashboard files
3. Enable GitHub Pages in repository settings
4. Access at: `https://yourusername.github.io/repo-name`

### Option 4: Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

## Browser Compatibility

- Chrome/Edge: ✓ Full support
- Firefox: ✓ Full support
- Safari: ✓ Full support
- Mobile browsers: ✓ Responsive design

## Security Notes

- The anon key is safe to expose in client-side code
- Use RLS policies to control data access
- For production, consider IP restrictions
- Monitor usage in Supabase dashboard

## Support

If you encounter issues:
1. Check browser console (F12) for errors
2. Verify Supabase connection in Network tab
3. Ensure database tables exist and have data
4. Check RLS policies are configured correctly

## Next Steps

1. Run the dashboard locally to test
2. Add sample data to your database (if needed)
3. Configure RLS policies for public access
4. Deploy to a hosting service for public access
5. Share the URL with your team!

---

**Dashboard Status**: ✓ Ready to use
**Configuration**: ✓ Complete
**Next Action**: Run locally and test!
