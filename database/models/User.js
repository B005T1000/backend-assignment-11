const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const User = sequelize.define('User', {
  username: { type: DataTypes.STRING, allowNull: false, unique: true },
  email: { type: DataTypes.STRING, allowNull: false, validate: { isEmail: true } },
  role: { type: DataTypes.ENUM('Member', 'Moderator'), defaultValue: 'Member' }
});

module.exports = User;