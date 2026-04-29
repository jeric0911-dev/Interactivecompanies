'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('companies', 'company_domain', {
      type: Sequelize.STRING(255),
      allowNull: true,
      after: 'incorporation_date'
    });

    await queryInterface.addColumn('companies', 'username', {
      type: Sequelize.STRING(30),
      allowNull: false,
      unique: true,
      after: 'accept_terms'
    });

    await queryInterface.addColumn('companies', 'password', {
      type: Sequelize.STRING(255),
      allowNull: false,
      after: 'username'
    });

    await queryInterface.addColumn('companies', 'email_verified', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      after: 'password'
    });

    // Add unique index for username
    await queryInterface.addIndex('companies', ['username'], {
      unique: true,
      name: 'companies_username_unique'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove unique index for username
    await queryInterface.removeIndex('companies', 'companies_username_unique');

    // Remove columns
    await queryInterface.removeColumn('companies', 'email_verified');
    await queryInterface.removeColumn('companies', 'password');
    await queryInterface.removeColumn('companies', 'username');
    await queryInterface.removeColumn('companies', 'company_domain');
  }
}; 