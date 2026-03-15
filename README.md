# ShopSphere PK - E-commerce Store

A full-stack e-commerce application with MySQL database, Node.js/Express backend, and React frontend.

## Features

- **Customer Features:**
  - Browse products
  - User registration and login
  - Shopping cart
  - Place orders
  - View order history
  - Multiple payment methods (Cash on Delivery, Credit Card, Debit Card, Bank Transfer, Easypaisa, JazzCash)

- **Admin Features:**
  - Admin login
  - Product management (Create, Read, Update, Delete)
  - View all orders
  - Order management

## Prerequisites

- Node.js (v14 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

## Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd e-commerce-store
   ```

2. **Install backend dependencies:**
   ```bash
   npm install
   ```

3. **Install frontend dependencies:**
   ```bash
   cd client
   npm install
   cd ..
   ```

   Or install all at once:
   ```bash
   npm run install-all
   ```

4. **Set up the database:**
   - Make sure MySQL is running
   - Run the SQL script provided in your database setup to create the database and tables
   - The database name should be `shopsphere_pk`

5. **Configure environment variables:**
   - Create a `.env` file in the root directory:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=shopsphere_pk
   PORT=5000
   JWT_SECRET=your-secret-key-change-in-production
   ```

## Running the Application

1. **Start the backend server:**
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

2. **Start the frontend (in a new terminal):**
   ```bash
   npm run client
   ```

3. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Default Admin Credentials

Based on your database setup:
- Email: `admin@pakcloth.pk`
- Password: `Admin@123`

Or:
- Email: `manager@pakcloth.pk`
- Password: `Manager@123`

## Default Customer Accounts

You can use these test accounts or register new ones:
- Email: `ali.khan@gmail.com`
- Password: `Ali@123`

## Project Structure

```
e-commerce-store/
├── server.js              # Express backend server
├── package.json           # Backend dependencies
├── .env                   # Environment variables (create this)
├── client/                # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API service
│   │   ├── utils/         # Utilities (Auth context)
│   │   └── App.js         # Main app component
│   └── package.json       # Frontend dependencies
└── README.md
```

## API Endpoints

### Customer Endpoints
- `POST /api/customers/register` - Register new customer
- `POST /api/customers/login` - Customer login
- `GET /api/customers/profile` - Get customer profile (authenticated)

### Product Endpoints
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product

### Order Endpoints
- `GET /api/orders` - Get customer orders (authenticated)
- `GET /api/orders/:id` - Get order details (authenticated)
- `POST /api/orders` - Place new order (authenticated)

### Admin Endpoints
- `POST /api/admin/login` - Admin login
- `GET /api/admin/products` - Get all products (admin)
- `POST /api/admin/products` - Create product (admin)
- `PUT /api/admin/products/:id` - Update product (admin)
- `DELETE /api/admin/products/:id` - Delete product (admin)
- `GET /api/admin/orders` - Get all orders (admin)

## Technologies Used

- **Backend:**
  - Node.js
  - Express.js
  - MySQL2
  - bcryptjs (password hashing)
  - jsonwebtoken (JWT authentication)

- **Frontend:**
  - React
  - React Router
  - Axios
  - CSS3

## Notes

- The application uses JWT tokens for authentication
- Passwords are hashed using bcrypt
- The shopping cart is stored in localStorage
- Make sure to update the `.env` file with your MySQL credentials
- For production, change the JWT_SECRET to a strong, random string

## Troubleshooting

1. **Database connection error:**
   - Check MySQL is running
   - Verify database credentials in `.env`
   - Ensure database `shopsphere_pk` exists

2. **Port already in use:**
   - Change PORT in `.env` file
   - Or stop the process using the port

3. **Module not found errors:**
   - Run `npm install` in both root and client directories
