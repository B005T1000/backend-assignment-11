const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Trade = sequelize.define('Trade', {
  status: { 
    type: DataTypes.ENUM('pending', 'approved', 'declined'), 
    defaultValue: 'pending' 
  }
});

module.exports = Trade;