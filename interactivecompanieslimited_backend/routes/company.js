const express = require('express');
const { body, validationResult } = require('express-validator');
const companyController = require('../controllers/companyController');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

// Validation middleware
const validateCompanyRegistration = [
  // Personal Information
  body('first_name').trim().isLength({ min: 1, max: 100 }).withMessage('First name is required and must be 1-100 characters'),
  body('last_name').trim().isLength({ min: 1, max: 100 }).withMessage('Last name is required and must be 1-100 characters'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('mobile_number').trim().isLength({ min: 1, max: 20 }).withMessage('Mobile number is required'),
  body('fix_number').optional().trim().isLength({ max: 20 }).withMessage('Fix number must be 20 characters or less'),
  body('dob').isISO8601().withMessage('Valid date of birth is required'),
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
  body('accept_terms').isBoolean().withMessage('Terms acceptance is required'),

  // Form type
  body('form_type').isIn(['Partner', 'Partner Portal']).withMessage('Valid form type is required'),

  // reCAPTCHA token
  body('recaptchaToken').optional().isString().withMessage('reCAPTCHA token is required')
];

const validateStatusUpdate = [
  body('status').isIn(['pending', 'approved', 'rejected']).withMessage('Valid status is required'),
  body('notes').optional().isString().withMessage('Notes must be a string')
];

// Public routes
router.post('/register', validateCompanyRegistration, (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
}, companyController.registerCompany);

// Protected routes (require authentication)
router.get('/', authMiddleware, companyController.getCompanies);
router.get('/stats', authMiddleware, companyController.getCompanyStats);
router.get('/:id', authMiddleware, companyController.getCompanyById);
router.patch('/:id/status', authMiddleware, validateStatusUpdate, (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
}, companyController.updateCompanyStatus);

module.exports = router; 