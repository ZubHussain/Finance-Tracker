export const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Other Income'],
  expense: ['Housing', 'Food', 'Transport', 'Healthcare', 'Entertainment', 'Shopping', 'Education', 'Utilities', 'Travel', 'Other Expense'],
};

export const CATEGORY_COLORS = {
  Salary: '#6EE7B7',
  Freelance: '#93C5FD',
  Investment: '#FCD34D',
  Gift: '#F9A8D4',
  'Other Income': '#A5B4FC',
  Housing: '#F87171',
  Food: '#FB923C',
  Transport: '#FBBF24',
  Healthcare: '#34D399',
  Entertainment: '#60A5FA',
  Shopping: '#A78BFA',
  Education: '#F472B6',
  Utilities: '#94A3B8',
  Travel: '#2DD4BF',
  'Other Expense': '#E879F9',
};

export const mockTransactions = [
  { _id: '1', title: 'Monthly Salary', amount: 85000, type: 'income', category: 'Salary', date: '2024-06-05', note: 'June salary' },
  { _id: '2', title: 'Freelance Project', amount: 25000, type: 'income', category: 'Freelance', date: '2024-06-12' },
  { _id: '3', title: 'Apartment Rent', amount: 18000, type: 'expense', category: 'Housing', date: '2024-06-03' },
  { _id: '4', title: 'Grocery Shopping', amount: 4800, type: 'expense', category: 'Food', date: '2024-06-07' },
  { _id: '5', title: 'Gym Membership', amount: 2500, type: 'expense', category: 'Healthcare', date: '2024-06-10' },
  { _id: '6', title: 'Movie Tickets', amount: 800, type: 'expense', category: 'Entertainment', date: '2024-06-14' },
  { _id: '7', title: 'Uber Rides', amount: 2800, type: 'expense', category: 'Transport', date: '2024-06-20' },
  { _id: '8', title: 'Monthly Salary', amount: 85000, type: 'income', category: 'Salary', date: '2024-05-05' },
  { _id: '9', title: 'Consulting Fee', amount: 15000, type: 'income', category: 'Freelance', date: '2024-05-25' },
  { _id: '10', title: 'Apartment Rent', amount: 18000, type: 'expense', category: 'Housing', date: '2024-05-03' },
  { _id: '11', title: 'Weekend Trip', amount: 9500, type: 'expense', category: 'Travel', date: '2024-05-18' },
  { _id: '12', title: 'New Headphones', amount: 7500, type: 'expense', category: 'Shopping', date: '2024-05-22' },
  { _id: '13', title: 'Monthly Salary', amount: 85000, type: 'income', category: 'Salary', date: '2024-04-05' },
  { _id: '14', title: 'Stock Dividend', amount: 4200, type: 'income', category: 'Investment', date: '2024-04-20' },
  { _id: '15', title: 'Apartment Rent', amount: 18000, type: 'expense', category: 'Housing', date: '2024-04-03' },
  { _id: '16', title: 'Flight Tickets', amount: 12500, type: 'expense', category: 'Travel', date: '2024-03-12' },
  { _id: '17', title: 'Online Course', amount: 5999, type: 'expense', category: 'Education', date: '2024-01-25' },
  { _id: '18', title: 'Restaurant Dinner', amount: 2800, type: 'expense', category: 'Food', date: '2024-01-22' },
];