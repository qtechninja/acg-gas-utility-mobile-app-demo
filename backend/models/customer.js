function getById(db, id) {
  return db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
}

function getByGasAccountId(db, gasAccountId) {
  return db.prepare('SELECT * FROM customers WHERE gasAccountId = ?').get(gasAccountId);
}

function getByEmail(db, email) {
  return db.prepare('SELECT * FROM customers WHERE email = ?').get(email);
}

function getByUaePassId(db, uaePassId) {
  return db.prepare('SELECT * FROM customers WHERE uaePassId = ?').get(uaePassId);
}

function create(db, data) {
  const stmt = db.prepare(`
    INSERT INTO customers (uaePassId, nameEn, nameAr, email, mobile, gasAccountId, preferredLanguage)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    data.uaePassId || null,
    data.nameEn,
    data.nameAr,
    data.email,
    data.mobile,
    data.gasAccountId,
    data.preferredLanguage || 'en'
  );
  return getById(db, result.lastInsertRowid);
}

module.exports = { getById, getByGasAccountId, getByEmail, getByUaePassId, create };
