import asyncHandler from 'express-async-handler';
import Category from '../models/Category.js';

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({}).sort({ name: 1 }).lean();
  res.json(categories);
});

export const getCategoryById = asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (cat) res.json(cat);
  else {
    res.status(404);
    throw new Error('Category not found');
  }
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json(category);
});

export const updateCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) {
    res.status(404);
    throw new Error('Category not found');
  }
  Object.assign(cat, req.body);
  res.json(await cat.save());
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) {
    res.status(404);
    throw new Error('Category not found');
  }
  await cat.deleteOne();
  res.json({ message: 'Category removed' });
});
