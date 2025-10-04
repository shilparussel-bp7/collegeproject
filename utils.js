import { CATEGORY_CONFIG } from './constants.js';

// Utility functions
export class Utils {
    static formatDate(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    static formatTime(timeString) {
        return timeString; // Could be enhanced with proper time formatting
    }

    static generateId(items) {
        return items.length > 0 ? Math.max(...items.map(item => item.id)) + 1 : 1;
    }

    static parseJwt(token) {
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            return JSON.parse(jsonPayload);
        } catch (e) {
            console.error('Error parsing JWT:', e);
            return null;
        }
    }

    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    static getCategoryConfig(category) {
        return CATEGORY_CONFIG[category] || CATEGORY_CONFIG.technical;
    }

    static getCategoryClass(category) {
        return this.getCategoryConfig(category).gradient;
    }

    static getCategoryIcon(category) {
        return this.getCategoryConfig(category).icon;
    }

    static getCategoryBadgeClass(category) {
        const color = this.getCategoryConfig(category).color;
        return `bg-${color}-100 text-${color}-800`;
    }

    static getCategoryColor(category) {
        const color = this.getCategoryConfig(category).color;
        return `bg-${color}-500`;
    }

    static validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    static capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    static truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }
}