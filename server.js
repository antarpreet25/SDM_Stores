const express = require('express');
const path = require('path');
const mongoose = require("mongoose");
const MongoStore = require("connect-mongo");  // Store sessions in MongoDB
const bodyParser = require("body-parser");
const session = require('express-session');
const User = require("./models/User"); 
const Product = require("./models/Product"); 
const flash = require("connect-flash");
const cors = require("cors");
const razorpay = require("./razorpay");
const crypto = require("crypto");
const Order = require("./models/Order");


const signupRouter = require("./routes/signup");
const loginRouter = require("./routes/login");
const userRouter = require("./routes/user"); 
const dashboardRouter = require("./routes/dashboard");
const categoryRoutes = require("./routes/categoryRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const orderRoutes = require("./routes/orders");
const cartRoutes = require("./routes/cartRoutes");
const salesRoutes = require("./routes/salesRoutes");
const app = express();
const PORT = 3000;

require("dotenv").config();
app.use(cors());

// Middleware
app.use(flash());
app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(express.json());

// 🔹 Secure Session Storage
app.use(session({
    secret: "your_secret_key",  
    resave: false,
    saveUninitialized: false,  
    store: MongoStore.create({ mongoUrl: "mongodb://127.0.0.1:27017/myapp" }),  
    cookie: { 
        secure: false,  
        httpOnly: true, 
        maxAge: 1000 * 60 * 60 * 24  
    }
}));

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/myapp')
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('Failed to connect to MongoDB:', err));


    
    
// Routes
app.use("/signup", signupRouter);
app.use("/login", loginRouter);
app.use("/user", userRouter);
app.use("/dashboard", dashboardRouter);
app.use("/category", categoryRoutes);
app.use("/wishlist", wishlistRoutes);
app.use("/cart", cartRoutes);
// app.use("/api/orders", orderRoutes); // ✅ Ensure order routes are enabled
app.use("/api/orders", salesRoutes);

// 🔹 Middleware to Pass Session Data to Views
app.use((req, res, next) => {
    res.locals.session = req.session;
    next();
});

// 🔹 Dashboard with Session Tracking
app.get("/dashboard", (req, res) => {
    if (!req.session.userId) {
        return res.redirect("/login");
    }
    res.render("dashboard", { username: req.session.username });
});

// 🔹 Homepage Redirect
app.get("/", (req, res) => {
    res.redirect("/login");
});

// app.post('/signup', async (req, res) => {
//     const { email, password } = req.body;

//     // Validate password length
//     if (password.length < 6 || password.length > 14) {
//         return res.status(400).send("Password must be between 6 and 14 characters.");
//     }

//     // Hash the password
//     const hashedPassword = bcrypt.hashSync(password, 8);
//     const user = new User({ email, password: hashedPassword });

//     try {
//         await user.save();
//         res.redirect('/');
//     } catch (error) {
//         res.status(500).send("Error registering new user please try again.");
//     }
// });


// // Serve user page only for regular users
// app.get('/user', requireLogin, (req, res) => {
//     if (req.session.userType !== 'user') {
//         return res.status(403).send("Access denied. Regular users only.");
//     }
//     res.sendFile(path.join(__dirname, 'protected', 'user.ejs'));
// });

// // Serve dashboard page only for admins
// app.get('/dashboard', requireLogin, requireAdmin, (req, res) => {
//     res.sendFile(path.join(__dirname, 'protected', 'dashboard.ejs'));
// });

// 🔹 Logout and Destroy Session
app.get("/logout", async (req, res) => {
    if (req.session.userId) {
        try {
            const user = await User.findById(req.session.userId);

            if (user) {
                // ✅ Ensure wishlist & cart are saved before logout
                await User.findByIdAndUpdate(req.session.userId, {
                    wishlist: req.session.wishlist || user.wishlist,
                    cart: req.session.cart.map(item => ({
                        product: item._id, // Store product ID
                        quantity: item.quantity || 1
                    })) || user.cart
                });
            }

            // ✅ Destroy session after saving data
            req.session.destroy(err => {
                if (err) {
                    console.error("Logout Error:", err);
                    return res.status(500).send("Error logging out");
                }
                res.redirect("/login");
            });
        } catch (error) {
            console.error("Logout Error:", error);
            res.status(500).send("Server error during logout");
        }
    } else {
        res.redirect("/login");
    }
});







// ✅ Payment Verification - Step 2 & Order Creation
app.post("/verify-payment", async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const secret = "flftRMmI9qqsTk8I8Kx0hsMO";

    try {
        // Generate HMAC SHA256 signature
        const generatedSignature = crypto
            .createHmac("sha256", secret)
            .update(razorpay_order_id + "|" + razorpay_payment_id)
            .digest("hex");

        if (generatedSignature !== razorpay_signature) {
            return res.status(400).json({ success: false, message: "Payment verification failed!" });
        }

        // ✅ Fetch User Details
        const user = await User.findById(req.session.userId).populate("cart.product");
        if (!user || user.cart.length === 0) {
            return res.status(400).json({ success: false, message: "User or Cart not found" });
        }

        // ✅ Save Order in Database
        const order = new Order({
            user: user._id,
            items: user.cart.map(item => ({
                product: item.product._id,
                name: item.product.name,
                price: item.product.price,
                quantity: item.quantity || 1
            })),
            totalAmount: user.cart.reduce((sum, item) => sum + Number(item.product.price), 0),
            status: "Pending",
            createdAt: new Date(),
            paymentId: razorpay_payment_id
        });
        await order.save();

        // ✅ Clear User's Cart
        user.cart = [];
        await user.save();
        req.session.cart = []; // Clear session cart

        res.json({ success: true, message: "Payment verified, order placed successfully!" });
    } catch (err) {
        console.error("Payment Verification Error:", err);
        res.status(500).json({ success: false, message: "Server error during payment verification" });
    }
});





app.get("/payment-details", async (req, res) => {
    if (!req.session.userId) {
        return res.redirect("/login");
    }

    try {
        const user = await User.findById(req.session.userId).populate("cart.product");
        if (!user || user.cart.length === 0) {
            return res.redirect("/cart");
        }

        // Calculate total amount
        const totalAmount = user.cart.reduce((sum, item) => sum + Number(item.product.price), 0).toFixed(2);

        res.render("payment-form", { totalAmount }); // Pass totalAmount to EJS template
    } catch (err) {
        console.error("Error loading payment page:", err);
        res.status(500).send("Error loading payment details");
    }
});




app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:3000`);
});