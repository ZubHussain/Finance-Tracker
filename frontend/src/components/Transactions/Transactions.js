import React, { useEffect, useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { CATEGORIES, CATEGORY_COLORS } from '../../data/mockData';
import { format } from 'date-fns';
import './Transactions.css';

function fmt(n) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(2)}K`;
  return `₹${n.toLocaleString('en-IN')}`;
}

const allCategories = [...CATEGORIES.income, ...CATEGORIES.expense];

export default function Transactions() {
  const { state, dispatch, fetchTransactions, addTransaction, updateTransaction, deleteTransaction } = useApp();
  const { transactions, filters, loading, role } = state;
  const isAdmin = role === 'admin';

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => { fetchTransactions(filters); }, [filters]); // eslint-disable-line

  const handleFilterChange = (key, value) => {
    dispatch({ type: 'SET_FILTERS', payload: { [key]: value } });
  };

  const handleEdit = (tx) => { setEditing(tx); setShowModal(true); };
  const handleAdd = () => { setEditing(null); setShowModal(true); };
  const handleClose = () => { setShowModal(false); setEditing(null); };

  const handleSave = async (data) => {
    if (editing) await updateTransaction(editing._id, data);
    else await addTransaction(data);
    handleClose();
    fetchTransactions(filters);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    await deleteTransaction(id);
  };

  const exportCSV = () => {
    const rows = [['Date', 'Title', 'Category', 'Type', 'Amount']];
    transactions.forEach((t) => rows.push([format(new Date(t.date), 'yyyy-MM-dd'), t.title, t.category, t.type, t.amount]));
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'transactions.csv'; a.click();
  };

  return (
    <div className="transactions-page fade-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle">{transactions.length} records found</p>
        </div>
        <div className="tx-actions">
          <button className="btn btn-ghost" onClick={exportCSV}>⬇ Export CSV</button>
          {isAdmin && (
            <button className="btn btn-primary" onClick={handleAdd}>+ Add Transaction</button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="card filters-bar">
        <input
          className="input filter-search"
          placeholder="🔍 Search transactions..."
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
        />
        <select className="input" value={filters.type} onChange={(e) => handleFilterChange('type', e.target.value)}>
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select className="input" value={filters.category} onChange={(e) => handleFilterChange('category', e.target.value)}>
          <option value="all">All Categories</option>
          {allCategories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="input" value={filters.sortBy} onChange={(e) => handleFilterChange('sortBy', e.target.value)}>
          <option value="date">Sort: Date</option>
          <option value="amount">Sort: Amount</option>
        </select>
        <select className="input" value={filters.order} onChange={(e) => handleFilterChange('order', e.target.value)}>
          <option value="desc">↓ Desc</option>
          <option value="asc">↑ Asc</option>
        </select>
      </div>

      {/* Table */}
      <div className="card table-card">
        {loading ? (
          <div className="table-loading"><div className="spinner" /></div>
        ) : transactions.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">🔍</div>
            <h3>No transactions found</h3>
            <p>Try adjusting your filters</p>
          </div>
        ) : (
          <div className="tx-table-wrap">
            <table className="tx-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Transaction</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Amount</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td className="mono tx-date">{format(new Date(tx.date), 'dd MMM yyyy')}</td>
                    <td>
                      <div className="tx-title">{tx.title}</div>
                      {tx.note && <div className="tx-note">{tx.note}</div>}
                    </td>
                    <td>
                      <span className="cat-badge" style={{
                        background: `${CATEGORY_COLORS[tx.category]}22`,
                        color: CATEGORY_COLORS[tx.category]
                      }}>
                        {tx.category}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${tx.type}`}>{tx.type}</span>
                    </td>
                    <td className={`mono tx-amt ${tx.type}`}>
                      {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                    </td>
                    {isAdmin && (
                      <td>
                        <div className="row-actions">
                          <button className="icon-btn edit" onClick={() => handleEdit(tx)}>✏</button>
                          <button className="icon-btn delete" onClick={() => handleDelete(tx._id)}>✕</button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Role notice for viewers */}
      {!isAdmin && (
        <div className="role-notice">
          <span>👁 Viewing as Viewer — switch to Admin to add or edit transactions</span>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <TransactionModal
          initial={editing}
          onSave={handleSave}
          onClose={handleClose}
        />
      )}
    </div>
  );
}

function TransactionModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    amount: initial?.amount || '',
    type: initial?.type || 'expense',
    category: initial?.category || 'Food',
    date: initial?.date ? format(new Date(initial.date), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
    note: initial?.note || '',
  });
  const [saving, setSaving] = useState(false);

  const cats = CATEGORIES[form.type] || [];

  const handleChange = (k, v) => {
    setForm((f) => ({
      ...f,
      [k]: v,
      ...(k === 'type' ? { category: CATEGORIES[v][0] } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.amount) return;
    setSaving(true);
    await onSave({ ...form, amount: parseFloat(form.amount) });
    setSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{initial ? 'Edit Transaction' : 'New Transaction'}</h2>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label className="label">Title *</label>
            <input className="input" required value={form.title} onChange={(e) => handleChange('title', e.target.value)} placeholder="e.g. Monthly Salary" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="label">Type *</label>
              <select className="input" value={form.type} onChange={(e) => handleChange('type', e.target.value)}>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div className="form-group">
              <label className="label">Amount (₹) *</label>
              <input className="input" type="number" min="1" required value={form.amount} onChange={(e) => handleChange('amount', e.target.value)} placeholder="0.00" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="label">Category</label>
              <select className="input" value={form.category} onChange={(e) => handleChange('category', e.target.value)}>
                {cats.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="label">Date</label>
              <input className="input" type="date" value={form.date} onChange={(e) => handleChange('date', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="label">Note (optional)</label>
            <input className="input" value={form.note} onChange={(e) => handleChange('note', e.target.value)} placeholder="Any additional notes" />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <span className="spinner" style={{ width: 16, height: 16 }} /> : (initial ? 'Update' : 'Add Transaction')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}