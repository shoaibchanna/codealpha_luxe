const express = require('express');
const router = express.Router();
const { placeOrder, getUserOrders } = require('../controllers/orderController');
const { isLoggedIn } = require('../middleware/authMiddleware');

router.post('/place', isLoggedIn, placeOrder);
router.get('/my', isLoggedIn, getUserOrders);

module.exports = router;
