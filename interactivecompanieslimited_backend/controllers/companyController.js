const { Company, User } = require('../models');
const { Op } = require('sequelize');
const moment = require('moment');

// Helper function to validate age
const validateAge = (dob) => {
  const age = moment().diff(moment(dob), 'years');
  return age >= 18;
};

// Register a new company
const registerCompany = async (req, res) => {
  try {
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

      // reCAPTCHA token (for validation)
      recaptchaToken
    } = req.body;

    // Validate required fields
    if (!first_name || !last_name || !email || !mobile_number || !dob || !role ||
      !street || !house_number || !city || !postal_code || !country_of_residence || !nationality ||
      !company_name || !company_director || !company_address || !company_nation || !company_city ||
      !registration_number || !incorporation_date || !username || !password || !form_type) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be provided'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Validate age confirmation
    if (!accept_age) {
      return res.status(400).json({
        success: false,
        message: 'You must confirm that you are over 18 years of age'
      });
    }

    // Validate actual age
    if (!validateAge(dob)) {
      return res.status(400).json({
        success: false,
        message: 'You must be at least 18 years old to register'
      });
    }

    // Validate terms acceptance
    if (!accept_terms) {
      return res.status(400).json({
        success: false,
        message: 'You must accept the terms and conditions'
      });
    }

    // Validate role
    const validRoles = ['Owner', 'Director', 'Other'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role selected'
      });
    }

    // Validate form type
    const validFormTypes = ['Partner', 'Partner Portal'];
    if (!validFormTypes.includes(form_type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid form type'
      });
    }

    // Validate username
    if (username.length < 6 || username.length > 30) {
      return res.status(400).json({
        success: false,
        message: 'Username must be between 6 and 30 characters'
      });
    }

    // Validate password
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long'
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
};

// Get all companies (with pagination and filters)
const getCompanies = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      form_type,
      search,
      sort_by = 'created_at',
      sort_order = 'DESC'
    } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = {};

    // Add filters
    if (status) {
      whereClause.status = status;
    }

    if (form_type) {
      whereClause.form_type = form_type;
    }

    if (search) {
      whereClause[Op.or] = [
        { company_name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { first_name: { [Op.like]: `%${search}%` } },
        { last_name: { [Op.like]: `%${search}%` } },
        { company_director: { [Op.like]: `%${search}%` } }
      ];
    }

    // Validate sort parameters
    const validSortFields = ['created_at', 'company_name', 'status', 'form_type', 'email'];
    const validSortOrders = ['ASC', 'DESC'];

    const finalSortBy = validSortFields.includes(sort_by) ? sort_by : 'created_at';
    const finalSortOrder = validSortOrders.includes(sort_order.toUpperCase()) ? sort_order.toUpperCase() : 'DESC';

    const companies = await Company.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ],
      order: [[finalSortBy, finalSortOrder]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    const totalPages = Math.ceil(companies.count / limit);

    res.json({
      success: true,
      data: {
        companies: companies.rows,
        pagination: {
          current_page: parseInt(page),
          total_pages: totalPages,
          total_items: companies.count,
          items_per_page: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch companies'
    });
  }
};

// Get a single company by ID
const getCompanyById = async (req, res) => {
  try {
    const { id } = req.params;

    const company = await Company.findByPk(id, {
      include: [
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ]
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    res.json({
      success: true,
      data: company
    });

  } catch (error) {
    console.error('Get company by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch company'
    });
  }
};

// Update company status (approve/reject)
const updateCompanyStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    const reviewerId = req.user?.id; // From auth middleware

    // Validate status
    const validStatuses = ['pending', 'approved', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be pending, approved, or rejected'
      });
    }

    const company = await Company.findByPk(id);
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Update company status
    await company.update({
      status: status,
      notes: notes || null,
      reviewed_by: reviewerId,
      reviewed_at: new Date()
    });

    res.json({
      success: true,
      message: `Company ${status} successfully`,
      data: {
        id: company.id,
        status: company.status,
        reviewed_at: company.reviewed_at
      }
    });

  } catch (error) {
    console.error('Update company status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update company status'
    });
  }
};

// Get company statistics
const getCompanyStats = async (req, res) => {
  try {
    const stats = await Company.findAll({
      attributes: [
        'status',
        'form_type',
        [Company.sequelize.fn('COUNT', Company.sequelize.col('id')), 'count']
      ],
      group: ['status', 'form_type'],
      raw: true
    });

    // Process stats into a more usable format
    const processedStats = {
      total: 0,
      by_status: {
        pending: 0,
        approved: 0,
        rejected: 0
      },
      by_form_type: {
        'Partner': 0,
        'Partner Portal': 0
      }
    };

    stats.forEach(stat => {
      const count = parseInt(stat.count);
      processedStats.total += count;
      processedStats.by_status[stat.status] += count;
      processedStats.by_form_type[stat.form_type] += count;
    });

    res.json({
      success: true,
      data: processedStats
    });

  } catch (error) {
    console.error('Get company stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch company statistics'
    });
  }
};

module.exports = {
  registerCompany,
  getCompanies,
  getCompanyById,
  updateCompanyStatus,
  getCompanyStats
}; 