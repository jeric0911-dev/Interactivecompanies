const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const AccessTracking = sequelize.define('AccessTracking', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    },
    registrationIp: {
      type: DataTypes.STRING(45), // IPv6 compatible
      allowNull: true,
      comment: 'IP address used during registration'
    },
    firstLoginIp: {
      type: DataTypes.STRING(45), // IPv6 compatible
      allowNull: true,
      comment: 'IP address used during first successful login'
    },
    firstDeviceType: {
      type: DataTypes.ENUM('desktop', 'mobile', 'tablet', 'unknown'),
      allowNull: true,
      comment: 'Device type used during first access'
    },
    firstOs: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: 'Operating system used during first access'
    },
    firstBrowser: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: 'Browser used during first access'
    },
    firstAccessTimestamp: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'Timestamp of first successful login'
    },
    userAgent: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Full user agent string from first access'
    }
  }, {
    tableName: 'access_tracking',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['userId'],
        name: 'access_tracking_userId_unique'
      },
      {
        fields: ['registrationIp'],
        name: 'access_tracking_registrationIp_idx'
      },
      {
        fields: ['firstLoginIp'],
        name: 'access_tracking_firstLoginIp_idx'
      },
      {
        fields: ['firstAccessTimestamp'],
        name: 'access_tracking_firstAccessTimestamp_idx'
      }
    ]
  });

  // Define associations
  AccessTracking.associate = (models) => {
    AccessTracking.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user'
    });
  };

  return AccessTracking;
}; 