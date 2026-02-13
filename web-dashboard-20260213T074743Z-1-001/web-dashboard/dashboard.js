// Dashboard Application
class TerminalDashboard {
    constructor() {
        this.supabase = null;
        this.currentTerminal = null;
        this.refreshTimer = null;
        this.connectionStatus = 'disconnected';
        this.lastUpdate = null;
        
        this.init();
    }

    async init() {
        try {
            // Initialize Supabase client
            this.supabase = supabase.createClient(
                SUPABASE_CONFIG.url,
                SUPABASE_CONFIG.anonKey
            );

            // Setup event listeners
            this.setupEventListeners();
            
            // Load initial data
            await this.loadTerminals();
            
            // Setup real-time subscriptions
            this.setupRealtimeSubscriptions();
            
            // Start auto-refresh if enabled
            if (DASHBOARD_CONFIG.autoRefresh) {
                this.startAutoRefresh();
            }
            
            this.updateConnectionStatus('connected');
            this.hideLoading();
            
        } catch (error) {
            console.error('Failed to initialize dashboard:', error);
            this.showError('Failed to initialize dashboard. Please check your configuration.');
            this.updateConnectionStatus('error');
            this.hideLoading();
        }
    }

    setupEventListeners() {
        // Refresh button
        document.getElementById('refreshBtn').addEventListener('click', () => {
            this.refreshData();
        });

        // Window focus/blur for auto-refresh management
        window.addEventListener('focus', () => {
            if (DASHBOARD_CONFIG.autoRefresh && !this.refreshTimer) {
                this.startAutoRefresh();
            }
        });

        window.addEventListener('blur', () => {
            if (this.refreshTimer) {
                clearInterval(this.refreshTimer);
                this.refreshTimer = null;
            }
        });
    }

    async loadTerminals() {
        try {
            // Load the fixed terminal by ID (more reliable than name matching)
            const { data: terminal, error } = await this.supabase
                .from('terminals')
                .select('*')
                .eq('id', DASHBOARD_CONFIG.fixedTerminalId)
                .single();

            if (error) throw error;

            if (!terminal) {
                throw new Error(`Terminal with ID ${DASHBOARD_CONFIG.fixedTerminalId} not found in database`);
            }

            // Display terminal name
            document.getElementById('fixedTerminalName').textContent = terminal.name;
            
            // Set as current terminal and load data
            this.currentTerminal = terminal;
            await this.loadTerminalData();
            
        } catch (error) {
            console.error('Error loading terminal:', error);
            this.showError(`Failed to load terminal with ID ${DASHBOARD_CONFIG.fixedTerminalId}. Please ensure it exists in your database.`);
        }
    }

    async loadTerminalData() {
        if (!this.currentTerminal) return;

        try {
            console.log('Loading data for terminal:', this.currentTerminal);
            
            // Load ALL queues for the terminal (no filters in query)
            const { data: allQueues, error: queuesError } = await this.supabase
                .from('queues')
                .select('*')
                .eq('terminal_id', this.currentTerminal.id)
                .order('created_at');

            console.log('All queues for terminal:', { allQueues, queuesError });

            if (queuesError) {
                console.error('Queues error:', queuesError);
                throw queuesError;
            }

            if (!allQueues || allQueues.length === 0) {
                console.log('No queues found for this terminal');
                this.updateTerminalInfo([]);
                this.renderQueues([]);
                this.updateLastUpdated();
                return;
            }

            // Filter to only show active queues (is_active=true AND ended_at=null)
            const activeQueues = allQueues.filter(queue => 
                queue.is_active === true && queue.ended_at === null
            );
            
            console.log(`Found ${allQueues.length} total queues, ${activeQueues.length} are active`);

            if (activeQueues.length === 0) {
                console.log('No active queues found for this terminal');
                this.updateTerminalInfo([]);
                this.renderQueues([]);
                this.updateLastUpdated();
                return;
            }

            // Load queue drivers for each active queue
            const queuesWithDrivers = await Promise.all(
                activeQueues.map(async (queue) => {
                    // First, get queue_drivers (including passenger_count)
                    const { data: queueDrivers, error: driversError } = await this.supabase
                        .from('queue_drivers')
                        .select('id, position, status, joined_at, driver_id, passenger_count')
                        .eq('queue_id', queue.id)
                        .order('position');

                    if (driversError) {
                        console.error('Error loading drivers for queue:', queue.id, driversError);
                    }

                    // Then manually fetch user data for each driver
                    let driversWithUserData = [];
                    if (queueDrivers && queueDrivers.length > 0) {
                        driversWithUserData = await Promise.all(
                            queueDrivers.map(async (qd) => {
                                const { data: userData } = await this.supabase
                                    .from('users')
                                    .select('uid, name, email, plate_number')
                                    .eq('uid', qd.driver_id)
                                    .single();
                                
                                return {
                                    ...qd,
                                    users: userData
                                };
                            })
                        );
                    }

                    const { count: passengerCount } = await this.supabase
                        .from('passenger_trips')
                        .select('*', { count: 'exact', head: true })
                        .eq('queue_id', queue.id)
                        .eq('status', 'boarded');

                    return {
                        ...queue,
                        queue_drivers: driversWithUserData || [],
                        passengerCount: passengerCount || 0
                    };
                })
            );

            console.log('Queues with drivers:', queuesWithDrivers);

            this.updateTerminalInfo(queuesWithDrivers);
            this.renderQueues(queuesWithDrivers);
            this.updateLastUpdated();
            
        } catch (error) {
            console.error('Error loading terminal data:', error);
            this.showError(`Failed to load terminal data: ${error.message}`);
        }
    }

    updateTerminalInfo(queues) {
        const totalDrivers = queues.reduce((sum, queue) => sum + (queue.queue_drivers?.length || 0), 0);
        const activeQueues = queues.length;
        
        const waitingQueues = queues.filter(q => q.status === 'waiting').length;
        const onTripQueues = queues.filter(q => q.status === 'on_trip').length;

        // Update terminal info
        document.getElementById('terminalName').textContent = this.currentTerminal.name;
        document.getElementById('activeQueuesCount').textContent = activeQueues;
        document.getElementById('totalDrivers').textContent = totalDrivers;
        
        // Update queue stats
        document.getElementById('waitingQueues').textContent = waitingQueues;
        document.getElementById('onTripQueues').textContent = onTripQueues;
    }

    renderQueues(queues) {
        const container = document.getElementById('queuesGrid');
        
        if (!queues || queues.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <h3>No Active Queues</h3>
                    <p>There are currently no active queues for this terminal.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = queues.map(queue => this.createQueueCard(queue)).join('');
    }

    createQueueCard(queue) {
        const drivers = queue.queue_drivers || [];
        const passengerCount = queue.passengerCount || 0;

        return `
            <div class="queue-card">
                <div class="queue-table-header">
                    <h3>${queue.route_name || 'Unknown Route'}</h3>
                </div>
                
                <table class="queue-table">
                    <thead>
                        <tr>
                            <th>Queued Drivers & Plate Number</th>
                            <th>Passenger Count</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${drivers.length > 0 ? 
                            drivers
                                .sort((a, b) => a.position - b.position)
                                .map(driver => this.createDriverRow(driver, passengerCount))
                                .join('') 
                            : 
                            '<tr><td colspan="2" class="empty-cell">No drivers in queue</td></tr>'
                        }
                    </tbody>
                </table>
            </div>
        `;
    }

    createDriverRow(driver, passengerCount) {
        const user = driver.users;
        const driverName = user?.name || 'Unknown Driver';
        const plateNumber = user?.plate_number || 'N/A';
        const position = driver.position;
        // Use the passenger_count from queue_drivers table (per-driver count)
        const driverPassengerCount = driver.passenger_count || 0;

        return `
            <tr>
                <td>
                    <div class="driver-cell">
                        <span class="position-badge">#${position}</span>
                        <div class="driver-info">
                            <div class="driver-name">${driverName}</div>
                            <div class="plate-number">${plateNumber}</div>
                        </div>
                    </div>
                </td>
                <td class="passenger-cell">${position === 1 ? driverPassengerCount : '-'}</td>
            </tr>
        `;
    }

    setupRealtimeSubscriptions() {
        if (!this.supabase) return;

        // Subscribe to queue changes
        this.supabase
            .channel('queue-changes')
            .on('postgres_changes', 
                { event: '*', schema: 'public', table: 'queues' },
                (payload) => {
                    console.log('Queue change detected:', payload);
                    if (this.currentTerminal) {
                        this.loadTerminalData();
                    }
                }
            )
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'queue_drivers' },
                (payload) => {
                    console.log('Queue driver change detected:', payload);
                    if (this.currentTerminal) {
                        this.loadTerminalData();
                    }
                }
            )
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'passenger_trips' },
                (payload) => {
                    console.log('Passenger trip change detected:', payload);
                    if (this.currentTerminal) {
                        this.loadTerminalData();
                    }
                }
            )
            .subscribe();
    }

    startAutoRefresh() {
        if (this.refreshTimer) {
            clearInterval(this.refreshTimer);
        }
        
        this.refreshTimer = setInterval(() => {
            if (this.currentTerminal) {
                this.loadTerminalData();
            }
        }, DASHBOARD_CONFIG.refreshInterval);
    }

    async refreshData() {
        const refreshBtn = document.getElementById('refreshBtn');
        const icon = refreshBtn.querySelector('i');
        
        // Add spinning animation
        icon.classList.add('fa-spin');
        refreshBtn.disabled = true;
        
        try {
            await this.loadTerminalData();
        } finally {
            // Remove spinning animation
            setTimeout(() => {
                icon.classList.remove('fa-spin');
                refreshBtn.disabled = false;
            }, 500);
        }
    }

    updateConnectionStatus(status) {
        this.connectionStatus = status;
        const statusDot = document.getElementById('connectionStatus');
        const statusText = document.getElementById('connectionText');
        
        statusDot.className = 'status-dot';
        
        switch (status) {
            case 'connected':
                statusDot.classList.add('connected');
                statusText.textContent = 'Connected';
                break;
            case 'connecting':
                statusDot.classList.add('connecting');
                statusText.textContent = 'Connecting...';
                break;
            case 'error':
            default:
                statusText.textContent = 'Disconnected';
                break;
        }
    }

    updateLastUpdated() {
        this.lastUpdate = new Date();
        document.getElementById('lastUpdated').textContent = this.lastUpdate.toLocaleTimeString();
    }

    showLoading() {
        document.getElementById('loadingOverlay').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loadingOverlay').classList.add('hidden');
    }

    showError(message) {
        document.getElementById('errorMessage').textContent = message;
        document.getElementById('errorModal').classList.add('show');
    }

    clearDashboard() {
        document.getElementById('terminalName').textContent = 'Select a terminal';
        document.getElementById('activeQueuesCount').textContent = '0';
        document.getElementById('totalDrivers').textContent = '0';
        document.getElementById('totalPassengers').textContent = '0';
        document.getElementById('waitingQueues').textContent = '0';
        document.getElementById('onTripQueues').textContent = '0';
        document.getElementById('queuesGrid').innerHTML = '';
    }
}

// Global functions for modal controls
function closeErrorModal() {
    document.getElementById('errorModal').classList.remove('show');
}

function retryConnection() {
    closeErrorModal();
    window.location.reload();
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check if Supabase configuration is set
    if (!SUPABASE_CONFIG.url || SUPABASE_CONFIG.url === 'YOUR_SUPABASE_URL') {
        document.getElementById('loadingOverlay').classList.add('hidden');
        document.getElementById('errorMessage').innerHTML = `
            <strong>Configuration Required</strong><br>
            Please update the Supabase configuration in <code>config.js</code> with your project details:
            <ul style="margin-top: 1rem; text-align: left;">
                <li>SUPABASE_URL</li>
                <li>SUPABASE_ANON_KEY</li>
            </ul>
        `;
        document.getElementById('errorModal').classList.add('show');
        return;
    }
    
    // Initialize the dashboard
    window.dashboard = new TerminalDashboard();
});
