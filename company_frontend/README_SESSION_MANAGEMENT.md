# Enhanced Session Management System

## Overview

This system provides immediate auto-logout when sessions stop or expire, ensuring users are logged out instantly rather than experiencing slow logout behavior.

## Key Features

### 1. Immediate Session Detection
- **5-second monitoring intervals** instead of 15 seconds
- **Global fetch interceptor** catches 401 errors immediately
- **Axios interceptor** for axios-based requests
- **Global error handlers** for unhandled promise rejections

### 2. Multiple Detection Methods
- **API Response Monitoring**: Catches 401 responses instantly
- **Storage Change Detection**: Detects when another device logs in
- **Tab Focus/Visibility**: Checks session when tab becomes active
- **Network Status**: Monitors online/offline state changes
- **Periodic Validation**: Regular session checks every 15 seconds

### 3. Immediate Logout Actions
- **Instant Session Cleanup**: Removes all session data immediately
- **Force Redirect**: Ensures user is redirected to home page
- **User Notifications**: Shows appropriate logout messages
- **Event Dispatching**: Notifies components of session changes

## Implementation Details

### Session Monitor Service (`sessionMonitor.ts`)

```typescript
// Start monitoring with 5-second intervals
sessionMonitor.startMonitoring(() => {
  // Callback when session expires
});

// Force immediate logout
forceImmediateLogout('session_timeout');
```

### HTTP Client (`httpClient.ts`)

```typescript
import httpClient from '../services/httpClient';

// All requests automatically handle 401 responses
const data = await httpClient.get('/api/data');
const response = await httpClient.post('/api/submit', formData);
```

### Error Boundary (`SessionErrorBoundary.tsx`)

```typescript
import SessionErrorBoundary from '../components/SessionErrorBoundary';

<SessionErrorBoundary>
  <YourApp />
</SessionErrorBoundary>
```

### UseAuth Hook (`useAuth.ts`)

```typescript
import useAuth from '../hook/useAuth';

const user = useAuth(); // Automatically handles session monitoring
```

## Configuration

### Session Timeouts
- **Session Duration**: 1 hour (configurable)
- **Warning Time**: 5 minutes before expiry
- **Check Intervals**: 15 seconds for expiry, 5 seconds for conflicts

### Monitoring Intervals
- **Session Status**: Every 5 seconds
- **Expiry Checks**: Every 15 seconds
- **Conflict Detection**: Every 5 seconds

## Usage Examples

### 1. Basic Session Monitoring

```typescript
import sessionMonitor from '../services/sessionMonitor';

// Start monitoring
sessionMonitor.startMonitoring(() => {
  console.log('Session expired, user logged out');
});

// Stop monitoring
sessionMonitor.stopMonitoring('manual_logout');
```

### 2. Force Immediate Logout

```typescript
import { forceImmediateLogout } from '../services/sessionMonitor';

// Force logout for any reason
forceImmediateLogout('session_timeout');
forceImmediateLogout('another_device_login');
forceImmediateLogout('manual_logout');
```

### 3. Custom HTTP Client

```typescript
import httpClient from '../services/httpClient';

// All requests automatically handle session expiration
try {
  const data = await httpClient.get('/api/user/profile');
  const response = await httpClient.post('/api/user/update', userData);
} catch (error) {
  if (error.message === 'Session expired') {
    // Handle session expiration
  }
}
```

### 4. Error Boundary Integration

```typescript
import SessionErrorBoundary from '../components/SessionErrorBoundary';

function App() {
  return (
    <SessionErrorBoundary>
      <Router>
        <Routes>
          {/* Your routes */}
        </Routes>
      </Router>
    </SessionErrorBoundary>
  );
}
```

## Event System

### Custom Events Dispatched

```typescript
// Listen for session events
window.addEventListener('sessionExpired', (event) => {
  const { reason, immediate } = event.detail;
  console.log(`Session expired: ${reason}, immediate: ${immediate}`);
});

// Listen for session notifications
window.addEventListener('sessionNotification', (event) => {
  const { title, message, type } = event.detail;
  console.log(`${type}: ${title} - ${message}`);
});
```

### Event Types

- **`sessionExpired`**: Fired when session ends
- **`sessionNotification`**: Fired for warnings and notifications

## Security Features

### 1. Immediate Response
- **No Delays**: Logout happens instantly on detection
- **Multiple Triggers**: Multiple detection methods ensure reliability
- **Force Cleanup**: Session data is cleared immediately

### 2. Conflict Detection
- **Device Conflicts**: Detects when another device logs in
- **Session Conflicts**: Identifies newer sessions on server
- **Storage Changes**: Monitors localStorage for unauthorized changes

### 3. Network Handling
- **Offline Resilience**: Continues monitoring when offline
- **Online Recovery**: Checks session when network returns
- **Timeout Protection**: Prevents hanging requests

## Troubleshooting

### Common Issues

1. **Session not logging out immediately**
   - Check browser console for errors
   - Verify sessionMonitor is started
   - Ensure error boundaries are in place

2. **Multiple logout triggers**
   - This is normal and safe
   - Multiple detection methods ensure reliability
   - Logout is idempotent

3. **Network errors causing logout**
   - Only 401 responses trigger logout
   - Other network errors are logged but don't logout
   - Check network connectivity

### Debug Mode

Enable debug logging by setting:

```typescript
localStorage.setItem('debug', 'true');
```

## Performance Considerations

### Monitoring Overhead
- **Minimal Impact**: 5-second intervals are lightweight
- **Smart Checks**: Only validates when necessary
- **Efficient Cleanup**: Proper cleanup prevents memory leaks

### Network Requests
- **Optimized Endpoints**: Uses lightweight session validation
- **Timeout Protection**: Prevents hanging requests
- **Error Handling**: Graceful fallback on failures

## Best Practices

### 1. Always Use Error Boundaries
```typescript
// Wrap your app with SessionErrorBoundary
<SessionErrorBoundary>
  <YourApp />
</SessionErrorBoundary>
```

### 2. Use HTTP Client for API Calls
```typescript
// Instead of fetch/axios directly
import httpClient from '../services/httpClient';
const data = await httpClient.get('/api/data');
```

### 3. Handle Session Events
```typescript
// Listen for session changes
useEffect(() => {
  const handleSessionExpired = (event) => {
    // Handle session expiration
  };
  
  window.addEventListener('sessionExpired', handleSessionExpired);
  return () => window.removeEventListener('sessionExpired', handleSessionExpired);
}, []);
```

### 4. Test Session Scenarios
- Login on another device
- Let session expire naturally
- Test network disconnection
- Verify immediate logout behavior

## Migration Guide

### From Old System

1. **Replace direct fetch calls** with httpClient
2. **Add SessionErrorBoundary** to your app
3. **Update session monitoring** calls
4. **Test all logout scenarios**

### Backward Compatibility

- Old session monitoring still works
- Gradual migration supported
- No breaking changes to existing code

## Support

For issues or questions:
1. Check browser console for errors
2. Verify configuration settings
3. Test with debug mode enabled
4. Review this documentation

## Version History

- **v2.0**: Immediate logout implementation
- **v1.0**: Basic session monitoring
