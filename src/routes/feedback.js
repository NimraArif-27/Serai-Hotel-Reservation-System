const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');

// ✅ Admin: Get ALL feedbacks
router.get('/admin', async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (error) {
    console.error("Error in /admin route:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// 📊 Summary route
router.get('/summary', async (req, res) => {
  try {
    const total = await Feedback.countDocuments();
    const positive = await Feedback.countDocuments({ rating: { $in: [3, 4, 5] } });
    const issues = await Feedback.countDocuments({ rating: { $in: [1, 2] } });

    res.json({
      total,
      positivePercentage: total > 0 ? Math.round((positive / total) * 100) : 0,
      issues
    });
  } catch (err) {
    console.error('Error generating summary:', err);
    res.status(500).json({ error: 'Failed to generate feedback summary' });
  }
});

// ✅ POST route for submitting feedback
router.post('/', async (req, res) => {
  try {
    const feedback = new Feedback(req.body);
    await feedback.save();
    res.status(201).json({ message: 'Feedback submitted successfully!' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit feedback' });
  }
});

// ✅ GET route to fetch top 3 reviews
router.get('/', async (req, res) => {
  try {
    const reviews = await Feedback.find().sort({ createdAt: -1 }).limit(3);
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

// ✅ DELETE a feedback by ID
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Feedback.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Feedback not found' });
    }
    res.json({ message: 'Feedback deleted successfully' });
  } catch (err) {
    console.error('Error deleting feedback:', err);
    res.status(500).json({ message: 'Server error while deleting feedback' });
  }
});

module.exports = router;
