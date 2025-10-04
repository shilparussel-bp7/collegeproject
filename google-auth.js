import { APP_CONFIG } from '../core/constants.js';
import { Utils } from '../core/utils.js';

export class GoogleAuth {
    constructor(authManager) {
        this.authManager = authManager;
        this.initialized = false;
    }

    initialize() {
        if (this.initialized) return;

        // Set up Google Sign-In callback
        window.handleGoogleSignIn = (response) => {
            this.handleGoogleResponse(response);
        };

        this.initialized = true;
    }

    handleGoogleResponse(response) {
        console.log('Google Sign-In response:', response);
        
        const userInfo = Utils.parseJwt(response.credential);
        console.log('User info:', userInfo);
        
        if (userInfo) {
            const result = this.authManager.loginWithGoogle(userInfo);
            if (result.success) {
                this.onLoginSuccess(result.user);
            } else {
                this.onLoginError(result.error);
            }
        } else {
            this.onLoginError('Failed to process Google sign-in');
        }
    }

    onLoginSuccess(user) {
        // This will be overridden by the main app
        console.log('Google login successful:', user);
    }

    onLoginError(error) {
        console.error('Google login error:', error);
        alert(`Google sign-in failed: ${error}`);
    }

    renderButton(containerId) {
        if (!this.initialized) {
            console.warn('Google Auth not initialized');
            return;
        }

        // The button is automatically rendered by Google's script
        // We just need to make sure the container exists
        const container = document.getElementById(containerId);
        if (!container) {
            console.error(`Container ${containerId} not found`);
        }
    }
}