const express = require('express');
const router = express.Router();
const Event = require('../models/Event');

// Middleware to check if logged in
function isLoggedIn(req, res, next) {
  if (!req.session.userId) return res.redirect('/login.html');
  next();
}

// Get all events
router.get('/', isLoggedIn, async (req, res) => {
  try {
    const events = await Event.find();
    const result = events.map(e => ({
      _id: e._id,
      title: e.title,
      description: e.description,
      date: e.date,
      capacity: e.capacity,
      spotsLeft: e.capacity - e.participants.length,
      totalTaken: e.participants.length,
      signedUp: e.participants.map(p => p.toString()).includes(req.session.userId.toString())
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// Sign up for event
router.post('/:id/signup', isLoggedIn, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    if (event.participants.length >= event.capacity) return res.status(400).json({ error: 'Event is full' });
    if (event.participants.map(p => p.toString()).includes(req.session.userId.toString())) {
      return res.status(400).json({ error: 'Already signed up' });
    }
    event.participants.push(req.session.userId);
    await event.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong' });
  }
});

module.exports = router;