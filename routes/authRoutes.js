require('dotenv').config();
const express = require('express');
const jwt = require('jsonwebtoken');
const { User } = require('../database/setup');

const router = express.Router();

// Registration endpoint
router.post('/register', async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    
    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password required' });
    }
    
    // Check if user exists
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ error: 'Email already registered' });
    
    const user = await User.create({ username, email, password });
    res.status(201).json({ 
      message: 'User registered successfully', 
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    });
  } catch (err) { next(err); }
});

// Login endpoint
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }
    
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    
    const isValid = await user.validatePassword(password);
    if (!isValid) return res.status(401).json({ error: 'Invalid credentials' });
    
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET not configured');
    
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      secret,
      { expiresIn: process.env.JWT_EXPIRATION }
    );
    
    res.json({ 
      token, 
      userId: user.id, 
      username: user.username,
      role: user.role,
      message: 'Logged in successfully'
    });
  } catch (err) { next(err); }
});

// Logout endpoint
router.post('/logout', (req, res) => {
  // Token blacklist can be implemented here if needed
  res.json({ message: 'Logged out successfully' });
});

module.exports = router;
