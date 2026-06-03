const db = require('../models/db');
const { clearCart } = require('./cartController');

async function placeOrder(req, res) {
  const userId = req.session.user.id;
  try {
    // Get cart items
    const [cartItems] = await db.query(
      `SELECT cart.qty, products.id as product_id, products.price, products.stock
       FROM cart JOIN products ON cart.product_id = products.id
       WHERE cart.user_id = ?`,
      [userId]
    );
    if (cartItems.length === 0)
      return res.json({ success: false, message: 'Your cart is empty.' });

    const total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

    // Create order
    const [orderResult] = await db.query(
      'INSERT INTO orders (user_id, total, status) VALUES (?, ?, "pending")',
      [userId, total]
    );
    const orderId = orderResult.insertId;

    // Insert order items
    for (const item of cartItems) {
      await db.query(
        'INSERT INTO order_items (order_id, product_id, qty, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.qty, item.price]
      );
      // Decrement stock
      await db.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.qty, item.product_id]);
    }

    // Clear cart
    await clearCart(userId);

    res.json({ success: true, message: 'Order placed successfully!', orderId });
  } catch (err) {
    console.error('Place order error:', err);
    res.json({ success: false, message: 'Failed to place order.' });
  }
}

async function getUserOrders(req, res) {
  const userId = req.session.user.id;
  try {
    const [orders] = await db.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    for (const order of orders) {
      const [items] = await db.query(
        `SELECT order_items.*, products.name, products.image
         FROM order_items JOIN products ON order_items.product_id = products.id
         WHERE order_items.order_id = ?`,
        [order.id]
      );
      order.items = items;
    }
    res.json({ success: true, orders });
  } catch (err) {
    console.error('Get orders error:', err);
    res.json({ success: false, message: 'Failed to fetch orders.' });
  }
}

module.exports = { placeOrder, getUserOrders };
