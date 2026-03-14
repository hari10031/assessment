import 'dotenv/config';
import mongoose from 'mongoose';
import User from './src/models/User.js';

const ADMIN_USER = {
  name: 'Admin',
  email: 'admin@openbook.com',
  password: 'admin123',
  role: 'admin',
};

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const existingAdmin = await User.findOne({ email: ADMIN_USER.email });
    if (existingAdmin) {
      console.log('Admin user already exists:');
      console.log(`  Email: ${existingAdmin.email}`);
      console.log(`  Role: ${existingAdmin.role}`);
    } else {
      const admin = await User.create(ADMIN_USER);
      console.log('Admin user created successfully:');
      console.log(`  Name: ${admin.name}`);
      console.log(`  Email: ${admin.email}`);
      console.log(`  Password: admin123`);
      console.log(`  Role: ${admin.role}`);
    }

    console.log('\nYou can now login with these credentials at /login');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seedAdmin();
