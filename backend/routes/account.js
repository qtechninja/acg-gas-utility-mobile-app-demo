const express = require('express');
const router = express.Router();
const Customer = require('../models/customer');
const BillingStatement = require('../models/billingStatement');

// GET /api/account?customerId=1
router.get('/', (req, res) => {
  try {
    const customerId = parseInt(req.query.customerId);
    if (!customerId) return res.status(400).json({ error: 'customerId is required' });

    const db = req.app.locals.db;
    const customer = Customer.getById(db, customerId);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });

    const unpaid = BillingStatement.getUnpaidByCustomer(db, customerId);
    const totalOutstanding = unpaid.reduce((sum, s) => sum + s.amountAED, 0);
    const lastStatement = db.prepare(
      'SELECT * FROM billing_statements WHERE customerId = ? ORDER BY createdAt DESC LIMIT 1'
    ).get(customerId);

    res.json({
      data: {
        ...customer,
        totalOutstanding: Math.round(totalOutstanding * 100) / 100,
        lastReading: lastStatement ? lastStatement.consumptionM3 : 0,
        lastReadingPeriod: lastStatement ? lastStatement.periodLabel : null,
        unpaidCount: unpaid.length,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch account' });
  }
});

module.exports = router;
