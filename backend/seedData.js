// ============================================
// SEED DATA SCRIPT
// ============================================
// Populates database with sample data for testing
// Run this file: node seedData.js

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import models
const User = require('./models/User');
const Customer = require('./models/Customer');

// Sample admin user
const sampleAdmin = {
  name: 'Admin User',
  email: 'admin@example.com',
  password: 'admin123',
  role: 'admin'
};

// Sample customers data
const sampleCustomers = [
  {
    name: 'John Smith',
    email: 'john.smith@example.com',
    phone: '1234567890',
    address: '123 Main Street, New York, NY 10001',
    status: 'Active'
  },
  {
    name: 'Sarah Johnson',
    email: 'sarah.johnson@example.com',
    phone: '2345678901',
    address: '456 Oak Avenue, Los Angeles, CA 90001',
    status: 'Active'
  },
  {
    name: 'Michael Brown',
    email: 'michael.brown@example.com',
    phone: '3456789012',
    address: '789 Pine Road, Chicago, IL 60601',
    status: 'Active'
  },
  {
    name: 'Emily Davis',
    email: 'emily.davis@example.com',
    phone: '4567890123',
    address: '321 Elm Street, Houston, TX 77001',
    status: 'Inactive'
  },
  {
    name: 'David Wilson',
    email: 'david.wilson@example.com',
    phone: '5678901234',
    address: '654 Maple Drive, Phoenix, AZ 85001',
    status: 'Active'
  },
  {
    name: 'Jennifer Martinez',
    email: 'jennifer.martinez@example.com',
    phone: '6789012345',
    address: '987 Cedar Lane, Philadelphia, PA 19101',
    status: 'Active'
  },
  {
    name: 'James Anderson',
    email: 'james.anderson@example.com',
    phone: '7890123456',
    address: '147 Birch Court, San Antonio, TX 78201',
    status: 'Inactive'
  },
  {
    name: 'Linda Taylor',
    email: 'linda.taylor@example.com',
    phone: '8901234567',
    address: '258 Spruce Street, San Diego, CA 92101',
    status: 'Active'
  },
  {
    name: 'Robert Thomas',
    email: 'robert.thomas@example.com',
    phone: '9012345678',
    address: '369 Willow Way, Dallas, TX 75201',
    status: 'Active'
  },
  {
    name: 'Patricia Garcia',
    email: 'patricia.garcia@example.com',
    phone: '1112223333',
    address: '741 Ash Boulevard, San Jose, CA 95101',
    status: 'Inactive'
  }
];

/**
 * Connect to MongoDB
 */
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

/**
 * Clear existing data
 */
const clearData = async () => {
  try {
    await User.deleteMany({});
    await Customer.deleteMany({});
    console.log('🗑️  Cleared existing data');
  } catch (error) {
    console.error('❌ Error clearing data:', error.message);
    throw error;
  }
};

/**
 * Seed admin user
 */
const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ email: sampleAdmin.email });
    
    if (adminExists) {
      console.log('⚠️  Admin user already exists');
      return adminExists;
    }

    const admin = await User.create(sampleAdmin);
    console.log('✅ Admin user created');
    console.log(`   Email: ${admin.email}`);
    console.log(`   Password: admin123`);
    return admin;
  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
    throw error;
  }
};

/**
 * Seed customers
 */
const seedCustomers = async (adminId) => {
  try {
    // Add createdBy field to each customer
    const customersWithAdmin = sampleCustomers.map(customer => ({
      ...customer,
      createdBy: adminId
    }));

    const customers = await Customer.insertMany(customersWithAdmin);
    console.log(`✅ Created ${customers.length} sample customers`);
  } catch (error) {
    console.error('❌ Error creating customers:', error.message);
    throw error;
  }
};

/**
 * Main seed function
 */
const seedDatabase = async () => {
  try {
    console.log('\n🌱 Starting database seeding...\n');

    // Connect to database
    await connectDB();

    // Clear existing data
    await clearData();

    // Seed admin user
    const admin = await seedAdmin();

    // Seed customers
    await seedCustomers(admin._id);

    console.log('\n✅ Database seeding completed successfully!\n');
    console.log('📝 You can now login with:');
    console.log('   Email: admin@example.com');
    console.log('   Password: admin123\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

// Run the seed function
seedDatabase();
