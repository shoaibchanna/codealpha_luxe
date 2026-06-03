const express = require('express');
const router = express.Router();
const { getDashboard, getAllOrders, updateOrderStatus, getAllUsers } = require('../controllers/adminController');
const { isAdmin } = require('../middleware/adminMiddleware');

router.get('/dashboard', isAdmin, getDashboard);
router.get('/orders', isAdmin, getAllOrders);
router.put('/orders/:id/status', isAdmin, updateOrderStatus);
router.get('/users', isAdmin, getAllUsers);

module.exports = router;
