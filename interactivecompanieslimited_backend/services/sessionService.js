const { UserSession } = require('../models');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

class SessionService {
  /**
   * Generate a unique device ID based on user agent and other device info
   */
  static generateDeviceId(userAgent, ipAddress) {
    const deviceString = `${userAgent || ''}-${ipAddress || ''}-${Date.now()}`;
    return crypto.createHash('sha256').update(deviceString).digest('hex');
  }

  /**
   * Extract device information from user agent
   */
  static getDeviceInfo(userAgent) {
    if (!userAgent) return {};

    const deviceInfo = {
      browser: 'Unknown',
      os: 'Unknown',
      device: 'Unknown'
    };

    // Simple browser detection
    if (userAgent.includes('Chrome')) deviceInfo.browser = 'Chrome';
    else if (userAgent.includes('Firefox')) deviceInfo.browser = 'Firefox';
    else if (userAgent.includes('Safari')) deviceInfo.browser = 'Safari';
    else if (userAgent.includes('Edge')) deviceInfo.browser = 'Edge';

    // Simple OS detection
    if (userAgent.includes('Windows')) deviceInfo.os = 'Windows';
    else if (userAgent.includes('Mac')) deviceInfo.os = 'macOS';
    else if (userAgent.includes('Linux')) deviceInfo.os = 'Linux';
    else if (userAgent.includes('Android')) deviceInfo.os = 'Android';
    else if (userAgent.includes('iOS')) deviceInfo.os = 'iOS';

    // Simple device detection
    if (userAgent.includes('Mobile')) deviceInfo.device = 'Mobile';
    else if (userAgent.includes('Tablet')) deviceInfo.device = 'Tablet';
    else deviceInfo.device = 'Desktop';

    return deviceInfo;
  }

  /**
   * Create a new session and invalidate any existing sessions for the user
   * This ensures only one active session per user/company
   */
  static async createSession(userData, userAgent, ipAddress, req) {
    const deviceId = this.generateDeviceId(userAgent, ipAddress);
    const deviceInfo = this.getDeviceInfo(userAgent);

    // Session duration (4 minutes as per current system)
    const sessionDuration = 4 * 60 * 1000; // 4 minutes in milliseconds
    const loginTime = new Date();
    const expiresAt = new Date(loginTime.getTime() + sessionDuration);

    // Get previous session expiry time if exists and invalidate ALL existing active sessions
    let previousSessionExpiry = null;
    const existingSessions = await UserSession.findAll({
      where: {
        [userData.userType === 'company' ? 'companyId' : 'userId']: userData.id,
        isActive: true
      }
    });

    if (existingSessions.length > 0) {
      // Get the expiry time from the most recent session
      const mostRecentSession = existingSessions.reduce((latest, current) =>
        current.loginTime > latest.loginTime ? current : latest
      );
      previousSessionExpiry = mostRecentSession.expiresAt;

      // Invalidate ALL existing active sessions
      await Promise.all(existingSessions.map(session =>
        session.update({
          isActive: false,
          lastActivity: new Date()
        })
      ));
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: userData.userType === 'company' ? undefined : userData.id,
        companyId: userData.userType === 'company' ? userData.id : undefined,
        email: userData.email,
        username: userData.username,
        userType: userData.userType,
        deviceId: deviceId,
        sessionId: crypto.randomUUID()
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '4m' } // 4 minutes to match frontend
    );

    // Create new session
    const session = await UserSession.create({
      userId: userData.userType === 'company' ? null : userData.id,
      companyId: userData.userType === 'company' ? userData.id : null,
      sessionToken: token,
      deviceId: deviceId,
      deviceInfo: deviceInfo,
      ipAddress: ipAddress,
      userAgent: userAgent,
      loginTime: loginTime,
      lastActivity: loginTime,
      expiresAt: expiresAt,
      isActive: true,
      previousSessionExpiry: previousSessionExpiry
    });

    return {
      token,
      session,
      deviceId,
      expiresAt,
      previousSessionExpiry
    };
  }

  /**
   * Validate session and update last activity
   * This also checks if this session is still the current active session for the user
   */
  static async validateSession(token, deviceId) {
    try {
      // Verify JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');

      // Find active session
      const session = await UserSession.findOne({
        where: {
          sessionToken: token,
          deviceId: deviceId,
          isActive: true
        }
      });

      if (!session) {
        return { valid: false, reason: 'Session not found' };
      }

      // Check if session has expired
      if (new Date() > session.expiresAt) {
        await session.update({ isActive: false });
        return { valid: false, reason: 'Session expired' };
      }

      // Check if this session is still the current active session for the user
      const currentActiveSession = await UserSession.findOne({
        where: {
          [decoded.userType === 'company' ? 'companyId' : 'userId']: decoded.userType === 'company' ? decoded.companyId : decoded.userId,
          isActive: true
        },
        order: [['loginTime', 'DESC']]
      });

      // If there's a more recent active session, this one is no longer valid
      if (currentActiveSession && currentActiveSession.id !== session.id) {
        await session.update({ isActive: false });
        return { valid: false, reason: 'Session invalidated by new login' };
      }

      // Update last activity
      await session.update({ lastActivity: new Date() });

      return { valid: true, session, decoded };
    } catch (error) {
      return { valid: false, reason: 'Invalid token' };
    }
  }

  /**
   * Invalidate a specific session
   */
  static async invalidateSession(token, deviceId) {
    const session = await UserSession.findOne({
      where: {
        sessionToken: token,
        deviceId: deviceId,
        isActive: true
      }
    });

    if (session) {
      await session.update({
        isActive: false,
        lastActivity: new Date()
      });
    }

    return session;
  }

  /**
   * Invalidate all sessions for a user
   */
  static async invalidateAllSessions(userId, userType) {
    const whereClause = userType === 'company'
      ? { companyId: userId, isActive: true }
      : { userId: userId, isActive: true };

    await UserSession.update(
      {
        isActive: false,
        lastActivity: new Date()
      },
      { where: whereClause }
    );
  }

  /**
   * Force logout all sessions for a user (admin/security function)
   * This is useful when a user's account is compromised or needs to be logged out everywhere
   */
  static async forceLogoutAllSessions(userId, userType, reason = 'Admin forced logout') {
    const whereClause = userType === 'company'
      ? { companyId: userId, isActive: true }
      : { userId: userId, isActive: true };

    const sessions = await UserSession.findAll({ where: whereClause });

    if (sessions.length > 0) {
      await UserSession.update(
        {
          isActive: false,
          lastActivity: new Date()
        },
        { where: whereClause }
      );

      console.log(`Force logged out ${sessions.length} active sessions for ${userType} ${userId}. Reason: ${reason}`);
    }

    return sessions.length;
  }

  /**
   * Get active session for a user
   */
  static async getActiveSession(userId, userType) {
    const whereClause = userType === 'company'
      ? { companyId: userId, isActive: true }
      : { userId: userId, isActive: true };

    return await UserSession.findOne({ where: whereClause });
  }

  /**
   * Clean up expired sessions
   */
  static async cleanupExpiredSessions() {
    await UserSession.update(
      { isActive: false },
      {
        where: {
          expiresAt: {
            [require('sequelize').Op.lt]: new Date()
          },
          isActive: true
        }
      }
    );
  }

  /**
   * Get session statistics for monitoring
   */
  static async getSessionStats() {
    const [activeSessions, totalSessions, expiredSessions] = await Promise.all([
      UserSession.count({ where: { isActive: true } }),
      UserSession.count(),
      UserSession.count({
        where: {
          expiresAt: {
            [require('sequelize').Op.lt]: new Date()
          }
        }
      })
    ]);

    return {
      activeSessions,
      totalSessions,
      expiredSessions,
      timestamp: new Date()
    };
  }

  /**
   * Get active sessions for a specific user/company
   */
  static async getUserActiveSessions(userId, userType) {
    const whereClause = userType === 'company'
      ? { companyId: userId, isActive: true }
      : { userId: userId, isActive: true };

    return await UserSession.findAll({
      where: whereClause,
      order: [['loginTime', 'DESC']]
    });
  }

  /**
   * Get session invalidation events for a user
   * This helps track when sessions were invalidated by new logins
   */
  static async getSessionInvalidationEvents(userId, userType, limit = 10) {
    const whereClause = userType === 'company'
      ? { companyId: userId, isActive: false }
      : { userId: userId, isActive: false };

    return await UserSession.findAll({
      where: {
        ...whereClause,
        lastActivity: {
          [require('sequelize').Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
        }
      },
      order: [['lastActivity', 'DESC']],
      limit: limit
    });
  }

  /**
   * Check if a user has been logged out from another device
   * This can be used by the frontend to detect session invalidation
   */
  static async checkForRecentInvalidation(userId, userType, currentSessionId) {
    const whereClause = userType === 'company'
      ? { companyId: userId, isActive: false }
      : { userId: userId, isActive: false };

    const recentInvalidations = await UserSession.findAll({
      where: {
        ...whereClause,
        lastActivity: {
          [require('sequelize').Op.gte]: new Date(Date.now() - 5 * 60 * 1000) // Last 5 minutes
        },
        id: {
          [require('sequelize').Op.ne]: currentSessionId
        }
      },
      order: [['lastActivity', 'DESC']],
      limit: 1
    });

    if (recentInvalidations.length > 0) {
      const invalidation = recentInvalidations[0];
      return {
        invalidated: true,
        reason: 'Session invalidated by new login',
        timestamp: invalidation.lastActivity,
        deviceInfo: invalidation.deviceInfo,
        ipAddress: invalidation.ipAddress
      };
    }

    return { invalidated: false };
  }
}

module.exports = SessionService;

