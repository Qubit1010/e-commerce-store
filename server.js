const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("client/build"));

// Database connection
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "shopsphere_pk",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

let pool;

async function initDatabase() {
  try {
    pool = mysql.createPool(dbConfig);
    const connection = await pool.getConnection();
    console.log("✅ Connected to MySQL database:", dbConfig.database);

    // Test query to verify database and tables exist
    await connection.query("SELECT COUNT(*) as count FROM product");
    console.log("✅ Database tables verified");

    connection.release();
  } catch (error) {
    console.error("❌ Database connection error:", error.message);
    console.error("Error code:", error.code);
    if (error.code === "ER_ACCESS_DENIED_ERROR") {
      console.error(
        "⚠️  Access denied! Check your MySQL password in .env file"
      );
    } else if (error.code === "ER_BAD_DB_ERROR") {
      console.error(
        "⚠️  Database not found! Make sure shopsphere_pk database exists"
      );
    } else if (error.code === "ECONNREFUSED") {
      console.error("⚠️  Connection refused! Make sure MySQL is running");
    }
    console.error("\nPlease check:");
    console.error("1. MySQL is running");
    console.error('2. Database "shopsphere_pk" exists');
    console.error("3. .env file has correct DB_PASSWORD");
    console.error("4. You have run the SQL script to create tables\n");
    // Don't exit - let the server start but requests will fail with clear errors
  }
}

// JWT Secret
const JWT_SECRET =
  process.env.JWT_SECRET || "your-secret-key-change-in-production";

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token" });
    }
    req.user = user;
    next();
  });
};

// ==================== CUSTOMER ROUTES ====================

// Customer Registration
app.post("/api/customers/register", async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ error: "Name, email, and password are required" });
    }

    // Check if email already exists
    const [existing] = await pool.execute(
      "SELECT customer_id FROM customer WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: "Email already registered" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert customer
    const [result] = await pool.execute(
      "INSERT INTO customer (name, email, password, phone, address) VALUES (?, ?, ?, ?, ?)",
      [name, email, hashedPassword, phone || null, address || null]
    );

    const token = jwt.sign(
      { id: result.insertId, email, type: "customer" },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Customer registered successfully",
      token,
      customer: {
        customer_id: result.insertId,
        name,
        email,
        phone,
        address,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Server error during registration" });
  }
});

// Customer Login
app.post("/api/customers/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const [customers] = await pool.execute(
      "SELECT customer_id, name, email, password, phone, address FROM customer WHERE email = ?",
      [email]
    );

    if (customers.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const customer = customers[0];
    const validPassword = await bcrypt.compare(password, customer.password);

    if (!validPassword) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: customer.customer_id, email: customer.email, type: "customer" },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      customer: {
        customer_id: customer.customer_id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Server error during login" });
  }
});

// Get Customer Profile
app.get("/api/customers/profile", authenticateToken, async (req, res) => {
  try {
    if (req.user.type !== "customer") {
      return res.status(403).json({ error: "Access denied" });
    }

    const [customers] = await pool.execute(
      "SELECT customer_id, name, email, phone, address FROM customer WHERE customer_id = ?",
      [req.user.id]
    );

    if (customers.length === 0) {
      return res.status(404).json({ error: "Customer not found" });
    }

    res.json(customers[0]);
  } catch (error) {
    console.error("Profile error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// ==================== PRODUCT ROUTES ====================

// Get All Products
app.get("/api/products", async (req, res) => {
  try {
    if (!pool) {
      console.error("❌ Pool is not initialized!");
      return res.status(500).json({
        error: "Database connection not initialized",
        message: "Please restart the server and check database connection",
      });
    }

    console.log("📦 Fetching products from database...");
    const [products] = await pool.execute(
      "SELECT product_id, name, description, price, stock, image_url, created_at FROM product ORDER BY created_at DESC"
    );
    console.log(`✅ Found ${products.length} products`);
    res.json(products);
  } catch (error) {
    console.error("❌ Products error:", error.message);
    console.error("Error code:", error.code);
    console.error("Full error:", error);
    res.status(500).json({
      error: "Server error",
      details: error.message,
      code: error.code,
      sqlMessage: error.sqlMessage || null,
    });
  }
});

// Get Single Product
app.get("/api/products/:id", async (req, res) => {
  try {
    const [products] = await pool.execute(
      "SELECT product_id, name, description, price, stock, image_url, created_at FROM product WHERE product_id = ?",
      [req.params.id]
    );

    if (products.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(products[0]);
  } catch (error) {
    console.error("Product error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// ==================== ORDER ROUTES ====================

// Get Customer Orders
app.get("/api/orders", authenticateToken, async (req, res) => {
  try {
    if (req.user.type !== "customer") {
      return res.status(403).json({ error: "Access denied" });
    }

    const [orders] = await pool.execute(
      `SELECT o.order_id, o.order_date, o.total_amount, o.status,
              p.payment_method, p.payment_status
       FROM \`order\` o
       LEFT JOIN payment p ON o.order_id = p.order_id
       WHERE o.customer_id = ?
       ORDER BY o.order_date DESC`,
      [req.user.id]
    );

    res.json(orders);
  } catch (error) {
    console.error("Orders error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Get Order Details
app.get("/api/orders/:id", authenticateToken, async (req, res) => {
  try {
    if (req.user.type !== "customer") {
      return res.status(403).json({ error: "Access denied" });
    }

    const [orders] = await pool.execute(
      `SELECT o.order_id, o.order_date, o.total_amount, o.status,
              p.payment_method, p.payment_status, p.payment_date
       FROM \`order\` o
       LEFT JOIN payment p ON o.order_id = p.order_id
       WHERE o.order_id = ? AND o.customer_id = ?`,
      [req.params.id, req.user.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    const [items] = await pool.execute(
      `SELECT oi.order_item_id, oi.quantity, oi.subtotal,
              pr.product_id, pr.name, pr.price, pr.image_url
       FROM order_item oi
       JOIN product pr ON oi.product_id = pr.product_id
       WHERE oi.order_id = ?`,
      [req.params.id]
    );

    res.json({
      ...orders[0],
      items,
    });
  } catch (error) {
    console.error("Order details error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Place Order
app.post("/api/orders", authenticateToken, async (req, res) => {
  try {
    if (req.user.type !== "customer") {
      return res.status(403).json({ error: "Access denied" });
    }

    const { items, payment_method } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Order items are required" });
    }

    if (!payment_method) {
      return res.status(400).json({ error: "Payment method is required" });
    }

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Create order
      const [orderResult] = await connection.execute(
        "INSERT INTO `order` (order_date, total_amount, status, customer_id) VALUES (NOW(), 0, ?, ?)",
        ["Pending", req.user.id]
      );

      const orderId = orderResult.insertId;
      let totalAmount = 0;

      // Add order items
      for (const item of items) {
        const { product_id, quantity } = item;

        // Check product availability
        const [products] = await connection.execute(
          "SELECT price, stock FROM product WHERE product_id = ?",
          [product_id]
        );

        if (products.length === 0) {
          throw new Error(`Product ${product_id} not found`);
        }

        const product = products[0];
        if (product.stock < quantity) {
          throw new Error(`Insufficient stock for product ${product_id}`);
        }

        const subtotal = product.price * quantity;
        totalAmount += subtotal;

        await connection.execute(
          "INSERT INTO order_item (quantity, subtotal, order_id, product_id) VALUES (?, ?, ?, ?)",
          [quantity, subtotal, orderId, product_id]
        );
      }

      // Update order total (trigger will also do this, but we'll update it here too)
      await connection.execute(
        "UPDATE `order` SET total_amount = ? WHERE order_id = ?",
        [totalAmount, orderId]
      );

      // Create payment record
      await connection.execute(
        "INSERT INTO payment (payment_method, amount, payment_status, payment_date, order_id) VALUES (?, ?, ?, NOW(), ?)",
        [payment_method, totalAmount, "Pending", orderId]
      );

      await connection.commit();

      res.status(201).json({
        message: "Order placed successfully",
        order_id: orderId,
        total_amount: totalAmount,
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Place order error:", error);
    res
      .status(500)
      .json({ error: error.message || "Server error placing order" });
  }
});

// ==================== ADMIN ROUTES ====================

// Admin Login
app.post("/api/admin/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const [admins] = await pool.execute(
      "SELECT admin_id, name, email, password FROM admin WHERE email = ?",
      [email]
    );

    if (admins.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const admin = admins[0];
    // Check if password is hashed (starts with $2a$ or $2b$) or plain text
    let validPassword = false;
    if (
      admin.password.startsWith("$2a$") ||
      admin.password.startsWith("$2b$")
    ) {
      // Password is hashed, use bcrypt
      validPassword = await bcrypt.compare(password, admin.password);
    } else {
      // Password is plain text (for initial setup)
      validPassword = password === admin.password;
    }

    if (!validPassword) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: admin.admin_id, email: admin.email, type: "admin" },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      admin: {
        admin_id: admin.admin_id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ error: "Server error during login" });
  }
});

// Get All Products (Admin - with admin info)
app.get("/api/admin/products", authenticateToken, async (req, res) => {
  try {
    if (req.user.type !== "admin") {
      return res.status(403).json({ error: "Access denied" });
    }

    const [products] = await pool.execute(
      "SELECT p.*, a.name AS admin_name FROM product p JOIN admin a ON p.admin_id = a.admin_id ORDER BY p.created_at DESC"
    );
    res.json(products);
  } catch (error) {
    console.error("Admin products error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Create Product (Admin)
app.post("/api/admin/products", authenticateToken, async (req, res) => {
  try {
    if (req.user.type !== "admin") {
      return res.status(403).json({ error: "Access denied" });
    }

    const { name, description, price, stock, image_url } = req.body;

    if (!name || !price || stock === undefined) {
      return res
        .status(400)
        .json({ error: "Name, price, and stock are required" });
    }

    const [result] = await pool.execute(
      "INSERT INTO product (name, description, price, stock, image_url, admin_id) VALUES (?, ?, ?, ?, ?, ?)",
      [name, description || null, price, stock, image_url || null, req.user.id]
    );

    res.status(201).json({
      message: "Product created successfully",
      product_id: result.insertId,
    });
  } catch (error) {
    console.error("Create product error:", error);
    res.status(500).json({ error: "Server error creating product" });
  }
});

// Update Product (Admin)
app.put("/api/admin/products/:id", authenticateToken, async (req, res) => {
  try {
    if (req.user.type !== "admin") {
      return res.status(403).json({ error: "Access denied" });
    }

    const { name, description, price, stock, image_url } = req.body;

    await pool.execute(
      "UPDATE product SET name = ?, description = ?, price = ?, stock = ?, image_url = ? WHERE product_id = ?",
      [name, description, price, stock, image_url, req.params.id]
    );

    res.json({ message: "Product updated successfully" });
  } catch (error) {
    console.error("Update product error:", error);
    res.status(500).json({ error: "Server error updating product" });
  }
});

// Delete Product (Admin)
app.delete("/api/admin/products/:id", authenticateToken, async (req, res) => {
  try {
    if (req.user.type !== "admin") {
      return res.status(403).json({ error: "Access denied" });
    }

    await pool.execute("DELETE FROM product WHERE product_id = ?", [
      req.params.id,
    ]);

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Delete product error:", error);
    res.status(500).json({ error: "Server error deleting product" });
  }
});

// Get All Orders (Admin)
app.get("/api/admin/orders", authenticateToken, async (req, res) => {
  try {
    if (req.user.type !== "admin") {
      return res.status(403).json({ error: "Access denied" });
    }

    const [orders] = await pool.execute(
      `SELECT o.order_id, o.order_date, o.total_amount, o.status,
              c.customer_id, c.name AS customer_name, c.email AS customer_email,
              p.payment_method, p.payment_status
       FROM \`order\` o
       JOIN customer c ON o.customer_id = c.customer_id
       LEFT JOIN payment p ON o.order_id = p.order_id
       ORDER BY o.order_date DESC`
    );

    res.json(orders);
  } catch (error) {
    console.error("Admin orders error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Health check endpoint
app.get("/api/health", async (req, res) => {
  try {
    if (!pool) {
      return res.status(503).json({
        status: "unhealthy",
        error: "Database connection not initialized",
      });
    }
    await pool.execute("SELECT 1");
    res.json({
      status: "healthy",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      status: "unhealthy",
      error: error.message,
    });
  }
});

// Serve React app for all other routes
app.get("*", (req, res) => {
  res.sendFile(__dirname + "/client/build/index.html");
});

// Initialize database and start server
initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 API available at http://localhost:${PORT}/api`);
      console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
    });
  })
  .catch((error) => {
    console.error("Failed to initialize server:", error);
    process.exit(1);
  });
