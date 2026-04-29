// hooks/useAuth.ts
import { useEffect, useState, useCallback } from 'react';
import sessionMonitor, { forceImmediateLogout } from '../services/sessionMonitor';

// Define the User interface to match sidebar expectations
interface User {
  user_id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role?: string;
  [key: string]: string | number | boolean | undefined; // Match sidebar interface
}

export default function useAuth() {
  const [user, setUser] = useState<User | null>(null);

  // Function to check if session has expired (4 minutes = 240000 milliseconds)
  const checkSessionExpiration = () => {
    const loginTimestamp = localStorage.getItem('loginTimestamp');
    if (!loginTimestamp) {
      return true; // No timestamp means session is expired
    }

    const currentTime = Date.now();
    const loginTime = parseInt(loginTimestamp);
    const sessionDuration = 4 * 60 * 1000; // 4 minutes in milliseconds

    return (currentTime - loginTime) > sessionDuration;
  };

  // Function to check if session is about to expire (3 minutes warning)
  const checkSessionWarning = () => {
    const loginTimestamp = localStorage.getItem('loginTimestamp');
    if (!loginTimestamp) {
      return false;
    }

    const currentTime = Date.now();
    const loginTime = parseInt(loginTimestamp);
    const sessionDuration = 4 * 60 * 1000; // 4 minutes in milliseconds
    const warningTime = 3 * 60 * 1000; // 3 minutes warning

    const timeRemaining = sessionDuration - (currentTime - loginTime);
    return timeRemaining > 0 && timeRemaining <= warningTime;
  };

  // Function to show notification
  const showNotification = useCallback((title: string, message: string, type: 'warning' | 'error' = 'warning') => {
    // Try to use browser notifications if available
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body: message,
        icon: '/assets/image/i-logo-f.png',
        tag: 'session-notification'
      });
    }

    // Also log to console for debugging
    console.log(`${type.toUpperCase()}: ${title} - ${message}`);

    // You can also dispatch a custom event for other components to listen to
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sessionNotification', {
        detail: { title, message, type }
      }));
    }
  }, []);

  // Function to logout user
  const logout = useCallback(async () => {
    const token = localStorage.getItem('token');
    const deviceId = localStorage.getItem('deviceId');

    // Call logout API to invalidate session
    if (token && deviceId) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'X-Device-ID': deviceId,
            'Content-Type': 'application/json'
          }
        });
      } catch (error) {
        console.error('Logout API call failed:', error);
      }
    }

    // Clear all local storage
    localStorage.removeItem('authToken');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('deviceId');
    localStorage.removeItem('loginTimestamp');
    localStorage.removeItem('sessionExpiryTimestamp');
    setUser(null);

    // Show logout notification
    showNotification(
      'Session Expired',
      'You have been logged out due to inactivity. Please log in again.',
      'error'
    );

    // Redirect to home page
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  }, [showNotification]);

  // Function to handle immediate logout
  const handleImmediateLogout = useCallback(() => {
    console.log('Immediate logout triggered from useAuth');
    forceImmediateLogout('session_timeout');
  }, []);

  useEffect(() => {
    const userData = localStorage.getItem('user');

    if (userData) {
      // Check if session has expired
      if (checkSessionExpiration()) {
        // Session expired, logout automatically
        logout();
        return;
      }

      // Session is still valid, set user
      setUser(JSON.parse(userData));

      // Request notification permission if not already granted
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
      }

      // Start session monitoring for single-device login
      sessionMonitor.startMonitoring(handleImmediateLogout);

      // Set up periodic check for session expiration (check every 15 seconds for immediate response)
      const sessionCheckInterval = setInterval(() => {
        if (checkSessionExpiration()) {
          logout();
        } else if (checkSessionWarning()) {
          // Show warning notification and set up automatic logout
          showNotification(
            'Session Warning',
            'Your session will expire in less than 3 minutes due to inactivity. You will be automatically logged out in 1 minute. Please save your work.',
            'warning'
          );

          // Set up automatic logout after 1 minute
          setTimeout(() => {
            console.log('Automatic logout after warning period from useAuth');

            // Show warning message
            showNotification(
              'Account has been logged in on the other device',
              'You will be logged out automatically.',
              'warning'
            );

            // Clear all local storage
            localStorage.removeItem('authToken');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('deviceId');
            localStorage.removeItem('loginTimestamp');
            localStorage.removeItem('sessionExpiryTimestamp');
            setUser(null);

            // Redirect to home page
            if (typeof window !== 'undefined') {
              window.location.href = '/';
            }
          }, 1 * 60 * 1000); // 1 minute after warning
        }
      }, 15 * 1000); // 15 seconds for more responsive logout

      // Cleanup function
      return () => {
        clearInterval(sessionCheckInterval);
        sessionMonitor.stopMonitoring();
      };
    } else {
      // No user data, try to auto-authenticate with existing session
      autoAuthenticateWithExistingSession();
    }
  }, [logout, showNotification, handleImmediateLogout]);

  // Function to generate device ID
  // const generateDeviceId = () => {
  //   const userAgent = navigator.userAgent;
  //   const screenResolution = `${screen.width}x${screen.height}`;
  //   const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  //   const language = navigator.language;

  //   const deviceString = `${userAgent}-${screenResolution}-${timezone}-${language}`;
  //   return btoa(deviceString).replace(/[^a-zA-Z0-9]/g, '').substring(0, 32);
  // };

  // Function to automatically authenticate with existing session
  const autoAuthenticateWithExistingSession = async () => {
    try {
      // Check if there's an existing valid token
      const existingToken = localStorage.getItem('token');
      const existingUser = localStorage.getItem('user');
      const deviceId = localStorage.getItem('deviceId');
      const loginTimestamp = localStorage.getItem('loginTimestamp');

      if (existingToken && existingUser && deviceId && loginTimestamp) {
        // Check if the session is still valid
        const currentTime = Date.now();
        const loginTime = parseInt(loginTimestamp);
        const sessionDuration = 4 * 60 * 1000; // 4 minutes in milliseconds

        if ((currentTime - loginTime) < sessionDuration) {
          // Session is still valid, restore user state
          const userData = JSON.parse(existingUser);
          setUser(userData);
          console.log('Auto-login successful with existing session');
          return;
        } else {
          // Session expired, clear old data
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          localStorage.removeItem('deviceId');
          localStorage.removeItem('loginTimestamp');
          localStorage.removeItem('sessionExpiryTimestamp');
        }
      }

      // Check for Google authentication cookies or tokens
      // This is a simplified approach - in a real implementation you'd check for Google's auth cookies
      const checkForGoogleAuth = () => {
        // Check if user is logged into Google (simplified check)
        // In a real implementation, you'd check for Google's authentication cookies
        const googleAuthCookie = document.cookie.includes('SSID') ||
          document.cookie.includes('SID') ||
          document.cookie.includes('HSID');

        if (googleAuthCookie) {
          // User appears to be logged into Google, try to get their info
          // This is a placeholder - in reality you'd need proper Google OAuth flow
          console.log('Google authentication detected, but manual login required');
        }
      };

      // Only run Google check if we're in a browser environment
      if (typeof window !== 'undefined') {
        checkForGoogleAuth();
      }

    } catch (error) {
      console.log('Auto-authentication check failed:', error);
    }
  };

  return user;
}
