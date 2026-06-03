const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { getAllProducts, getProduct, addProduct, updateProduct, deleteProduct, getCategories } = require('../controllers/productController');
const { isAdmin } = require('../middleware/adminMiddleware');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.get('/', getAllProducts);
router.get('/categories', getCategories);
router.get('/:id', getProduct);
router.post('/', isAdmin, upload.single('image'), addProduct);
router.put('/:id', isAdmin, upload.single('image'), updateProduct);
router.delete('/:id', isAdmin, deleteProduct);

module.exports = router;
