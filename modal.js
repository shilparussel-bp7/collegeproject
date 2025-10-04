export class Modal {
    constructor() {
        this.modals = new Map();
    }

    create(id, title, content, options = {}) {
        const {
            size = 'md',
            closeable = true,
            buttons = []
        } = options;

        const modalHTML = `
            <div id="${id}" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 hidden">
                <div class="bg-white rounded-lg shadow-xl w-full max-w-${size} mx-4">
                    <div class="flex justify-between items-center p-6 border-b">
                        <h3 class="text-lg font-semibold">${title}</h3>
                        ${closeable ? `
                            <button class="text-gray-400 hover:text-gray-600 modal-close">
                                <i class="fas fa-times"></i>
                            </button>
                        ` : ''}
                    </div>
                    <div class="p-6">
                        ${content}
                    </div>
                    ${buttons.length > 0 ? `
                        <div class="flex justify-end space-x-3 p-6 border-t">
                            ${buttons.map(btn => `
                                <button class="${btn.class} modal-btn" data-action="${btn.action}">
                                    ${btn.text}
                                </button>
                            `).join('')}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;

        // Remove existing modal if present
        const existingModal = document.getElementById(id);
        if (existingModal) {
            existingModal.remove();
        }

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.setupModalEvents(id);
        
        return document.getElementById(id);
    }

    setupModalEvents(id) {
        const modal = document.getElementById(id);
        if (!modal) return;

        // Close button
        const closeBtn = modal.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hide(id));
        }

        // Background click to close
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.hide(id);
            }
        });

        // Button actions
        modal.querySelectorAll('.modal-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                this.handleButtonAction(id, action);
            });
        });

        // Escape key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
                this.hide(id);
            }
        });
    }

    show(id) {
        const modal = document.getElementById(id);
        if (modal) {
            modal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }
    }

    hide(id) {
        const modal = document.getElementById(id);
        if (modal) {
            modal.classList.add('hidden');
            document.body.style.overflow = '';
        }
    }

    handleButtonAction(modalId, action) {
        // Dispatch custom event for button actions
        document.dispatchEvent(new CustomEvent('modalAction', {
            detail: { modalId, action }
        }));
    }

    destroy(id) {
        const modal = document.getElementById(id);
        if (modal) {
            modal.remove();
        }
    }
}