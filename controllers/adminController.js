const db = require('../models/db');

async function getDashboard(req, res) {
  try {
    const [[{ totalUsers }]] = await db.query('SELECT COUNT(*) as totalUsers FROM users WHERE role = "user"');
    const [[{ totalProducts }]] = await db.query('SELECT COUNT(*) as totalProducts FROM products');
    const [[{ totalOrders }]] = await db.query('SELECT COUNT(*) as totalOrders FROM orders');
    const [[{ revenue }]] = await db.query('SELECT COALESCE(SUM(total), 0) as revenue FROM orders WHERE status != "cancelled"');
    const [recentOrders] = await db.query(
      `SELECT orders.*, users.name as user_name FROM orders 
       JOIN users ON orders.user_id = users.id 
       ORDER BY created_at DESC LIMIT 5`
    );
    res.json({ success: true, stats: { totalUsers, totalProducts, totalOrders, revenue }, recentOrders });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.json({ success: false, message: 'Failed to load dashboard.' });
  }
}

async function getAllOrders(req, res) {
  try {
    const [orders] = await db.query(
      `SELECT orders.*, users.name as user_name, users.email as user_email
       FROM orders JOIN users ON orders.user_id = users.id
       ORDER BY created_at DESC`
    );
    for (const order of orders) {
      const [items] = await db.query(
        `SELECT order_items.*, products.name FROM order_items
         JOIN products ON order_items.product_id = products.id
         WHERE order_items.order_id = ?`,
        [order.id]
      );
      order.items = items;
    }
    res.json({ success: true, orders });
  } catch (err) {
    res.json({ success: false, message: 'Failed to fetch orders.' });
  }
}

async function updateOrderStatus(req, res) {
  const { status } = req.body;
  const validStatuses = ['pending', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status))
    return res.json({ success: false, message: 'Invalid status.' });
  try {
    await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, message: 'Order status updated.' });
  } catch (err) {
    res.json({ success: false, message: 'Failed to update status.' });
  }
}

async function getAllUsers(req, res) {
  try {
    const [users] = await db.query('SELECT id, name, email, role FROM users ORDER BY id DESC');
    res.json({ success: true, users });
  } catch (err) {
    res.json({ success: false, message: 'Failed to fetch users.' });
  }
}

module.exports = { getDashboard, getAllOrders, updateOrderStatus, getAllUsers };
