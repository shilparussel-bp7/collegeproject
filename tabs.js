export class TabManager {
    constructor() {
        this.tabHandlers = new Map();
    }

    registerTab(tabName, handler) {
        this.tabHandlers.set(tabName, handler);
    }

    initialize() {
        document.addEventListener('tabChanged', (e) => {
            const { tab } = e.detail;
            this.handleTabChange(tab);
        });
    }

    handleTabChange(tabName) {
        const handler = this.tabHandlers.get(tabName);
        if (handler) {
            handler();
        }
    }

    // Specific tab handlers
    static createDashboardHandler(eventManager, authManager, eventRenderer) {
        return () => {
            const user = authManager.getCurrentUser();
            if (!user) return;

            // Update dashboard title based on role
            const dashboardTitle = document.querySelector('.dashboard-title');
            const dashboardSubtitle = document.querySelector('.dashboard-subtitle');
            
            if (dashboardTitle && dashboardSubtitle) {
                if (user.role === 'organizer') {
                    dashboardTitle.textContent = 'Organizer Dashboard';
                    dashboardSubtitle.textContent = 'Event management and participant tracking';
                } else {
                    dashboardTitle.textContent = 'Student Dashboard';
                    dashboardSubtitle.textContent = 'Discover and register for events';
                }
            }

            // Update statistics
            TabManager.updateDashboardStats(eventManager, authManager);
        };
    }

    static createEventsHandler(eventManager, eventRenderer) {
        return () => {
            eventRenderer.renderEventFilters('events-filter-container');
            const events = eventManager.getAllEvents();
            eventRenderer.renderEventsGrid(events, 'events-container', {
                showRegisterButton: true,
                showOrganizer: true
            });
        };
    }

    static createManageEventsHandler(eventManager, authManager, eventRenderer) {
        return () => {
            if (!authManager.hasRole('organizer')) return;

            eventRenderer.renderStatusFilters('manage-events-filter-container');
            const events = eventManager.getEventsByOrganizer(authManager.getCurrentUser().id);
            eventRenderer.renderEventsTable(events, 'manage-events-container', {
                showActions: true
            });
        };
    }

    static createMyEventsHandler(eventManager, authManager, eventRenderer) {
        return () => {
            const events = eventManager.getEventsByParticipant(authManager.getCurrentUser().id);
            eventRenderer.renderEventsTable(events, 'my-events-container', {
                showOrganizer: true
            });
        };
    }

    static updateDashboardStats(eventManager, authManager) {
        const user = authManager.getCurrentUser();
        const stats = eventManager.getEventStatistics(user.role === 'organizer' ? user.id : null);

        document.getElementById('total-events').textContent = stats.totalEvents;
        document.getElementById('total-participants').textContent = stats.totalParticipants;
        
        if (user.role === 'organizer') {
            document.getElementById('total-organizers').textContent = authManager.getAllUsers()
                .filter(u => u.role === 'organizer').length;
            document.getElementById('my-events').textContent = eventManager.getEventsByOrganizer(user.id).length;
        } else {
            document.getElementById('total-organizers').textContent = '-';
            document.getElementById('my-events').textContent = eventManager.getEventsByParticipant(user.id).length;
        }

        // Update recent activity
        TabManager.updateRecentActivity(eventManager, authManager);
    }

    static updateRecentActivity(eventManager, authManager) {
        const user = authManager.getCurrentUser();
        const container = document.getElementById('recent-activity-list');
        if (!container) return;

        let userEvents = [];
        
        if (user.role === 'organizer') {
            userEvents = eventManager.getEventsByOrganizer(user.id);
        } else {
            userEvents = eventManager.getEventsByParticipant(user.id);
        }

        if (userEvents.length > 0) {
            const recentEvents = userEvents.slice(0, 3);
            container.innerHTML = recentEvents.map(event => `
                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg mb-2">
                    <div>
                        <p class="font-medium text-gray-800">${event.name}</p>
                        <p class="text-sm text-gray-600">${event.date} • ${event.venue}</p>
                    </div>
                    <span class="text-xs text-gray-500">${event.status}</span>
                </div>
            `).join('');
        } else {
            container.innerHTML = `
                <div class="text-center py-8">
                    <i class="fas fa-inbox text-gray-300 text-5xl mb-4"></i>
                    <p class="text-gray-500">No recent activity</p>
                </div>
            `;
        }
    }
}