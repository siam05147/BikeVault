
require('dotenv').config();

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  uri: process.env.DATABASE_URL,
  connectionLimit: 10,
  allowPublicKeyRetrieval: true
});

async function init() {
  const tables = [
    `users(
      id VARCHAR(32) PRIMARY KEY,
      name VARCHAR(80) NOT NULL,
      email VARCHAR(120) NOT NULL UNIQUE,
      role ENUM('admin','student','attendant') NOT NULL,
      role_label VARCHAR(40),
      department VARCHAR(80),
      password_hash VARCHAR(100) NOT NULL
    )`,

    `vehicles(
      id VARCHAR(40) PRIMARY KEY,
      owner_id VARCHAR(32) NOT NULL,
      pass_id VARCHAR(40) NOT NULL UNIQUE,
      identifier VARCHAR(80) NOT NULL,
      data JSON NOT NULL
    )`,

    `slots(
      code VARCHAR(10) PRIMARY KEY,
      data JSON NOT NULL
    )`,

    `logs(
      seq INT AUTO_INCREMENT PRIMARY KEY,
      id VARCHAR(20) UNIQUE,
      rider_id VARCHAR(32),
      data JSON NOT NULL
    )`,

    `incidents(
      seq INT AUTO_INCREMENT PRIMARY KEY,
      id VARCHAR(40) UNIQUE,
      owner_id VARCHAR(32),
      data JSON NOT NULL
    )`,

    `notifications(
      seq INT AUTO_INCREMENT PRIMARY KEY,
      id VARCHAR(40),
      user_id VARCHAR(32),
      data JSON NOT NULL
    )`
  ];

  for (const table of tables) {
    await pool.query(`CREATE TABLE IF NOT EXISTS ${table}`);
  }

  const zones = [
    ['zone-a', 'Zone A', 'Bicycle Parking', 'Bicycle', 'A', 50],
    ['zone-b', 'Zone B', 'Motorcycle Parking', 'Motorcycle', 'B', 70],
    ['zone-c', 'Zone C', 'Faculty & Staff Parking', 'Motorcycle / Bicycle', 'C', 30]
  ];

  for (const [zoneId, zoneCode, zoneName, allowedType, prefix, total] of zones) {

    for (let number = 1; number <= total; number++) {

      const code = `${prefix}-${String(number).padStart(3, '0')}`;

      const slot = {
        code,
        number,
        zoneId,
        zoneCode,
        zoneName,
        allowedType,
        vehicleCategory: prefix === 'A' ? 'Bicycle' : 'Motorcycle',
        state: 'available',
        session: null
      };

      await pool.query(
        'INSERT IGNORE INTO slots VALUES (?, ?)',
        [code, JSON.stringify(slot)]
      );
    }
  }
}

const parse = (data) => {
  return typeof data === 'string' ? JSON.parse(data) : data;
};

module.exports = {
  pool,
  init,
  parse
};
