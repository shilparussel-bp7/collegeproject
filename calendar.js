import { Utils } from '../core/utils.js';

export class Calendar {
    constructor(eventManager) {
        this.eventManager = eventManager;
        this.currentDate = new Date();
    }

    initialize() {
        this.renderCalendar();
        this.setupNavigation();
    }

    renderCalendar() {
        const container = document.getElementById('calendar-days');
        if (!container) return;

        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();

        // Get first day of month and number of days
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // Get events for this month
        const monthEvents = this.eventManager.getAllEvents().filter(event => {
            const eventDate = new Date(event.date);
            return eventDate.getFullYear() === year && eventDate.getMonth() === month;
        });

        let calendarHTML = '';

        // Empty cells for days before the first day of the month
        for (let i = 0; i < firstDay; i++) {
            calendarHTML += `<div class="h-24 bg-gray-50 rounded-md"></div>`;
        }

        // Days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayEvents = monthEvents.filter(event => event.date === dateStr);
            const isToday = this.isToday(year, month, day);

            calendarHTML += `
                <div class="h-24 border border-gray-200 rounded-md p-2 overflow-y-auto ${
                    isToday ? 'bg-purple-50 border-purple-200' : ''
                }">
                    <div class="flex justify-between items-start">
                        <span class="text-sm font-medium ${
                            isToday ? 'text-purple-700' : 'text-gray-700'
                        }">${day}</span>
                        ${dayEvents.length > 0 ? `
                            <span class="text-xs bg-purple-100 text-purple-800 px-1 rounded">
                                ${dayEvents.length}
                            </span>
                        ` : ''}
                    </div>
                    <div class="mt-1 space-y-1">
                        ${dayEvents.slice(0, 2).map(event => `
                            <div class="text-xs truncate ${Utils.getCategoryColor(event.category)} text-white px-1 rounded">
                                ${Utils.truncateText(event.name, 15)}
                            </div>
                        `).join('')}
                        ${dayEvents.length > 2 ? `
                            <div class="text-xs text-gray-500">+${dayEvents.length - 2} more</div>
                        ` : ''}
                    </div>
                </div>
            `;
        }

        container.innerHTML = calendarHTML;

        // Update month/year display
        this.updateCalendarHeader();
    }

    updateCalendarHeader() {
        const header = document.querySelector('#calendar-tab h2');
        if (header) {
            const monthNames = [
                'January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'
            ];
            header.textContent = `${monthNames[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
        }
    }

    setupNavigation() {
        const prevBtn = document.querySelector('#calendar-tab .fa-chevron-left').closest('button');
        const nextBtn = document.querySelector('#calendar-tab .fa-chevron-right').closest('button');

        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.previousMonth());
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextMonth());
        }
    }

    previousMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        this.renderCalendar();
    }

    nextMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        this.renderCalendar();
    }

    isToday(year, month, day) {
        const today = new Date();
        return (
            today.getFullYear() === year &&
            today.getMonth() === month &&
            today.getDate() === day
        );
    }

    goToDate(date) {
        this.currentDate = new Date(date);
        this.renderCalendar();
    }

    getCurrentMonthEvents() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        return this.eventManager.getAllEvents().filter(event => {
            const eventDate = new Date(event.date);
            return eventDate.getFullYear() === year && eventDate.getMonth() === month;
        });
    }
}