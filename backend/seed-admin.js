/**
 * Run this once to create the first admin account:
 *   node seed-admin.js
 *
 * Set ADMIN_EMAIL and ADMIN_PASSWORD via env or edit defaults below.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const ADMIN = {
  name: process.env.ADMIN_NAME || 'Admin',
  email: process.env.ADMIN_EMAIL || 'admin@gmail.com',
  password: process.env.ADMIN_PASSWORD || 'Admin@123',
  role: 'admin',
};

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const existing = await User.findOne({ email: ADMIN.email });
    if (existing) {
      console.log(`⚠️  User with email "${ADMIN.email}" already exists. Skipping.`);
      process.exit(0);
    }

    await User.create(ADMIN);
    console.log(`✅ Admin created: ${ADMIN.email} / ${ADMIN.password}`);
    console.log('   Change this password after first login!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
})();
