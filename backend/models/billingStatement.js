function getAllByCustomer(db, customerId, limit = 10, offset = 0) {
  return db.prepare(`
    SELECT * FROM billing_statements WHERE customerId = ? ORDER BY createdAt DESC LIMIT ? OFFSET ?
  `).all(customerId, limit, offset);
}

function getById(db, id) {
  return db.prepare('SELECT * FROM billing_statements WHERE id = ?').get(id);
}

function getCountByCustomer(db, customerId) {
  return db.prepare('SELECT COUNT(*) as count FROM billing_statements WHERE customerId = ?').get(customerId).count;
}

function getUnpaidByCustomer(db, customerId) {
  return db.prepare(`
    SELECT * FROM billing_statements WHERE customerId = ? AND status = 'Unpaid' ORDER BY dueDate ASC
  `).all(customerId);
}

function getRecentByCustomer(db, customerId, limit = 6) {
  return db.prepare(`
    SELECT * FROM billing_statements WHERE customerId = ? ORDER BY createdAt DESC LIMIT ?
  `).all(customerId, limit);
}

function updateStatus(db, id, status) {
  db.prepare('UPDATE billing_statements SET status = ? WHERE id = ?').run(status, id);
  return getById(db, id);
}

module.exports = { getAllByCustomer, getById, getCountByCustomer, getUnpaidByCustomer, getRecentByCustomer, updateStatus };
