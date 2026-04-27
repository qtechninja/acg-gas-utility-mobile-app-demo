const express = require('express');
const router = express.Router();
const Customer = require('../models/customer');

// POST /api/auth/uaepass/simulate
router.post('/uaepass/simulate', (req, res) => {
  try {
    const db = req.app.locals.db;
    const customer = db.prepare('SELECT * FROM customers WHERE uaePassId IS NOT NULL LIMIT 1').get();
    if (!customer) {
      return res.status(404).json({ error: 'No demo customer found' });
    }
    res.json({ data: customer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'UAE PASS authentication failed' });
  }
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  try {
    const { email, gasAccountId } = req.body;
    if (!email && !gasAccountId) {
      return res.status(400).json({ error: 'Email address or Gas Account ID is required' });
    }
    const db = req.app.locals.db;
    const customer = email
      ? Customer.getByEmail(db, email.trim().toLowerCase())
      : Customer.getByGasAccountId(db, gasAccountId.trim());

    if (!customer) {
      return res.status(401).json({ error: 'No account found with those credentials' });
    }
    res.json({ data: customer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

module.exports = router;
