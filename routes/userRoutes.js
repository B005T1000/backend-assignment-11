const express = require('express');
const router = express.Router();
const { User, Plant, Trade } = require('../database/setup');
const auth = require('../middleware/auth');

// GET all users
router.get('/', async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']]
    });
    res.json(users);
  } catch (err) { next(err); }
});

// GET user by ID
router.get('/:id', async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] }
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) { next(err); }
});

// GET user's plants
router.get('/:id/plants', async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const plants = await Plant.findAll({
      where: { userId: req.params.id },
      order: [['createdAt', 'DESC']]
    });
    
    res.json(plants);
  } catch (err) { next(err); }
});

// GET user's trades (as requester)
router.get('/:id/trades', async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const trades = await Trade.findAll({
      where: { requesterId: req.params.id },
      include: [
        { model: User, as: 'Requester', attributes: ['id', 'username'] },
        { model: Plant, attributes: ['id', 'species', 'condition', 'userId'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    
    res.json(trades);
  } catch (err) { next(err); }
});

// POST new user (Registration - for backwards compatibility, use /api/auth/register instead)
router.post('/', async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password required' });
    }
    
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ error: 'Email already registered' });
    
    const user = await User.create({ username, email, password });
    res.status(201).json({ 
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    });
  } catch (err) {
    err.status = 400;
    next(err);
  }
});

// PUT update user profile (requires authentication)
router.put('/:id', auth, async (req, res, next) => {
  try {
    // Users can only update their own profile
    if (parseInt(req.params.id) !== req.userId) {
      return res.status(403).json({ error: 'You can only update your own profile' });
    }
    
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Prevent password changes via PUT (should use separate endpoint)
    delete req.body.password;
    
    await user.update(req.body);
    res.json({
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    });
  } catch (err) { next(err); }
});

// DELETE user (requires authentication)
router.delete('/:id', auth, async (req, res, next) => {
  try {
    // Users can only delete their own account
    if (parseInt(req.params.id) !== req.userId) {
      return res.status(403).json({ error: 'You can only delete your own account' });
    }
    
    const deleted = await User.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ error: 'User not found' });
    res.status(204).send();
  } catch (err) { next(err); }
});

module.exports = router;