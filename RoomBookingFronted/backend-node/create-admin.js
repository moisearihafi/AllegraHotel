require('dotenv').config();
const bcrypt = require('bcryptjs');
const { execute } = require('./db-postgres');

async function createAdmin() {
  try {
    const email = 'admin@test.com';
    const password = 'admin';
    const hashedPassword = await bcrypt.hash(password, 10);
    
    await execute(
      `INSERT INTO users (fullName, email, password, role) 
       VALUES (@fullName, @email, @password, 'ADMIN') 
       ON CONFLICT (email) DO UPDATE 
       SET role = 'ADMIN', password = @password`,
      { fullName: 'Admin User', email: email, password: hashedPassword }
    );
    
    console.log('✅ Admin user created/updated successfully!');
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

createAdmin();
