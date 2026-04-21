const express = require('express');
const router = express.Router();
const { Trade, User, Plant } = require('../database/setup');
const auth = require('../middleware/auth');
const ownership = require('../middleware/checkOwnership');

// GET all trades (requires authentication)
router.get('/', auth, async (req, res, next) => {
  try {
    const trades = await Trade.findAll({
      include: [
        { model: User, as: 'Requester', attributes: ['id', 'username', 'email'] },
        { model: Plant, attributes: ['id', 'species', 'condition', 'userId'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(trades);
  } catch (err) { next(err); }
});

// GET trade by ID (requires authentication and access)
router.get('/:id', auth, ownership.checkTradeAccess, async (req, res, next) => {
  try {
    const trade = await Trade.findByPk(req.params.id, {
      include: [
        { model: User, as: 'Requester', attributes: ['id', 'username', 'email'] },
        { model: Plant, attributes: ['id', 'species', 'condition', 'userId'] }
      ]
    });
    res.json(trade);
  } catch (err) { next(err); }
});

// POST initiate a trade request (requires authentication)
router.post('/', auth, async (req, res, next) => {
  try {
    const { plantId } = req.body;
    
    // Validation
    if (!plantId) {
      return res.status(400).json({ error: 'Plant ID is required' });
    }
    
    // Check plant exists and is available
    const plant = await Plant.findByPk(plantId);
    if (!plant) {
      return res.status(404).json({ error: 'Plant not found' });
    }
    
    if (!plant.isAvailable) {
      return res.status(400).json({ error: 'Plant is not available for trade' });
    }
    
    // Prevent self-trade
    if (plant.userId === req.userId) {
      return res.status(400).json({ error: 'Cannot trade with your own plant' });
    }
    
    const trade = await Trade.create({
      requesterId: req.userId,
      plantId: plantId,
      status: 'pending'
    });
    
    res.status(201).json(trade);
  } catch (err) {
    err.status = 400;
    next(err);
  }
});

// PUT update trade status (requires authentication and access)
router.put('/:id', auth, ownership.checkTradeAccess, async (req, res, next) => {
  try {
    const { status } = req.body;
    
    // Validate status
    if (!['pending', 'approved', 'declined'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Must be: pending, approved, or declined' });
    }
    
    const trade = req.trade;
    
    // Only plant owner can approve/decline
    if (trade.Plant.userId !== req.userId && status !== 'pending') {
      return res.status(403).json({ error: 'Only plant owner can approve or decline trades' });
    }
    
    await trade.update({ status });
    res.json(trade);
  } catch (err) { next(err); }
});

// DELETE a trade request (requires authentication and access)
router.delete('/:id', auth, ownership.checkTradeAccess, async (req, res, next) => {
  try {
    // Only requester can delete pending trades
    if (req.trade.requesterId !== req.userId) {
      return res.status(403).json({ error: 'Only the requester can cancel this trade' });
    }
    
    await req.trade.destroy();
    res.status(204).send();
  } catch (err) { next(err); }
});

module.exports = router;