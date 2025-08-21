const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Product = require("../models/Product");
const Category = require("../models/Category");

router.get("/", async (req, res) => {
    try {
        const sortOption = req.query.sort || "date_desc";

        const sortMapping = {
            date_desc: { createdAt: -1 },
            date_asc: { createdAt: 1 },
            orderNumber_asc: { orderNumber: 1 },
            orderNumber_desc: { orderNumber: -1 },
            status_asc: { status: 1 },
            status_desc: { status: -1 }
        };

        // Fetch orders
        const orders = await Order.find()
            .populate("user", "email")
            .populate("items.product", "name price")
            .sort(sortMapping[sortOption] || { createdAt: -1 })
            .lean();

        // Fetch products with category info
        const products = await Product.find().populate("category").lean();

        const productsWithCategory = products.map(product => ({
            ...product,
            categoryName: product.category?.name || "Uncategorized"
        }));

        res.render("dashboard", {
            orders,
            products: productsWithCategory // 👈 This will be used to display inventory
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
});

router.put("/updateStatus/:id", async (req, res) => {
    try {
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true }
        );

        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        res.json({ success: true, message: "Order updated successfully", order });
    } catch (error) {
        console.error("Error updating order status:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

module.exports = router;
