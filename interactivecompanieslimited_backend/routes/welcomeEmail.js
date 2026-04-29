const express = require('express');
const router = express.Router();
const emailService = require('../services/emailService');

// Send welcome email to individual users
router.post('/send-welcome', async (req, res) => {
  try {
    console.log('📧 Raw request body received:', req.body);
    console.log('📧 Request body keys:', Object.keys(req.body));

    const { email, firstName, lastName, username, role } = req.body;

    // Validate required fields
    if (!email || !firstName || !lastName || !username || !role) {
      console.log('❌ Missing required fields:', {
        email: !!email,
        firstName: !!firstName,
        lastName: !!lastName,
        username: !!username,
        role: !!role
      });
      console.log('❌ Field values:', { email, firstName, lastName, username, role });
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

    console.log('📧 Welcome email request received:', {
      email,
      firstName,
      lastName,
      username,
      role
    });

    // Send welcome email
    const result = await emailService.sendWelcomeEmail({
      email,
      firstName,
      lastName,
      username,
      role
    });

    if (result.success) {
      console.log('✅ Welcome email sent successfully');
      res.json({
        success: true,
        message: 'Welcome email sent successfully',
        messageId: result.messageId
      });
    } else {
      console.error('❌ Failed to send welcome email:', result.message);
      res.status(500).json({
        success: false,
        message: 'Failed to send welcome email'
      });
    }

  } catch (error) {
    console.error('❌ Error sending welcome email:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Send welcome email to company representatives
router.post('/send-company-welcome', async (req, res) => {
  try {
    console.log('🏢 Raw company request body received:', req.body);
    console.log('🏢 Company request body keys:', Object.keys(req.body));

    const { email, firstName, lastName, companyName, role, formType } = req.body;

    // Validate required fields
    if (!email || !firstName || !lastName || !companyName || !role || !formType) {
      console.log('❌ Missing required company fields:', {
        email: !!email,
        firstName: !!firstName,
        lastName: !!lastName,
        companyName: !!companyName,
        role: !!role,
        formType: !!formType
      });
      console.log('❌ Company field values:', { email, firstName, lastName, companyName, role, formType });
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

    console.log('🏢 Company welcome email request received:', {
      email,
      firstName,
      lastName,
      companyName,
      role,
      formType
    });

    // Send company welcome email
    const result = await emailService.sendCompanyWelcomeEmail({
      email,
      firstName,
      lastName,
      companyName,
      role,
      formType
    });

    if (result.success) {
      console.log('✅ Company welcome email sent successfully');
      res.json({
        success: true,
        message: 'Company welcome email sent successfully',
        messageId: result.messageId
      });
    } else {
      console.error('❌ Failed to send company welcome email:', result.message);
      res.status(500).json({
        success: false,
        message: 'Failed to send company welcome email'
      });
    }

  } catch (error) {
    console.error('❌ Error sending company welcome email:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
