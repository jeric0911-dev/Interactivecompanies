'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Check if users_roles table already exists
    const tableExists = await queryInterface.showAllTables();
    if (tableExists.includes('users_roles')) {
      console.log('✅ users_roles table already exists, skipping creation');
      return;
    }

    // Create users_roles junction table
    await queryInterface.createTable('users_roles', {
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
      role: {
        type: Sequelize.ENUM(
          'Super Administrator',
          'Casino Owner',
          'Internal Functions',
          'Country Manager',
          'Affiliate',
          'Sub-Affiliate',
          'Portal'
        ),
        allowNull: false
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
    await queryInterface.addIndex('users_roles', ['userId'], {
      name: 'users_roles_userId_idx'
    });

    await queryInterface.addIndex('users_roles', ['role'], {
      name: 'users_roles_role_idx'
    });

    await queryInterface.addIndex('users_roles', ['userId', 'role'], {
      unique: true,
      name: 'users_roles_userId_role_unique'
    });

    // Check if role column exists in users table before migrating data
    const tableDescription = await queryInterface.describeTable('users');
    if (tableDescription.role) {
      // Migrate existing role data from users table to users_roles table
      await queryInterface.sequelize.query(`
        INSERT INTO users_roles (id, "userId", role, "createdAt", "updatedAt")
        SELECT 
          gen_random_uuid() as id,
          id as "userId",
          role::text,
          NOW() as "createdAt",
          NOW() as "updatedAt"
        FROM users 
        WHERE role IS NOT NULL
      `);

      // Remove the role column from users table
      await queryInterface.removeColumn('users', 'role');
    }

    console.log('✅ users_roles table created and data migrated successfully');
  },

  async down(queryInterface, Sequelize) {
    // Check if users_roles table exists
    const tableExists = await queryInterface.showAllTables();
    if (!tableExists.includes('users_roles')) {
      console.log('✅ users_roles table does not exist, skipping removal');
      return;
    }

    // Add role column back to users table
    await queryInterface.addColumn('users', 'role', {
      type: Sequelize.ENUM(
        'Super Administrator',
        'Casino Owner',
        'Internal Functions',
        'Country Manager',
        'Affiliate',
        'Sub-Affiliate',
        'Portal'
      ),
      allowNull: false,
      defaultValue: 'Portal'
    });

    // Migrate data back from users_roles to users table
    await queryInterface.sequelize.query(`
      UPDATE users 
      SET role = (
        SELECT role::text 
        FROM users_roles 
        WHERE users_roles."userId" = users.id 
        LIMIT 1
      )::enum_users_role
    `);

    // Drop the users_roles table
    await queryInterface.dropTable('users_roles');

    console.log('✅ users_roles table removed and data migrated back');
  }
};
