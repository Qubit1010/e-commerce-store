# Quick Setup Guide

## Step 1: Database Setup

1. Make sure MySQL is installed and running
2. Open MySQL command line or MySQL Workbench
3. Run your SQL script to create the database and tables
4. Verify the database `shopsphere_pk` exists and has all tables

## Step 2: Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

Or install all at once:

```bash
npm run install-all
```

## Step 3: Configure Environment

1. Create a `.env` file in the root directory (copy from `.env.example` if it exists)
2. Add your MySQL credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=shopsphere_pk
PORT=5000
JWT_SECRET=change-this-to-a-random-secret-key
```

**Important:** Replace `your_mysql_password_here` with your actual MySQL root password.

## Step 4: Start the Application

### Option 1: Run both servers separately

Terminal 1 (Backend):

```bash
npm start
```

Terminal 2 (Frontend):

```bash
npm run client
```

### Option 2: Development mode (with auto-reload)

Terminal 1 (Backend):

```bash
npm run dev
```

Terminal 2 (Frontend):

```bash
npm run client
```

## Step 5: Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000

## Test Accounts

### Admin Accounts:

- Email: `admin@pakcloth.pk`
- Password: `Admin@123`

- Email: `manager@pakcloth.pk`
- Password: `Manager@123`

### Customer Accounts:

- Email: `ali.khan@gmail.com`
- Password: `Ali@123`

Or register a new customer account through the registration page.

## Troubleshooting

### Database Connection Error

- Check MySQL is running: `mysql -u root -p`
- Verify database exists: `SHOW DATABASES;`
- Check `.env` file has correct credentials

### Port Already in Use

- Change `PORT=5000` to a different port in `.env`
- Or stop the process using port 5000

### Module Not Found

- Delete `node_modules` folders
- Run `npm install` in root directory
- Run `npm install` in `client` directory

### Frontend Won't Start

- Make sure backend is running first
- Check if port 3000 is available
- Try clearing browser cache

## Next Steps

1. Log in as admin to manage products
2. Register or log in as customer to shop
3. Add products through admin dashboard
4. Place test orders
