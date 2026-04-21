const { Plant, Trade } = require('../database/setup');

module.exports = {
  checkPlantOwnership: async (req, res, next) => {
    try {
      const plant = await Plant.findByPk(req.params.id);
      if (!plant) return res.status(404).json({ error: 'Plant not found' });
      
      if (plant.userId !== req.userId) {
        return res.status(403).json({ error: 'You can only modify your own plants' });
      }
      
      req.plant = plant;
      next();
    } catch (err) { next(err); }
  },
  
  checkTradeAccess: async (req, res, next) => {
    try {
      const trade = await Trade.findByPk(req.params.id, { 
        include: [{ model: Plant, attributes: ['id', 'userId'] }]
      });
      if (!trade) return res.status(404).json({ error: 'Trade not found' });
      
      // User must be either the requester or plant owner
      const plantUserId = trade.Plant?.userId;
      if (trade.requesterId !== req.userId && plantUserId !== req.userId) {
        return res.status(403).json({ error: 'You do not have access to this trade' });
      }
      
      req.trade = trade;
      next();
    } catch (err) { next(err); }
  }
};
