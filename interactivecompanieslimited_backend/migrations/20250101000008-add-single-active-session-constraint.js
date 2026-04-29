'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add a unique constraint to ensure only one active session per user/company
    // This will be a partial unique index that only applies when isActive = true

    // For users
    await queryInterface.addIndex('user_sessions', ['userId', 'isActive'], {
      unique: true,
      where: {
        userId: { [Sequelize.Op.ne]: null },
        isActive: true
      },
      name: 'unique_active_user_session'
    });

    // For companies
    await queryInterface.addIndex('user_sessions', ['companyId', 'isActive'], {
      unique: true,
      where: {
        companyId: { [Sequelize.Op.ne]: null },
        isActive: true
      },
      name: 'unique_active_company_session'
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove the unique constraints
    await queryInterface.removeIndex('user_sessions', 'unique_active_user_session');
    await queryInterface.removeIndex('user_sessions', 'unique_active_company_session');
  }
};
