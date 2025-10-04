// Application constants and configuration
export const EVENT_CATEGORIES = {
    TECHNICAL: 'technical',
    CULTURAL: 'cultural',
    SPORTS: 'sports',
    WORKSHOP: 'workshop'
};

export const USER_ROLES = {
    STUDENT: 'student',
    ORGANIZER: 'organizer',
    ADMIN: 'admin'
};

export const EVENT_STATUS = {
    UPCOMING: 'upcoming',
    ONGOING: 'ongoing',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled'
};

export const CATEGORY_CONFIG = {
    [EVENT_CATEGORIES.TECHNICAL]: {
        name: 'Technical',
        color: 'purple',
        icon: 'fas fa-laptop-code',
        gradient: 'category-technical'
    },
    [EVENT_CATEGORIES.CULTURAL]: {
        name: 'Cultural',
        color: 'green',
        icon: 'fas fa-music',
        gradient: 'category-cultural'
    },
    [EVENT_CATEGORIES.SPORTS]: {
        name: 'Sports',
        color: 'red',
        icon: 'fas fa-running',
        gradient: 'category-sports'
    },
    [EVENT_CATEGORIES.WORKSHOP]: {
        name: 'Workshop',
        color: 'yellow',
        icon: 'fas fa-chalkboard-teacher',
        gradient: 'category-workshop'
    }
};

export const APP_CONFIG = {
    MAX_EVENT_CAPACITY: 500,
    DEFAULT_EVENT_CAPACITY: 50,
    GOOGLE_CLIENT_ID: 'YOUR_GOOGLE_CLIENT_ID'
};