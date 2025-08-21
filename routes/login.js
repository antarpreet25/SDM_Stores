const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const router = express.Router();

router.get("/", (req, res) => {
    res.render("login");
});

router.post("/", async (req, res) => {
    const { email, password } = req.body;

    // ✅ Admin Login (No Changes)
    if (email === "admin@gmail.com" && password === "admin123") {
        req.session.userId = "admin";
        req.session.userType = "admin"; 
        return res.redirect("/dashboard");
    }

    // ✅ Regular User Login (Restores Wishlist & Cart)
    try {
        const user = await User.findOne({ email })
            .populate("wishlist") // Populate wishlist products
            .populate("cart.product"); // Populate cart product details

        if (!user || !bcrypt.compareSync(password, user.password)) {
            return res.redirect("/login"); // Redirect if invalid login
        }

        req.session.userId = user._id;
        req.session.userType = "user";

        // ✅ Restore Wishlist from Database
        req.session.wishlist = user.wishlist.map(product => ({
            _id: product._id.toString(),
            name: product.name,
            price: product.price,
            imagePath: product.imagePath
        }));

        // ✅ Restore Cart from Database
        req.session.cart = user.cart.map(item => ({
            _id: item.product._id.toString(),
            name: item.product.name,
            price: item.product.price,
            imagePath: item.product.imagePath,
            quantity: item.quantity || 1
        }));

        return res.redirect("/user");
    } catch (err) {
        console.error("Login Error:", err);
        res.status(500).send("Error logging in");
    }
});




module.exports = router;
