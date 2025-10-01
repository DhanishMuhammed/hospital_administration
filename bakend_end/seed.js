const mongoose = require('mongoose');
const User = require('../bakend_end/Models/userSchema'); // Adjust path

const seedUsers = async () => {
  try {
    // Connect to your Atlas cluster
    await mongoose.connect("mongodb+srv://dhanishparappur_db_user:administaror123@cluster0.s5j3hma.mongodb.net/administratot?retryWrites=true&w=majority&appName=Cluster0");
    
    console.log('Connected to MongoDB Atlas');

    // Clear existing users (optional)
    // await User.deleteMany({});

    // Create admin user
    const adminUser = await User.create({
      name: "System Admin",
      email: "admin@hospital.com",
      password: "admin123", // Will be automatically hashed by pre-save hook
      role: "Admin"
    });

    console.log('Admin user created:', {
      id: adminUser._id,
      name: adminUser.name,
      email: adminUser.email,
      role: adminUser.role
    });

    // Create other test users
    const testUsers = await User.create([
      {
        name: "Dr. John Smith",
        email: "doctor@hospital.com",
        password: "doctor123",
        role: "Doctor"
      },
      {
        name: "Receptionist User",
        email: "reception@hospital.com",
        password: "reception123",
        role: "Receptionist"
      }
    ]);

    console.log('Test users created successfully');
    mongoose.connection.close();
    
  } catch (error) {
    console.error('Seed error:', error);
    mongoose.connection.close();
  }
};

seedUsers();