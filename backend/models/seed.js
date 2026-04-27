function seed(db) {
  const { count } = db.prepare('SELECT COUNT(*) as count FROM customers').get();
  if (count > 0) return;

  const insertCustomer = db.prepare(`
    INSERT INTO customers (uaePassId, nameEn, nameAr, email, mobile, gasAccountId, preferredLanguage)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const c1 = insertCustomer.run(
    'UAE-PASS-784-1990-1234567-1',
    'Ahmed Al-Rashidi',
    'أحمد الراشدي',
    'ahmed.rashidi@email.ae',
    '+971-50-123-4567',
    'ACG-2024-001-789',
    'en'
  );

  const c2 = insertCustomer.run(
    'UAE-PASS-784-1985-9876543-1',
    'Fatima Al-Mansoori',
    'فاطمة المنصوري',
    'fatima.mansoori@email.ae',
    '+971-55-987-6543',
    'ACG-2024-002-345',
    'ar'
  );

  const insertStatement = db.prepare(`
    INSERT INTO billing_statements (customerId, periodLabel, consumptionM3, amountAED, dueDate, status, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const statementsData = [
    { label: 'April 2026',     m3: 138.4, aed: 346.00, due: '2026-05-15', status: 'Unpaid',  date: '2026-04-01' },
    { label: 'March 2026',     m3: 142.5, aed: 356.25, due: '2026-04-15', status: 'Unpaid',  date: '2026-03-01' },
    { label: 'February 2026',  m3: 158.3, aed: 395.75, due: '2026-03-15', status: 'Paid',    date: '2026-02-01' },
    { label: 'January 2026',   m3: 175.2, aed: 438.00, due: '2026-02-15', status: 'Paid',    date: '2026-01-01' },
    { label: 'December 2025',  m3: 192.1, aed: 480.25, due: '2026-01-15', status: 'Paid',    date: '2025-12-01' },
    { label: 'November 2025',  m3: 168.7, aed: 421.75, due: '2025-12-15', status: 'Paid',    date: '2025-11-01' },
    { label: 'October 2025',   m3: 131.4, aed: 328.50, due: '2025-11-15', status: 'Paid',    date: '2025-10-01' },
    { label: 'September 2025', m3: 118.9, aed: 297.25, due: '2025-10-15', status: 'Paid',    date: '2025-09-01' },
    { label: 'August 2025',    m3: 124.6, aed: 311.50, due: '2025-09-15', status: 'Paid',    date: '2025-08-01' },
    { label: 'July 2025',      m3: 138.2, aed: 345.50, due: '2025-08-15', status: 'Paid',    date: '2025-07-01' },
    { label: 'June 2025',      m3: 112.8, aed: 282.00, due: '2025-07-15', status: 'Paid',    date: '2025-06-01' },
    { label: 'May 2025',       m3: 95.3,  aed: 238.25, due: '2025-06-15', status: 'Paid',    date: '2025-05-01' },
  ];

  const ids = statementsData.map(s =>
    insertStatement.run(c1.lastInsertRowid, s.label, s.m3, s.aed, s.due, s.status, s.date).lastInsertRowid
  );

  // Customer 2 – last 3 months
  [
    { label: 'April 2026',    m3: 88.2, aed: 220.50, due: '2026-05-15', status: 'Unpaid', date: '2026-04-01' },
    { label: 'March 2026',    m3: 98.2, aed: 245.50, due: '2026-04-15', status: 'Paid',   date: '2026-03-01' },
    { label: 'February 2026', m3: 105.7, aed: 264.25, due: '2026-03-15', status: 'Paid',  date: '2026-02-01' },
  ].forEach(s =>
    insertStatement.run(c2.lastInsertRowid, s.label, s.m3, s.aed, s.due, s.status, s.date)
  );

  const insertPayment = db.prepare(`
    INSERT INTO payments (customerId, statementId, amountAED, method, status, receiptNumber, createdAt)
    VALUES (?, ?, ?, ?, 'Completed', ?, ?)
  `);

  // Payments for the paid statements of customer 1
  const paymentData = [
    { idx: 2, method: 'Apple Pay',   rcpt: 'RCP-2026-001-020315', date: '2026-02-15' },
    { idx: 3, method: 'Credit Card', rcpt: 'RCP-2026-001-011501', date: '2026-01-15' },
    { idx: 4, method: 'Apple Pay',   rcpt: 'RCP-2025-001-121510', date: '2025-12-15' },
    { idx: 5, method: 'Debit Card',  rcpt: 'RCP-2025-001-111504', date: '2025-11-15' },
    { idx: 6, method: 'Apple Pay',   rcpt: 'RCP-2025-001-101507', date: '2025-10-15' },
    { idx: 7, method: 'Credit Card', rcpt: 'RCP-2025-001-091512', date: '2025-09-15' },
    { idx: 8, method: 'Debit Card',  rcpt: 'RCP-2025-001-081508', date: '2025-08-15' },
    { idx: 9, method: 'Apple Pay',   rcpt: 'RCP-2025-001-071503', date: '2025-07-15' },
    { idx: 10, method: 'Credit Card', rcpt: 'RCP-2025-001-061511', date: '2025-06-15' },
    { idx: 11, method: 'Apple Pay',   rcpt: 'RCP-2025-001-051506', date: '2025-05-15' },
  ];
  paymentData.forEach(p =>
    insertPayment.run(c1.lastInsertRowid, ids[p.idx], statementsData[p.idx].aed, p.method, p.rcpt, p.date)
  );

  const insertRequest = db.prepare(`
    INSERT INTO service_requests (customerId, category, descriptionEn, status, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  [
    { cat: 'Gas Leak',                 desc: 'I suspect a gas leak near my kitchen. I noticed a strong smell of gas this morning when I entered the kitchen.', status: 'Resolved',    cr: '2026-03-15 09:00:00', up: '2026-03-16 14:30:00' },
    { cat: 'Meter Reading',            desc: 'Requesting manual meter reading verification as I believe my February bill is higher than expected based on my usage.', status: 'In Progress', cr: '2026-04-10 11:00:00', up: '2026-04-11 09:00:00' },
    { cat: 'Connection Issue',         desc: 'Gas pressure seems significantly lower than usual for the past two weeks. Cooking takes much longer than normal.', status: 'Open',        cr: '2026-04-20 16:00:00', up: '2026-04-20 16:00:00' },
    { cat: 'Billing Inquiry',          desc: 'I have a question about the additional charges listed on my February 2026 bill under "Miscellaneous Fees".', status: 'Resolved',    cr: '2026-03-01 10:00:00', up: '2026-03-03 15:00:00' },
    { cat: 'Service Disconnection',    desc: 'I am relocating and would like to disconnect gas service from my current address effective 30 April 2026. Please advise on the process.', status: 'In Progress', cr: '2026-04-15 14:00:00', up: '2026-04-16 10:00:00' },
    { cat: 'General Inquiry',          desc: 'I would like to know if ACG offers any energy efficiency programmes or rebates for upgrading to more efficient gas appliances.', status: 'Open', cr: '2026-04-25 09:30:00', up: '2026-04-25 09:30:00' },
  ].forEach(r =>
    insertRequest.run(c1.lastInsertRowid, r.cat, r.desc, r.status, r.cr, r.up)
  );

  insertRequest.run(c2.lastInsertRowid, 'New Connection', 'Requesting new gas connection for the newly occupied villa in Al Reef. The property completion certificate has been obtained.', 'Open', '2026-04-22 10:00:00', '2026-04-22 10:00:00');

  const insertAnnouncement = db.prepare(`
    INSERT INTO announcements (titleEn, titleAr, bodyEn, bodyAr, publishedAt) VALUES (?, ?, ?, ?, ?)
  `);

  [
    {
      tEn: 'Scheduled Maintenance – Al Reem Island',
      tAr: 'صيانة مجدولة – جزيرة الريم',
      bEn: 'Planned maintenance work will be carried out in Al Reem Island sector from 10:00 PM to 4:00 AM on 30 April 2026. Gas supply may be temporarily interrupted during this period. We apologise for any inconvenience.',
      bAr: 'ستُجرى أعمال الصيانة المخطط لها في قطاع جزيرة الريم من الساعة 10:00 مساءً حتى 4:00 صباحاً في 30 أبريل 2026. قد يتوقف إمداد الغاز مؤقتاً خلال هذه الفترة. نعتذر عن أي إزعاج.',
      pub: '2026-04-25 09:00:00',
    },
    {
      tEn: 'Ramadan Special Payment Extension',
      tAr: 'تمديد خاص للدفع خلال رمضان',
      bEn: 'In celebration of the Holy Month, ACG is offering a 30-day payment extension for all residential customers on bills due in April 2026. No late fees will apply during this period.',
      bAr: 'احتفالاً بالشهر الفضيل، تقدم شركة ACG تمديداً لمدة 30 يوماً لجميع العملاء السكنيين على الفواتير المستحقة في أبريل 2026. لن تُطبق أي رسوم تأخير خلال هذه الفترة.',
      pub: '2026-04-01 08:00:00',
    },
    {
      tEn: 'New Digital Self-Service Portal Launched',
      tAr: 'إطلاق بوابة الخدمة الذاتية الرقمية',
      bEn: 'We are pleased to announce the launch of our enhanced digital self-service portal. You can now view consumption history, pay bills, and track service requests all in one convenient place.',
      bAr: 'يسعدنا الإعلان عن إطلاق بوابة الخدمة الذاتية الرقمية المحسّنة. يمكنك الآن عرض سجل الاستهلاك ودفع الفواتير وتتبع طلبات الخدمة في مكان واحد مريح.',
      pub: '2026-03-15 10:00:00',
    },
    {
      tEn: 'Updated Tariff Rates Effective 1 January 2026',
      tAr: 'تحديث أسعار التعرفة اعتباراً من 1 يناير 2026',
      bEn: 'ACG has updated its residential and commercial tariff structure effective 1 January 2026. The adjustments reflect international energy market changes. Contact our support team for detailed information.',
      bAr: 'قامت شركة ACG بتحديث هيكل التعرفة السكنية والتجارية اعتباراً من 1 يناير 2026. تعكس التعديلات التغييرات في سوق الطاقة الدولي. تواصل مع فريق الدعم للحصول على معلومات تفصيلية.',
      pub: '2026-01-01 12:00:00',
    },
    {
      tEn: 'Emergency Hotline – Save Our Number',
      tAr: 'خط الطوارئ – احفظ رقمنا',
      bEn: 'Our 24/7 emergency contact line has been upgraded. For gas emergencies, call 800-ACG-GAS (800-224-427). Save this number for immediate access in case of emergencies.',
      bAr: 'تم تطوير خط الطوارئ المتاح على مدار الساعة. لحالات طوارئ الغاز، اتصل على 800-ACG-GAS (800-224-427). احفظ هذا الرقم للوصول الفوري في حالات الطوارئ.',
      pub: '2026-02-10 09:00:00',
    },
  ].forEach(a => insertAnnouncement.run(a.tEn, a.tAr, a.bEn, a.bAr, a.pub));

  console.log('✅ Database seeded successfully');
}

module.exports = { seed };
