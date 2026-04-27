function getAll(db) {
  return db.prepare('SELECT * FROM announcements ORDER BY publishedAt DESC').all();
}

function getById(db, id) {
  return db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);
}

module.exports = { getAll, getById };
