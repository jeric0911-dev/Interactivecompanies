# Frontend Auto-Logout Service

## Overview

This service automatically detects when a user's session has been invalidated by a new login on another device and performs an automatic logout.

## How It Works

1. **Session Monitoring**: The service polls the backend to check session status
2. **Invalidation Detection**: Detects when sessions are invalidated by new logins
3. **Automatic Logout**: Automatically logs out the user and redirects to login page
4. **User Notification**: Shows appropriate messages about the logout

## Frontend Implementation

### 1. Auto-Logout Service (JavaScript/TypeScript)

```javascript
class AutoLogoutService {
  constructor(baseUrl, checkInterval = 10000) { // Check every 10 seconds
    this.baseUrl = baseUrl;
    this.checkInterval = checkInterval;
    this.intervalId = null;
    this.isActive = false;
    this.onLogoutCallback = null;
  }

  // Start monitoring session status
  start(token, deviceId, onLogout) {
    if (this.isActive) return;
    
    this.isActive = true;
    this.onLogoutCallback = onLogout;
    
    // Start polling
    this.intervalId = setInterval(() => {
      this.checkSessionStatus(token, deviceId);
    }, this.checkInterval);
    
    console.log('Auto-logout service started');
  }

  // Stop monitoring
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isActive = false;
    console.log('Auto-logout service stopped');
  }

  // Check if current session is still valid
  async checkSessionStatus(token, deviceId) {
    try {
      const response = await fetch(`${this.baseUrl}/auth/check-session-status`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Device-ID': deviceId,
          'Content-Type': 'application/json'
        }
      });

      if (response.status === 401) {
        // Session is invalid, trigger logout
        this.handleSessionInvalidation('Session expired or invalid');
        return;
      }

      if (response.ok) {
        const data = await response.json();
        
        if (data.data.invalidationDetected) {
          // Session was invalidated by another login
          this.handleSessionInvalidation('Session invalidated by new login', data.data.invalidation);
        }
      }
    } catch (error) {
      console.error('Error checking session status:', error);
      // On network errors, don't logout immediately
      // The next request will fail and trigger logout
    }
  }

  // Handle session invalidation
  handleSessionInvalidation(reason, invalidationDetails = null) {
    console.log('Session invalidation detected:', reason);
    
    // Stop monitoring
    this.stop();
    
    // Clear local storage/cookies
    this.clearSessionData();
    
    // Show notification to user
    this.showLogoutNotification(reason, invalidationDetails);
    
    // Call logout callback
    if (this.onLogoutCallback) {
      this.onLogoutCallback(reason, invalidationDetails);
    }
  }

  // Clear session data
  clearSessionData() {
    // Clear tokens, user data, etc.
    localStorage.removeItem('authToken');
    localStorage.removeItem('deviceId');
    localStorage.removeItem('userData');
    
    // Clear cookies if using them
    document.cookie.split(";").forEach(function(c) { 
      document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
    });
  }

  // Show logout notification
  showLogoutNotification(reason, invalidationDetails) {
    let message = 'You have been logged out.';
    
    if (reason === 'Session invalidated by new login') {
      message = 'You have been logged out because you logged in on another device.';
      
      if (invalidationDetails) {
        const deviceInfo = invalidationDetails.deviceInfo;
        const location = invalidationDetails.ipAddress;
        
        message += `\n\nNew login detected on:`;
        if (deviceInfo.browser !== 'Unknown') message += `\n• Browser: ${deviceInfo.browser}`;
        if (deviceInfo.os !== 'Unknown') message += `\n• OS: ${deviceInfo.os}`;
        if (deviceInfo.device !== 'Unknown') message += `\n• Device: ${deviceInfo.device}`;
        if (location) message += `\n• Location: ${location}`;
      }
    }
    
    // Show notification (customize based on your UI framework)
    if (typeof alert !== 'undefined') {
      alert(message);
    } else {
      // Use your preferred notification system
      console.log(message);
    }
  }
}

export default AutoLogoutService;
```

### 2. React Hook Implementation

```javascript
import { useEffect, useRef } from 'react';
import AutoLogoutService from './AutoLogoutService';

export const useAutoLogout = (token, deviceId, onLogout) => {
  const autoLogoutRef = useRef(null);

  useEffect(() => {
    if (token && deviceId) {
      // Create service instance
      autoLogoutRef.current = new AutoLogoutService(process.env.REACT_APP_API_URL);
      
      // Start monitoring
      autoLogoutRef.current.start(token, deviceId, onLogout);
    }

    // Cleanup on unmount
    return () => {
      if (autoLogoutRef.current) {
        autoLogoutRef.current.stop();
      }
    };
  }, [token, deviceId, onLogout]);

  return autoLogoutRef.current;
};
```

### 3. React Component Usage

```javascript
import React, { useState } from 'react';
import { useAutoLogout } from './hooks/useAutoLogout';
import { useNavigate } from 'react-router-dom';

const App = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  const handleLogout = (reason, invalidationDetails) => {
    console.log('Auto logout triggered:', reason);
    
    // Update UI state
    setUser(null);
    
    // Redirect to login
    navigate('/login', { 
      state: { 
        logoutReason: reason,
        invalidationDetails 
      } 
    });
  };

  // Use the auto-logout hook
  useAutoLogout(
    user?.token, 
    user?.deviceId, 
    handleLogout
  );

  return (
    <div>
      {user ? (
        <div>
          <h1>Welcome, {user.username}!</h1>
          <p>You are logged in on this device.</p>
          <p>If you log in on another device, you will be automatically logged out here.</p>
        </div>
      ) : (
        <div>Please log in</div>
      )}
    </div>
  );
};

export default App;
```

### 4. Vue.js Implementation

```javascript
// AutoLogoutMixin.js
import AutoLogoutService from './AutoLogoutService';

export default {
  data() {
    return {
      autoLogoutService: null
    };
  },
  
  mounted() {
    if (this.$store.state.auth.token && this.$store.state.auth.deviceId) {
      this.startAutoLogout();
    }
  },
  
  beforeDestroy() {
    this.stopAutoLogout();
  },
  
  methods: {
    startAutoLogout() {
      this.autoLogoutService = new AutoLogoutService(process.env.VUE_APP_API_URL);
      this.autoLogoutService.start(
        this.$store.state.auth.token,
        this.$store.state.auth.deviceId,
        this.handleAutoLogout
      );
    },
    
    stopAutoLogout() {
      if (this.autoLogoutService) {
        this.autoLogoutService.stop();
        this.autoLogoutService = null;
      }
    },
    
    handleAutoLogout(reason, invalidationDetails) {
      // Clear auth state
      this.$store.dispatch('auth/logout');
      
      // Show notification
      this.$notify({
        type: 'warning',
        title: 'Session Ended',
        message: 'You have been logged out due to a new login on another device.'
      });
      
      // Redirect to login
      this.$router.push('/login');
    }
  }
};
```

## Configuration Options

### Polling Interval
- **Default**: 10 seconds
- **Recommended**: 5-15 seconds
- **Trade-off**: Lower interval = faster detection, higher server load

### Notification Types
- **Alert**: Simple browser alert
- **Toast**: Modern toast notification
- **Modal**: Detailed modal with device information
- **Banner**: Persistent banner notification

## Error Handling

### Network Errors
- Don't logout immediately on network errors
- Continue monitoring
- Let the next API request fail naturally

### Invalid Tokens
- Clear session data immediately
- Redirect to login page
- Show appropriate error message

## Security Considerations

### Token Storage
- Store tokens securely (httpOnly cookies preferred)
- Clear all session data on logout
- Don't store sensitive data in localStorage

### CSRF Protection
- Use CSRF tokens for sensitive operations
- Validate device ID on each request
- Implement rate limiting on session checks

## Performance Optimization

### Smart Polling
- Reduce polling frequency when user is inactive
- Increase frequency during active usage
- Stop polling when tab is not visible

### Caching
- Cache session status briefly
- Don't make unnecessary requests
- Use appropriate HTTP headers

## Testing

### Test Scenarios
1. **Multiple Device Login**: Login on device A, then device B
2. **Network Interruption**: Simulate network errors
3. **Token Expiration**: Wait for token to expire
4. **Browser Refresh**: Refresh page during monitoring

### Test Commands
```bash
# Test session invalidation
curl -X POST /auth/login -d '{"email":"user@example.com","password":"password"}'
# Copy token and use on another request
# Login again with same credentials
# Check if first session detects invalidation
curl -H "Authorization: Bearer {token}" -H "X-Device-ID: {deviceId}" /auth/check-session-status
```

## Troubleshooting

### Common Issues
1. **Service not starting**: Check token and device ID
2. **Frequent logouts**: Adjust polling interval
3. **Missing notifications**: Check notification implementation
4. **Performance issues**: Optimize polling frequency

### Debug Mode
```javascript
// Enable debug logging
const autoLogoutService = new AutoLogoutService(API_URL, 5000);
autoLogoutService.debug = true; // Add debug property to service
```

## Best Practices

1. **User Experience**: Show clear messages about logout reasons
2. **Performance**: Use appropriate polling intervals
3. **Security**: Secure token storage and transmission
4. **Reliability**: Handle network errors gracefully
5. **Accessibility**: Provide clear feedback for all users
