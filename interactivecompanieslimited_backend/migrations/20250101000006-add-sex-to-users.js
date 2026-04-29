'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('users', 'sex', {
      type: Sequelize.ENUM('male', 'female'),
      allowNull: true,
      after: 'dateOfBirth'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('users', 'sex');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS enum_users_sex;');
  }
};
