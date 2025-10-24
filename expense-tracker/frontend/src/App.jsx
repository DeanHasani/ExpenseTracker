      import React, { useState, useEffect } from 'react';
      import { categoryAPI, expenseAPI } from './services/api';
      import './App.css';

      function App() {
      const [categories, setCategories] = useState([]);
      const [expenses, setExpenses] = useState([]);
      const [newCategory, setNewCategory] = useState('');
      const [newExpense, setNewExpense] = useState({
      categoryId: '',
      amount: '',
      description: ''
      });
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState(null);
      const [totalStats, setTotalStats] = useState(null);

      // Fetch categories and expenses on mount
      useEffect(() => {
      fetchData();
      }, []);

      const fetchData = async () => {
      try {
      setLoading(true);
      const [categoriesRes, expensesRes, statsRes] = await Promise.all([
      categoryAPI.getAll(),
      expenseAPI.getAll(),
      expenseAPI.getTotal()
      ]);

      if (categoriesRes.data.ok) {
      setCategories(categoriesRes.data.data);
      }

      if (expensesRes.data.ok) {
      setExpenses(expensesRes.data.data);
      }

      if (statsRes.data.ok) {
      setTotalStats(statsRes.data.data);
      }

      setError(null);
      } catch (err) {
      setError('Failed to fetch data. Make sure the backend is running.');
      console.error('Error fetching data:', err);
      } finally {
      setLoading(false);
      }
      };

      const handleAddCategory = async (e) => {
      e.preventDefault();
      if (!newCategory.trim()) return;

      try {
      const response = await categoryAPI.create(newCategory.trim());
      if (response.data.ok) {
      setCategories([...categories, response.data.data]);
      setNewCategory('');
      }
      } catch (err) {
      alert('Failed to create category');
      console.error('Error creating category:', err);
      }
      };
      const handleDeleteCategory = async (categoryId) => {
      // Check if category has expenses
      const categoryExpenses = expenses.filter(exp =>
      exp.categoryId._id === categoryId || exp.categoryId === categoryId
      );

      if (categoryExpenses.length > 0) {
      alert(`Cannot delete this category. It has ${categoryExpenses.length} expense(s). Please delete the expenses first.`);
      return;
      }

      if (!window.confirm('Are you sure you want to delete this category?')) return;

      try {
      const response = await categoryAPI.delete(categoryId);
      if (response.data.ok) {
      setCategories(categories.filter(cat => cat._id !== categoryId));
      }
      } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete category');
      console.error('Error deleting category:', err);
      }
      };
      const handleAddExpense = async (e) => {
      e.preventDefault();

      if (!newExpense.categoryId || !newExpense.amount || !newExpense.description) {
      alert('Please fill all fields');
      return;
      }

      const amount = parseFloat(newExpense.amount);
      if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount');
      return;
      }

      try {
      const response = await expenseAPI.create({
      categoryId: newExpense.categoryId,
      amount: amount,
      description: newExpense.description.trim()
      });

      if (response.data.ok) {
      setExpenses([response.data.data, ...expenses]);
      setNewExpense({ categoryId: '', amount: '', description: '' });

      // Refresh stats
      const statsRes = await expenseAPI.getTotal();
      if (statsRes.data.ok) {
        setTotalStats(statsRes.data.data);

        // Show alert if over budget
        if (statsRes.data.data.isOverBudget) {
          alert(`⚠️ Budget exceeded! Total: $${statsRes.data.data.total.toFixed(2)}`);
        }
      }
      }
      } catch (err) {
      alert('Failed to create expense');
      console.error('Error creating expense:', err);
      }
      };

      const handleDeleteExpense = async (id) => {
      if (!window.confirm('Are you sure you want to delete this expense?')) return;

      try {
      const response = await expenseAPI.delete(id);
      if (response.data.ok) {
      setExpenses(expenses.filter(exp => exp._id !== id));

      // Refresh stats
      const statsRes = await expenseAPI.getTotal();
      if (statsRes.data.ok) {
        setTotalStats(statsRes.data.data);
      }
      }
      } catch (err) {
      alert('Failed to delete expense');
      console.error('Error deleting expense:', err);
      }
      };

      const getCategoryName = (categoryId) => {
      const category = categories.find(cat => cat._id === categoryId);
      return category ? category.name : 'Unknown';
      };

      const getTotalByCategory = (categoryId) => {
      return expenses
      .filter(exp => exp.categoryId._id === categoryId || exp.categoryId === categoryId)
      .reduce((sum, exp) => sum + exp.amount, 0);
      };

      if (loading) {
      return (
      <div className="loading-container">
      <div className="spinner"></div>
      <p>Loading...</p>
      </div>
      );
      }

      if (error) {
      return (
      <div className="error-container">
      <h2>⚠️ Error</h2>
      <p>{error}</p>
      <button onClick={fetchData}>Retry</button>
      </div>
      );
      }

      return (
      <div className="App">
      <div className="container">
      <header className="header">
        <h1>Expense Tracker</h1>
        <p>Track your spending across categories</p>
      </header>

      {totalStats && totalStats.isOverBudget && (
        <div className="budget-alert">
          <h3>⚠️ Budget Exceeded! ⚠️</h3>
          <p>
            Total expenses (${totalStats.total.toFixed(2)}) exceed budget limit of $
            {totalStats.budgetLimit.toFixed(2)}
          </p>
          <p className="email-note">📧 Email notification sent</p>
        </div>
      )}

      {totalStats && (
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Spending</h3>
            <p className="stat-value">${totalStats.total.toFixed(2)}</p>
          </div>
          <div className="stat-card">
            <h3>Budget Status</h3>
            <p className={`stat-value ${totalStats.isOverBudget ? 'over-budget' : 'under-budget'}`}>
              {((totalStats.total / totalStats.budgetLimit) * 100).toFixed(0)}%
            </p>
          </div>
          <div className="stat-card">
            <h3>Total Expenses</h3>
            <p className="stat-value">{totalStats.count}</p>
          </div>
        </div>
      )}

      <div className="main-grid">
        <div className="card">
          <h2>Add Category</h2>
          <form onSubmit={handleAddCategory}>
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Category name (e.g., Food)"
              className="input"
            />
            <button type="submit" className="btn btn-primary">
              + Add Category
            </button>
          </form>

          <div className="categories-list">
            <h3>Categories ({categories.length})</h3>
            {categories.map(cat => (
              <div key={cat._id} className="category-item">
                <span>{cat.name}</span>
                <span className="category-total">
                  ${getTotalByCategory(cat._id).toFixed(2)}
                </span>
                <button
                  onClick={() => handleDeleteCategory(cat._id)}
                  className="btn-delete-category"
                  title="Delete category"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h2>Add Expense</h2>
          <form onSubmit={handleAddExpense}>
            <select
              value={newExpense.categoryId}
              onChange={(e) => setNewExpense({ ...newExpense, categoryId: e.target.value })}
              className="input"
            >
              <option value="">Select Category</option>
              {categories.map(cat => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              step="0.01"
              value={newExpense.amount}
              onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
              placeholder="Amount (e.g., 25.50)"
              className="input"
            />

            <input
              type="text"
              value={newExpense.description}
              onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
              placeholder="Description"
              className="input"
            />

            <button type="submit" className="btn btn-secondary">
              + Add Expense
            </button>
          </form>
        </div>
      </div>

      <div className="card expenses-card">
        <h2>All Expenses ({expenses.length})</h2>
        <div className="expenses-list">
          {expenses.length === 0 ? (
            <p className="empty-state">No expenses yet. Add your first expense above!</p>
          ) : (
            expenses.map(exp => (
              <div key={exp._id} className="expense-item">
                <div className="expense-info">
                  <div className="expense-header">
                    <span className="expense-category">
                      {exp.categoryId?.name || getCategoryName(exp.categoryId)}
                    </span>
                    <span className="expense-amount">${exp.amount.toFixed(2)}</span>
                  </div>
                  <p className="expense-description">{exp.description}</p>
                  <p className="expense-date">
                    {new Date(exp.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteExpense(exp._id)}
                  className="btn-delete"
                  title="Delete expense"
                >
                  🗑️
                </button>
              </div>
            ))
          )}
        </div>
      </div>
      </div>
      </div>
      );
      }

      export default App;