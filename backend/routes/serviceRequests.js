const express = require('express');
const router = express.Router();
const ServiceRequest = require('../models/serviceRequest');

const VALID_CATEGORIES = [
  'Gas Leak', 'Meter Reading', 'Connection Issue',
  'Billing Inquiry', 'New Connection', 'Service Disconnection', 'General Inquiry',
];

// GET /api/service-requests?customerId=1
router.get('/', (req, res) => {
  try {
    const customerId = parseInt(req.query.customerId);
    if (!customerId) return res.status(400).json({ error: 'customerId is required' });

    const db = req.app.locals.db;
    const requests = ServiceRequest.getAllByCustomer(db, customerId);
    res.json({ data: requests });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch service requests' });
  }
});

// POST /api/service-requests
router.post('/', (req, res) => {
  try {
    const { customerId, category, descriptionEn } = req.body;
    if (!customerId || !category || !descriptionEn) {
      return res.status(400).json({ error: 'customerId, category, and descriptionEn are required' });
    }
    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }
    if (descriptionEn.trim().length < 10) {
      return res.status(400).json({ error: 'Description must be at least 10 characters' });
    }

    const db = req.app.locals.db;
    const request = ServiceRequest.create(db, { customerId, category, descriptionEn: descriptionEn.trim() });
    res.status(201).json({ data: request });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create service request' });
  }
});

// GET /api/service-requests/:id
router.get('/:id', (req, res) => {
  try {
    const db = req.app.locals.db;
    const request = ServiceRequest.getById(db, parseInt(req.params.id));
    if (!request) return res.status(404).json({ error: 'Service request not found' });
    res.json({ data: request });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch service request' });
  }
});

module.exports = router;
