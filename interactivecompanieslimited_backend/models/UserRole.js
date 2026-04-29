const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const UserRole = sequelize.define('UserRole', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    },
    role: {
      type: DataTypes.ENUM(
        'Super Administrator',
        'Casino Owner',
        'Internal Functions',
        'Country Manager',
        'Affiliate',
        'Sub-Affiliate',
        'Portal'
      ),
      allowNull: false
    }
  }, {
    tableName: 'users_roles',
    timestamps: true,
    indexes: [
      {
        fields: ['userId'],
        name: 'users_roles_userId_idx'
      },
      {
        fields: ['role'],
        name: 'users_roles_role_idx'
      },
      {
        unique: true,
        fields: ['userId', 'role'],
        name: 'users_roles_userId_role_unique'
      }
    ]
  });

  // Define associations
  UserRole.associate = (models) => {
    UserRole.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user'
    });
  };

  return UserRole;
}; 