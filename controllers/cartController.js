const db = require('../models/db');

async function getCart(req, res) {
  const userId = req.session.user.id;
  try {
    const [rows] = await db.query(
      `SELECT cart.id, cart.qty, products.id as product_id, products.name, products.price, products.image
       FROM cart JOIN products ON cart.product_id = products.id
       WHERE cart.user_id = ?`,
      [userId]
    );
    const total = rows.reduce((sum, item) => sum + item.price * item.qty, 0);
    res.json({ success: true, cart: rows, total });
  } catch (err) {
    console.error('Get cart error:', err);
    res.json({ success: false, message: 'Failed to fetch cart.' });
  }
}

async function addToCart(req, res) {
  const userId = req.session.user.id;
  const { product_id, qty = 1 } = req.body;
  try {
    const [existing] = await db.query(
      'SELECT id, qty FROM cart WHERE user_id = ? AND product_id = ?',
      [userId, product_id]
    );
    if (existing.length > 0) {
      await db.query('UPDATE cart SET qty = qty + ? WHERE id = ?', [qty, existing[0].id]);
    } else {
      await db.query('INSERT INTO cart (user_id, product_id, qty) VALUES (?, ?, ?)', [userId, product_id, qty]);
    }
    res.json({ success: true, message: 'Added to cart.' });
  } catch (err) {
    console.error('Add to cart error:', err);
    res.json({ success: false, message: 'Failed to add to cart.' });
  }
}

async function updateCart(req, res) {
  const { cart_id, qty } = req.body;
  const userId = req.session.user.id;
  try {
    if (qty < 1) {
      await db.query('DELETE FROM cart WHERE id = ? AND user_id = ?', [cart_id, userId]);
      return res.json({ success: true, message: 'Item removed.' });
    }
    await db.query('UPDATE cart SET qty = ? WHERE id = ? AND user_id = ?', [qty, cart_id, userId]);
    res.json({ success: true, message: 'Cart updated.' });
  } catch (err) {
    res.json({ success: false, message: 'Failed to update cart.' });
  }
}

async function removeFromCart(req, res) {
  const userId = req.session.user.id;
  const cartId = req.params.id;
  try {
    await db.query('DELETE FROM cart WHERE id = ? AND user_id = ?', [cartId, userId]);
    res.json({ success: true, message: 'Item removed from cart.' });
  } catch (err) {
    res.json({ success: false, message: 'Failed to remove item.' });
  }
}

async function clearCart(userId) {
  await db.query('DELETE FROM cart WHERE user_id = ?', [userId]);
}

module.exports = { getCart, addToCart, updateCart, removeFromCart, clearCart };
