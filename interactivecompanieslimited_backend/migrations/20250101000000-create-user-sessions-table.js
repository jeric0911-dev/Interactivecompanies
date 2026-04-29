'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('user_sessions', {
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
      companyId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'companies',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      sessionToken: {
        type: Sequelize.STRING(500),
        allowNull: false,
        unique: true,
        comment: 'JWT token for this session'
      },
      deviceId: {
        type: Sequelize.STRING(255),
        allowNull: false,
        comment: 'Unique device identifier'
      },
      deviceInfo: {
        type: Sequelize.JSON,
        allowNull: true,
        comment: 'Device information (browser, OS, etc.)'
      },
      ipAddress: {
        type: Sequelize.STRING(45),
        allowNull: true,
        comment: 'IP address of the device'
      },
      userAgent: {
        type: Sequelize.TEXT,
        allowNull: true,
        comment: 'User agent string'
      },
      loginTime: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
        comment: 'When the session started'
      },
      lastActivity: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
        comment: 'Last activity timestamp'
      },
      expiresAt: {
        type: Sequelize.DATE,
        allowNull: false,
        comment: 'When the session expires'
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        comment: 'Whether the session is currently active'
      },
      previousSessionExpiry: {
        type: Sequelize.DATE,
        allowNull: true,
        comment: 'Expiry time from the previous session that was logged out'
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

    // Add indexes
    await queryInterface.addIndex('user_sessions', ['userId', 'isActive']);
    await queryInterface.addIndex('user_sessions', ['companyId', 'isActive']);
    await queryInterface.addIndex('user_sessions', ['sessionToken']);
    await queryInterface.addIndex('user_sessions', ['deviceId']);
    await queryInterface.addIndex('user_sessions', ['expiresAt']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('user_sessions');
  }
};

