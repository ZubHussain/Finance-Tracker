import React, { useMemo } from 'react';
import { useApp } from '../../contexts/AppContext';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { CATEGORY_COLORS } from '../../data/mockData';
import './Insights.css';

const MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function fmt(n) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString('en-IN')}`;
}

export default function Insights() {
  const { state } = useApp();
  const { summary, transactions } = state;

  const insights = useMemo(() => {
    if (!summary) return null;

    const { categoryBreakdown, monthlyTrend, totalIncome, totalExpense } = summary;

    // Top spending category
    const topCat = categoryBreakdown?.[0];

    // Monthly comparison: last 2 months
    const grouped = {};
    (monthlyTrend || []).forEach(({ _id, total }) => {
      const key = `${_id.year}-${_id.month}`;
      if (!grouped[key]) grouped[key] = { label: `${MONTHS[_id.month]} ${_id.year}`, income: 0, expense: 0 };
      grouped[key][_id.type] = total;
    });
    const months = Object.values(grouped);
    const lastTwo = months.slice(-2);
    const [prev, curr] = lastTwo.length === 2 ? lastTwo : [null, lastTwo[0]];

    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

    // Category bar data
    const catBarData = (categoryBreakdown || []).slice(0, 8).map((c) => ({
      name: c._id,
      amount: c.total,
    }));

    // Monthly bar data
    const monthBarData = months.slice(-6).map((m) => ({
      name: m.label.split(' ')[0],
      income: m.income,
      expense: m.expense,
      net: m.income - m.expense,
    }));

    return { topCat, prev, curr, savingsRate, catBarData, monthBarData, totalIncome, totalExpense };
  }, [summary]);

  if (!insights) {
    return (
      <div className="insights-page fade-up">
        <div className="empty" style={{ marginTop: 80 }}>
          <div className="empty-icon">📊</div>
          <h3>No data yet</h3>
          <p>Add some transactions to see insights</p>
        </div>
      </div>
    );
  }

  const { topCat, prev, curr, savingsRate, catBarData, monthBarData } = insights;
  const expenseChange = prev && curr ? ((curr.expense - prev.expense) / (prev.expense || 1)) * 100 : null;
  const incomeChange = prev && curr ? ((curr.income - prev.income) / (prev.income || 1)) * 100 : null;

  return (
    <div className="insights-page fade-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Insights</h1>
          <p className="page-subtitle">Understand your spending patterns</p>
        </div>
      </div>

      {/* Insight Cards */}
      <div className="insight-cards">
        <div className="card insight-card">
          <div className="insight-icon">🏆</div>
          <div>
            <div className="insight-label">Top Spending Category</div>
            <div className="insight-value" style={{ color: topCat ? CATEGORY_COLORS[topCat._id] : 'var(--text)' }}>
              {topCat ? topCat._id : '—'}
            </div>
            <div className="insight-sub">{topCat ? fmt(topCat.total) + ' total spent' : 'No data'}</div>
          </div>
        </div>

        <div className="card insight-card">
          <div className="insight-icon">💰</div>
          <div>
            <div className="insight-label">Savings Rate</div>
            <div className={`insight-value ${savingsRate >= 20 ? 'good' : savingsRate >= 0 ? 'warn' : 'bad'}`}>
              {savingsRate.toFixed(1)}%
            </div>
            <div className="insight-sub">
              {savingsRate >= 20 ? '✅ Great savings!' : savingsRate >= 10 ? '⚠ Could be better' : savingsRate >= 0 ? '⚠ Save more' : '❌ Overspending'}
            </div>
          </div>
        </div>

        {curr && (
          <div className="card insight-card">
            <div className="insight-icon">📅</div>
            <div>
              <div className="insight-label">This Month's Expenses</div>
              <div className="insight-value bad">{fmt(curr.expense)}</div>
              {expenseChange !== null && (
                <div className={`insight-sub ${expenseChange > 0 ? 'bad' : 'good'}`}>
                  {expenseChange > 0 ? '↑' : '↓'} {Math.abs(expenseChange).toFixed(1)}% vs last month
                </div>
              )}
            </div>
          </div>
        )}

        {curr && (
          <div className="card insight-card">
            <div className="insight-icon">📈</div>
            <div>
              <div className="insight-label">This Month's Income</div>
              <div className="insight-value good">{fmt(curr.income)}</div>
              {incomeChange !== null && (
                <div className={`insight-sub ${incomeChange >= 0 ? 'good' : 'bad'}`}>
                  {incomeChange >= 0 ? '↑' : '↓'} {Math.abs(incomeChange).toFixed(1)}% vs last month
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Charts Row */}
      <div className="insights-charts">
        {/* Category Bar */}
        <div className="card">
          <h2 className="chart-title">Spending by Category</h2>
          <p className="chart-subtitle">Top expense categories</p>
          {catBarData.length === 0 ? (
            <div className="empty"><div className="empty-icon">📊</div><p>No expense data</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={catBarData} layout="vertical" margin={{ left: 10, right: 20 }}>
                <XAxis type="number" tickFormatter={fmt} tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-2)', fontSize: 12 }} axisLine={false} tickLine={false} width={90} />
                <Tooltip
                  contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '8px', fontFamily: 'var(--font-head)' }}
                  formatter={(v) => [fmt(v), 'Spent']}
                />
                <Bar dataKey="amount" radius={[0, 6, 6, 0]}>
                  {catBarData.map((entry) => (
                    <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#7c6cfc'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Monthly Comparison */}
        <div className="card">
          <h2 className="chart-title">Monthly Comparison</h2>
          <p className="chart-subtitle">Income vs Expenses per month</p>
          {monthBarData.length === 0 ? (
            <div className="empty"><div className="empty-icon">📅</div><p>No monthly data</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={monthBarData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} barGap={4}>
                <XAxis dataKey="name" tick={{ fill: 'var(--text-3)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={fmt} tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '8px', fontFamily: 'var(--font-head)' }}
                  formatter={(v) => [fmt(v)]}
                />
                <Bar dataKey="income" fill="#4ade80" radius={[4, 4, 0, 0]} name="Income" />
                <Bar dataKey="expense" fill="#f87171" radius={[4, 4, 0, 0]} name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Observations */}
      <div className="card observations">
        <h2 className="chart-title">💡 Observations</h2>
        <div className="obs-list">
          {topCat && (
            <ObsItem
              icon="🏆"
              text={`Your highest spending is on ${topCat._id} (${fmt(topCat.total)}). Consider setting a budget for this category.`}
            />
          )}
          {savingsRate >= 0 ? (
            <ObsItem
              icon={savingsRate >= 20 ? '✅' : '⚠'}
              text={`You're saving ${savingsRate.toFixed(1)}% of your income. ${savingsRate >= 20 ? 'Excellent! You\'re on track.' : 'Try to aim for at least 20%.'}`}
            />
          ) : (
            <ObsItem icon="❌" text="You're spending more than you earn this period. Review your expenses immediately." />
          )}
          {expenseChange !== null && (
            <ObsItem
              icon={expenseChange > 10 ? '📈' : expenseChange < -10 ? '📉' : '➡'}
              text={`Your expenses ${expenseChange > 0 ? 'increased' : 'decreased'} by ${Math.abs(expenseChange).toFixed(1)}% compared to last month.`}
            />
          )}
          {insights.catBarData.length >= 3 && (
            <ObsItem
              icon="📊"
              text={`You have spending across ${insights.catBarData.length} categories. Diversifying spending is normal, but focus on reducing discretionary expenses.`}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function ObsItem({ icon, text }) {
  return (
    <div className="obs-item">
      <span className="obs-icon">{icon}</span>
      <span>{text}</span>
    </div>
  );
}