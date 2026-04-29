'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('access_tracking', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      userId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      registrationIp: {
        type: Sequelize.STRING(45), // IPv6 compatible
        allowNull: true,
        comment: 'IP address used during registration'
      },
      firstLoginIp: {
        type: Sequelize.STRING(45), // IPv6 compatible
        allowNull: true,
        comment: 'IP address used during first successful login'
      },
      firstDeviceType: {
        type: Sequelize.ENUM('desktop', 'mobile', 'tablet', 'unknown'),
        allowNull: true,
        comment: 'Device type used during first access'
      },
      firstOs: {
        type: Sequelize.STRING(50),
        allowNull: true,
        comment: 'Operating system used during first access'
      },
      firstBrowser: {
        type: Sequelize.STRING(50),
        allowNull: true,
        comment: 'Browser used during first access'
      },
      firstAccessTimestamp: {
        type: Sequelize.DATE,
        allowNull: true,
        comment: 'Timestamp of first successful login'
      },
      userAgent: {
        type: Sequelize.TEXT,
        allowNull: true,
        comment: 'Full user agent string from first access'
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      }
    });

    // Add indexes for better performance
    await queryInterface.addIndex('access_tracking', ['userId'], {
      unique: true,
      name: 'access_tracking_userId_unique'
    });

    await queryInterface.addIndex('access_tracking', ['registrationIp'], {
      name: 'access_tracking_registrationIp_idx'
    });

    await queryInterface.addIndex('access_tracking', ['firstLoginIp'], {
      name: 'access_tracking_firstLoginIp_idx'
    });

    await queryInterface.addIndex('access_tracking', ['firstAccessTimestamp'], {
      name: 'access_tracking_firstAccessTimestamp_idx'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('access_tracking');

    // Remove the ENUM type
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_access_tracking_firstDeviceType";');
  }
};
