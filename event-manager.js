import { StorageManager } from '../core/storage.js';
import { EVENT_STATUS, APP_CONFIG } from '../core/constants.js';
import { Utils } from '../core/utils.js';

export class EventManager {
    constructor() {
        this.events = StorageManager.getEvents();
    }

    createEvent(eventData, organizer) {
        const requiredFields = ['name', 'category', 'date', 'time', 'venue', 'capacity'];
        const missingFields = requiredFields.filter(field => !eventData[field]);

        if (missingFields.length > 0) {
            return { success: false, error: `Missing required fields: ${missingFields.join(', ')}` };
        }

        if (eventData.capacity > APP_CONFIG.MAX_EVENT_CAPACITY) {
            return { success: false, error: `Capacity cannot exceed ${APP_CONFIG.MAX_EVENT_CAPACITY}` };
        }

        const newEvent = {
            id: Utils.generateId(this.events),
            ...eventData,
            organizerId: organizer.id,
            organizerName: organizer.name,
            participants: [],
            registered: 0,
            status: this.getEventStatus(eventData.date),
            createdAt: new Date().toISOString()
        };

        this.events.push(newEvent);
        StorageManager.saveEvents(this.events);

        return { success: true, event: newEvent };
    }

    updateEvent(eventId, updates) {
        const eventIndex = this.events.findIndex(e => e.id === eventId);
        if (eventIndex === -1) {
            return { success: false, error: 'Event not found' };
        }

        this.events[eventIndex] = { ...this.events[eventIndex], ...updates };
        
        // Update status based on date if date is being updated
        if (updates.date) {
            this.events[eventIndex].status = this.getEventStatus(updates.date);
        }

        StorageManager.saveEvents(this.events);

        return { success: true, event: this.events[eventIndex] };
    }

    deleteEvent(eventId) {
        const eventIndex = this.events.findIndex(e => e.id === eventId);
        if (eventIndex === -1) {
            return { success: false, error: 'Event not found' };
        }

        const deletedEvent = this.events.splice(eventIndex, 1)[0];
        StorageManager.saveEvents(this.events);

        return { success: true, event: deletedEvent };
    }

    registerForEvent(eventId, userId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) {
            return { success: false, error: 'Event not found' };
        }

        if (event.participants.includes(userId)) {
            return { success: false, error: 'Already registered for this event' };
        }

        if (event.registered >= event.capacity) {
            return { success: false, error: 'Event is full' };
        }

        event.participants.push(userId);
        event.registered++;
        StorageManager.saveEvents(this.events);

        return { success: true, event };
    }

    unregisterFromEvent(eventId, userId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) {
            return { success: false, error: 'Event not found' };
        }

        if (!event.participants.includes(userId)) {
            return { success: false, error: 'Not registered for this event' };
        }

        event.participants = event.participants.filter(id => id !== userId);
        event.registered--;
        StorageManager.saveEvents(this.events);

        return { success: true, event };
    }

    getEventById(eventId) {
        return this.events.find(e => e.id === eventId);
    }

    getEventsByOrganizer(organizerId) {
        return this.events.filter(e => e.organizerId === organizerId);
    }

    getEventsByParticipant(userId) {
        return this.events.filter(e => e.participants.includes(userId));
    }

    getEventsByCategory(category) {
        if (category === 'all') return this.events;
        return this.events.filter(e => e.category === category);
    }

    getEventsByStatus(status) {
        const today = new Date().toISOString().split('T')[0];
        
        switch (status) {
            case 'upcoming':
                return this.events.filter(e => e.date >= today);
            case 'past':
                return this.events.filter(e => e.date < today);
            default:
                return this.events;
        }
    }

    searchEvents(query) {
        const searchTerm = query.toLowerCase();
        return this.events.filter(event => 
            event.name.toLowerCase().includes(searchTerm) ||
            event.venue.toLowerCase().includes(searchTerm) ||
            event.description.toLowerCase().includes(searchTerm)
        );
    }

    getEventStatistics(organizerId = null) {
        const events = organizerId ? 
            this.getEventsByOrganizer(organizerId) : 
            this.events;

        const totalEvents = events.length;
        const totalParticipants = events.reduce((sum, event) => sum + event.registered, 0);
        const totalCapacity = events.reduce((sum, event) => sum + event.capacity, 0);
        const avgParticipation = totalCapacity > 0 ? (totalParticipants / totalCapacity) * 100 : 0;

        // Category distribution
        const categoryDistribution = {};
        events.forEach(event => {
            categoryDistribution[event.category] = (categoryDistribution[event.category] || 0) + 1;
        });

        // Most popular event
        const mostPopularEvent = events.length > 0 ? 
            events.reduce((max, event) => event.registered > max.registered ? event : max, events[0]) : 
            null;

        return {
            totalEvents,
            totalParticipants,
            totalCapacity,
            avgParticipation: Math.round(avgParticipation),
            categoryDistribution,
            mostPopularEvent
        };
    }

    getEventStatus(eventDate) {
        const today = new Date().toISOString().split('T')[0];
        return eventDate >= today ? EVENT_STATUS.UPCOMING : EVENT_STATUS.COMPLETED;
    }

    getAllEvents() {
        return this.events;
    }
}