import { Utils } from '../core/utils.js';

export class Profile {
    constructor(authManager, eventManager) {
        this.authManager = authManager;
        this.eventManager = eventManager;
    }

    initialize() {
        this.renderProfile();
    }

    renderProfile() {
        const user = this.authManager.getCurrentUser();
        if (!user) return;

        // Update profile information
        document.getElementById('profile-initial').textContent = user.name.charAt(0).toUpperCase();
        document.getElementById('profile-name').textContent = user.name;
        document.getElementById('profile-role').textContent = Utils.capitalizeFirst(user.role);
        document.getElementById('profile-username').textContent = user.username;
        document.getElementById('profile-joined').textContent = user.joined ? 
            Utils.formatDate(user.joined) : 'Recently';

        // Update event statistics
        const eventsRegistered = this.eventManager.getEventsByParticipant(user.id).length;
        document.getElementById('profile-events-registered').textContent = eventsRegistered;

        if (user.role === 'organizer') {
            const eventsCreated = this.eventManager.getEventsByOrganizer(user.id).length;
            document.getElementById('profile-events-created').textContent = eventsCreated;
        }

        // Show/hide organizer-specific elements
        this.toggleOrganizerElements(user.role === 'organizer');
    }

    toggleOrganizerElements(show) {
        const organizerElements = document.querySelectorAll('.organizer-only');
        organizerElements.forEach(el => {
            el.style.display = show ? 'block' : 'none';
        });
    }

    updateProfile(updates) {
        const result = this.authManager.updateProfile(updates);
        if (result.success) {
            this.renderProfile();
            this.showNotification('Profile updated successfully!', 'success');
        } else {
            this.showNotification(result.error, 'error');
        }
        return result;
    }

    showNotification(message, type = 'info') {
        // Simple notification implementation
        alert(`${type.toUpperCase()}: ${message}`);
    }

    getProfileData() {
        return this.authManager.getCurrentUser();
    }
}