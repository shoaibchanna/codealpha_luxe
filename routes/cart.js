const express = require('express');
const router = express.Router();
const { getCart, addToCart, updateCart, removeFromCart } = require('../controllers/cartController');
const { isLoggedIn } = require('../middleware/authMiddleware');

router.get('/', isLoggedIn, getCart);
router.post('/add', isLoggedIn, addToCart);
router.put('/update', isLoggedIn, updateCart);
router.delete('/:id', isLoggedIn, removeFromCart);

module.exports = router;
