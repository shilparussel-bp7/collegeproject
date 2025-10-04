import { Utils } from '../core/utils.js';
import { EVENT_CATEGORIES } from '../core/constants.js';

export class EventRenderer {
    constructor(eventManager, currentUser) {
        this.eventManager = eventManager;
        this.currentUser = currentUser;
    }

    renderEventsGrid(events, containerId, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const {
            showRegisterButton = true,
            showOrganizer = false,
            showActions = false,
            emptyMessage = 'No events found'
        } = options;

        if (events.length === 0) {
            container.innerHTML = this.getEmptyStateHTML(emptyMessage);
            return;
        }

        container.innerHTML = events.map(event => 
            this.renderEventCard(event, { showRegisterButton, showOrganizer, showActions })
        ).join('');
    }

    renderEventCard(event, options = {}) {
        const {
            showRegisterButton = true,
            showOrganizer = false,
            showActions = false
        } = options;

        const isRegistered = event.participants.includes(this.currentUser.id);
        const isOrganizer = event.organizerId === this.currentUser.id;
        const isFull = event.registered >= event.capacity;

        return `
            <div class="bg-white rounded-lg shadow-md overflow-hidden card-hover">
                <div class="h-40 ${Utils.getCategoryClass(event.category)} flex items-center justify-center">
                    <i class="${Utils.getCategoryIcon(event.category)} text-white text-5xl"></i>
                </div>
                <div class="p-6">
                    <div class="flex justify-between items-start mb-2">
                        <h3 class="text-xl font-bold text-gray-800">${event.name}</h3>
                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${Utils.getCategoryBadgeClass(event.category)}">
                            ${Utils.capitalizeFirst(event.category)}
                        </span>
                    </div>
                    
                    ${showOrganizer ? `
                        <div class="flex items-center text-gray-600 text-sm mb-2">
                            <i class="fas fa-user-tie mr-2"></i>
                            <span>Organized by ${event.organizerName}</span>
                        </div>
                    ` : ''}
                    
                    <div class="flex items-center text-gray-500 text-sm mb-2">
                        <i class="fas fa-calendar-alt mr-2"></i>
                        <span>${Utils.formatDate(event.date)}</span>
                    </div>
                    <div class="flex items-center text-gray-500 text-sm mb-2">
                        <i class="fas fa-clock mr-2"></i>
                        <span>${event.time}</span>
                    </div>
                    <div class="flex items-center text-gray-500 text-sm mb-4">
                        <i class="fas fa-map-marker-alt mr-2"></i>
                        <span>${event.venue}</span>
                    </div>
                    
                    ${event.description ? `
                        <p class="text-gray-600 text-sm mb-4">${Utils.truncateText(event.description, 100)}</p>
                    ` : ''}
                    
                    <div class="flex justify-between items-center">
                        <span class="text-sm text-gray-500">${event.registered}/${event.capacity} registered</span>
                        
                        ${showRegisterButton ? `
                            <button class="btn-primary px-4 py-2 rounded-md text-sm font-medium register-btn 
                                ${isFull && !isRegistered ? 'opacity-50 cursor-not-allowed' : ''}"
                                data-event-id="${event.id}"
                                ${isFull && !isRegistered ? 'disabled' : ''}>
                                ${isRegistered ? 'Registered' : isFull ? 'Full' : 'Register Now'}
                            </button>
                        ` : ''}
                        
                        ${showActions ? `
                            <div class="flex space-x-2">
                                <button class="text-purple-600 hover:text-purple-900 edit-event" data-event-id="${event.id}">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="text-red-600 hover:text-red-900 delete-event" data-event-id="${event.id}">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    renderEventsTable(events, containerId, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const {
            showActions = false,
            showOrganizer = false,
            emptyMessage = 'No events found'
        } = options;

        if (events.length === 0) {
            container.innerHTML = this.getEmptyStateHTML(emptyMessage);
            return;
        }

        container.innerHTML = `
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-50">
                        <tr>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Event</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Venue</th>
                            ${showOrganizer ? '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Organizer</th>' : ''}
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Participants</th>
                            ${showActions ? '<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>' : ''}
                        </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
                        ${events.map(event => this.renderEventTableRow(event, { showActions, showOrganizer })).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    renderEventTableRow(event, options = {}) {
        const { showActions = false, showOrganizer = false } = options;

        return `
            <tr>
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900">${event.name}</div>
                    <div class="text-sm text-gray-500">${Utils.capitalizeFirst(event.category)}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${Utils.formatDate(event.date)}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${event.venue}</td>
                ${showOrganizer ? `<td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${event.organizerName}</td>` : ''}
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${event.registered}/${event.capacity}</td>
                ${showActions ? `
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button class="text-purple-600 hover:text-purple-900 edit-event mr-3" data-event-id="${event.id}">Edit</button>
                        <button class="text-red-600 hover:text-red-900 delete-event" data-event-id="${event.id}">Delete</button>
                    </td>
                ` : ''}
            </tr>
        `;
    }

    getEmptyStateHTML(message, showAction = false, actionText = '', actionCallback = '') {
        return `
            <div class="col-span-full bg-white rounded-lg shadow-md p-12 text-center">
                <i class="fas fa-calendar-plus text-gray-300 text-5xl mb-4"></i>
                <h3 class="text-xl font-medium text-gray-700 mb-2">${message}</h3>
                ${showAction ? `
                    <button class="btn-primary mt-4 px-4 py-2 rounded-md text-sm font-medium quick-action" data-action="${actionCallback}">
                        ${actionText}
                    </button>
                ` : ''}
            </div>
        `;
    }

    renderEventFilters(containerId, currentFilter = 'all') {
        const container = document.getElementById(containerId);
        if (!container) return;

        const categories = [
            { value: 'all', label: 'All Events' },
            { value: 'technical', label: 'Technical' },
            { value: 'cultural', label: 'Cultural' },
            { value: 'sports', label: 'Sports' },
            { value: 'workshop', label: 'Workshop' }
        ];

        container.innerHTML = categories.map(category => `
            <button class="px-4 py-2 rounded-md text-sm font-medium event-filter 
                ${currentFilter === category.value ? 'btn-primary active' : 'bg-gray-200 text-gray-700'}"
                data-filter="${category.value}">
                ${category.label}
            </button>
        `).join('');
    }

    renderStatusFilters(containerId, currentStatus = 'all') {
        const container = document.getElementById(containerId);
        if (!container) return;

        const statuses = [
            { value: 'all', label: 'All Events' },
            { value: 'upcoming', label: 'Upcoming' },
            { value: 'past', label: 'Past' }
        ];

        container.innerHTML = statuses.map(status => `
            <button class="px-4 py-2 rounded-md text-sm font-medium event-status-filter 
                ${currentStatus === status.value ? 'btn-primary active' : 'bg-gray-200 text-gray-700'}"
                data-status="${status.value}">
                ${status.label}
            </button>
        `).join('');
    }
}