const db = require('./db');
const bcrypt = require('bcryptjs');

async function fixPasswords() {
  try {
    const hashedPassword = await bcrypt.hash('123456', 10);
    console.log('Generated Hash for 123456:', hashedPassword);

    const [result] = await db.query(
      'UPDATE users SET password = ? WHERE username IN (?, ?, ?)', 
      [hashedPassword, 'guru1', 'siswa1', 'siswa2']
    );

    console.log(`Updated ${result.changedRows} users. Password is now "123456"`);
    process.exit(0);
  } catch (error) {
    console.error('Error updating passwords:', error);
    process.exit(1);
  }
}

fixPasswords();
