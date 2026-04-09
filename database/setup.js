const sequelize = require('../config/database');
const User = require('./models/User');
const Plant = require('./models/Plant');
const Trade = require('./models/Trade');

// Define Relationships
User.hasMany(Plant, { foreignKey: 'userId', onDelete: 'CASCADE' });
Plant.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Trade, { foreignKey: 'requesterId' });
Trade.belongsTo(User, { as: 'Requester', foreignKey: 'requesterId' });

Plant.hasMany(Trade, { foreignKey: 'plantId' });
Trade.belongsTo(Plant, { foreignKey: 'plantId' });

const initDb = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log("✔ Database & Tables Created Successfully.");
  } catch (err) {
    console.error("Database Setup Error:", err);
  }
};

if (require.main === module) initDb();

module.exports = { User, Plant, Trade, sequelize };