require('dotenv').config();
const express = require('express');
const logger = require('./middleware/logger');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const plantRoutes = require('./routes/plantRoutes');
const userRoutes = require('./routes/userRoutes');
const tradeRoutes = require('./routes/tradeRoutes');

const app = express();

// Middleware
app.use(express.json());
app.use(logger);

app.get('/', (req, res) => {
  res.send('Welcome to the Urban Flora Exchange API! Use /api/plants to see our collection.');
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/plants', plantRoutes);
app.use('/api/users', userRoutes);
app.use('/api/trades', tradeRoutes);

// Error Handling (Must be last)
app.use(errorHandler);

module.exports = app;