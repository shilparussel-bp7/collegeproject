export class NotificationManager {
    constructor() {
        this.container = null;
        this.setupContainer();
    }

    setupContainer() {
        this.container = document.createElement('div');
        this.container.className = 'fixed top-4 right-4 z-50 space-y-2';
        document.body.appendChild(this.container);
    }

    show(message, type = 'info', duration = 5000) {
        const notification = document.createElement('div');
        notification.className = this.getNotificationClasses(type);
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="${this.getIcon(type)} mr-2"></i>
                <span>${message}</span>
                <button class="ml-4 text-white opacity-70 hover:opacity-100 notification-close">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        this.container.appendChild(notification);

        // Auto remove after duration
        const timeout = setTimeout(() => {
            this.remove(notification);
        }, duration);

        // Close button
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            clearTimeout(timeout);
            this.remove(notification);
        });

        return notification;
    }

    getNotificationClasses(type) {
        const baseClasses = 'p-4 rounded-lg shadow-lg transform transition-transform duration-300 ease-in-out';
        const typeClasses = {
            success: 'bg-green-500 text-white',
            error: 'bg-red-500 text-white',
            warning: 'bg-yellow-500 text-white',
            info: 'bg-blue-500 text-white'
        };

        return `${baseClasses} ${typeClasses[type] || typeClasses.info}`;
    }

    getIcon(type) {
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };

        return icons[type] || icons.info;
    }

    remove(notification) {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }

    success(message, duration) {
        return this.show(message, 'success', duration);
    }

    error(message, duration) {
        return this.show(message, 'error', duration);
    }

    warning(message, duration) {
        return this.show(message, 'warning', duration);
    }

    info(message, duration) {
        return this.show(message, 'info', duration);
    }

    destroy() {
        if (this.container) {
            this.container.remove();
        }
    }
}