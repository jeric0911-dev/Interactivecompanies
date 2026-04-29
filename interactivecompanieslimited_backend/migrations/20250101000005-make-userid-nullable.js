'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Make userId nullable to support companies
    await queryInterface.changeColumn('password_resets', 'userId', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    });

    console.log('✅ Made userId column nullable in password_resets table');
  },

  down: async (queryInterface, Sequelize) => {
    // Make userId not nullable again
    await queryInterface.changeColumn('password_resets', 'userId', {
      type: Sequelize.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    });

    console.log('✅ Made userId column not nullable in password_resets table');
  }
}; 