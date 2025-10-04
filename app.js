// Import core modules
import { StorageManager } from './core/storage.js';
import { Utils } from './core/utils.js';

// Import auth modules
import { AuthManager } from './auth/auth-manager.js';
import { GoogleAuth } from './auth/google-auth.js';

// Import event modules
import { EventManager } from './events/event-manager.js';
import { EventRenderer } from './events/event-renderer.js';
import { EventForms } from './events/event-forms.js';

// Import UI modules
import { Navigation } from './ui/navigation.js';
import { TabManager } from './ui/tabs.js';
import { Dashboard } from './ui/dashboard.js';
import { Calendar } from './ui/calendar.js';
import { Reports } from './ui/reports.js';
import { Profile } from './ui/profile.js';

// Import component modules
import { Modal } from './components/modal.js';
import { NotificationManager } from './components/notifications.js';
import { FilterManager } from './components/filters.js';

class EventHubApp {
    constructor() {
        this.init();
    }

    init() {
        // Initialize core managers
        this.authManager = new AuthManager();
        this.eventManager = new EventManager();
        this.notificationManager = new NotificationManager();
        this.modal = new Modal();

        // Initialize UI components
        this.navigation = new Navigation(this.authManager);
        this.eventRenderer = new EventRenderer(this.eventManager, this.authManager.getCurrentUser());
        this.eventForms = new EventForms(this.eventManager, this.authManager.getCurrentUser());
        this.filterManager = new FilterManager(this.eventManager);
        this.tabManager = new TabManager();

        // Initialize Google Auth
        this.googleAuth = new GoogleAuth(this.authManager);
        this.googleAuth.onLoginSuccess = (user) => this.handleGoogleLoginSuccess(user);
        this.googleAuth.onLoginError = (error) => this.handleGoogleLoginError(error);

        // Set up the application
        this.setupEventListeners();
        this.setupTabHandlers();
        this.initializeModules();
        
        // Check authentication state
        this.checkAuthState();
    }

    setupEventListeners() {
        // Auth form handlers
        this.setupAuthForms();
        
        // Logout handler
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.authManager.logout();
            this.navigation.showAuthPage();
        });

        // Global event listeners
        document.addEventListener('eventCreated', (e) => {
            this.notificationManager.success('Event created successfully!');
            this.refreshEventDisplays();
        });

        document.addEventListener('filtersApplied', (e) => {
            const { filteredEvents } = e.detail;
            this.eventRenderer.renderEventsGrid(filteredEvents, 'events-container', {
                showRegisterButton: true,
                showOrganizer: true
            });
        });

        // Event registration handlers
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('register-btn')) {
                this.handleEventRegistration(e);
            }
        });

        // Event management handlers
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('delete-event')) {
                this.handleEventDeletion(e);
            }
        });
    }

    setupAuthForms() {
        const loginForm = document.getElementById('loginForm');
        const signupForm = document.getElementById('signupForm');
        const showSignupBtn = document.getElementById('show-signup');
        const showLoginBtn = document.getElementById('show-login');

        // Form toggling
        showSignupBtn.addEventListener('click', () => this.toggleAuthForms('signup'));
        showLoginBtn.addEventListener('click', () => this.toggleAuthForms('login'));

        // Form submissions
        loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        signupForm.addEventListener('submit', (e) => this.handleSignup(e));
    }

    toggleAuthForms(form) {
        const loginContainer = document.getElementById('login-container');
        const signupContainer = document.getElementById('signup-container');

        if (form === 'signup') {
            loginContainer.classList.remove('active');
            signupContainer.classList.add('active');
        } else {
            signupContainer.classList.remove('active');
            loginContainer.classList.add('active');
        }
    }

    handleLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;

        const result = this.authManager.login(username, password);
        
        if (result.success) {
            this.notificationManager.success('Login successful!');
            this.navigation.showDashboard();
            this.initializeUserSession();
        } else {
            this.notificationManager.error(result.error);
        }
    }

    handleSignup(e) {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('signup-name').value,
            username: document.getElementById('signup-username').value,
            password: document.getElementById('signup-password').value,
            role: document.getElementById('signup-role').value
        };

        const result = this.authManager.signup(formData);
        
        if (result.success) {
            this.notificationManager.success('Account created successfully!');
            this.toggleAuthForms('login');
            this.navigation.showDashboard();
            this.initializeUserSession();
        } else {
            this.notificationManager.error(result.error);
        }
    }

    handleGoogleLoginSuccess(user) {
        this.notificationManager.success(`Welcome, ${user.name}!`);
        this.navigation.showDashboard();
        this.initializeUserSession();
    }

    handleGoogleLoginError(error) {
        this.notificationManager.error(error);
    }

    handleEventRegistration(e) {
        const eventId = parseInt(e.target.dataset.eventId);
        const user = this.authManager.getCurrentUser();
        
        const result = this.eventManager.registerForEvent(eventId, user.id);
        
        if (result.success) {
            this.notificationManager.success(`Registered for ${result.event.name}!`);
            this.refreshEventDisplays();
        } else {
            this.notificationManager.error(result.error);
        }
    }

    handleEventDeletion(e) {
        const eventId = parseInt(e.target.dataset.eventId);
        const event = this.eventManager.getEventById(eventId);
        
        if (confirm(`Are you sure you want to delete "${event.name}"?`)) {
            const result = this.eventManager.deleteEvent(eventId);
            
            if (result.success) {
                this.notificationManager.success('Event deleted successfully!');
                this.refreshEventDisplays();
            } else {
                this.notificationManager.error(result.error);
            }
        }
    }

    setupTabHandlers() {
        // Register tab handlers
        this.tabManager.registerTab('dashboard', () => {
            this.dashboard.initialize();
        });

        this.tabManager.registerTab('events', () => {
            this.filterManager.initialize();
            const events = this.eventManager.getAllEvents();
            this.eventRenderer.renderEventsGrid(events, 'events-container', {
                showRegisterButton: true,
                showOrganizer: true
            });
        });

        this.tabManager.registerTab('add-event', () => {
            this.eventForms.initializeAddEventForm();
        });

        this.tabManager.registerTab('manage-events', () => {
            if (this.authManager.hasRole('organizer')) {
                const events = this.eventManager.getEventsByOrganizer(
                    this.authManager.getCurrentUser().id
                );
                this.eventRenderer.renderEventsTable(events, 'manage-events-container', {
                    showActions: true
                });
            }
        });

        this.tabManager.registerTab('my-events', () => {
            const events = this.eventManager.getEventsByParticipant(
                this.authManager.getCurrentUser().id
            );
            this.eventRenderer.renderEventsTable(events, 'my-events-container', {
                showOrganizer: true
            });
        });

        this.tabManager.registerTab('calendar', () => {
            this.calendar.initialize();
        });

        this.tabManager.registerTab('reports', () => {
            if (this.authManager.hasRole('organizer')) {
                this.reports.initialize();
            }
        });

        this.tabManager.registerTab('profile', () => {
            this.profile.initialize();
        });

        this.tabManager.initialize();
    }

    initializeModules() {
        // Initialize UI modules
        this.dashboard = new Dashboard(this.eventManager, this.authManager, this.eventRenderer);
        this.calendar = new Calendar(this.eventManager);
        this.reports = new Reports(this.eventManager, this.authManager);
        this.profile = new Profile(this.authManager, this.eventManager);

        // Initialize Google Auth
        this.googleAuth.initialize();
    }

    initializeUserSession() {
        const user = this.authManager.getCurrentUser();
        
        // Update event renderer with current user
        this.eventRenderer.currentUser = user;
        this.eventForms.currentUser = user;

        // Initialize navigation
        this.navigation.initialize();
        
        // Refresh dashboard
        this.dashboard.initialize();
    }

    checkAuthState() {
        if (this.authManager.isLoggedIn()) {
            this.navigation.showDashboard();
            this.initializeUserSession();
        } else {
            this.navigation.showAuthPage();
        }
    }

    refreshEventDisplays() {
        // Refresh all event-related displays
        const currentTab = this.navigation.getCurrentTab();
        
        if (currentTab === 'events') {
            const events = this.eventManager.getAllEvents();
            this.eventRenderer.renderEventsGrid(events, 'events-container', {
                showRegisterButton: true,
                showOrganizer: true
            });
        } else if (currentTab === 'manage-events') {
            const events = this.eventManager.getEventsByOrganizer(
                this.authManager.getCurrentUser().id
            );
            this.eventRenderer.renderEventsTable(events, 'manage-events-container', {
                showActions: true
            });
        } else if (currentTab === 'my-events') {
            const events = this.eventManager.getEventsByParticipant(
                this.authManager.getCurrentUser().id
            );
            this.eventRenderer.renderEventsTable(events, 'my-events-container', {
                showOrganizer: true
            });
        }

        // Always refresh dashboard stats
        this.dashboard.updateDashboard();
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new EventHubApp();
});