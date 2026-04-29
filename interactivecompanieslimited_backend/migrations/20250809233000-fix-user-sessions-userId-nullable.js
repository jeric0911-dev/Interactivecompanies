'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Make userId column nullable
    await queryInterface.changeColumn('user_sessions', 'userId', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'SET NULL'
    });
  },

  async down(queryInterface, Sequelize) {
    // Revert userId column to not nullable
    await queryInterface.changeColumn('user_sessions', 'userId', {
      type: Sequelize.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'SET NULL'
    });
  }
};















