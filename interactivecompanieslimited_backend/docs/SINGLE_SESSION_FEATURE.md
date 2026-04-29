# Single Active Session Per User Feature

## Overview

This feature ensures that each user (or company) can only have one active session at a time. When a user logs in on a new device or browser, any existing sessions are automatically invalidated, effectively logging out the user from all other devices.

## How It Works

### 1. Session Creation
- When a user logs in, the system generates a new session token
- Before creating the new session, ALL existing active sessions for that user are invalidated
- Only the new session remains active

### 2. Session Validation
- On every authenticated request, the system checks if the session is still valid
- A session is considered invalid if:
  - The JWT token has expired
  - The session is no longer marked as active in the database
  - A newer session has been created (indicating a new login)

### 3. Automatic Logout
- Old sessions become invalid immediately when a new login occurs
- Users on old devices/browsers will receive authentication errors on their next request
- This forces them to log in again

## Database Changes

### New Migration: `20250101000008-add-single-active-session-constraint.js`
- Adds unique constraints to ensure only one active session per user/company
- Uses partial unique indexes that only apply when `isActive = true`

### Constraints
- `unique_active_user_session`: Ensures only one active session per user
- `unique_active_company_session`: Ensures only one active session per company

## API Changes

### New Admin Endpoints

#### Force Logout All Sessions
```
POST /auth/force-logout/:userType/:id
```
- Forces logout of all active sessions for a specific user/company
- Useful for security purposes or when accounts are compromised

#### Get Session Statistics
```
GET /auth/session-stats
```
- Returns overall session statistics (active, total, expired sessions)

#### Get User Sessions
```
GET /auth/user-sessions/:userType/:id
```
- Returns all active sessions for a specific user/company

### New User Endpoints

#### Check Session Status
```
GET /auth/check-session-status
```
- Checks if the current session is still valid
- Detects if the session was invalidated by a new login on another device
- Returns invalidation details including device information

#### Get Session Invalidations
```
GET /auth/session-invalidations
```
- Returns history of recent session invalidations for the current user
- Shows when and where sessions were invalidated
- Useful for security monitoring and user awareness

## SessionService Updates

### Enhanced Methods

#### `createSession()`
- Now invalidates ALL existing active sessions before creating a new one
- Ensures only one active session per user/company

#### `validateSession()`
- Added check to verify the session is still the current active session
- Automatically invalidates sessions that are no longer current

#### New Methods

#### `forceLogoutAllSessions()`
- Admin function to force logout all sessions for a user
- Useful for security incidents

#### `getSessionStats()`
- Returns session statistics for monitoring

#### `getUserActiveSessions()`
- Returns all active sessions for a specific user/company

#### `getSessionInvalidationEvents()`
- Returns recent session invalidation events for a user/company
- Useful for tracking when sessions were invalidated

#### `checkForRecentInvalidation()`
- Checks if there have been recent session invalidations
- Helps detect when a user has been logged out from another device

## Security Benefits

1. **Prevents Session Hijacking**: Old sessions become invalid immediately
2. **Device Control**: Users can only be logged in on one device at a time
3. **Account Security**: Compromised sessions are automatically invalidated
4. **Admin Control**: Administrators can force logout users from all devices

## Frontend Considerations

### Session Invalidation Handling
- Frontend should handle 401 responses with "Session invalidated by new login"
- Redirect users to login page when this occurs
- Clear local storage/cookies for the old session

### User Experience
- Users will be automatically logged out from other devices
- Clear messaging should inform users about the single session policy
- Consider showing a notification when logging in that other sessions will be terminated

### Automatic Logout Detection
- **Real-time Monitoring**: Frontend can poll `/auth/check-session-status` to detect invalidations
- **Automatic Logout**: When invalidation is detected, automatically log out the user
- **User Notification**: Show clear messages about why the logout occurred
- **Device Information**: Display details about where the new login occurred

### Implementation Options
- **Polling Service**: Check session status every 5-15 seconds
- **React Hook**: Use `useAutoLogout` hook for React applications
- **Vue Mixin**: Use `AutoLogoutMixin` for Vue.js applications
- **Vanilla JS**: Implement custom monitoring service

See `docs/FRONTEND_AUTO_LOGOUT_SERVICE.md` for complete implementation examples.

## Migration Notes

### Running the Migration
```bash
npx sequelize-cli db:migrate
```

### Rollback
```bash
npx sequelize-cli db:migrate:undo
```

## Testing

### Test Scenarios
1. **Multiple Device Login**: Login on device A, then login on device B
   - Device A should receive authentication errors
   - Device B should work normally

2. **Session Validation**: Use an old token after a new login
   - Should receive "Session invalidated by new login" error

3. **Admin Functions**: Test force logout and session monitoring endpoints

### Test Commands
```bash
# Test login on multiple devices
curl -X POST /auth/login -d '{"email":"user@example.com","password":"password"}'
# Copy token and use on another request
# Login again with same credentials
# Try to use the old token - should fail
```

## Monitoring

### Session Statistics
- Monitor active session counts
- Track session invalidation patterns
- Alert on unusual session activity

### Logs
- Session creation and invalidation are logged
- Force logout actions are logged with reasons
- Failed session validations are logged

## Troubleshooting

### Common Issues

1. **Session Not Found Errors**
   - Check if the session was invalidated by a new login
   - Verify the device ID matches

2. **Multiple Active Sessions**
   - Run the migration to add unique constraints
   - Check for any data inconsistencies

3. **Performance Issues**
   - Monitor database query performance on session validation
   - Consider adding additional indexes if needed

### Debug Commands
```bash
# Check session statistics
curl /auth/session-stats

# Check user sessions
curl /auth/user-sessions/user/{userId}

# Force logout user
curl -X POST /auth/force-logout/user/{userId} -d '{"reason":"Debug"}'
```

## Future Enhancements

1. **Session History**: Track all session attempts and invalidations
2. **Device Management**: Allow users to view and manage their active sessions
3. **Session Notifications**: Notify users when their sessions are invalidated
4. **Geographic Restrictions**: Add location-based session validation
5. **Session Analytics**: Detailed analytics on user session patterns
