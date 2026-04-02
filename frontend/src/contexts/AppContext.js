import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';
import { mockTransactions } from '../data/mockData';

const AppContext = createContext();

const initialState = {
  role: localStorage.getItem('role') || 'viewer',
  transactions: [],
  summary: null,
  loading: false,
  error: null,
  filters: { type: 'all', category: 'all', search: '', sortBy: 'date', order: 'desc' },
  darkMode: localStorage.getItem('darkMode') === 'true',
  backendOnline: false,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_ROLE':
      localStorage.setItem('role', action.payload);
      return { ...state, role: action.payload };
    case 'SET_TRANSACTIONS':
      return { ...state, transactions: action.payload };
    case 'SET_SUMMARY':
      return { ...state, summary: action.payload };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case 'TOGGLE_DARK':
      localStorage.setItem('darkMode', !state.darkMode);
      return { ...state, darkMode: !state.darkMode };
    case 'SET_BACKEND':
      return { ...state, backendOnline: action.payload };
    case 'ADD_TRANSACTION':
      return { ...state, transactions: [action.payload, ...state.transactions] };
    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map((t) => t._id === action.payload._id ? action.payload : t),
      };
    case 'DELETE_TRANSACTION':
      return { ...state, transactions: state.transactions.filter((t) => t._id !== action.payload) };
    default:
      return state;
  }
}

const API = axios.create({ baseURL: '/api' });

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Check backend connectivity
  useEffect(() => {
    API.get('/health')
      .then(() => dispatch({ type: 'SET_BACKEND', payload: true }))
      .catch(() => dispatch({ type: 'SET_BACKEND', payload: false }));
  }, []);

  // Apply dark mode class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.darkMode);
  }, [state.darkMode]);

  const fetchTransactions = async (filters = state.filters) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      if (state.backendOnline) {
        const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v && v !== 'all'));
        const res = await API.get('/transactions', { params });
        dispatch({ type: 'SET_TRANSACTIONS', payload: res.data.data });
      } else {
        // Filter mock data client-side
        let data = [...mockTransactions];
        if (filters.type !== 'all') data = data.filter((t) => t.type === filters.type);
        if (filters.category !== 'all') data = data.filter((t) => t.category === filters.category);
        if (filters.search) data = data.filter((t) => t.title.toLowerCase().includes(filters.search.toLowerCase()));
        data.sort((a, b) => {
          if (filters.sortBy === 'amount') return filters.order === 'asc' ? a.amount - b.amount : b.amount - a.amount;
          return filters.order === 'asc' ? new Date(a.date) - new Date(b.date) : new Date(b.date) - new Date(a.date);
        });
        dispatch({ type: 'SET_TRANSACTIONS', payload: data });
      }
    } catch {
      dispatch({ type: 'SET_TRANSACTIONS', payload: mockTransactions });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const fetchSummary = async () => {
    try {
      if (state.backendOnline) {
        const res = await API.get('/transactions/summary');
        dispatch({ type: 'SET_SUMMARY', payload: res.data.data });
      } else {
        // Compute from mock data
        const allData = mockTransactions;
        const income = allData.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const expense = allData.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

        const catMap = {};
        allData.filter((t) => t.type === 'expense').forEach((t) => {
          catMap[t.category] = (catMap[t.category] || 0) + t.amount;
        });
        const categoryBreakdown = Object.entries(catMap)
          .map(([_id, total]) => ({ _id, total }))
          .sort((a, b) => b.total - a.total);

        const monthMap = {};
        allData.forEach((t) => {
          const d = new Date(t.date);
          const key = `${d.getFullYear()}-${d.getMonth() + 1}-${t.type}`;
          monthMap[key] = (monthMap[key] || 0) + t.amount;
        });
        const monthlyTrend = Object.entries(monthMap).map(([key, total]) => {
          const [year, month, type] = key.split('-');
          return { _id: { year: +year, month: +month, type }, total };
        });

        dispatch({ type: 'SET_SUMMARY', payload: { totalBalance: income - expense, totalIncome: income, totalExpense: expense, categoryBreakdown, monthlyTrend } });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addTransaction = async (data) => {
    if (state.backendOnline) {
      const res = await API.post('/transactions', data);
      dispatch({ type: 'ADD_TRANSACTION', payload: res.data.data });
    } else {
      const newT = { ...data, _id: Date.now().toString(), date: data.date || new Date().toISOString() };
      dispatch({ type: 'ADD_TRANSACTION', payload: newT });
    }
    await fetchSummary();
  };

  const updateTransaction = async (id, data) => {
    if (state.backendOnline) {
      const res = await API.put(`/transactions/${id}`, data);
      dispatch({ type: 'UPDATE_TRANSACTION', payload: res.data.data });
    } else {
      dispatch({ type: 'UPDATE_TRANSACTION', payload: { ...data, _id: id } });
    }
    await fetchSummary();
  };

  const deleteTransaction = async (id) => {
    if (state.backendOnline) await API.delete(`/transactions/${id}`);
    dispatch({ type: 'DELETE_TRANSACTION', payload: id });
    await fetchSummary();
  };

  useEffect(() => {
    fetchTransactions();
    fetchSummary();
    // eslint-disable-next-line
  }, [state.backendOnline]);

  return (
    <AppContext.Provider value={{ state, dispatch, fetchTransactions, fetchSummary, addTransaction, updateTransaction, deleteTransaction }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);