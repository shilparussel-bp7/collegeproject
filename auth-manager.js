import { StorageManager } from '../core/storage.js';
import { USER_ROLES } from '../core/constants.js';
import { Utils } from '../core/utils.js';
import { SessionManager } from './session.js';

export class AuthManager {
    constructor() {
        this.users = StorageManager.getUsers();
        this.currentUser = StorageManager.getCurrentUser();
        this.sessionManager = new SessionManager();
    }

    login(username, password) {
        const user = this.users.find(u => u.username === username && u.password === password);
        
        if (user) {
            this.currentUser = user;
            StorageManager.saveCurrentUser(user);
            this.sessionManager.startSession(user);
            return { success: true, user };
        }
        
        return { success: false, error: 'Invalid username or password' };
    }

    signup(userData) {
        // Check if username already exists
        if (this.users.find(u => u.username === userData.username)) {
            return { success: false, error: 'Username already exists' };
        }

        // Validate required fields
        if (!userData.name || !userData.username || !userData.password || !userData.role) {
            return { success: false, error: 'All fields are required' };
        }

        const newUser = {
            id: Utils.generateId(this.users),
            ...userData,
            joined: new Date().toISOString().split('T')[0]
        };

        this.users.push(newUser);
        StorageManager.saveUsers(this.users);

        this.currentUser = newUser;
        StorageManager.saveCurrentUser(newUser);
        this.sessionManager.startSession(newUser);

        return { success: true, user: newUser };
    }

    loginWithGoogle(googleUserInfo) {
        let user = this.users.find(u => u.email === googleUserInfo.email);
        
        if (!user) {
            user = {
                id: Utils.generateId(this.users),
                name: googleUserInfo.name,
                username: googleUserInfo.email.split('@')[0],
                email: googleUserInfo.email,
                password: null,
                role: USER_ROLES.STUDENT,
                joined: new Date().toISOString().split('T')[0],
                googleId: googleUserInfo.sub,
                picture: googleUserInfo.picture
            };
            
            this.users.push(user);
            StorageManager.saveUsers(this.users);
        }

        this.currentUser = user;
        StorageManager.saveCurrentUser(user);
        this.sessionManager.startSession(user);

        return { success: true, user };
    }

    logout() {
        this.sessionManager.endSession();
        this.currentUser = null;
        StorageManager.clearCurrentUser();
        
        // Clear Google session
        if (window.google?.accounts?.id) {
            window.google.accounts.id.disableAutoSelect();
        }
    }

    updateProfile(updates) {
        if (!this.currentUser) return { success: false, error: 'No user logged in' };

        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex === -1) return { success: false, error: 'User not found' };

        this.users[userIndex] = { ...this.users[userIndex], ...updates };
        this.currentUser = this.users[userIndex];

        StorageManager.saveUsers(this.users);
        StorageManager.saveCurrentUser(this.currentUser);

        return { success: true, user: this.currentUser };
    }

    isLoggedIn() {
        return this.currentUser !== null;
    }

    hasRole(role) {
        return this.currentUser?.role === role;
    }

    getCurrentUser() {
        return this.currentUser;
    }

    getAllUsers() {
        return this.users;
    }

    getUserById(id) {
        return this.users.find(u => u.id === id);
    }
}