const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const UserSession = sequelize.define('UserSession', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    },
    companyId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'companies',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    },
    sessionToken: {
      type: DataTypes.STRING(500),
      allowNull: false,
      unique: true,
      comment: 'JWT token for this session'
    },
    deviceId: {
      type: DataTypes.STRING(255),
      allowNull: false,
      comment: 'Unique device identifier'
    },
    deviceInfo: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Device information (browser, OS, etc.)'
    },
    ipAddress: {
      type: DataTypes.STRING(45),
      allowNull: true,
      comment: 'IP address of the device'
    },
    userAgent: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'User agent string'
    },
    loginTime: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      comment: 'When the session started'
    },
    lastActivity: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      comment: 'Last activity timestamp'
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
      comment: 'When the session expires'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      comment: 'Whether the session is currently active'
    },
    previousSessionExpiry: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'Expiry time from the previous session that was logged out'
    }
  }, {
    tableName: 'user_sessions',
    timestamps: true,
    indexes: [
      {
        fields: ['userId', 'isActive']
      },
      {
        fields: ['companyId', 'isActive']
      },
      {
        fields: ['sessionToken']
      },
      {
        fields: ['deviceId']
      },
      {
        fields: ['expiresAt']
      }
    ]
  });

  UserSession.associate = (models) => {
    UserSession.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user'
    });
    UserSession.belongsTo(models.Company, {
      foreignKey: 'companyId',
      as: 'company'
    });
  };

  return UserSession;
};

