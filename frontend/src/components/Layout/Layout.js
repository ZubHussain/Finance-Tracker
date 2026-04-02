import React from 'react';
import { useApp } from '../../contexts/AppContext';
import './Layout.css';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: '⬡' },
  { id: 'transactions', label: 'Transactions', icon: '⇅' },
  { id: 'insights', label: 'Insights', icon: '◎' },
];

export default function Layout({ activePage, setActivePage, children }) {
  const { state, dispatch } = useApp();

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="logo-mark">◈</span>
          <span className="logo-text">FinTrack</span>
        </div>

        <nav className="sidebar-nav">
          {NAV.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? 'active' : ''}`}
              onClick={() => setActivePage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          {/* Dark Mode Toggle */}
          <button className="toggle-btn" onClick={() => dispatch({ type: 'TOGGLE_DARK' })}>
            <span>{state.darkMode ? '☀' : '◑'}</span>
            <span>{state.darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          {/* Role Switcher */}
          <div className="role-switcher">
            <label className="label">Active Role</label>
            <select
              className="input"
              value={state.role}
              onChange={(e) => dispatch({ type: 'SET_ROLE', payload: e.target.value })}
            >
              <option value="viewer">👁 Viewer</option>
              <option value="admin">⚡ Admin</option>
            </select>
          </div>

          {/* Backend status */}
          <div className={`backend-status ${state.backendOnline ? 'online' : 'offline'}`}>
            <span className="status-dot" />
            <span>{state.backendOnline ? 'Live API' : 'Mock Data'}</span>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="main-content">
        {/* Mobile header */}
        <header className="mobile-header">
          <span className="logo-text">◈ FinTrack</span>
          <div className="mobile-nav">
            {NAV.map((item) => (
              <button
                key={item.id}
                className={`mobile-nav-item ${activePage === item.id ? 'active' : ''}`}
                onClick={() => setActivePage(item.id)}
              >
                {item.icon}
              </button>
            ))}
            <button onClick={() => dispatch({ type: 'TOGGLE_DARK' })}>{state.darkMode ? '☀' : '◑'}</button>
          </div>
        </header>

        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}