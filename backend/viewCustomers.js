// Quick script to view customers in database
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// Customer schema
const customerSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  company: String,
  address: String,
  city: String,
  state: String,
  zipCode: String,
  country: String,
  notes: String,
  createdAt: Date,
  updatedAt: Date,
});

const Customer = mongoose.model('Customer', customerSchema);

async function viewCustomers() {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/customer_management_db';
    
    await mongoose.connect(uri);
    console.log('\n✅ Connected to MongoDB\n');
    
    const customers = await Customer.find();
    
    if (customers.length === 0) {
      console.log('📭 No customers found in the database\n');
    } else {
      console.log(`📋 Total Customers: ${customers.length}\n`);
      console.log('═'.repeat(80));
      
      customers.forEach((customer, index) => {
        console.log(`\n${index + 1}. ${customer.name}`);
        console.log('─'.repeat(80));
        console.log(`   Email: ${customer.email}`);
        console.log(`   Phone: ${customer.phone}`);
        console.log(`   Company: ${customer.company}`);
        console.log(`   Address: ${customer.address}, ${customer.city}, ${customer.state} ${customer.zipCode}`);
        console.log(`   Country: ${customer.country}`);
        console.log(`   Notes: ${customer.notes || 'N/A'}`);
        console.log(`   Created: ${customer.createdAt}`);
      });
      
      console.log('\n' + '═'.repeat(80) + '\n');
    }
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

viewCustomers();
