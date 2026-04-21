const { User, Plant, Trade, sequelize } = require('./setup');

const seed = async () => {
  try {
    await sequelize.sync({ force: true });

    const alice = await User.create({ 
      username: 'AliceG', 
      email: 'alice@example.com',
      password: 'AlicePass123'
    });
    const bob = await User.create({ 
      username: 'BobB', 
      email: 'bob@example.com',
      password: 'BobPass123'
    });

    const p1 = await Plant.create({ 
      species: 'Pothos', 
      condition: 'Healthy', 
      userId: alice.id,
      isAvailable: true
    });
    
    const p2 = await Plant.create({
      species: 'Monstera',
      condition: 'Fair',
      userId: bob.id,
      isAvailable: true
    });
    
    await Trade.create({ 
      status: 'pending', 
      requesterId: bob.id, 
      plantId: p1.id 
    });

    console.log("✔ Database Seeded Successfully!");
    console.log("  Sample Users:");
    console.log("    - alice@example.com / AlicePass123");
    console.log("    - bob@example.com / BobPass123");
    process.exit();
  } catch (err) {
    console.error("Seed Error:", err);
    process.exit(1);
  }
};

seed();