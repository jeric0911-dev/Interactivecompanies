'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('companies', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      // Personal Information
      first_name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      last_name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      email: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true
      },
      mobile_number: {
        type: Sequelize.STRING(20),
        allowNull: false
      },
      fix_number: {
        type: Sequelize.STRING(20),
        allowNull: true
      },
      dob: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      role: {
        type: Sequelize.ENUM('Owner', 'Director', 'Other'),
        allowNull: false
      },
      other_role: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      street: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      house_number: {
        type: Sequelize.STRING(20),
        allowNull: false
      },
      city: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      postal_code: {
        type: Sequelize.STRING(20),
        allowNull: false
      },
      country_of_residence: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      nationality: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      accept_age: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },

      // Company Information
      company_name: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      company_director: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      company_address: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      company_nation: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      company_city: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      registration_number: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      incorporation_date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      accept_terms: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },

      // Form type and status
      form_type: {
        type: Sequelize.ENUM('Partner', 'Partner Portal'),
        allowNull: false
      },
      status: {
        type: Sequelize.ENUM('pending', 'approved', 'rejected'),
        allowNull: false,
        defaultValue: 'pending'
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      reviewed_by: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      reviewed_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // Add indexes
    await queryInterface.addIndex('companies', ['email'], {
      unique: true,
      name: 'companies_email_unique'
    });

    await queryInterface.addIndex('companies', ['status'], {
      name: 'companies_status_index'
    });

    await queryInterface.addIndex('companies', ['form_type'], {
      name: 'companies_form_type_index'
    });

    await queryInterface.addIndex('companies', ['created_at'], {
      name: 'companies_created_at_index'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('companies');
  }
}; 