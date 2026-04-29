# Welcome Email API Endpoints

This document outlines the API endpoints needed to implement welcome emails after user registration.

## 1. User Welcome Email Endpoint

**Endpoint:** `POST /api/email/send-welcome`

**Purpose:** Send welcome email to individual users after successful registration

**Request Body:**
```json
{
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "username": "johndoe123",
  "role": "Portal"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Welcome email sent successfully"
}
```

## 2. Company Welcome Email Endpoint

**Endpoint:** `POST /api/email/send-company-welcome`

**Purpose:** Send welcome email to company representatives after successful company registration

**Request Body:**
```json
{
  "email": "contact@company.com",
  "firstName": "Jane",
  "lastName": "Smith",
  "companyName": "ABC Corporation",
  "role": "Director",
  "formType": "Partner"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Company welcome email sent successfully"
}
```

## Implementation Notes

### Frontend Integration
- Both endpoints are called automatically after successful registration
- Welcome emails are sent asynchronously (non-blocking)
- Users are notified that a welcome email has been sent
- Email sending failures don't affect the registration process

### Email Templates
- HTML and plain text versions are provided
- Responsive design for mobile and desktop
- Branded with Interactive Companies styling
- Includes login links and contact information

### Error Handling
- Frontend gracefully handles email sending failures
- Backend should log errors but not fail the registration process
- Consider implementing retry logic for failed emails

### Security Considerations
- Validate email addresses before sending
- Rate limiting to prevent spam
- Ensure email content is sanitized
- Consider implementing email verification before sending welcome emails

## Email Template Features

### User Welcome Email
- Personalized greeting with user's name
- Account details (username, role)
- Login button with direct link
- Support contact information
- Company branding and styling

### Company Welcome Email
- Company-specific welcome message
- Company registration details
- Business-focused content
- Business development team contact
- Professional styling and branding

## Environment Variables

The frontend expects these environment variables:
- `NEXT_PUBLIC_APP_URL`: The main application URL for login links
- Default fallback: `https://interactivecompanies.co.uk`

## Testing

Test both endpoints with:
1. Valid user data
2. Invalid email formats
3. Missing required fields
4. Rate limiting scenarios
5. Email delivery to various email providers
