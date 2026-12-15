// Usage: npm run create-user -- <admin|attendant|student> <id> <email> "<name>" <password>
const bcrypt = require('bcryptjs');
const { pool, init } = require('./db');
(async () => {
  const [role, id, email, name, password] = process.argv.slice(2);
  if (!password || password.length < 8) throw new Error('Usage: create-user <role> <id> <email> "<name>" <password, 8+ chars>');
  await init();
  const label = { admin: 'Garage Administrator', attendant: 'Gate Attendant', student: 'Student / Faculty Rider' }[role];
  if (!label) throw new Error('role must be admin, attendant or student');
  await pool.query('INSERT INTO users VALUES (?,?,?,?,?,?,?)',
    [id, name, email.toLowerCase(), role, label, 'Campus', await bcrypt.hash(password, 12)]);
  console.log('Created', role, email);
  await pool.end();
})().catch((e) => { console.error(e.message); process.exit(1); });
