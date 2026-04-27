const express = require('express');
const router = express.Router();
const Payment = require('../models/payment');
const BillingStatement = require('../models/billingStatement');

// POST /api/payments
router.post('/', (req, res) => {
  try {
    const { customerId, statementId, amountAED, method } = req.body;
    if (!customerId || !amountAED || !method) {
      return res.status(400).json({ error: 'customerId, amountAED, and method are required' });
    }
    if (!['Apple Pay', 'Credit Card', 'Debit Card'].includes(method)) {
      return res.status(400).json({ error: 'Invalid payment method' });
    }
    if (amountAED <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than 0' });
    }

    const db = req.app.locals.db;
    const payment = Payment.create(db, { customerId, statementId, amountAED, method });

    if (statementId) {
      BillingStatement.updateStatus(db, statementId, 'Paid');
    }

    res.status(201).json({ data: payment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Payment processing failed' });
  }
});

// GET /api/payments/:id/receipt
router.get('/:id/receipt', (req, res) => {
  try {
    const db = req.app.locals.db;
    const payment = Payment.getById(db, parseInt(req.params.id));
    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    res.json({ data: payment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch receipt' });
  }
});

module.exports = router;
