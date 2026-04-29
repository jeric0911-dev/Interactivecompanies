'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('companies', 'sex', {
      type: Sequelize.ENUM('male', 'female'),
      allowNull: true,
      after: 'dob'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('companies', 'sex');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS enum_companies_sex;');
  }
};
