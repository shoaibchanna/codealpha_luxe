const db = require('../models/db');

async function getAllProducts(req, res) {
  try {
    const { search, category, sort } = req.query;
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (name LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (sort === 'price_asc') sql += ' ORDER BY price ASC';
    else if (sort === 'price_desc') sql += ' ORDER BY price DESC';
    else sql += ' ORDER BY id DESC';

    const [rows] = await db.query(sql, params);
    res.json({ success: true, products: rows });
  } catch (err) {
    console.error('Get products error:', err);
    res.json({ success: false, message: 'Failed to fetch products.' });
  }
}

async function getProduct(req, res) {
  try {
    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.json({ success: false, message: 'Product not found.' });
    res.json({ success: true, product: rows[0] });
  } catch (err) {
    res.json({ success: false, message: 'Error fetching product.' });
  }
}

async function addProduct(req, res) {
  const { name, price, description, category, stock } = req.body;
  const image = req.file ? '/uploads/' + req.file.filename : '/uploads/default.png';
  if (!name || !price) return res.json({ success: false, message: 'Name and price are required.' });
  try {
    await db.query(
      'INSERT INTO products (name, price, image, description, category, stock) VALUES (?, ?, ?, ?, ?, ?)',
      [name, price, image, description || '', category || 'General', stock || 100]
    );
    res.json({ success: true, message: 'Product added successfully.' });
  } catch (err) {
    console.error('Add product error:', err);
    res.json({ success: false, message: 'Failed to add product.' });
  }
}

async function updateProduct(req, res) {
  const { name, price, description, category, stock } = req.body;
  const id = req.params.id;
  try {
    let sql, params;
    if (req.file) {
      const image = '/uploads/' + req.file.filename;
      sql = 'UPDATE products SET name=?, price=?, image=?, description=?, category=?, stock=? WHERE id=?';
      params = [name, price, image, description, category, stock, id];
    } else {
      sql = 'UPDATE products SET name=?, price=?, description=?, category=?, stock=? WHERE id=?';
      params = [name, price, description, category, stock, id];
    }
    await db.query(sql, params);
    res.json({ success: true, message: 'Product updated.' });
  } catch (err) {
    console.error('Update product error:', err);
    res.json({ success: false, message: 'Failed to update product.' });
  }
}

async function deleteProduct(req, res) {
  try {
    await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Product deleted.' });
  } catch (err) {
    res.json({ success: false, message: 'Failed to delete product.' });
  }
}

async function getCategories(req, res) {
  try {
    const [rows] = await db.query('SELECT DISTINCT category FROM products WHERE category IS NOT NULL');
    res.json({ success: true, categories: rows.map(r => r.category) });
  } catch (err) {
    res.json({ success: false, categories: [] });
  }
}

module.exports = { getAllProducts, getProduct, addProduct, updateProduct, deleteProduct, getCategories };
