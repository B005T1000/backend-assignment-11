const { User, Plant, Trade, sequelize } = require('./setup');

const seed = async () => {
  try {
    await sequelize.sync({ force: true });

    const alice = await User.create({ username: 'AliceG', email: 'alice@example.com' });
    const bob = await User.create({ username: 'BobB', email: 'bob@example.com' });

    const p1 = await Plant.create({ species: 'Pothos', condition: 'Healthy', userId: alice.id });
    
    await Trade.create({ status: 'pending', requesterId: bob.id, plantId: p1.id });

    console.log("✔ Database Seeded Successfully!");
    process.exit();
  } catch (err) {
    console.error("Seed Error:", err);
    process.exit(1);
  }
};

seed();