const express = require("express");
const router = express.Router();
const Order = require("../models/Order");

router.get("/", async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).send("Login required");
    }

    try {
        const orders = await Order.find({ userId: req.session.userId }).sort({ date: -1 });
        res.render("orders", { orders });
    } catch (err) {
        console.error(err);
        res.status(500).send("Error fetching orders");
    }
});


module.exports = router;
