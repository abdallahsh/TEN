import express from 'express';
import { updateFeed } from '../controllers/feedController.js';

const router = express.Router();

// Update feed route
router.put('/feeds/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const telegramId = req.body.telegramId;

    const updatedFeed = await updateFeed(id, updateData, telegramId);

    res.status(200).json(updatedFeed);
  } catch (error) {
    console.error('Error updating feed:', error);
    res.status(500).json({ 
      message: error.message || 'Failed to update feed'
    });
  }
});

// ... other routes ...

export default router;
