const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const User = require("../models/User");


router.post("/add", async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).send("Login required");
    }

    try {
        const user = await User.findById(req.session.userId);
        if (!user) return res.status(404).send("User not found");
        
        const { productId } = req.body;
        req.session.wishlist = productId;
        // Add product to wishlist if not already there
        if (!user.wishlist.includes(productId)) {
            user.wishlist.push(productId);
            await user.save();
        }

        res.redirect("/wishlist");
    } catch (err) {
        console.error(err);
        res.status(500).send("Error adding to wishlist");
    }
});


// Wishlist Page Route
router.get("/", async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).send("Login required");
    }

    try {
        const user = await User.findById(req.session.userId).populate("wishlist");
        res.render("wishlist", { wishlist: user.wishlist || [] });
    } catch (err) {
        console.error(err);
        res.status(500).send("Error fetching wishlist");
    }
});

// Remove item from Wishlist
router.post("/remove", async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).send("Login required");
    }

    try {
        const user = await User.findById(req.session.userId);
        const { productId } = req.body;

        if (!user) return res.status(404).send("User not found");

        // Remove product from wishlist
        user.wishlist = user.wishlist.filter(id => id.toString() !== productId);
        await user.save();

        res.redirect("/wishlist");
    } catch (err) {
        console.error(err);
        res.status(500).send("Error removing from wishlist");
    }
});



module.exports = router;
