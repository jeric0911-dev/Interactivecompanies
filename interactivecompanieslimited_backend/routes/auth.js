const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { User, LoginAttempt, EmailVerification, PasswordReset, UserRole, Company } = require('../models');
const SessionService = require('../services/sessionService');
const { Op } = require('sequelize');
const router = express.Router();

// Check username availability endpoint
router.post('/check-username', [
  body('username').trim().isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        available: false,
        message: 'Invalid username format',
        errors: errors.array()
      });
    }

    const { username } = req.body;

    // Check if username already exists
    const existingUser = await User.findOne({
      where: { username: username }
    });

    if (existingUser) {
      return res.json({
        success: true,
        available: false,
        message: 'Username is already taken'
      });
    }

    return res.json({
      success: true,
      available: true,
      message: 'Username is available'
    });

  } catch (error) {
    console.error('Check username error:', error);
    res.status(500).json({
      success: false,
      available: false,
      message: 'Server error. Please try again.'
    });
  }
});

// Helper function to log login attempts
async function logLoginAttempt(email, username, success, failureReason = null, req) {
  try {
    await LoginAttempt.create({
      email,
      username: username || email, // Use email as username if username not provided
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      success,
      failureReason
    });
  } catch (error) {
    console.error('Failed to log login attempt:', error);
  }
}

// Register - Step 1: Personal Information
router.post('/register/step1', [
  body('firstName').trim().isLength({ min: 1 }).withMessage('First name is required'),
  body('lastName').trim().isLength({ min: 1 }).withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('dateOfBirth').isISO8601().withMessage('Valid date of birth is required'),
  body('countryOfResidence').trim().isLength({ min: 1 }).withMessage('Country of residence is required'),
  body('nationality').trim().isLength({ min: 1 }).withMessage('Nationality is required'),
  body('isOver18').isBoolean().withMessage('Age confirmation is required'),
  body('acceptedTerms').isBoolean().withMessage('Terms acceptance is required'),
  body('role').isIn(['Super Administrator', 'Casino Owner', 'Internal Functions', 'Country Manager', 'Affiliate', 'Sub-Affiliate', 'Portal']).withMessage('Valid role is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      firstName,
      lastName,
      email,
      dateOfBirth,
      countryOfResidence,
      nationality,
      isOver18,
      acceptedTerms,
      role
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Validate age confirmation
    if (!isOver18) {
      return res.status(400).json({
        success: false,
        message: 'You must be over 18 to register'
      });
    }

    // Validate terms acceptance
    if (!acceptedTerms) {
      return res.status(400).json({
        success: false,
        message: 'You must accept the terms and conditions'
      });
    }

    // Create user with step 1 data
    const user = await User.create({
      firstName,
      lastName,
      email,
      dateOfBirth,
      countryOfResidence,
      nationality,
      isOver18,
      acceptedTerms,
      registrationStep: 1
    });

    // Assign role to user
    await UserRole.create({
      userId: user.id,
      role: role
    });

    res.status(201).json({
      success: true,
      message: 'Step 1 completed successfully',
      data: {
        userId: user.id,
        registrationStep: 1
      }
    });

  } catch (error) {
    console.error('Registration step 1 error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed'
    });
  }
});

// Register - Step 2: Account Credentials
router.post('/register/step2', [
  body('userId').isUUID().withMessage('Valid user ID is required'),
  body('username').trim().isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('securityQuestion').trim().isLength({ min: 1 }).withMessage('Security question is required'),
  body('securityAnswer').trim().isLength({ min: 1 }).withMessage('Security answer is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { userId, username, password, securityQuestion, securityAnswer } = req.body;

    // Find user and validate step
    const user = await User.findByPk(userId);
    if (!user || user.registrationStep !== 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user or registration step'
      });
    }

    // Check username uniqueness
    const existingUsername = await User.findOne({ where: { username } });
    if (existingUsername) {
      return res.status(409).json({
        success: false,
        message: 'Username already taken'
      });
    }

    // Hash password and security answer
    const passwordHash = await bcrypt.hash(password, 12);
    const securityAnswerHash = await bcrypt.hash(securityAnswer.toLowerCase(), 12);

    // Update user with step 2 data
    await user.update({
      username,
      passwordHash,
      securityQuestion,
      securityAnswerHash,
      registrationStep: 2
    });

    res.json({
      success: true,
      message: 'Step 2 completed successfully',
      data: {
        userId: user.id,
        registrationStep: 2
      }
    });

  } catch (error) {
    console.error('Registration step 2 error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed'
    });
  }
});

// Register - Step 3: Address & Additional Info
router.post('/register/step3', [
  body('userId').isUUID().withMessage('Valid user ID is required'),
  body('street').trim().isLength({ min: 1 }).withMessage('Street is required'),
  body('houseNumber').trim().isLength({ min: 1 }).withMessage('House number is required'),
  body('city').trim().isLength({ min: 1 }).withMessage('City is required'),
  body('postalCode').trim().isLength({ min: 1 }).withMessage('Postal code is required'),
  body('mobileNumber').trim().isLength({ min: 1 }).withMessage('Mobile number is required'),
  body('bankrollCurrency').isIn(['USD', 'EUR', 'GBP', 'BTC', 'ETH', 'USDT', 'BNB', 'ADA', 'SOL', 'DOT']).withMessage('Valid currency is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      userId,
      street,
      houseNumber,
      city,
      postalCode,
      mobileNumber,
      bankrollCurrency
    } = req.body;

    // Find user and validate step
    const user = await User.findByPk(userId);
    if (!user || user.registrationStep !== 2) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user or registration step'
      });
    }

    // Update user with step 3 data and complete registration
    await user.update({
      street,
      houseNumber,
      city,
      postalCode,
      mobileNumber,
      bankrollCurrency,
      registrationStep: 3,
      registrationCompleted: true,
      isActive: true
    });

    res.json({
      success: true,
      message: 'Registration completed successfully',
      data: {
        userId: user.id,
        registrationStep: 3,
        registrationCompleted: true
      }
    });

  } catch (error) {
    console.error('Registration step 3 error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed'
    });
  }
});

// Login
router.post('/login', [
  body('emailOrUsername').trim().isLength({ min: 1 }).withMessage('Email or username is required'),
  body('password').isLength({ min: 1 }).withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { emailOrUsername, password } = req.body;

    // First, try to find a user by email or username
    const user = await User.findOne({
      where: {
        [Op.or]: [
          { email: emailOrUsername },
          { username: emailOrUsername }
        ]
      }
    });

    // If user found, handle user login
    if (user) {
      // Check if user account is active
      if (!user.isActive) {
        await logLoginAttempt(emailOrUsername, user.username, false, 'Account inactive', req);
        return res.status(401).json({
          success: false,
          message: 'Account is inactive'
        });
      }

      // Check if registration is completed
      if (!user.registrationCompleted) {
        await logLoginAttempt(user.email, user.username, false, 'Registration incomplete', req);
        return res.status(401).json({
          success: false,
          message: 'Please complete your registration'
        });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.passwordHash);
      if (!isValidPassword) {
        await logLoginAttempt(user.email, user.username, false, 'Invalid password', req);
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      // Update last login
      await user.update({ lastLoginAt: new Date() });

      // Create session using SessionService
      const userData = {
        id: user.id,
        email: user.email,
        username: user.username,
        userType: 'user'
      };

      const sessionResult = await SessionService.createSession(
        userData,
        req.headers['user-agent'],
        req.ip,
        req
      );

      // Log successful login
      await logLoginAttempt(user.email, user.username, true, null, req);

      return res.json({
        success: true,
        message: 'Login successful',
        data: {
          token: sessionResult.token,
          user: {
            id: user.id,
            email: user.email,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            userType: 'user'
          },
          deviceId: sessionResult.deviceId,
          expiresAt: sessionResult.expiresAt,
          previousSessionExpiry: sessionResult.previousSessionExpiry
        }
      });
    }

    // If no user found, try to find a company by email or username
    const company = await Company.findOne({
      where: {
        [Op.or]: [
          { email: emailOrUsername },
          { username: emailOrUsername }
        ]
      }
    });

    if (!company) {
      await logLoginAttempt(emailOrUsername, emailOrUsername, false, 'User/Company not found', req);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Company approval check removed - companies can login immediately

    // Check if email is verified
    if (!company.email_verified) {
      await logLoginAttempt(company.email, company.username, false, 'Email not verified', req);
      return res.status(401).json({
        success: false,
        message: 'Please verify your email before logging in'
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, company.password);
    if (!isValidPassword) {
      await logLoginAttempt(company.email, company.username, false, 'Invalid password', req);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Create session using SessionService
    const companyData = {
      id: company.id,
      email: company.email,
      username: company.username,
      userType: 'company'
    };

    const sessionResult = await SessionService.createSession(
      companyData,
      req.headers['user-agent'],
      req.ip,
      req
    );

    // Log successful login
    await logLoginAttempt(company.email, company.username, true, null, req);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token: sessionResult.token,
        user: {
          id: company.id,
          email: company.email,
          username: company.username,
          firstName: company.first_name,
          lastName: company.last_name,
          companyName: company.company_name,
          formType: company.form_type,
          status: company.status,
          userType: 'company'
        },
        deviceId: sessionResult.deviceId,
        expiresAt: sessionResult.expiresAt,
        previousSessionExpiry: sessionResult.previousSessionExpiry
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed'
    });
  }
});

// Logout endpoint
router.post('/logout', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    const deviceId = req.header('X-Device-ID');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'Device ID required'
      });
    }

    // Invalidate the session
    const session = await SessionService.invalidateSession(token, deviceId);

    if (session) {
      return res.json({
        success: true,
        message: 'Logout successful'
      });
    } else {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed'
    });
  }
});

// Get current user/company (requires authentication)
router.get('/me', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    const deviceId = req.header('X-Device-ID');

    if (!token) {
      return res.status(401).json({ success: false, message: 'Access token required' });
    }

    if (!deviceId) {
      return res.status(400).json({ success: false, message: 'Device ID required' });
    }

    // Validate session against server-side session store
    const sessionValidation = await SessionService.validateSession(token, deviceId);
    if (!sessionValidation.valid) {
      return res.status(401).json({ success: false, message: sessionValidation.reason || 'Invalid session' });
    }

    const decoded = sessionValidation.decoded;

    // Check if it's a user or company token
    if (decoded.userType === 'company') {
      const company = await Company.findByPk(decoded.companyId, { attributes: { exclude: ['password'] } });
      if (!company) {
        return res.status(401).json({ success: false, message: 'Invalid token' });
      }
      return res.json({
        success: true,
        data: {
          user: {
            id: company.id,
            email: company.email,
            username: company.username,
            firstName: company.first_name,
            lastName: company.last_name,
            companyName: company.company_name,
            formType: company.form_type,
            status: company.status,
            userType: 'company'
          }
        }
      });
    } else {
      const user = await User.findByPk(decoded.userId, { attributes: { exclude: ['passwordHash', 'securityAnswerHash'] } });
      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid token' });
      }
      return res.json({
        success: true,
        data: { user: { ...user.toJSON(), userType: 'user' } }
      });
    }

  } catch (error) {
    console.error('Get user/company error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
});

// Complete signup endpoint (all steps in one)
router.post('/signup', [
  // Step 1 validations
  body('first_name').trim().isLength({ min: 1 }).withMessage('First name is required'),
  body('last_name').trim().isLength({ min: 1 }).withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('dob').isISO8601().withMessage('Valid date of birth is required'),
  body('sex').isIn(['male', 'female']).withMessage('Valid sex is required'),
  body('country').trim().isLength({ min: 1 }).withMessage('Country of residence is required'),
  body('nationality').trim().isLength({ min: 1 }).withMessage('Nationality is required'),
  body('accept_age').isBoolean().withMessage('Age confirmation is required'),
  body('accept_terms').isBoolean().withMessage('Terms acceptance is required'),
  body('email_verified').isBoolean().withMessage('Email verification is required'),

  // Step 2 validations
  body('user_id').trim().isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('security_question').trim().isLength({ min: 1 }).withMessage('Security question is required'),
  body('security_answer').trim().isLength({ min: 1 }).withMessage('Security answer is required'),

  // Step 3 validations
  body('street').trim().isLength({ min: 1 }).withMessage('Street is required'),
  body('house_number').trim().isLength({ min: 1 }).withMessage('House number is required'),
  body('city').trim().isLength({ min: 1 }).withMessage('City is required'),
  body('zipcode').trim().isLength({ min: 1 }).withMessage('Postal code is required'),
  body('phone').trim().isLength({ min: 1 }).withMessage('Mobile number is required'),
  body('bankroll_currency').isIn(['USD', 'EUR', 'GBP', 'BTC', 'ETH', 'USDT', 'BNB', 'ADA', 'SOL', 'DOT']).withMessage('Valid currency is required'),

  // Role validation
  body('role').isIn(['Super Administrator', 'Casino Owner', 'Internal Functions', 'Country Manager', 'Affiliate', 'Sub-Affiliate', 'Portal']).withMessage('Valid role is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      // Step 1 fields
      first_name, last_name, email, dob, sex, country, nationality, accept_age, accept_terms, email_verified,
      // Step 2 fields
      user_id, password, security_question, security_answer,
      // Step 3 fields
      street, house_number, city, zipcode, phone, bankroll_currency,
      // Role field
      role
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [
          { email },
          { username: user_id },
          { mobileNumber: phone }
        ]
      }
    });

    if (existingUser) {
      let message = 'User already exists';
      if (existingUser.email === email) message = 'Email already registered';
      else if (existingUser.username === user_id) message = 'Username already taken';
      else if (existingUser.mobileNumber === phone) message = 'Mobile number already registered';

      return res.status(409).json({
        success: false,
        message
      });
    }

    // Validate required confirmations
    if (!accept_age) {
      return res.status(400).json({
        success: false,
        message: 'You must be over 18 to register'
      });
    }

    if (!accept_terms) {
      return res.status(400).json({
        success: false,
        message: 'You must accept the terms and conditions'
      });
    }

    if (!email_verified) {
      return res.status(400).json({
        success: false,
        message: 'Email must be verified before completing registration'
      });
    }



    // Hash password and security answer
    const passwordHash = await bcrypt.hash(password, 12);
    const securityAnswerHash = await bcrypt.hash(security_answer.toLowerCase(), 12);

    // Create user with all data
    const user = await User.create({
      // Step 1 data
      firstName: first_name,
      lastName: last_name,
      email,
      dateOfBirth: dob,
      sex,
      countryOfResidence: country,
      nationality,
      isOver18: accept_age,
      acceptedTerms: accept_terms,
      emailVerified: email_verified,

      // Step 2 data
      username: user_id,
      passwordHash,
      securityQuestion: security_question,
      securityAnswerHash,

      // Step 3 data
      street,
      houseNumber: house_number,
      city,
      postalCode: zipcode,
      mobileNumber: phone,
      bankrollCurrency: bankroll_currency,

      // Registration status
      registrationStep: 3,
      registrationCompleted: true
    });

    // Assign role to user
    await UserRole.create({
      userId: user.id,
      role: role
    });

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        username: user.username
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      success: true,
      message: 'Registration completed successfully',
      data: {
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          username: user.username,
          registrationCompleted: true
        },
        token
      }
    });

  } catch (error) {
    console.error('Complete signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.'
    });
  }
});

// Username availability check endpoint
router.post('/check-username', async (req, res) => {
  try {
    const { username } = req.body;

    if (!username) {
      return res.status(400).json({
        success: false,
        message: 'Username is required'
      });
    }

    if (username.length < 6 || username.length > 30) {
      return res.status(400).json({
        success: false,
        message: 'Username must be between 6 and 30 characters'
      });
    }

    // Check in both Users and Companies tables
    const [existingUser, existingCompany] = await Promise.all([
      User.findOne({ where: { username: username.toLowerCase() } }),
      Company.findOne({ where: { username: username.toLowerCase() } })
    ]);

    const isAvailable = !existingUser && !existingCompany;

    res.json({
      success: true,
      available: isAvailable,
      message: isAvailable ? 'Username is available' : 'Username is already taken'
    });

  } catch (error) {
    console.error('Username check error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check username availability'
    });
  }
});

// Company signup endpoint (for frontend compatibility)
router.post('/company-signup', [
  // Personal Information
  body('first_name').trim().isLength({ min: 1, max: 100 }).withMessage('First name is required and must be 1-100 characters'),
  body('last_name').trim().isLength({ min: 1, max: 100 }).withMessage('Last name is required and must be 1-100 characters'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('mobile_number').trim().isLength({ min: 1, max: 20 }).withMessage('Mobile number is required'),
  body('fix_number').optional().trim().isLength({ max: 20 }).withMessage('Fix number must be 20 characters or less'),
  body('dob').isISO8601().withMessage('Valid date of birth is required'),
  body('sex').isIn(['male', 'female']).withMessage('Valid sex is required'),
  body('role').isIn(['Owner', 'Director', 'Other']).withMessage('Valid role is required'),
  body('other_role').optional().trim().isLength({ max: 100 }).withMessage('Other role must be 100 characters or less'),
  body('street').trim().isLength({ min: 1, max: 255 }).withMessage('Street is required and must be 1-255 characters'),
  body('house_number').trim().isLength({ min: 1, max: 20 }).withMessage('House number is required and must be 1-20 characters'),
  body('city').trim().isLength({ min: 1, max: 100 }).withMessage('City is required and must be 1-100 characters'),
  body('postal_code').trim().isLength({ min: 1, max: 20 }).withMessage('Postal code is required and must be 1-20 characters'),
  body('country_of_residence').trim().isLength({ min: 1, max: 100 }).withMessage('Country of residence is required'),
  body('nationality').trim().isLength({ min: 1, max: 100 }).withMessage('Nationality is required'),
  body('accept_age').isBoolean().withMessage('Age confirmation is required'),

  // Company Information
  body('company_name').trim().isLength({ min: 1, max: 255 }).withMessage('Company name is required and must be 1-255 characters'),
  body('company_director').trim().isLength({ min: 1, max: 255 }).withMessage('Company director is required and must be 1-255 characters'),
  body('company_address').trim().isLength({ min: 1 }).withMessage('Company address is required'),
  body('company_nation').trim().isLength({ min: 1, max: 100 }).withMessage('Company nation is required'),
  body('company_city').trim().isLength({ min: 1, max: 100 }).withMessage('Company city is required'),
  body('registration_number').trim().isLength({ min: 1, max: 100 }).withMessage('Registration number is required'),
  body('incorporation_date').isISO8601().withMessage('Valid incorporation date is required'),
  body('company_domain').optional().trim().isLength({ max: 255 }).withMessage('Company domain must be 255 characters or less'),
  body('accept_terms').isBoolean().withMessage('Terms acceptance is required'),

  // Account Information
  body('username').trim().isLength({ min: 6, max: 30 }).withMessage('Username is required and must be 6-30 characters'),
  body('password').isLength({ min: 8 }).withMessage('Password is required and must be at least 8 characters'),
  body('email_verified').isBoolean().withMessage('Email verification status is required'),

  // Form type
  body('form_type').isIn(['Partner', 'Partner Portal']).withMessage('Valid form type is required'),

  // reCAPTCHA token
  body('recaptchaToken').optional().isString().withMessage('reCAPTCHA token is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      // Personal Information
      first_name,
      last_name,
      email,
      mobile_number,
      fix_number,
      dob,
      sex,
      role,
      other_role,
      street,
      house_number,
      city,
      postal_code,
      country_of_residence,
      nationality,
      accept_age,

      // Company Information
      company_name,
      company_director,
      company_address,
      company_nation,
      company_city,
      registration_number,
      incorporation_date,
      company_domain,
      accept_terms,

      // Account Information
      username,
      password,
      email_verified,

      // Form type
      form_type,

      // reCAPTCHA token
      recaptchaToken
    } = req.body;

    // Validate age confirmation
    if (!accept_age) {
      return res.status(400).json({
        success: false,
        message: 'You must confirm that you are over 18 years of age'
      });
    }

    // Validate terms acceptance
    if (!accept_terms) {
      return res.status(400).json({
        success: false,
        message: 'You must accept the terms and conditions'
      });
    }

    // Validate email verification
    if (!email_verified) {
      return res.status(400).json({
        success: false,
        message: 'Email must be verified before registration'
      });
    }

    // Check if email already exists
    const existingCompany = await Company.findOne({
      where: { email: email.toLowerCase() }
    });

    if (existingCompany) {
      return res.status(409).json({
        success: false,
        message: 'A company with this email address already exists'
      });
    }

    // Check if username already exists
    const existingUsername = await Company.findOne({
      where: { username: username.toLowerCase() }
    });

    if (existingUsername) {
      return res.status(409).json({
        success: false,
        message: 'This username is already taken'
      });
    }

    // Hash the password
    const bcrypt = require('bcryptjs');
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create the company record
    const company = await Company.create({
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      email: email.toLowerCase().trim(),
      mobile_number: mobile_number.trim(),
      fix_number: fix_number ? fix_number.trim() : null,
      dob: dob,
      sex: sex,
      role: role,
      other_role: role === 'Other' ? other_role?.trim() : null,
      street: street.trim(),
      house_number: house_number.trim(),
      city: city.trim(),
      postal_code: postal_code.trim(),
      country_of_residence: country_of_residence.trim(),
      nationality: nationality.trim(),
      accept_age: accept_age,
      company_name: company_name.trim(),
      company_director: company_director.trim(),
      company_address: company_address.trim(),
      company_nation: company_nation.trim(),
      company_city: company_city.trim(),
      registration_number: registration_number.trim(),
      incorporation_date: incorporation_date,
      company_domain: company_domain ? company_domain.trim() : null,
      accept_terms: accept_terms,
      username: username.toLowerCase().trim(),
      password: hashedPassword,
      email_verified: email_verified,
      form_type: form_type,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'Company registration submitted successfully',
      data: {
        id: company.id,
        company_name: company.company_name,
        form_type: company.form_type,
        status: company.status,
        submitted_at: company.created_at
      }
    });

  } catch (error) {
    console.error('Company registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to register company. Please try again.'
    });
  }
});

// Admin endpoint to approve company (requires admin authentication)
router.post('/approve-company/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;

    const company = await Company.findByPk(id);
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    if (company.status === 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Company is already approved'
      });
    }

    // Update company status to approved
    await company.update({
      status: 'approved',
      notes: notes || null,
      reviewed_by: req.user?.id || null, // From auth middleware if available
      reviewed_at: new Date()
    });

    res.json({
      success: true,
      message: 'Company approved successfully',
      data: {
        id: company.id,
        companyName: company.company_name,
        email: company.email,
        status: company.status,
        reviewedAt: company.reviewed_at
      }
    });

  } catch (error) {
    console.error('Approve company error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve company'
    });
  }
});

// Admin endpoint to reject company (requires admin authentication)
router.post('/reject-company/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;

    if (!notes) {
      return res.status(400).json({
        success: false,
        message: 'Rejection notes are required'
      });
    }

    const company = await Company.findByPk(id);
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    if (company.status === 'rejected') {
      return res.status(400).json({
        success: false,
        message: 'Company is already rejected'
      });
    }

    // Update company status to rejected
    await company.update({
      status: 'rejected',
      notes: notes,
      reviewed_by: req.user?.id || null, // From auth middleware if available
      reviewed_at: new Date()
    });

    res.json({
      success: true,
      message: 'Company rejected successfully',
      data: {
        id: company.id,
        companyName: company.company_name,
        email: company.email,
        status: company.status,
        reviewedAt: company.reviewed_at
      }
    });

  } catch (error) {
    console.error('Reject company error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject company'
    });
  }
});

// Admin endpoint to force logout all sessions for a user (requires admin authentication)
router.post('/force-logout/:userType/:id', async (req, res) => {
  try {
    const { userType, id } = req.params;
    const { reason } = req.body;

    if (!['user', 'company'].includes(userType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user type. Must be "user" or "company"'
      });
    }

    // Validate that the user/company exists
    let entity;
    if (userType === 'user') {
      entity = await User.findByPk(id);
    } else {
      entity = await Company.findByPk(id);
    }

    if (!entity) {
      return res.status(404).json({
        success: false,
        message: `${userType === 'user' ? 'User' : 'Company'} not found`
      });
    }

    // Force logout all sessions
    const loggedOutCount = await SessionService.forceLogoutAllSessions(
      id,
      userType,
      reason || 'Admin forced logout'
    );

    res.json({
      success: true,
      message: `Successfully logged out ${loggedOutCount} active sessions`,
      data: {
        userType,
        id,
        loggedOutCount,
        reason: reason || 'Admin forced logout',
        timestamp: new Date()
      }
    });

  } catch (error) {
    console.error('Force logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to force logout sessions'
    });
  }
});

// Admin endpoint to get session statistics (requires admin authentication)
router.get('/session-stats', async (req, res) => {
  try {
    const stats = await SessionService.getSessionStats();

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Get session stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get session statistics'
    });
  }
});

// Admin endpoint to get active sessions for a specific user/company (requires admin authentication)
router.get('/user-sessions/:userType/:id', async (req, res) => {
  try {
    const { userType, id } = req.params;

    if (!['user', 'company'].includes(userType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user type. Must be "user" or "company"'
      });
    }

    // Validate that the user/company exists
    let entity;
    if (userType === 'user') {
      entity = await User.findByPk(id);
    } else {
      entity = await Company.findByPk(id);
    }

    if (!entity) {
      return res.status(404).json({
        success: false,
        message: `${userType === 'user' ? 'User' : 'Company'} not found`
      });
    }

    const sessions = await SessionService.getUserActiveSessions(id, userType);

    res.json({
      success: true,
      data: {
        userType,
        id,
        sessions: sessions.map(session => ({
          id: session.id,
          deviceId: session.deviceId,
          deviceInfo: session.deviceInfo,
          ipAddress: session.ipAddress,
          userAgent: session.userAgent,
          loginTime: session.loginTime,
          lastActivity: session.lastActivity,
          expiresAt: session.expiresAt,
          isActive: session.isActive
        }))
      }
    });

  } catch (error) {
    console.error('Get user sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user sessions'
    });
  }
});

// Endpoint to check if current session has been invalidated by another login
router.get('/check-session-status', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    const deviceId = req.header('X-Device-ID');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'Device ID required'
      });
    }

    // Validate current session
    const sessionValidation = await SessionService.validateSession(token, deviceId);
    if (!sessionValidation.valid) {
      return res.status(401).json({
        success: false,
        message: sessionValidation.reason || 'Invalid session'
      });
    }

    const decoded = sessionValidation.decoded;
    const currentSession = sessionValidation.session;

    // Check if there have been recent invalidations
    const invalidationCheck = await SessionService.checkForRecentInvalidation(
      decoded.userType === 'company' ? decoded.companyId : decoded.userId,
      decoded.userType,
      currentSession.id
    );

    if (invalidationCheck.invalidated) {
      // Current session is still valid, but there was a recent invalidation
      return res.json({
        success: true,
        data: {
          sessionValid: true,
          invalidationDetected: true,
          invalidation: invalidationCheck
        }
      });
    }

    // No recent invalidations
    return res.json({
      success: true,
      data: {
        sessionValid: true,
        invalidationDetected: false
      }
    });

  } catch (error) {
    console.error('Check session status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check session status'
    });
  }
});

// Endpoint to get session invalidation history for the current user
router.get('/session-invalidations', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    const deviceId = req.header('X-Device-ID');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'Device ID required'
      });
    }

    // Validate current session
    const sessionValidation = await SessionService.validateSession(token, deviceId);
    if (!sessionValidation.valid) {
      return res.status(401).json({
        success: false,
        message: sessionValidation.reason || 'Invalid session'
      });
    }

    const decoded = sessionValidation.decoded;

    // Get invalidation events
    const invalidations = await SessionService.getSessionInvalidationEvents(
      decoded.userType === 'company' ? decoded.companyId : decoded.userId,
      decoded.userType
    );

    res.json({
      success: true,
      data: {
        invalidations: invalidations.map(inv => ({
          id: inv.id,
          deviceInfo: inv.deviceInfo,
          ipAddress: inv.ipAddress,
          userAgent: inv.userAgent,
          loginTime: inv.loginTime,
          lastActivity: inv.lastActivity,
          reason: 'Session invalidated by new login'
        }))
      }
    });

  } catch (error) {
    console.error('Get session invalidations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get session invalidations'
    });
  }
});

module.exports = router; 