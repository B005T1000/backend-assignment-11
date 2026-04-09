const express = require('express');
const router = express.Router();
const { Trade } = require('../database/setup');

// GET all trades
router.get('/', async (req, res, next) => {
  try {
    const trades = await Trade.findAll();
    res.json(trades);
  } catch (err) { next(err); }
});

// GET trade by ID
router.get('/:id', async (req, res, next) => {
  try {
    const trade = await Trade.findByPk(req.params.id);
    if (!trade) return res.status(404).json({ message: "Trade record not found" });
    res.json(trade);
  } catch (err) { next(err); }
});

// POST initiate a trade request
router.post('/', async (req, res, next) => {
  try {
    // Expects requesterId and plantId in the body
    const trade = await Trade.create(req.body);
    res.status(201).json(trade);
  } catch (err) {
    err.status = 400;
    next(err);
  }
});

// PUT update trade status (e.g., "pending" to "approved")
router.put('/:id', async (req, res, next) => {
  try {
    const trade = await Trade.findByPk(req.params.id);
    if (!trade) return res.status(404).json({ message: "Trade not found" });
    
    await trade.update(req.body);
    res.json(trade);
  } catch (err) { next(err); }
});

// DELETE a trade request (Cancel)
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Trade.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ message: "Trade not found" });
    res.status(204).send();
  } catch (err) { next(err); }
});

module.exports = router;