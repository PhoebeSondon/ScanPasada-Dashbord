// Supabase Configuration
const SUPABASE_CONFIG = {
    url: 'https://ieewhtukdhvmiayeebid.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImllZXdodHVrZGh2bWlheWVlYmlkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA0MDE3NTIsImV4cCI6MjA3NTk3Nzc1Mn0.1k4p0EJuzHn6P3KpwOx6nw0vJ_D9ybB9jkoo6ILf5ss'
};

// Dashboard Configuration
const DASHBOARD_CONFIG = {
    // Fixed terminal - dashboard will only show data for this terminal
    // Use terminal ID for more reliable matching (avoids encoding issues with special characters)
    fixedTerminalId: 5, // Biñan Bayan Terminal
    fixedTerminalName: 'Biñan Bayan Terminal', // Display name only
    
    // Refresh intervals (in milliseconds)
    refreshInterval: 5000, // 5 seconds
    connectionTimeout: 10000, // 10 seconds
    
    // Auto-refresh settings
    autoRefresh: true,
    
    // Display settings
    maxDriversPerQueue: 10,
    showEmptyQueues: true,
    
    // Status colors
    statusColors: {
        waiting: '#f59e0b',
        loading: '#3b82f6',
        onTrip: '#10b981',
        completed: '#6b7280'
    },
    
    // Queue status mappings
    queueStatusMap: {
        'waiting': 'Waiting',
        'loading': 'Loading Passengers',
        'on_trip': 'On Trip',
        'completed': 'Completed'
    },
    
    // Driver status mappings
    driverStatusMap: {
        'waiting': 'Waiting in Queue',
        'loading': 'Loading Passengers',
        'on_trip': 'On Trip',
        'completed': 'Trip Completed'
    }
};

// API Endpoints (if using custom API)
const API_CONFIG = {
    baseUrl: '', // Leave empty if using Supabase directly
    endpoints: {
        terminals: '/api/terminals',
        queues: '/api/queues',
        drivers: '/api/drivers',
        passengers: '/api/passengers'
    }
};

// Export configurations
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        SUPABASE_CONFIG,
        DASHBOARD_CONFIG,
        API_CONFIG
    };
}
