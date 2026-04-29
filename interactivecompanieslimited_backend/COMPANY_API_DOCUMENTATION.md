# Company API Documentation

This document describes the new company-related APIs created for the company form modal functionality.

## Database Schema

### Companies Table

The `companies` table stores all company registration data with the following structure:

#### Personal Information Fields:
- `id` (UUID, Primary Key)
- `first_name` (VARCHAR(100), Required)
- `last_name` (VARCHAR(100), Required)
- `email` (VARCHAR(255), Required, Unique)
- `mobile_number` (VARCHAR(20), Required)
- `fix_number` (VARCHAR(20), Optional)
- `dob` (DATE, Required)
- `role` (ENUM: 'Owner', 'Director', 'Other', Required)
- `other_role` (VARCHAR(100), Optional)
- `street` (VARCHAR(255), Required)
- `house_number` (VARCHAR(20), Required)
- `city` (VARCHAR(100), Required)
- `postal_code` (VARCHAR(20), Required)
- `country_of_residence` (VARCHAR(100), Required)
- `nationality` (VARCHAR(100), Required)
- `accept_age` (BOOLEAN, Required)

#### Company Information Fields:
- `company_name` (VARCHAR(255), Required)
- `company_director` (VARCHAR(255), Required)
- `company_address` (TEXT, Required)
- `company_nation` (VARCHAR(100), Required)
- `company_city` (VARCHAR(100), Required)
- `registration_number` (VARCHAR(100), Required)
- `incorporation_date` (DATE, Required)
- `accept_terms` (BOOLEAN, Required)

#### Status and Management Fields:
- `form_type` (ENUM: 'Partner', 'Partner Portal', Required)
- `status` (ENUM: 'pending', 'approved', 'rejected', Default: 'pending')
- `notes` (TEXT, Optional)
- `reviewed_by` (UUID, Foreign Key to Users table, Optional)
- `reviewed_at` (TIMESTAMP, Optional)
- `created_at` (TIMESTAMP, Auto-generated)
- `updated_at` (TIMESTAMP, Auto-generated)

## API Endpoints

### 1. Company Registration (Public)

**Endpoint:** `POST /api/auth/company-signup`

**Description:** Register a new company (compatible with frontend form)

**Request Body:**
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john.doe@company.com",
  "mobile_number": "+1234567890",
  "fix_number": "+1234567891",
  "dob": "1990-01-01",
  "role": "Owner",
  "other_role": null,
  "street": "123 Main Street",
  "house_number": "Apt 4B",
  "city": "New York",
  "postal_code": "10001",
  "country_of_residence": "United States",
  "nationality": "American",
  "accept_age": true,
  "company_name": "Example Corp",
  "company_director": "John Doe",
  "company_address": "456 Business Ave, Suite 100",
  "company_nation": "United States",
  "company_city": "New York",
  "registration_number": "REG123456",
  "incorporation_date": "2020-01-01",
  "accept_terms": true,
  "form_type": "Partner",
  "recaptchaToken": "token_here"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Company registration submitted successfully",
  "data": {
    "id": "uuid-here",
    "company_name": "Example Corp",
    "form_type": "Partner",
    "status": "pending",
    "submitted_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### 2. Get All Companies (Protected)

**Endpoint:** `GET /api/companies`

**Description:** Retrieve all companies with pagination and filtering

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 10)
- `status` (string: 'pending', 'approved', 'rejected')
- `form_type` (string: 'Partner', 'Partner Portal')
- `search` (string: search in company name, email, names, director)
- `sort_by` (string: 'created_at', 'company_name', 'status', 'form_type', 'email')
- `sort_order` (string: 'ASC', 'DESC', default: 'DESC')

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "companies": [
      {
        "id": "uuid-here",
        "first_name": "John",
        "last_name": "Doe",
        "email": "john.doe@company.com",
        "company_name": "Example Corp",
        "form_type": "Partner",
        "status": "pending",
        "created_at": "2024-01-01T00:00:00.000Z",
        "reviewer": {
          "id": "reviewer-uuid",
          "firstName": "Admin",
          "lastName": "User",
          "email": "admin@example.com"
        }
      }
    ],
    "pagination": {
      "current_page": 1,
      "total_pages": 5,
      "total_items": 50,
      "items_per_page": 10
    }
  }
}
```

### 3. Get Company by ID (Protected)

**Endpoint:** `GET /api/companies/:id`

**Description:** Retrieve a specific company by ID

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@company.com",
    "mobile_number": "+1234567890",
    "fix_number": "+1234567891",
    "dob": "1990-01-01",
    "role": "Owner",
    "other_role": null,
    "street": "123 Main Street",
    "house_number": "Apt 4B",
    "city": "New York",
    "postal_code": "10001",
    "country_of_residence": "United States",
    "nationality": "American",
    "accept_age": true,
    "company_name": "Example Corp",
    "company_director": "John Doe",
    "company_address": "456 Business Ave, Suite 100",
    "company_nation": "United States",
    "company_city": "New York",
    "registration_number": "REG123456",
    "incorporation_date": "2020-01-01",
    "accept_terms": true,
    "form_type": "Partner",
    "status": "pending",
    "notes": null,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z",
    "reviewer": null
  }
}
```

### 4. Update Company Status (Protected)

**Endpoint:** `PATCH /api/companies/:id/status`

**Description:** Approve or reject a company registration

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "status": "approved",
  "notes": "Company approved after review"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Company approved successfully",
  "data": {
    "id": "uuid-here",
    "status": "approved",
    "reviewed_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### 5. Get Company Statistics (Protected)

**Endpoint:** `GET /api/companies/stats`

**Description:** Get statistics about company registrations

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 150,
    "by_status": {
      "pending": 45,
      "approved": 95,
      "rejected": 10
    },
    "by_form_type": {
      "Partner": 100,
      "Partner Portal": 50
    }
  }
}
```

### 6. Alternative Company Registration (Public)

**Endpoint:** `POST /api/companies/register`

**Description:** Alternative registration endpoint with the same functionality as `/api/auth/company-signup`

## Error Responses

### Validation Error (400)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Valid email is required"
    }
  ]
}
```

### Company Already Exists (409)
```json
{
  "success": false,
  "message": "A company with this email address already exists"
}
```

### Not Found (404)
```json
{
  "success": false,
  "message": "Company not found"
}
```

### Server Error (500)
```json
{
  "success": false,
  "message": "Failed to register company. Please try again."
}
```

## Authentication

Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

## Validation Rules

### Personal Information:
- First name: 1-100 characters, required
- Last name: 1-100 characters, required
- Email: Valid email format, required, unique
- Mobile number: 1-20 characters, required
- Fix number: 0-20 characters, optional
- Date of birth: Valid ISO date, required
- Role: Must be 'Owner', 'Director', or 'Other', required
- Other role: 0-100 characters, required if role is 'Other'
- Street: 1-255 characters, required
- House number: 1-20 characters, required
- City: 1-100 characters, required
- Postal code: 1-20 characters, required
- Country of residence: 1-100 characters, required
- Nationality: 1-100 characters, required
- Age acceptance: Boolean, required

### Company Information:
- Company name: 1-255 characters, required
- Company director: 1-255 characters, required
- Company address: Non-empty text, required
- Company nation: 1-100 characters, required
- Company city: 1-100 characters, required
- Registration number: 1-100 characters, required
- Incorporation date: Valid ISO date, required
- Terms acceptance: Boolean, required

### Form Type:
- Must be 'Partner' or 'Partner Portal', required

## Database Migration

To create the companies table, run:

```bash
npm run migrate
```

This will execute the migration file: `20250101000000-create-companies-table.js`

## Usage Examples

### Frontend Integration

The frontend company form modal is already configured to use the `/api/auth/company-signup` endpoint. The API expects the exact field names used in the form.

### Admin Panel Integration

For admin functionality, use the protected endpoints with proper authentication:

1. List companies: `GET /api/companies`
2. View company details: `GET /api/companies/:id`
3. Update status: `PATCH /api/companies/:id/status`
4. View statistics: `GET /api/companies/stats` 