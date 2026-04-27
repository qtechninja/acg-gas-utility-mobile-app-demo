function getAllByCustomer(db, customerId) {
  return db.prepare(`
    SELECT * FROM service_requests WHERE customerId = ? ORDER BY createdAt DESC
  `).all(customerId);
}

function getById(db, id) {
  return db.prepare('SELECT * FROM service_requests WHERE id = ?').get(id);
}

function create(db, data) {
  const result = db.prepare(`
    INSERT INTO service_requests (customerId, category, descriptionEn, status)
    VALUES (?, ?, ?, 'Open')
  `).run(data.customerId, data.category, data.descriptionEn);
  return getById(db, result.lastInsertRowid);
}

function updateStatus(db, id, status) {
  db.prepare(`
    UPDATE service_requests SET status = ?, updatedAt = datetime('now') WHERE id = ?
  `).run(status, id);
  return getById(db, id);
}

module.exports = { getAllByCustomer, getById, create, updateStatus };
