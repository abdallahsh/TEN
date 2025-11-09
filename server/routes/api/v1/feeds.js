import express from 'express';
import Feed from '../../../../models/feed.model.js';
import User from '../../../../models/user.model.js';
import * as feedService from '../../../../telegramBot/controller/services/feedService.js';

const router = express.Router();

// Create new feed
router.post('/', async (req, res) => {
  try {
    const { telegramId, ...feedData } = req.body;
    
    // Basic validation
    if (!feedData.title?.trim()) {
      return res.status(400).json({
        errors: {
          title: { message: 'Feed title is required' }
        }
      });
    }

    const user = await User.findOne({ telegramId });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    try {
      const feed = new Feed({
        ...feedData,
        user: user._id
      });
      await feed.validate(); // Validate before saving
      await feed.save();
      
      res.status(201).json(feed);
    } catch (validationError) {
      // Handle mongoose validation errors
      if (validationError.name === 'ValidationError') {
        return res.status(400).json({
          errors: Object.keys(validationError.errors).reduce((acc, key) => {
            acc[key] = {
              message: validationError.errors[key].message
                .replace('Path ', '')
                .replace(/`/g, '')
            };
            return acc;
          }, {})
        });
      }
      throw validationError;
    }
  } catch (error) {
    console.error('[FeedsAPI] Create error:', error);
    res.status(500).json({ message: 'Failed to create feed' });
  }
});

// Update feed
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { telegramId, ...updateData } = req.body;

    const updatedFeed = await feedService.updateFeed(id, updateData, telegramId);
    res.json(updatedFeed);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all feeds for a user
router.get('/', async (req, res) => {
  try {
    const { telegramId } = req.query;
    const user = await User.findOne({ telegramId });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const feeds = await Feed.find({ user: user._id });
    res.json(feeds);
  } catch (error) {
    console.error('Get feeds error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Delete feed
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { telegramId } = req.query;

    const user = await User.findOne({ telegramId });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const feed = await Feed.findOneAndDelete({ 
      _id: id,
      user: user._id 
    });

    if (!feed) {
      return res.status(404).json({ message: 'Feed not found or unauthorized' });
    }

    res.json({ message: 'Feed deleted successfully' });
  } catch (error) {
    console.error('Delete feed error:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;
