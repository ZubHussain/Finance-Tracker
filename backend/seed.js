const mongoose = require('mongoose');
const Transaction = require('./models/Transaction');
require('dotenv').config();

const seedData = [
  // Income
  { title: 'Monthly Salary', amount: 85000, type: 'income', category: 'Salary', date: new Date('2024-01-05'), note: 'January salary' },
  { title: 'Freelance Project', amount: 25000, type: 'income', category: 'Freelance', date: new Date('2024-01-12') },
  { title: 'Stock Dividend', amount: 4200, type: 'income', category: 'Investment', date: new Date('2024-01-20') },
  { title: 'Monthly Salary', amount: 85000, type: 'income', category: 'Salary', date: new Date('2024-02-05') },
  { title: 'UI Design Contract', amount: 18000, type: 'income', category: 'Freelance', date: new Date('2024-02-14') },
  { title: 'Monthly Salary', amount: 85000, type: 'income', category: 'Salary', date: new Date('2024-03-05') },
  { title: 'Mutual Fund Return', amount: 6500, type: 'income', category: 'Investment', date: new Date('2024-03-22') },
  { title: 'Monthly Salary', amount: 85000, type: 'income', category: 'Salary', date: new Date('2024-04-05') },
  { title: 'App Development', amount: 32000, type: 'income', category: 'Freelance', date: new Date('2024-04-18') },
  { title: 'Monthly Salary', amount: 85000, type: 'income', category: 'Salary', date: new Date('2024-05-05') },
  { title: 'Consulting Fee', amount: 15000, type: 'income', category: 'Freelance', date: new Date('2024-05-25') },
  { title: 'Monthly Salary', amount: 85000, type: 'income', category: 'Salary', date: new Date('2024-06-05') },

  // Expenses
  { title: 'Apartment Rent', amount: 18000, type: 'expense', category: 'Housing', date: new Date('2024-01-03') },
  { title: 'Grocery Shopping', amount: 4200, type: 'expense', category: 'Food', date: new Date('2024-01-08') },
  { title: 'Electricity Bill', amount: 1800, type: 'expense', category: 'Utilities', date: new Date('2024-01-10') },
  { title: 'Netflix Subscription', amount: 649, type: 'expense', category: 'Entertainment', date: new Date('2024-01-14') },
  { title: 'Gym Membership', amount: 2500, type: 'expense', category: 'Healthcare', date: new Date('2024-01-15') },
  { title: 'Petrol', amount: 3200, type: 'expense', category: 'Transport', date: new Date('2024-01-18') },
  { title: 'Restaurant Dinner', amount: 2800, type: 'expense', category: 'Food', date: new Date('2024-01-22') },
  { title: 'Online Course', amount: 5999, type: 'expense', category: 'Education', date: new Date('2024-01-25') },
  { title: 'New Clothes', amount: 6500, type: 'expense', category: 'Shopping', date: new Date('2024-01-28') },

  { title: 'Apartment Rent', amount: 18000, type: 'expense', category: 'Housing', date: new Date('2024-02-03') },
  { title: 'Grocery Shopping', amount: 3800, type: 'expense', category: 'Food', date: new Date('2024-02-09') },
  { title: 'Electricity Bill', amount: 1600, type: 'expense', category: 'Utilities', date: new Date('2024-02-10') },
  { title: 'Doctor Visit', amount: 1200, type: 'expense', category: 'Healthcare', date: new Date('2024-02-14') },
  { title: 'Spotify Premium', amount: 119, type: 'expense', category: 'Entertainment', date: new Date('2024-02-14') },
  { title: 'Uber Rides', amount: 2100, type: 'expense', category: 'Transport', date: new Date('2024-02-20') },
  { title: 'Amazon Purchase', amount: 4200, type: 'expense', category: 'Shopping', date: new Date('2024-02-23') },
  { title: 'Internet Bill', amount: 999, type: 'expense', category: 'Utilities', date: new Date('2024-02-25') },

  { title: 'Apartment Rent', amount: 18000, type: 'expense', category: 'Housing', date: new Date('2024-03-03') },
  { title: 'Grocery Shopping', amount: 5100, type: 'expense', category: 'Food', date: new Date('2024-03-07') },
  { title: 'Flight Tickets', amount: 12500, type: 'expense', category: 'Travel', date: new Date('2024-03-12') },
  { title: 'Hotel Stay', amount: 8000, type: 'expense', category: 'Travel', date: new Date('2024-03-15') },
  { title: 'New Laptop Bag', amount: 3200, type: 'expense', category: 'Shopping', date: new Date('2024-03-18') },
  { title: 'Medical Checkup', amount: 2500, type: 'expense', category: 'Healthcare', date: new Date('2024-03-22') },
  { title: 'Electricity Bill', amount: 2200, type: 'expense', category: 'Utilities', date: new Date('2024-03-25') },

  { title: 'Apartment Rent', amount: 18000, type: 'expense', category: 'Housing', date: new Date('2024-04-03') },
  { title: 'Grocery Shopping', amount: 4500, type: 'expense', category: 'Food', date: new Date('2024-04-06') },
  { title: 'Cricket Match Tickets', amount: 1800, type: 'expense', category: 'Entertainment', date: new Date('2024-04-10') },
  { title: 'Petrol', amount: 3500, type: 'expense', category: 'Transport', date: new Date('2024-04-15') },
  { title: 'Books', amount: 1200, type: 'expense', category: 'Education', date: new Date('2024-04-18') },
  { title: 'Dinner Party', amount: 5000, type: 'expense', category: 'Food', date: new Date('2024-04-25') },
  { title: 'Mobile Recharge', amount: 499, type: 'expense', category: 'Utilities', date: new Date('2024-04-28') },

  { title: 'Apartment Rent', amount: 18000, type: 'expense', category: 'Housing', date: new Date('2024-05-03') },
  { title: 'Grocery Shopping', amount: 4100, type: 'expense', category: 'Food', date: new Date('2024-05-08') },
  { title: 'Weekend Trip', amount: 9500, type: 'expense', category: 'Travel', date: new Date('2024-05-18') },
  { title: 'New Headphones', amount: 7500, type: 'expense', category: 'Shopping', date: new Date('2024-05-22') },
  { title: 'Electricity Bill', amount: 1900, type: 'expense', category: 'Utilities', date: new Date('2024-05-25') },

  { title: 'Apartment Rent', amount: 18000, type: 'expense', category: 'Housing', date: new Date('2024-06-03') },
  { title: 'Grocery Shopping', amount: 4800, type: 'expense', category: 'Food', date: new Date('2024-06-07') },
  { title: 'Gym Membership', amount: 2500, type: 'expense', category: 'Healthcare', date: new Date('2024-06-10') },
  { title: 'Movie Tickets', amount: 800, type: 'expense', category: 'Entertainment', date: new Date('2024-06-14') },
  { title: 'Uber Rides', amount: 2800, type: 'expense', category: 'Transport', date: new Date('2024-06-20') },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/finance_dashboard');
    await Transaction.deleteMany({});
    await Transaction.insertMany(seedData);
    console.log(`✅ Seeded ${seedData.length} transactions`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
}

seed();