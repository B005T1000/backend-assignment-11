const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Plant = sequelize.define('Plant', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  species: { type: DataTypes.STRING, allowNull: false },
  condition: { type: DataTypes.STRING },
  isAvailable: { type: DataTypes.BOOLEAN, defaultValue: true },
  userId: { type: DataTypes.INTEGER, allowNull: false }
});

module.exports = Plant;