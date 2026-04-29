# Updated Login Functionality Documentation

## Overview

The login system has been updated to support authentication for both **Users** and **Companies**. The system now checks both the `users` and `companies` tables during login attempts, allowing companies to log in using their email/username and password credentials.

## Key Changes

### 1. Login Endpoint (`POST /api/auth/login`)

The login endpoint now supports both user and company authentication:

#### Request Format
```json
{
  "emailOrUsername": "user@example.com",
  "password": "password123"
}
```

#### Response Format

**For Users:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": "user_uuid",
      "email": "user@example.com",
      "username": "username",
      "firstName": "John",
      "lastName": "Doe",
      "userType": "user"
    }
  }
}
```

**For Companies:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": "company_uuid",
      "email": "company@example.com",
      "username": "company_username",
      "firstName": "John",
      "lastName": "Doe",
      "companyName": "Example Company Ltd",
      "formType": "Partner",
      "status": "approved",
      "userType": "company"
    }
  }
}
```

### 2. Authentication Flow

1. **User Login Attempt:**
   - System first checks the `users` table
   - If user found and credentials valid, returns user data
   - If user not found, proceeds to check companies table

2. **Company Login Attempt:**
   - If no user found, system checks the `companies` table
   - Validates company status (must be 'approved')
   - Validates email verification
   - If credentials valid, returns company data

3. **Error Handling:**
   - Invalid credentials: 401 Unauthorized
   - Company not approved: 401 with specific message
   - Email not verified: 401 with verification message

### 3. JWT Token Structure

**User Token:**
```json
{
  "userId": "user_uuid",
  "email": "user@example.com",
  "username": "username",
  "userType": "user"
}
```

**Company Token:**
```json
{
  "companyId": "company_uuid",
  "email": "company@example.com",
  "username": "company_username",
  "userType": "company"
}
```

### 4. Updated Middleware

#### Authentication Middleware (`authenticateToken`)
- Now handles both user and company tokens
- Validates user accounts are active
- Validates company accounts are approved
- Sets `req.userType` to distinguish between 'user' and 'company'

#### New Middleware Functions
- `requireCompanyAuth`: Ensures only company accounts can access
- `requireUserAuth`: Ensures only user accounts can access
- Updated `requireCompleteRegistration`: Handles both user and company requirements
- Updated `requireEmailVerification`: Handles both user and company email verification

### 5. User Profile Endpoint (`GET /api/auth/me`)

The `/me` endpoint now returns appropriate data based on the token type:

**For Users:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_uuid",
      "email": "user@example.com",
      "username": "username",
      "firstName": "John",
      "lastName": "Doe",
      "userType": "user",
      // ... other user fields
    }
  }
}
```

**For Companies:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "company_uuid",
      "email": "company@example.com",
      "username": "company_username",
      "firstName": "John",
      "lastName": "Doe",
      "companyName": "Example Company Ltd",
      "formType": "Partner",
      "status": "approved",
      "userType": "company"
    }
  }
}
```

## Frontend Integration

### Login Component
The existing frontend login component (`loginModal.tsx`) already works with the updated backend:
- Uses `emailOrUsername` field (supports both email and username)
- Handles the response format correctly
- Stores user data in localStorage with additional company information

### Authentication Hook
The `useAuth` hook continues to work as before, now supporting both user types:
- Reads user data from localStorage
- Handles session management for both users and companies
- No changes required to existing frontend code

## Security Considerations

1. **Password Hashing:** Both users and companies use bcrypt for password hashing
2. **JWT Tokens:** Different token structures for users vs companies
3. **Status Validation:** Companies must be approved to login
4. **Email Verification:** Both user types require email verification
5. **Session Management:** Same session timeout applies to both user types

## Testing

Use the provided test script to verify functionality:
```bash
node test-company-login.js
```

The test script verifies:
- Company login with valid credentials
- User login with valid credentials
- Invalid login rejection
- `/me` endpoint functionality for both user types

## Migration Notes

### Backward Compatibility
- Existing user login functionality remains unchanged
- Frontend code requires no modifications
- Existing JWT tokens for users continue to work

### Database Requirements
- Companies table must have `email`, `username`, `password`, `status`, and `email_verified` fields
- Users table structure remains unchanged

### Environment Variables
- No new environment variables required
- Existing `JWT_SECRET` is used for both user types

## Error Messages

### Company-Specific Errors
- `"Your company account is pending approval"` - Company status is 'pending'
- `"Your company account has been rejected"` - Company status is 'rejected'
- `"Please verify your email before logging in"` - Company email not verified

### General Errors
- `"Invalid credentials"` - Wrong email/username or password
- `"Account is inactive"` - User account deactivated
- `"Please complete your registration"` - User registration incomplete

## API Endpoints Summary

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/api/auth/login` | POST | Login for users and companies | No |
| `/api/auth/me` | GET | Get current user/company profile | Yes |
| `/api/auth/company-signup` | POST | Register new company | No |

## Usage Examples

### Company Login
```javascript
const response = await axios.post('/api/auth/login', {
  emailOrUsername: 'company@example.com',
  password: 'companypassword'
});

if (response.data.success) {
  const { token, user } = response.data.data;
  console.log('Company logged in:', user.companyName);
  console.log('User type:', user.userType); // 'company'
}
```

### User Login
```javascript
const response = await axios.post('/api/auth/login', {
  emailOrUsername: 'user@example.com',
  password: 'userpassword'
});

if (response.data.success) {
  const { token, user } = response.data.data;
  console.log('User logged in:', user.firstName);
  console.log('User type:', user.userType); // 'user'
}
```

### Protected Route with Company Auth
```javascript
// Backend route
router.get('/company-dashboard', 
  authenticateToken, 
  requireCompanyAuth, 
  (req, res) => {
    // Only companies can access this
    res.json({ company: req.userRecord });
  }
);
```

This updated login system provides a unified authentication experience while maintaining security and proper separation between user and company accounts. 