const jwt = require('jsonwebtoken');
const { User, Company } = require('../models');
const SessionService = require('../services/sessionService');

// Middleware to authenticate JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    const token = authHeader && authHeader.replace('Bearer ', '');
    const deviceId = req.header('X-Device-ID');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    if (!deviceId) {
      return res.status(401).json({
        success: false,
        message: 'Device ID required'
      });
    }

    // Validate session using SessionService
    const sessionValidation = await SessionService.validateSession(token, deviceId);

    if (!sessionValidation.valid) {
      return res.status(401).json({
        success: false,
        message: sessionValidation.reason
      });
    }

    const { decoded } = sessionValidation;

    // Check if it's a company or user token
    if (decoded.userType === 'company') {
      // Verify company still exists (approval check removed)
      const company = await Company.findByPk(decoded.companyId);
      if (!company) {
        return res.status(401).json({
          success: false,
          message: 'Invalid company'
        });
      }

      req.user = decoded;
      req.userRecord = company;
      req.userType = 'company';
    } else {
      // Verify user still exists and is active
      const user = await User.findByPk(decoded.userId);
      if (!user || !user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Invalid user or account deactivated'
        });
      }

      req.user = decoded;
      req.userRecord = user;
      req.userType = 'user';
    }

    next();

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }

    console.error('Authentication error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

// Optional authentication - won't fail if no token provided
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    const token = authHeader && authHeader.replace('Bearer ', '');

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');

      // Check if it's a company or user token
      if (decoded.userType === 'company') {
        const company = await Company.findByPk(decoded.companyId);
        if (company) {
          req.user = decoded;
          req.userRecord = company;
          req.userType = 'company';
        }
      } else {
        const user = await User.findByPk(decoded.userId);
        if (user && user.isActive) {
          req.user = decoded;
          req.userRecord = user;
          req.userType = 'user';
        }
      }
    }

    next();

  } catch (error) {
    // Don't fail on optional auth, just continue without user
    next();
  }
};

// Middleware to check if user completed registration
const requireCompleteRegistration = (req, res, next) => {
  if (!req.userRecord) {
    return res.status(403).json({
      success: false,
      message: 'Authentication required to access this resource'
    });
  }

  if (req.userType === 'user' && !req.userRecord.registrationCompleted) {
    return res.status(403).json({
      success: false,
      message: 'Registration must be completed to access this resource'
    });
  }

  // Company approval check removed - companies can access resources immediately

  next();
};

// Middleware to check if email is verified
const requireEmailVerification = (req, res, next) => {
  if (!req.userRecord) {
    return res.status(403).json({
      success: false,
      message: 'Authentication required to access this resource'
    });
  }

  if (req.userType === 'user' && !req.userRecord.emailVerified) {
    return res.status(403).json({
      success: false,
      message: 'Email verification required to access this resource'
    });
  }

  if (req.userType === 'company' && !req.userRecord.email_verified) {
    return res.status(403).json({
      success: false,
      message: 'Email verification required to access this resource'
    });
  }

  next();
};



// Middleware to require company authentication
const requireCompanyAuth = (req, res, next) => {
  if (!req.userRecord || req.userType !== 'company') {
    return res.status(403).json({
      success: false,
      message: 'Company authentication required to access this resource'
    });
  }
  next();
};

// Middleware to require user authentication
const requireUserAuth = (req, res, next) => {
  if (!req.userRecord || req.userType !== 'user') {
    return res.status(403).json({
      success: false,
      message: 'User authentication required to access this resource'
    });
  }
  next();
};

module.exports = {
  authenticateToken,
  optionalAuth,
  requireCompleteRegistration,
  requireEmailVerification,
  requireCompanyAuth,
  requireUserAuth
}; 