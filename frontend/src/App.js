import React, { useState } from 'react';
import { AppProvider } from './contexts/AppContext';
import Layout from './components/Layout/Layout';
import Dashboard from './components/Dashboard/Dashboard';
import Transactions from './components/Transactions/Transactions';
import Insights from './components/Insights/Insights';
import './styles/globals.css';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');

  return (
    <AppProvider>
      <Layout activePage={activePage} setActivePage={setActivePage}>
        {activePage === 'dashboard' && <Dashboard />}
        {activePage === 'transactions' && <Transactions />}
        {activePage === 'insights' && <Insights />}
      </Layout>
    </AppProvider>
  );
}