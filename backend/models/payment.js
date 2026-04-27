function getAllByCustomer(db, customerId) {
  return db.prepare(`
    SELECT p.*, bs.periodLabel
    FROM payments p
    LEFT JOIN billing_statements bs ON p.statementId = bs.id
    WHERE p.customerId = ?
    ORDER BY p.createdAt DESC
  `).all(customerId);
}

function getById(db, id) {
  return db.prepare(`
    SELECT p.*, bs.periodLabel
    FROM payments p
    LEFT JOIN billing_statements bs ON p.statementId = bs.id
    WHERE p.id = ?
  `).get(id);
}

function create(db, data) {
  const receiptNumber = `RCP-${new Date().getFullYear()}-${String(data.customerId).padStart(3, '0')}-${Date.now().toString().slice(-6)}`;
  const stmt = db.prepare(`
    INSERT INTO payments (customerId, statementId, amountAED, method, status, receiptNumber)
    VALUES (?, ?, ?, ?, 'Completed', ?)
  `);
  const result = stmt.run(
    data.customerId,
    data.statementId || null,
    data.amountAED,
    data.method,
    receiptNumber
  );
  return getById(db, result.lastInsertRowid);
}

module.exports = { getAllByCustomer, getById, create };
