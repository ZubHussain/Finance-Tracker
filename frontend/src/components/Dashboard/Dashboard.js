import React, { useEffect } from 'react';
import { useApp } from '../../contexts/AppContext';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { CATEGORY_COLORS } from '../../data/mockData';
import { format } from 'date-fns';
import './Dashboard.css';

const MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function fmt(n) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

export default function Dashboard() {
  const { state, fetchSummary } = useApp();
  const { summary, transactions, loading } = state;

  useEffect(() => { fetchSummary(); }, []); // eslint-disable-line

  // Build monthly trend data
  const monthlyData = React.useMemo(() => {
    if (!summary?.monthlyTrend) return [];
    const map = {};
    summary.monthlyTrend.forEach(({ _id, total }) => {
      const key = `${_id.year}-${_id.month}`;
      if (!map[key]) map[key] = { month: MONTHS[_id.month], income: 0, expense: 0 };
      map[key][_id.type] = total;
    });
    return Object.values(map).slice(-6);
  }, [summary]);

  const categoryData = summary?.categoryBreakdown?.slice(0, 6) || [];
  const recentTx = transactions.slice(0, 5);

  return (
    <div className="dashboard fade-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Overview</h1>
          <p className="page-subtitle">Your financial snapshot</p>
        </div>
        <div className="header-date mono">{format(new Date(), 'EEE, dd MMM yyyy')}</div>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        <SummaryCard
          label="Total Balance"
          value={summary?.totalBalance ?? 0}
          color="accent"
          icon="◈"
          positive={summary?.totalBalance >= 0}
        />
        <SummaryCard
          label="Total Income"
          value={summary?.totalIncome ?? 0}
          color="green"
          icon="↑"
        />
        <SummaryCard
          label="Total Expenses"
          value={summary?.totalExpense ?? 0}
          color="red"
          icon="↓"
        />
        <SummaryCard
          label="Savings Rate"
          value={summary?.totalIncome ? `${Math.round(((summary.totalIncome - summary.totalExpense) / summary.totalIncome) * 100)}%` : '—'}
          color="cyan"
          icon="◎"
          raw
        />
      </div>

      {/* Charts Row */}
      <div className="charts-row">
        {/* Area chart */}
        <div className="card chart-card">
          <h2 className="chart-title">Balance Trend</h2>
          <p className="chart-subtitle">Income vs Expenses over time</p>
          {loading ? (
            <div className="chart-loader"><div className="spinner" /></div>
          ) : monthlyData.length === 0 ? (
            <div className="empty"><div className="empty-icon">📊</div><p>No trend data yet</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4ade80" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#4ade80" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="ge" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f87171" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f87171" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fill: 'var(--text-3)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => fmt(v)} tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '8px', fontFamily: 'var(--font-head)' }}
                  formatter={(v) => [fmt(v)]}
                />
                <Area type="monotone" dataKey="income" stroke="#4ade80" strokeWidth={2} fill="url(#gi)" name="Income" />
                <Area type="monotone" dataKey="expense" stroke="#f87171" strokeWidth={2} fill="url(#ge)" name="Expense" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie chart */}
        <div className="card chart-card pie-card">
          <h2 className="chart-title">Spending Breakdown</h2>
          <p className="chart-subtitle">By category</p>
          {categoryData.length === 0 ? (
            <div className="empty"><div className="empty-icon">🥧</div><p>No expense data</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="total"
                  nameKey="_id"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {categoryData.map((entry) => (
                    <Cell key={entry._id} fill={CATEGORY_COLORS[entry._id] || '#7c6cfc'} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '8px' }}
                  formatter={(v) => [fmt(v)]}
                />
                <Legend
                  formatter={(value) => <span style={{ color: 'var(--text-2)', fontSize: 12 }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <h2 className="chart-title">Recent Transactions</h2>
        {recentTx.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">💳</div>
            <h3>No transactions yet</h3>
            <p>Add your first transaction to get started</p>
          </div>
        ) : (
          <div className="recent-list">
            {recentTx.map((tx) => (
              <div key={tx._id} className="recent-item">
                <div className="recent-left">
                  <div className="tx-icon" style={{ background: `${CATEGORY_COLORS[tx.category]}22` }}>
                    {getCategoryIcon(tx.category)}
                  </div>
                  <div>
                    <div className="tx-title">{tx.title}</div>
                    <div className="tx-meta mono">{tx.category} · {format(new Date(tx.date), 'dd MMM yyyy')}</div>
                  </div>
                </div>
                <div className={`tx-amount ${tx.type}`}>
                  {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryCard({ label, value, color, icon, positive, raw }) {
  return (
    <div className={`card summary-card summary-${color}`}>
      <div className="summary-top">
        <span className="summary-label">{label}</span>
        <span className="summary-icon">{icon}</span>
      </div>
      <div className={`summary-value ${color === 'accent' ? (positive ? 'positive' : 'negative') : ''}`}>
        {raw ? value : fmt(Math.abs(value))}
      </div>
      {color === 'accent' && !raw && (
        <div className={`summary-sign ${positive ? 'positive' : 'negative'}`}>
          {positive ? '▲ Surplus' : '▼ Deficit'}
        </div>
      )}
    </div>
  );
}

function getCategoryIcon(cat) {
  const icons = {
    Salary: '💼', Freelance: '💻', Investment: '📈', Gift: '🎁',
    Housing: '🏠', Food: '🍽', Transport: '🚗', Healthcare: '💊',
    Entertainment: '🎬', Shopping: '🛍', Education: '📚',
    Utilities: '⚡', Travel: '✈', 'Other Income': '💰', 'Other Expense': '📦',
  };
  return icons[cat] || '💳';
}