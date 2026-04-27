const express = require('express');
const router = express.Router();
const BillingStatement = require('../models/billingStatement');

// GET /api/billing/statements?customerId=1&page=1&limit=10
router.get('/statements', (req, res) => {
  try {
    const customerId = parseInt(req.query.customerId);
    if (!customerId) return res.status(400).json({ error: 'customerId is required' });

    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const offset = (page - 1) * limit;

    const db = req.app.locals.db;
    const statements = BillingStatement.getAllByCustomer(db, customerId, limit, offset);
    const total = BillingStatement.getCountByCustomer(db, customerId);

    res.json({
      data: statements,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch statements' });
  }
});

// GET /api/billing/statements/:id
router.get('/statements/:id', (req, res) => {
  try {
    const db = req.app.locals.db;
    const statement = BillingStatement.getById(db, parseInt(req.params.id));
    if (!statement) return res.status(404).json({ error: 'Statement not found' });
    res.json({ data: statement });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch statement' });
  }
});

// GET /api/billing/statements/:id/pdf (simulated)
router.get('/statements/:id/pdf', (req, res) => {
  try {
    const db = req.app.locals.db;
    const statement = BillingStatement.getById(db, parseInt(req.params.id));
    if (!statement) return res.status(404).json({ error: 'Statement not found' });

    res.json({
      data: {
        simulated: true,
        statementId: statement.id,
        filename: `ACG-Statement-${statement.periodLabel.replace(' ', '-')}.pdf`,
        message: 'PDF generation simulated for demo purposes',
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

module.exports = router;
