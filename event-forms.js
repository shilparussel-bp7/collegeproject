import { EVENT_CATEGORIES, APP_CONFIG } from '../core/constants.js';

export class EventForms {
    constructor(eventManager, currentUser) {
        this.eventManager = eventManager;
        this.currentUser = currentUser;
    }

    initializeAddEventForm() {
        const form = document.getElementById('add-event-form');
        if (!form) return;

        // Set minimum date to today
        const dateInput = document.getElementById('add-event-date');
        if (dateInput) {
            const today = new Date().toISOString().split('T')[0];
            dateInput.min = today;
        }

        // Set default capacity
        const capacityInput = document.getElementById('add-event-capacity');
        if (capacityInput) {
            capacityInput.value = APP_CONFIG.DEFAULT_EVENT_CAPACITY;
        }

        form.addEventListener('submit', (e) => this.handleAddEventSubmit(e));
    }

    handleAddEventSubmit(e) {
        e.preventDefault();

        const formData = new FormData(e.target);
        const eventData = {
            name: document.getElementById('add-event-name').value,
            category: document.getElementById('add-event-category').value,
            date: document.getElementById('add-event-date').value,
            time: document.getElementById('add-event-time').value,
            venue: document.getElementById('add-event-venue').value,
            description: document.getElementById('add-event-description').value,
            capacity: parseInt(document.getElementById('add-event-capacity').value)
        };

        const result = this.eventManager.createEvent(eventData, this.currentUser);
        
        if (result.success) {
            e.target.reset();
            this.showNotification('Event created successfully!', 'success');
            
            // Trigger custom event for other modules to listen to
            document.dispatchEvent(new CustomEvent('eventCreated', { 
                detail: { event: result.event } 
            }));
        } else {
            this.showNotification(result.error, 'error');
        }
    }

    initializeEditEventForm(eventId) {
        const event = this.eventManager.getEventById(eventId);
        if (!event) return;

        // This would open a modal or navigate to edit form
        // For now, we'll just show an alert
        alert(`Edit functionality for "${event.name}" would be implemented here`);
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 p-4 rounded-md shadow-lg z-50 ${
            type === 'success' ? 'bg-green-500 text-white' :
            type === 'error' ? 'bg-red-500 text-white' :
            'bg-blue-500 text-white'
        }`;
        notification.textContent = message;

        document.body.appendChild(notification);

        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    validateEventForm(formData) {
        const errors = [];

        if (!formData.name?.trim()) {
            errors.push('Event name is required');
        }

        if (!formData.date) {
            errors.push('Event date is required');
        } else {
            const eventDate = new Date(formData.date);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (eventDate < today) {
                errors.push('Event date cannot be in the past');
            }
        }

        if (!formData.time) {
            errors.push('Event time is required');
        }

        if (!formData.venue?.trim()) {
            errors.push('Event venue is required');
        }

        if (!formData.capacity || formData.capacity < 1) {
            errors.push('Valid capacity is required');
        } else if (formData.capacity > APP_CONFIG.MAX_EVENT_CAPACITY) {
            errors.push(`Capacity cannot exceed ${APP_CONFIG.MAX_EVENT_CAPACITY}`);
        }

        return errors;
    }
}