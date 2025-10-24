const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const { sendBudgetAlert } = require('../services/emailService');

// Limit set to 1000
const BUDGET_LIMIT = 1000;

// GET all expenses
router.get('/', async (req, res) => {
  try {
    const expenses = await Expense.find()
      .populate('categoryId', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({ ok: true, data: expenses });
  } catch (error) {
    console.error('Error fetching expenses:', error);
    return res.status(500).json({ ok: false, error: 'Failed to fetch expenses' });
  }
});

// GET single expense 
router.get('/:id', async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id).populate('categoryId', 'name');

    if (!expense) {
      return res.status(404).json({ ok: false, error: 'Expense not found' });
    }

    return res.status(200).json({ ok: true, data: expense });
  } catch (error) {
    console.error('Error fetching expense:', error);
    return res.status(500).json({ ok: false, error: 'Failed to fetch expense' });
  }
});

// POST create a new expense
router.post('/', async (req, res) => {
  try {
    const { categoryId, amount, description } = req.body;

    // Validation to fill all fields
    if (!categoryId || !amount || !description) {
      return res.status(400).json({ ok: false, error: 'All fields are required' });
    }

    if (amount <= 0) {
      return res.status(400).json({ ok: false, error: 'Amount must be positive' });
    }

    const expense = new Expense({
      categoryId,
      amount: parseFloat(amount),
      description: description.trim()
    });

    await expense.save();

    // Check total expenses for budget alert
    const expenses = await Expense.find();
    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Send verification email via Brevo
    if (total > BUDGET_LIMIT) {
      try {
        await sendBudgetAlert(total, BUDGET_LIMIT);
        console.log('Budget alert email sent');
      } catch (emailError) {
        console.error('Failed to send budget alert email:', emailError);
        // Don't fail the request if email fails
      }
    }

    const populatedExpense = await Expense.findById(expense._id).populate('categoryId', 'name');

    return res.status(201).json({ ok: true, data: populatedExpense });
  } catch (error) {
    console.error('Error creating expense:', error);
    return res.status(500).json({ ok: false, error: 'Failed to create expense' });
  }
});

// DELETE expense
router.delete('/:id', async (req, res) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);

    if (!expense) {
      return res.status(404).json({ ok: false, error: 'Expense not found' });
    }

    return res.status(200).json({ ok: true, data: expense });
  } catch (error) {
    console.error('Error deleting expense:', error);
    return res.status(500).json({ ok: false, error: 'Failed to delete expense' });
  }
});

// GET total expenses
router.get('/stats/total', async (req, res) => {
  try {
    const expenses = await Expense.find();
    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    return res.status(200).json({
      ok: true,
      data: {
        total,
        count: expenses.length,
        isOverBudget: total > BUDGET_LIMIT,
        budgetLimit: BUDGET_LIMIT
      }
    });
  } catch (error) {
    console.error('Error calculating total:', error);
    return res.status(500).json({ ok: false, error: 'Failed to calculate total' });
  }
});

module.exports = router;