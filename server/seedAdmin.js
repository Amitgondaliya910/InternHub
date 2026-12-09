const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const User = require('./models/User');

const seedAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/internhub', {
    });
    console.log('MongoDB connected.');

    const email = 'admin@gmail.com';
    const password = 'admin2006';

    let admin = await User.findOne({ email });
    if (admin) {
      console.log('Admin user already exists!');
      process.exit();
    }

    admin = new User({
      email,
      password,
      role: 'admin',
      isVerified: true,
      profileCompleted: true
    });

    const salt = await bcrypt.genSalt(10);
    admin.password = await bcrypt.hash(password, salt);

    await admin.save();
    console.log('Admin user created successfully:');
    console.log('Email:', email);
    console.log('Password:', password);
    process.exit();
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
