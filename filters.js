import { Utils } from '../core/utils.js';

export class FilterManager {
    constructor(eventManager) {
        this.eventManager = eventManager;
        this.currentFilters = {
            category: 'all',
            status: 'all',
            search: ''
        };
    }

    initialize() {
        this.setupSearchFilter();
        this.setupCategoryFilters();
        this.setupStatusFilters();
    }

    setupSearchFilter() {
        const searchInput = document.getElementById('event-search');
        if (searchInput) {
            const debouncedSearch = Utils.debounce((value) => {
                this.currentFilters.search = value;
                this.applyFilters();
            }, 300);

            searchInput.addEventListener('input', (e) => {
                debouncedSearch(e.target.value);
            });
        }
    }

    setupCategoryFilters() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('event-filter')) {
                const category = e.target.dataset.filter;
                this.currentFilters.category = category;
                this.applyFilters();
            }
        });
    }

    setupStatusFilters() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('event-status-filter')) {
                const status = e.target.dataset.status;
                this.currentFilters.status = status;
                this.applyFilters();
            }
        });
    }

    applyFilters() {
        let filteredEvents = this.eventManager.getAllEvents();

        // Apply category filter
        if (this.currentFilters.category !== 'all') {
            filteredEvents = filteredEvents.filter(
                event => event.category === this.currentFilters.category
            );
        }

        // Apply status filter
        if (this.currentFilters.status !== 'all') {
            filteredEvents = this.eventManager.getEventsByStatus(this.currentFilters.status);
        }

        // Apply search filter
        if (this.currentFilters.search) {
            filteredEvents = this.eventManager.searchEvents(this.currentFilters.search);
        }

        // Dispatch filter applied event
        document.dispatchEvent(new CustomEvent('filtersApplied', {
            detail: {
                filters: this.currentFilters,
                filteredEvents
            }
        }));

        return filteredEvents;
    }

    getCurrentFilters() {
        return { ...this.currentFilters };
    }

    resetFilters() {
        this.currentFilters = {
            category: 'all',
            status: 'all',
            search: ''
        };

        const searchInput = document.getElementById('event-search');
        if (searchInput) {
            searchInput.value = '';
        }

        this.applyFilters();
    }

    updateFilter(type, value) {
        this.currentFilters[type] = value;
        this.applyFilters();
    }
}