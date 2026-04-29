'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // Make userId column nullable to support companies
    await queryInterface.changeColumn('user_sessions', 'userId', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    console.log('✅ Made userId column nullable in user_sessions table');
  },

  async down (queryInterface, Sequelize) {
    // Revert userId column to not nullable
    await queryInterface.changeColumn('user_sessions', 'userId', {
      type: Sequelize.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    console.log('✅ Reverted userId column to not nullable in user_sessions table');
  }
};
