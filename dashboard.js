import { Utils } from '../core/utils.js';

export class Dashboard {
    constructor(eventManager, authManager, eventRenderer) {
        this.eventManager = eventManager;
        this.authManager = authManager;
        this.eventRenderer = eventRenderer;
    }

    initialize() {
        this.setupQuickActions();
        this.updateDashboard();
    }

    setupQuickActions() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('quick-action')) {
                const action = e.target.dataset.action;
                this.handleQuickAction(action);
            }
        });
    }

    handleQuickAction(action) {
        switch (action) {
            case 'add-event':
                document.dispatchEvent(new CustomEvent('tabChanged', {
                    detail: { tab: 'add-event' }
                }));
                break;
            case 'view-events':
                document.dispatchEvent(new CustomEvent('tabChanged', {
                    detail: { tab: 'events' }
                }));
                break;
            case 'my-events':
                document.dispatchEvent(new CustomEvent('tabChanged', {
                    detail: { tab: 'my-events' }
                }));
                break;
            case 'reports':
                document.dispatchEvent(new CustomEvent('tabChanged', {
                    detail: { tab: 'reports' }
                }));
                break;
        }
    }

    updateDashboard() {
        this.updateStatistics();
        this.updateRecentActivity();
        this.updateQuickActions();
    }

    updateStatistics() {
        const user = this.authManager.getCurrentUser();
        const stats = this.eventManager.getEventStatistics(
            user.role === 'organizer' ? user.id : null
        );

        // Update stat cards
        document.getElementById('total-events').textContent = stats.totalEvents;
        document.getElementById('total-participants').textContent = stats.totalParticipants;
        
        if (user.role === 'organizer') {
            const organizers = this.authManager.getAllUsers()
                .filter(u => u.role === 'organizer').length;
            document.getElementById('total-organizers').textContent = organizers;
            document.getElementById('my-events').textContent = 
                this.eventManager.getEventsByOrganizer(user.id).length;
        } else {
            document.getElementById('total-organizers').textContent = '-';
            document.getElementById('my-events').textContent = 
                this.eventManager.getEventsByParticipant(user.id).length;
        }
    }

    updateRecentActivity() {
        const user = this.authManager.getCurrentUser();
        const container = document.getElementById('recent-activity-list');
        if (!container) return;

        let userEvents = [];
        
        if (user.role === 'organizer') {
            userEvents = this.eventManager.getEventsByOrganizer(user.id);
        } else {
            userEvents = this.eventManager.getEventsByParticipant(user.id);
        }

        if (userEvents.length > 0) {
            const recentEvents = userEvents
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .slice(0, 3);

            container.innerHTML = recentEvents.map(event => `
                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg mb-2">
                    <div>
                        <p class="font-medium text-gray-800">${event.name}</p>
                        <p class="text-sm text-gray-600">${Utils.formatDate(event.date)} • ${event.venue}</p>
                    </div>
                    <span class="text-xs px-2 py-1 rounded-full ${
                        event.status === 'upcoming' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }">
                        ${Utils.capitalizeFirst(event.status)}
                    </span>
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

    updateQuickActions() {
        const user = this.authManager.getCurrentUser();
        
        // Show/hide quick actions based on role
        document.querySelectorAll('.organizer-only, .student-only').forEach(el => {
            el.style.display = 'none';
        });

        const roleClass = `${user.role}-only`;
        document.querySelectorAll(`.${roleClass}`).forEach(el => {
            el.style.display = 'flex';
        });
    }
}