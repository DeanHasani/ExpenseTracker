const express = require('express');
const router = express.Router();
const Category = require('../models/Category');

// GET all categories
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });
    return res.status(200).json({ ok: true, data: categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return res.status(500).json({ ok: false, error: 'Failed to fetch categories' });
  }
});

// GET single one category
router.get('/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({ ok: false, error: 'Category not found' });
    }
    
    return res.status(200).json({ ok: true, data: category });
  } catch (error) {
    console.error('Error fetching category:', error);
    return res.status(500).json({ ok: false, error: 'Failed to fetch category' });
  }
});

// POST create new category
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    
    if (!name || !name.trim()) {
      return res.status(400).json({ ok: false, error: 'Category name is required' });
    }
    
    const category = new Category({ name: name.trim() });
    await category.save();
    
    return res.status(201).json({ ok: true, data: category });
  } catch (error) {
    console.error('Error creating category:', error);
    return res.status(500).json({ ok: false, error: 'Failed to create category' });
  }
});

// DELETE category
router.delete('/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({ ok: false, error: 'Category not found' });
    }
    
    // Check if category has expenses
    const Expense = require('../models/Expense');
    const expenseCount = await Expense.countDocuments({ categoryId: req.params.id });
    
    if (expenseCount > 0) {
      return res.status(400).json({ 
        ok: false, 
        error: `Cannot delete category. It has ${expenseCount} expense(s) associated with it. Please delete the expenses first.` 
      });
    }
    
    await Category.findByIdAndDelete(req.params.id);
    
    return res.status(200).json({ ok: true, data: category });
  } catch (error) {
    console.error('Error deleting category:', error);
    return res.status(500).json({ ok: false, error: 'Failed to delete category' });
  }
});

module.exports = router;