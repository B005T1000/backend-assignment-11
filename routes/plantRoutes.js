const express = require('express');
const { Op } = require('sequelize');
const router = express.Router();
const { Plant, User } = require('../database/setup');
const auth = require('../middleware/auth');
const ownership = require('../middleware/checkOwnership');

// GET all plants (public with optional filtering)
router.get('/', async (req, res, next) => {
  try {
    const { species, available, limit = 20, offset = 0 } = req.query;
    
    const where = {};
    if (species) where.species = { [Op.like]: `%${species}%` };
    if (available !== undefined) where.isAvailable = available === 'true';
    
    const plants = await Plant.findAll({
      where,
      include: { model: User, attributes: ['id', 'username', 'email'] },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });
    
    res.json(plants.map(p => p.toJSON()));
  } catch (err) { next(err); }
});

// POST create new plant (requires authentication)
router.post('/', auth, async (req, res, next) => {
  try {
    const { species, condition } = req.body;
    
    if (!species) {
      return res.status(400).json({ error: 'Species is required' });
    }
    
    const plant = await Plant.create({
      ...req.body,
      userId: req.userId
    });
    
    // Explicitly return the created plant with all fields
    const response = plant.dataValues;
    res.status(201).json(response);
  } catch (err) { next(err); }
});

// GET single plant with trade requests
router.get('/:id', async (req, res, next) => {
  try {
    const plant = await Plant.findByPk(req.params.id, {
      include: { model: User, attributes: ['id', 'username', 'email'] }
    });
    if (!plant) return res.status(404).json({ error: 'Plant not found' });
    res.json(plant.toJSON());
  } catch (err) { next(err); }
});

// PUT update plant (requires authentication and ownership)
router.put('/:id', auth, ownership.checkPlantOwnership, async (req, res, next) => {
  try {
    const { species, condition, isAvailable } = req.body;
    
    // Prevent changing ownership
    delete req.body.userId;
    
    await req.plant.update({ species, condition, isAvailable });
    res.json(req.plant.toJSON());
  } catch (err) { next(err); }
});

// DELETE plant (requires authentication and ownership)
router.delete('/:id', auth, ownership.checkPlantOwnership, async (req, res, next) => {
  try {
    await req.plant.destroy();
    res.status(204).send();
  } catch (err) { next(err); }
});

module.exports = router;