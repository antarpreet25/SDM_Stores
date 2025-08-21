const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const User = require("../models/User");
const app = express();
const mongoose = require("mongoose");
const Order = require("../models/Order");
const nodemailer = require("nodemailer");
const crypto = require("crypto");

const Razorpay = require("razorpay");

// Initialize Razorpay instance
const razorpay = new Razorpay({
    key_id: "rzp_test_ijkzQvrKSUea6O", // Replace with your actual Razorpay Key ID
    key_secret: "flftRMmI9qqsTk8I8Kx0hsMO" // Replace with your actual Razorpay Key Secret
});

// Ensure user is logged in before adding to cart
router.post("/add/:productId", async (req, res) => {
    if (!req.session.userId) {
        return res.redirect("/login");
    }

    try {
        const user = await User.findById(req.session.userId);
        if (!user) return res.status(404).send("User not found");

        const productId = req.params.productId;

        // Validate Product ID
        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).send("Invalid product ID");
        }

        // Check if the product exists in the database
        const product = await Product.findById(productId);
        if (!product) return res.status(404).send("Product not found");

        // Check if the product is already in the cart
        const isProductInCart = user.cart.some(item => item.product.toString() === productId);

        if (!isProductInCart) {
            user.cart.push({ product: new mongoose.Types.ObjectId(productId) }); // Add only the product reference
            await user.save(); // ✅ Save to MongoDB
        }

        // ✅ Update session cart
        req.session.cart = user.cart.map(item => ({
            _id: item.product.toString(),
        }));

        res.redirect("/cart");
    } catch (err) {
        console.error("Error adding to cart:", err);
        res.status(500).send("Error adding product to cart");
    }
});




router.get("/", async (req, res) => {
    if (!req.session.userId) {
        return res.redirect("/login");
    }

    try {
        const user = await User.findById(req.session.userId).populate("cart.product");
        if (!user) return res.status(404).send("User not found");

        // Ensure only defined products are mapped
        const cartProducts = user.cart
            .filter(item => item.product) // Ignore undefined products
            .map(item => ({
                _id: item.product._id.toString(),
                name: item.product.name,
                price: item.product.price,
                imagePath: item.product.imagePath || "/default-image.jpg" // Handle missing images
            }));

        res.render("cart", { cart: cartProducts });
    } catch (err) {
        console.error("Error in GET /cart:", err);
        res.status(500).send("Error loading cart");
    }
});





router.post("/remove", async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).send("Login required");
    }

    try {
        const user = await User.findById(req.session.userId);
        if (!user) return res.status(404).send("User not found");

        const { productId } = req.body;

        // Validate Product ID
        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).send("Invalid product ID");
        }

        // Remove product from cart
        const initialCartLength = user.cart.length;
        user.cart = user.cart.filter(item => item.product.toString() !== productId);

        // Only save if there was a change
        if (user.cart.length !== initialCartLength) {
            await user.save(); // ✅ Save changes
        }

        // ✅ Update session cart
        req.session.cart = user.cart.map(item => ({
            _id: item.product.toString(),
        }));

        res.redirect("/cart");
    } catch (err) {
        console.error("Error removing item from cart:", err);
        res.status(500).send("Error removing item from cart");
    }
});




router.post("/checkout", async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).send("Login required");
    }

    try {
        const user = await User.findById(req.session.userId).populate("cart.product");
        if (!user) return res.status(404).send("User not found");

        if (user.cart.length === 0) {
            return res.status(400).send("Cart is empty");
        }

        // ✅ Step 1: Validate stock and calculate total
        let grandTotal = 0;

        for (const item of user.cart) {
            const product = item.product;
            const quantity = item.quantity || 1;

            if (!product) {
                return res.status(400).send("Product no longer exists.");
            }

            if (product.quantity < quantity) {
                return res.status(400).send(`Insufficient stock for ${product.name}. Available: ${product.quantity}`);
            }

            grandTotal += product.price * quantity;
        }

        // ✅ Step 2: Deduct stock
        for (const item of user.cart) {
            const product = await Product.findById(item.product._id);
            const quantity = item.quantity || 1;

            product.quantity -= quantity;
            await product.save();
        }

        // ✅ Step 3: Save Order
        const order = new Order({
            user: user._id,
            items: user.cart.map(item => ({
                product: item.product._id,
                name: item.product.name,
                price: item.product.price,
                quantity: item.quantity || 1
            })),
            totalAmount: grandTotal.toFixed(2),
            status: "Pending",
            createdAt: new Date()
        });
        await order.save();

        // ✅ Step 4: Clear Cart
        user.cart = [];
        await user.save();

        // ✅ Step 5: Send Confirmation Email
        sendOrderConfirmationEmail(user.email, order);

        // ✅ Step 6: Render Success Page
        res.render("order-success");

    } catch (err) {
        console.error("Checkout Error:", err);
        res.status(500).send("Error processing checkout");
    }
});



const sendOrderConfirmationEmail = async (userEmail, order) => {
    try {
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: "vellalafandar2501",  
                pass: "iueu msmh zbkm jcni"   
            }
        });

        const orderItems = order.items.map(item => 
            `<li>${item.name} - ₹${item.price} x ${item.quantity}</li>`
        ).join("");

        const mailOptions = {
            from: "vellalafandar2501@gmail.com",
            to: userEmail,
            subject: "Order Confirmation - Your Order has been Placed!",
            html: `
                <h2>Thank you for your order!</h2>
                <p>Your order has been placed successfully. Here are the details:</p>
                <ul>${orderItems}</ul>
                <h3>Total: ₹${order.totalAmount}</h3>
                <p>We will notify you once your order is shipped.</p>
                <p>Best Regards, <br> Team SDMS</p>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log("Order confirmation email sent successfully!");
    } catch (error) {
        console.error("Error sending email:", error);
    }
};


router.post("/process-payment", async (req, res) => {
    const { name, email } = req.body;

    if (!req.session.userId) {
        return res.redirect("/login");
    }

    try {
        const user = await User.findById(req.session.userId).populate("cart.product");
        if (!user || user.cart.length === 0) {
            return res.status(400).send("Cart is empty");
        }

        // ✅ Fix: Ensure amount is an integer in paise
        const grandTotal = Math.round(
            user.cart.reduce((sum, item) => sum + Number(item.product.price), 0) * 100
        );

        // Create a Razorpay order
        const options = {
            amount: grandTotal,
            currency: "INR",
            receipt: `order_rcptid_${user._id}`
        };

        const order = await razorpay.orders.create(options);

        // Log details before redirecting
        console.log("Redirecting to /razorpay-checkout with:", {
            order_id: order.id,
            name,
            email,
            amount: grandTotal / 100 // Convert back to rupees for display
        });

        res.redirect(`/cart/razorpay-checkout?order_id=${order.id}&name=${encodeURIComponent(name)}&email=${encodeURIComponent(email)}&amount=${grandTotal / 100}`);
    } catch (err) {
        console.error("Error processing payment:", err);
        res.status(500).send("Error processing payment");
    }
});




router.get("/razorpay-checkout", async (req, res) => {
    const { order_id, name, email, amount } = req.query;

    console.log("Received at /razorpay-checkout:", { order_id, name, email, amount });

    if (!order_id || !name || !email || !amount) {
        console.error("Missing parameters in /razorpay-checkout:", { order_id, name, email, amount });
        return res.redirect("/cart");
    }

    res.render("razorpay-checkout", { order_id, name, email, amount });
});


router.get("/order-success", async (req, res) => {
    res.render("success");
});

module.exports = router;
