# 🛠️ Shri Dashmesh Motor Stores (SDMS)

A full-stack **inventory and order management system** built using **Node.js, Express, EJS, and MongoDB**.  
The project is designed for managing an automobile spare parts business, featuring separate **Admin and User dashboards** with real-time stock tracking and order history.  

---

## 🚀 Features

### 🔑 Authentication
- User **sign up & login** system with validation  
- Dedicated **Admin login** (admin@gmail.com / admin123)  

### 👤 User Dashboard
- View available products with **stock levels**  
- Search & filter products  
- Add products to **wishlist** and **cart**  
- Checkout via **Razorpay integration**  
- View order history  

### 🛠️ Admin Dashboard
- Accessible only by Admin credentials  
- **Hamburger menu navigation** (Inventory Management & Order Management)  
- **Inventory Management**
  - View product list with stock levels
  - Add, update, or delete items
- **Order Management**
  - Track all customer orders  
  - Sort orders by **date, month, or status** (pending/delivered)  
  - View **dynamic pivot charts** for analysis  

---

## 🏗️ Tech Stack

- **Frontend:** HTML, CSS, JavaScript, EJS  
- **Backend:** Node.js, Express.js  
- **Database:** MongoDB (local setup)  
- **Payment Gateway:** Razorpay  
- **Version Control:** Git & GitHub  

---

## 📂 Project Structure

SDMS/
│── models/ # MongoDB Schemas (User, Product, Cart, Order)
│── routes/ # Express route handlers
│── views/ # EJS templates (login, signup, dashboard, admin, etc.)
│── public/ # Static assets (CSS, JS, images)
│── server.js # Main entry point
│── package.json
│── README.md

Future Improvements

Integrate license plate recognition to auto-detect car make & model

Add role-based access control for multiple staff accounts

Implement email notifications for orders

Deploy with MongoDB Atlas & cloud hosting



👨‍💻 Author

Antarpreet Singh
💼 Built for our family automobile spare parts business to digitalize and streamline operations.
