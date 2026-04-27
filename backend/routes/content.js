const express = require('express');
const router = express.Router();
const Announcement = require('../models/announcement');

// GET /api/content/announcements
router.get('/announcements', (req, res) => {
  try {
    const db = req.app.locals.db;
    const announcements = Announcement.getAll(db);
    res.json({ data: announcements });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch announcements' });
  }
});

module.exports = router;
