const express = require('express');
const router = express.Router();
const { Plant } = require('../database/setup');

router.get('/', async (req, res, next) => {
  try {
    const plants = await Plant.findAll();
    res.json(plants);
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const plant = await Plant.create(req.body);
    res.status(201).json(plant);
  } catch (err) { next(err); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const plant = await Plant.findByPk(req.params.id);
    if (!plant) return res.status(404).json({ message: "Plant not found" });
    await plant.update(req.body);
    res.json(plant);
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Plant.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ message: "Plant not found" });
    res.status(204).send();
  } catch (err) { next(err); }
});

module.exports = router;