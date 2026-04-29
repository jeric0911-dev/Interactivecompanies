# Backend Implementation Guide - Welcome Email System

This guide provides the backend implementation for the welcome email system using Node.js/Express.

## Prerequisites

- Node.js backend with Express
- Email service (Nodemailer, SendGrid, AWS SES, etc.)
- Environment variables for email configuration

## 1. Install Dependencies

```bash
npm install nodemailer
# or
npm install @sendgrid/mail
# or
npm install aws-sdk
```

## 2. Environment Variables

Create a `.env` file in your backend:

```env
# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@interactivecompanies.co.uk

# Or for SendGrid
SENDGRID_API_KEY=your-sendgrid-api-key
SENDGRID_FROM_EMAIL=noreply@interactivecompanies.co.uk

# Or for AWS SES
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1
SES_FROM_EMAIL=noreply@interactivecompanies.co.uk

# App Configuration
APP_URL=https://interactivecompanies.co.uk
```

## 3. Email Service Setup

### Option A: Nodemailer (Gmail)

```javascript
// services/emailService.js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransporter({
  service: process.env.EMAIL_SERVICE,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendEmail = async (to, subject, html, text) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: to,
      subject: subject,
      html: html,
      text: text
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Failed to send email:', error);
    throw error;
  }
};

module.exports = { sendEmail };
```

### Option B: SendGrid

```javascript
// services/emailService.js
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendEmail = async (to, subject, html, text) => {
  try {
    const msg = {
      to: to,
      from: process.env.SENDGRID_FROM_EMAIL,
      subject: subject,
      html: html,
      text: text
    };

    const result = await sgMail.send(msg);
    console.log('Email sent successfully:', result[0].headers['x-message-id']);
    return { success: true, messageId: result[0].headers['x-message-id'] };
  } catch (error) {
    console.error('Failed to send email:', error);
    throw error;
  }
};

module.exports = { sendEmail };
```

## 4. Email Templates

```javascript
// templates/emailTemplates.js
const getWelcomeEmailTemplate = (userData) => {
  return {
    subject: `Welcome to Interactive Companies, ${userData.firstName}!`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Interactive Companies</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #16153D; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #16153D; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to Interactive Companies!</h1>
          </div>
          <div class="content">
            <h2>Hello ${userData.firstName} ${userData.lastName},</h2>
            
            <p>Welcome to Interactive Companies! We're thrilled to have you on board.</p>
            
            <p><strong>Your Account Details:</strong></p>
            <ul>
              <li><strong>Username:</strong> ${userData.username}</li>
              <li><strong>Role:</strong> ${userData.role}</li>
            </ul>
            
            <p>Your account has been successfully created and you can now:</p>
            <ul>
              <li>Access our platform with your credentials</li>
              <li>Explore our services and features</li>
              <li>Connect with our team and community</li>
            </ul>
            
            <div style="text-align: center;">
              <a href="${process.env.APP_URL}/login" class="button">
                Login to Your Account
              </a>
            </div>
            
            <p>If you have any questions or need assistance, please don't hesitate to contact our support team at <a href="mailto:support@interactivecompanies.co.uk">support@interactivecompanies.co.uk</a>.</p>
            
            <p>Best regards,<br>
            The Interactive Companies Team</p>
          </div>
          <div class="footer">
            <p>Interactive Companies Limited<br>
            28, City Road, London, EC1V 2NX, United Kingdom</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
Welcome to Interactive Companies, ${userData.firstName}!

Hello ${userData.firstName} ${userData.lastName},

Welcome to Interactive Companies! We're thrilled to have you on board.

Your Account Details:
- Username: ${userData.username}
- Role: ${userData.role}

Your account has been successfully created and you can now:
- Access our platform with your credentials
- Explore our services and features
- Connect with our team and community

Login to your account: ${process.env.APP_URL}/login

If you have any questions or need assistance, please contact our support team at support@interactivecompanies.co.uk.

Best regards,
The Interactive Companies Team

Interactive Companies Limited
28, City Road, London, EC1V 2NX, United Kingdom
    `
  };
};

const getCompanyWelcomeEmailTemplate = (companyData) => {
  return {
    subject: `Welcome to Interactive Companies, ${companyData.firstName}!`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Interactive Companies</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #16153D; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #16153D; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          .highlight { background: #fff3cd; padding: 15px; border-radius: 5px; border-left: 4px solid #ffc107; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏢 Welcome to Interactive Companies!</h1>
          </div>
          <div class="content">
            <h2>Hello ${companyData.firstName} ${companyData.lastName},</h2>
            
            <p>Welcome to Interactive Companies! We're excited to have your company join our platform.</p>
            
            <div class="highlight">
              <p><strong>Company Registration Details:</strong></p>
              <ul>
                <li><strong>Company Name:</strong> ${companyData.companyName}</li>
                <li><strong>Your Role:</strong> ${companyData.role}</li>
                <li><strong>Registration Type:</strong> ${companyData.formType}</li>
              </ul>
            </div>
            
            <p>Your company account has been successfully created and you can now:</p>
            <ul>
              <li>Access our business platform with your credentials</li>
              <li>Explore our corporate services and features</li>
              <li>Connect with our business development team</li>
              <li>Access exclusive business resources and tools</li>
            </ul>
            
            <div style="text-align: center;">
              <a href="${process.env.APP_URL}/login" class="button">
                Access Your Company Account
              </a>
            </div>
            
            <p>Our business development team will be in touch with you shortly to discuss how we can best serve your company's needs.</p>
            
            <p>If you have any questions or need immediate assistance, please contact our business support team at <a href="mailto:business@interactivecompanies.co.uk">business@interactivecompanies.co.uk</a>.</p>
            
            <p>Best regards,<br>
            The Interactive Companies Business Team</p>
          </div>
          <div class="footer">
            <p>Interactive Companies Limited<br>
            28, City Road, London, EC1V 2NX, United Kingdom</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
Welcome to Interactive Companies, ${companyData.firstName}!

Hello ${companyData.firstName} ${companyData.lastName},

Welcome to Interactive Companies! We're excited to have your company join our platform.

Company Registration Details:
- Company Name: ${companyData.companyName}
- Your Role: ${companyData.role}
- Registration Type: ${companyData.formType}

Your company account has been successfully created and you can now:
- Access our business platform with your credentials
- Explore our corporate services and features
- Connect with our business development team
- Access exclusive business resources and tools

Access your company account: ${process.env.APP_URL}/login

Our business development team will be in touch with you shortly to discuss how we can best serve your company's needs.

If you have any questions or need immediate assistance, please contact our business support team at business@interactivecompanies.co.uk.

Best regards,
The Interactive Companies Business Team

Interactive Companies Limited
28, City Road, London, EC1V 2NX, United Kingdom
    `
  };
};

module.exports = {
  getWelcomeEmailTemplate,
  getCompanyWelcomeEmailTemplate
};
```

## 5. API Routes

```javascript
// routes/emailRoutes.js
const express = require('express');
const router = express.Router();
const { sendEmail } = require('../services/emailService');
const { getWelcomeEmailTemplate, getCompanyWelcomeEmailTemplate } = require('../templates/emailTemplates');

// Send welcome email to individual users
router.post('/send-welcome', async (req, res) => {
  try {
    const { email, firstName, lastName, username, role } = req.body;

    // Validate required fields
    if (!email || !firstName || !lastName || !username || !role) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format'
      });
    }

    // Get email template
    const template = getWelcomeEmailTemplate({
      firstName,
      lastName,
      username,
      role
    });

    // Send email
    await sendEmail(email, template.subject, template.html, template.text);

    res.json({
      success: true,
      message: 'Welcome email sent successfully'
    });

  } catch (error) {
    console.error('Error sending welcome email:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send welcome email'
    });
  }
});

// Send welcome email to company representatives
router.post('/send-company-welcome', async (req, res) => {
  try {
    const { email, firstName, lastName, companyName, role, formType } = req.body;

    // Validate required fields
    if (!email || !firstName || !lastName || !companyName || !role || !formType) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format'
      });
    }

    // Get email template
    const template = getCompanyWelcomeEmailTemplate({
      firstName,
      lastName,
      companyName,
      role,
      formType
    });

    // Send email
    await sendEmail(email, template.subject, template.html, template.text);

    res.json({
      success: true,
      message: 'Company welcome email sent successfully'
    });

  } catch (error) {
    console.error('Error sending company welcome email:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send company welcome email'
    });
  }
});

module.exports = router;
```

## 6. Main App Integration

```javascript
// app.js or server.js
const express = require('express');
const emailRoutes = require('./routes/emailRoutes');

const app = express();

// Middleware
app.use(express.json());

// Routes
app.use('/api/email', emailRoutes);

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

## 7. Testing

Test the endpoints with:

```bash
# Test user welcome email
curl -X POST http://localhost:3000/api/email/send-welcome \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "username": "johndoe123",
    "role": "Portal"
  }'

# Test company welcome email
curl -X POST http://localhost:3000/api/email/send-company-welcome \
  -H "Content-Type: application/json" \
  -d '{
    "email": "contact@company.com",
    "firstName": "Jane",
    "lastName": "Smith",
    "companyName": "ABC Corporation",
    "role": "Director",
    "formType": "Partner"
  }'
```

## 8. Production Considerations

- Use environment variables for sensitive data
- Implement rate limiting to prevent spam
- Add email queue system for high volume
- Monitor email delivery rates
- Implement retry logic for failed emails
- Use email service analytics
- Consider email templates as separate files
- Add logging and monitoring

## 9. Security Best Practices

- Validate all input data
- Sanitize email content
- Implement rate limiting
- Use HTTPS in production
- Monitor for abuse
- Implement email verification
- Use secure email services
