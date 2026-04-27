function createTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uaePassId TEXT UNIQUE,
      nameEn TEXT NOT NULL,
      nameAr TEXT NOT NULL,
      email TEXT NOT NULL,
      mobile TEXT NOT NULL,
      gasAccountId TEXT UNIQUE NOT NULL,
      preferredLanguage TEXT DEFAULT 'en',
      createdAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS billing_statements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customerId INTEGER NOT NULL,
      periodLabel TEXT NOT NULL,
      consumptionM3 REAL NOT NULL,
      amountAED REAL NOT NULL,
      dueDate TEXT NOT NULL,
      status TEXT DEFAULT 'Unpaid',
      pdfPath TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (customerId) REFERENCES customers(id)
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customerId INTEGER NOT NULL,
      statementId INTEGER,
      amountAED REAL NOT NULL,
      method TEXT NOT NULL,
      status TEXT DEFAULT 'Completed',
      receiptNumber TEXT UNIQUE NOT NULL,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (customerId) REFERENCES customers(id),
      FOREIGN KEY (statementId) REFERENCES billing_statements(id)
    );

    CREATE TABLE IF NOT EXISTS service_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customerId INTEGER NOT NULL,
      category TEXT NOT NULL,
      descriptionEn TEXT NOT NULL,
      status TEXT DEFAULT 'Open',
      attachmentPath TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (customerId) REFERENCES customers(id)
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titleEn TEXT NOT NULL,
      titleAr TEXT NOT NULL,
      bodyEn TEXT NOT NULL,
      bodyAr TEXT NOT NULL,
      publishedAt TEXT DEFAULT (datetime('now'))
    );
  `);
}

module.exports = { createTables };
