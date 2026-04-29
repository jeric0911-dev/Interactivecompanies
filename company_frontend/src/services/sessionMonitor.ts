class SessionMonitor {
  private intervalId: NodeJS.Timeout | null = null;
  private isMonitoring = false;
  private onSessionExpired: (() => void) | null = null;

  constructor() {
    // Listen for storage changes (when another tab/window logs in)
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', this.handleStorageChange.bind(this));

      // Listen for focus/blur events to detect tab switching
      window.addEventListener('focus', () => {
        if (this.isMonitoring) {
          console.log('Tab focused - checking session status');
          setTimeout(() => this.checkSessionStatus(), 100); // Small delay to ensure storage is updated
        }
      });

      // Listen for beforeunload to handle page refresh/close
      window.addEventListener('beforeunload', () => {
        if (this.isMonitoring) {
          console.log('Page unloading - stopping session monitoring');
          this.stopMonitoring('component_unmount');
        }
      });

      // Listen for online/offline events to handle network changes
      window.addEventListener('online', () => {
        if (this.isMonitoring) {
          console.log('Network came online - checking session status');
          setTimeout(() => this.checkSessionStatus(), 500);
        }
      });

      window.addEventListener('offline', () => {
        console.log('Network went offline - session monitoring continues');
      });

      // Listen for visibility change to check session when tab becomes visible
      document.addEventListener('visibilitychange', () => {
        if (this.isMonitoring && !document.hidden) {
          console.log('Tab became visible - checking session status');
          setTimeout(() => this.checkSessionStatus(), 200);
        }
      });

      // Listen for unhandled promise rejections that might indicate session issues
      window.addEventListener('unhandledrejection', (event) => {
        console.log('Unhandled promise rejection:', event.reason);

        // Check if this is a session-related error
        if (event.reason && typeof event.reason === 'object') {
          const error = event.reason;
          if (error.status === 401 ||
            error.message === 'Session expired' ||
            (error.message && error.message.includes('401')) ||
            (error.message && error.message.includes('Unauthorized'))) {
            console.log('Session error in unhandled rejection - triggering immediate logout');
            event.preventDefault(); // Prevent default error handling
            setTimeout(() => {
              this.handleImmediateLogout('session_timeout');
            }, 0);
          }
        }
      });

      // Listen for global errors that might indicate session issues
      window.addEventListener('error', (event) => {
        console.log('Global error:', event.error);

        // Check if this is a session-related error
        if (event.error && typeof event.error === 'object') {
          const error = event.error;
          if (error.message === 'Session expired' ||
            (error.message && error.message.includes('401')) ||
            (error.message && error.message.includes('Unauthorized'))) {
            console.log('Session error in global error handler - triggering immediate logout');
            setTimeout(() => {
              this.handleImmediateLogout('session_timeout');
            }, 0);
          }
        }
      });

      // Set up global fetch interceptor to catch 401 errors immediately
      this.setupGlobalFetchInterceptor();
    }
  }

  /**
   * Set up global fetch interceptor to catch 401 errors immediately
   */
  private setupGlobalFetchInterceptor() {
    if (typeof window !== 'undefined') {
      const originalFetch = window.fetch;

      window.fetch = async (...args) => {
        try {
          const response = await originalFetch(...args);

          // Check for 401 responses immediately
          if (response.status === 401) {
            console.log('Global fetch interceptor: 401 detected - triggering immediate logout');
            // Use setTimeout to avoid blocking the current request
            setTimeout(() => {
              this.handleImmediateLogout('session_timeout');
            }, 0);
          }

          return response;
        } catch (error) {
          // If fetch fails, it might be due to session issues
          console.error('Global fetch interceptor error:', error);
          return Promise.reject(error);
        }
      };

      // Also set up axios interceptor if axios is available
      this.setupAxiosInterceptor();
    }
  }

  /**
   * Set up axios interceptor to catch 401 errors immediately
   */
  private setupAxiosInterceptor() {
    try {
      // Check if axios is available globally
      const axios = (window as { axios?: { interceptors: { response: { use: (success: unknown, error: unknown) => void } } } }).axios;

      if (axios && axios.interceptors) {
        // Add response interceptor
        axios.interceptors.response.use(
          (response: unknown) => response,
          (error: { response?: { status: number } }) => {
            if (error.response && error.response.status === 401) {
              console.log('Axios interceptor: 401 detected - triggering immediate logout');
              // Use setTimeout to avoid blocking the current request
              setTimeout(() => {
                this.handleImmediateLogout('session_timeout');
              }, 0);
            }
            return Promise.reject(error);
          }
        );

        console.log('Axios interceptor set up successfully');
      } else {
        console.log('Axios not available globally, skipping axios interceptor setup');
      }
    } catch (error) {
      console.log('Error setting up axios interceptor:', error);
    }
  }

  /**
   * Start monitoring the session
   */
  startMonitoring(onSessionExpired: () => void) {
    if (this.isMonitoring) return;

    this.onSessionExpired = onSessionExpired;
    this.isMonitoring = true;

    // Check session status every 5 seconds (more responsive for immediate logout)
    this.intervalId = setInterval(() => {
      this.checkSessionStatus();
    }, 5000);

    // Also check immediately when starting
    this.checkSessionStatus();

    console.log('Session monitoring started with 5-second intervals');
  }

  /**
   * Stop monitoring the session
   * This function is triggered when:
   * 1. User manually logs out
   * 2. Another device/browser logs in (automatic logout)
   * 3. Session expires naturally
   * 4. Component unmounts
   * 5. Emergency recovery procedures
   */
  stopMonitoring(reason: 'manual_logout' | 'another_device_login' | 'session_expired' | 'component_unmount' | 'emergency_recovery' = 'component_unmount') {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    this.isMonitoring = false;

    // Log the reason for stopping monitoring
    switch (reason) {
      case 'another_device_login':
        console.log('Session monitoring stopped: Another device logged in - automatic logout triggered');
        break;
      case 'manual_logout':
        console.log('Session monitoring stopped: Manual logout initiated');
        break;
      case 'session_expired':
        console.log('Session monitoring stopped: Session expired naturally');
        break;
      case 'component_unmount':
        console.log('Session monitoring stopped: Component unmounted');
        break;
      case 'emergency_recovery':
        console.log('Session monitoring stopped: Emergency recovery initiated');
        break;
    }

    // Clear the callback reference
    this.onSessionExpired = null;
  }

  /**
   * Handle 401 errors gracefully
   */
  private handleUnauthorizedError() {
    console.log('Handling 401 Unauthorized error...');

    // Check if this is due to another device login
    const token = localStorage.getItem('token');
    const deviceId = localStorage.getItem('deviceId');

    if (token && deviceId) {
      // Try to get more information about why the session failed
      fetch('/api/auth/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Device-ID': deviceId,
          'Content-Type': 'application/json'
        }
      }).then(response => {
        if (response.status === 401) {
          // Session is definitely invalid, logout immediately
          console.log('Session confirmed invalid (401) - logging out');
          this.handleImmediateLogout('session_timeout');
        }
      }).catch(error => {
        console.error('Error confirming session status:', error);
        // If we can't confirm, logout anyway for security
        this.handleImmediateLogout('session_timeout');
      });
    } else {
      // No token or device ID, logout immediately
      this.handleImmediateLogout('session_timeout');
    }
  }

  /**
   * Check for session conflicts and concurrent logins
   */
  private async checkForSessionConflicts(): Promise<boolean> {
    const token = localStorage.getItem('token');
    const deviceId = localStorage.getItem('deviceId');

    if (!token || !deviceId) {
      return false;
    }

    try {
      const response = await fetch('/api/auth/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Device-ID': deviceId,
          'Content-Type': 'application/json'
        },
        signal: AbortSignal.timeout(3000) // 3 second timeout for faster conflict detection
      });

      if (response.ok) {
        const responseData = await response.json();
        if (responseData.data && responseData.data.sessionInfo) {
          const currentLoginTime = localStorage.getItem('loginTimestamp');
          const serverLoginTime = responseData.data.sessionInfo.loginTime;

          if (currentLoginTime && serverLoginTime &&
            new Date(serverLoginTime).getTime() > parseInt(currentLoginTime)) {
            console.log('Session conflict detected - newer session on server');
            return true;
          }
        }
      } else if (response.status === 401) {
        console.log('Session conflict detected - current session invalid');
        return true;
      }
    } catch (error) {
      console.error('Error checking for session conflicts:', error);
      // If there's a network error, don't logout immediately
      // but return false to let the main validation handle it
    }

    return false;
  }

  /**
   * Handle immediate logout for better responsiveness
   */
  private handleImmediateLogout(reason: 'another_device_login' | 'session_timeout' | 'manual_logout') {
    console.log(`Immediate logout triggered: ${reason}`);

    // Stop monitoring immediately
    this.stopMonitoring(reason === 'another_device_login' ? 'another_device_login' : 'session_expired');

    // Clear all session data immediately
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('deviceId');
    localStorage.removeItem('loginTimestamp');
    localStorage.removeItem('sessionExpiryTimestamp');

    // Call the session expired callback if available
    if (this.onSessionExpired) {
      try {
        this.onSessionExpired();
      } catch (error) {
        console.error('Error in session expired callback:', error);
      }
    }

    // Show immediate notification
    if ('Notification' in window && Notification.permission === 'granted') {
      let notificationBody = '';
      switch (reason) {
        case 'another_device_login':
          notificationBody = 'You have been logged out because you logged in on another device.';
          break;
        case 'session_timeout':
          notificationBody = 'Your session has expired. Please log in again.';
          break;
        case 'manual_logout':
          notificationBody = 'You have been successfully logged out.';
          break;
      }

      new Notification('Session Ended', {
        body: notificationBody,
        icon: '/assets/image/i-logo-f.png',
        tag: 'session-ended',
        requireInteraction: true
      });
    }

    // Dispatch event for components
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sessionExpired', {
        detail: { reason, immediate: true }
      }));
    }

    // Force immediate redirect to ensure user is logged out
    setTimeout(() => {
      if (typeof window !== 'undefined' && window.location.pathname !== '/') {
        console.log('Forcing immediate redirect to home page');
        window.location.href = '/';
      }
    }, 100); // Small delay to ensure all cleanup is done
  }

  /**
   * Validate session with better error handling
   */
  private async validateSessionWithRetry(): Promise<boolean> {
    const token = localStorage.getItem('token');
    const deviceId = localStorage.getItem('deviceId');

    if (!token || !deviceId) {
      return false;
    }

    try {
      const response = await fetch('/api/auth/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Device-ID': deviceId,
          'Content-Type': 'application/json'
        },
        // Add timeout to prevent hanging requests
        signal: AbortSignal.timeout(10000) // 10 second timeout
      });

      if (response.ok) {
        return true;
      } else if (response.status === 401) {
        console.log('Session validation failed (401) - handling gracefully');
        this.handleUnauthorizedError();
        return false;
      } else {
        console.error('Session validation failed with status:', response.status);
        // Don't logout for non-401 errors, just return false
        return false;
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'TimeoutError') {
        console.error('Session validation timeout - request took too long');
      } else {
        console.error('Session validation error:', error);
      }
      // Don't logout for network errors, just return false
      return false;
    }
  }

  /**
   * Force an immediate session check
   */
  forceSessionCheck() {
    if (this.isMonitoring) {
      console.log('Forcing immediate session check...');
      this.checkSessionStatus();
    } else {
      console.log('Session monitoring is not active, cannot force check');
    }
  }

  /**
   * Force immediate logout without waiting for callbacks
   */
  forceImmediateLogout(reason: 'another_device_login' | 'session_timeout' | 'manual_logout' = 'session_timeout') {
    console.log(`Force immediate logout called: ${reason}`);
    this.handleImmediateLogout(reason);
  }

  /**
   * Check if the current session is still valid
   */
  private async checkSessionStatus() {
    const token = localStorage.getItem('token');
    const deviceId = localStorage.getItem('deviceId');

    if (!token || !deviceId) {
      this.handleImmediateLogout('session_timeout');
      return;
    }

    // First check for session conflicts (faster detection)
    const hasConflict = await this.checkForSessionConflicts();
    if (hasConflict) {
      console.log('Session conflict detected - logging out immediately');
      this.handleImmediateLogout('another_device_login');
      return;
    }

    // Then validate session with improved method
    const isValid = await this.validateSessionWithRetry();

    if (!isValid) {
      // Session is invalid, logout immediately
      this.handleImmediateLogout('session_timeout');
      return;
    }

    // Session is valid, continue monitoring
    console.log('Session validation successful - continuing monitoring');
  }

  /**
   * Handle storage changes (when another device logs in)
   */
  private handleStorageChange(event: StorageEvent) {
    console.log('Storage change detected:', event.key, 'old:', event.oldValue, 'new:', event.newValue);

    // Check if another device logged in by monitoring token changes
    if (event.key === 'token' && event.newValue !== event.oldValue) {
      console.log('Token changed in another tab/window, logging out current session');
      this.handleNewDeviceLogin();
      return; // Exit early to prevent multiple calls
    }

    // Check if device ID changed (another device logged in)
    if (event.key === 'deviceId' && event.newValue !== event.oldValue) {
      console.log('Device ID changed, another device logged in');
      this.handleNewDeviceLogin();
      return; // Exit early to prevent multiple calls
    }

    // Check if user data changed (another device logged in)
    if (event.key === 'user' && event.newValue !== event.oldValue) {
      console.log('User data changed, another device logged in');
      this.handleNewDeviceLogin();
      return; // Exit early to prevent multiple calls
    }

    // Additional check: if any critical session data is removed
    if (event.key === 'token' && !event.newValue && event.oldValue) {
      console.log('Token removed - session terminated');
      this.handleNewDeviceLogin();
      return;
    }

    if (event.key === 'user' && !event.newValue && event.oldValue) {
      console.log('User data removed - session terminated');
      this.handleNewDeviceLogin();
      return;
    }
  }

  /**
   * Handle new device login - triggers automatic logout
   */
  private handleNewDeviceLogin() {
    console.log('New device login detected - triggering automatic logout');

    // Use immediate logout for better responsiveness
    this.handleImmediateLogout('another_device_login');
  }

  /**
   * Handle session expiration
   */
  private handleSessionExpired(reason: 'another_device_login' | 'session_timeout' | 'manual_logout' = 'session_timeout') {
    this.stopMonitoring('session_expired');

    if (this.onSessionExpired) {
      this.onSessionExpired();
    }

    // Show notification based on reason
    if ('Notification' in window && Notification.permission === 'granted') {
      const notificationTitle = 'Session Expired';
      let notificationBody = '';

      switch (reason) {
        case 'another_device_login':
          notificationBody = 'You have been logged out because you logged in on another device.';
          break;
        case 'session_timeout':
          notificationBody = 'Your session has expired due to inactivity. Please log in again.';
          break;
        case 'manual_logout':
          notificationBody = 'You have been successfully logged out.';
          break;
      }

      new Notification(notificationTitle, {
        body: notificationBody,
        icon: '/assets/image/i-logo-f.png',
        tag: 'session-expired'
      });
    }

    // Dispatch custom event for components to listen to
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sessionExpired', {
        detail: { reason }
      }));
    }
  }

  /**
   * Force logout (for testing or manual logout)
   */
  forceLogout() {
    this.handleSessionExpired('manual_logout');
  }
}

// Create a singleton instance
const sessionMonitor = new SessionMonitor();

// Export both the instance and a static method for immediate logout
export const forceImmediateLogout = (reason: 'another_device_login' | 'session_timeout' | 'manual_logout' = 'session_timeout') => {
  sessionMonitor.forceImmediateLogout(reason);
};

export default sessionMonitor;

