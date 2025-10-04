export class SessionManager {
    constructor() {
        this.sessionStartTime = null;
        this.sessionTimeout = 24 * 60 * 60 * 1000; // 24 hours
    }

    startSession(user) {
        this.sessionStartTime = Date.now();
        console.log(`Session started for user: ${user.name}`);
    }

    endSession() {
        const duration = this.sessionStartTime ? Date.now() - this.sessionStartTime : 0;
        console.log(`Session ended. Duration: ${Math.round(duration / 1000)} seconds`);
        this.sessionStartTime = null;
    }

    isSessionValid() {
        if (!this.sessionStartTime) return false;
        
        const currentTime = Date.now();
        return (currentTime - this.sessionStartTime) < this.sessionTimeout;
    }

    getSessionDuration() {
        if (!this.sessionStartTime) return 0;
        return Date.now() - this.sessionStartTime;
    }
}