const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Plant = sequelize.define('Plant', {
  species: { type: DataTypes.STRING, allowNull: false },
  condition: { type: DataTypes.STRING },
  isAvailable: { type: DataTypes.BOOLEAN, defaultValue: true }
});

module.exports = Plant;