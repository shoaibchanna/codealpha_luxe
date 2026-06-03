const db = require('../models/db');
const bcrypt = require('bcryptjs');

async function register(req, res) {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.json({ success: false, message: 'All fields are required.' });

  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0)
      return res.json({ success: false, message: 'Email already registered.' });

    const hashed = await bcrypt.hash(password, 10);
    await db.query('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, "user")', [name, email, hashed]);
    res.json({ success: true, message: 'Account created! Please login.' });
  } catch (err) {
    console.error('Register error:', err);
    res.json({ success: false, message: 'Server error. Try again.' });
  }
}

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password)
    return res.json({ success: false, message: 'Email and password required.' });

  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0)
      return res.json({ success: false, message: 'Invalid email or password.' });

    const user = rows[0];

    // Support plain-text password for legacy admin AND bcrypt for new users
    let valid = false;
    if (user.password === password) {
      valid = true; // plain-text legacy (admin seeded as '123')
    } else {
      valid = await bcrypt.compare(password, user.password);
    }

    if (!valid)
      return res.json({ success: false, message: 'Invalid email or password.' });

    req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
    res.json({ success: true, user: req.session.user });
  } catch (err) {
    console.error('Login error:', err);
    res.json({ success: false, message: 'Server error. Try again.' });
  }
}

function logout(req, res) {
  req.session.destroy(() => {
    res.json({ success: true, message: 'Logged out.' });
  });
}

function getSession(req, res) {
  if (req.session && req.session.user) {
    res.json({ loggedIn: true, user: req.session.user });
  } else {
    res.json({ loggedIn: false });
  }
}

module.exports = { register, login, logout, getSession };
