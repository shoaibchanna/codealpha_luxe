# LUXE — E-Commerce Platform

A full-stack single-vendor e-commerce web application built with Node.js, Express, and MySQL.

---

## 📁 Project Structure
```
LUXE/
├── app.js                  # Express server entry point
├── models/db.js            # MySQL connection
├── routes/                 # API route definitions
│   ├── auth.js
│   ├── cart.js
│   ├── products.js
│   ├── orders.js
│   └── admin.js
├── controllers/            # Business logic
│   ├── authController.js
│   ├── cartController.js
│   ├── productController.js
│   ├── orderController.js
│   └── adminController.js
├── middleware/
│   ├── authMiddleware.js   # Session-based auth check
│   └── adminMiddleware.js  # Admin role check
├── views/                  # HTML pages
│   ├── index.html          # Storefront
│   ├── login.html
│   ├── register.html
│   ├── cart.html
│   ├── orders.html
│   └── admin.html
└── public/
    ├── css/style.css       # Dark LUXE theme
    ├── js/script.js        # Shared utilities
    └── uploads/            # Product images
```

## 🌐 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/session | Check session |

### Products
| Method | Route | Auth |
|--------|-------|------|
| GET | /api/products | Public |
| GET | /api/products/:id | Public |
| POST | /api/products | Admin |
| PUT | /api/products/:id | Admin |
| DELETE | /api/products/:id | Admin |

### Cart
| Method | Route | Auth |
|--------|-------|------|
| GET | /api/cart | User |
| POST | /api/cart/add | User |
| PUT | /api/cart/update | User |
| DELETE | /api/cart/:id | User |

### Orders
| Method | Route | Auth |
|--------|-------|------|
| POST | /api/orders/place | User |
| GET | /api/orders/my | User |

### Admin
| Method | Route | Auth |
|--------|-------|------|
| GET | /api/admin/dashboard | Admin |
| GET | /api/admin/orders | Admin |
| PUT | /api/admin/orders/:id/status | Admin |
| GET | /api/admin/users | Admin |
