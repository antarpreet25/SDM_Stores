const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const Category = require("../models/category");

// Route to fetch products by category
router.get("/:categoryName", async (req, res) => {
    try {
        const categoryName = req.params.categoryName; // Get category name from URL

        // Find the category ID from its name
        const category = await Category.findOne({ name: categoryName });

        if (!category) {
            return res.status(404).send("Category not found");
        }

        // Find products that belong to this category
        const products = await Product.find({ category: category._id });

        // Render a specific category page and pass the products
        res.render("category", { categoryName, products });
    } catch (error) {
        console.error("Error fetching category products:", error);
        res.status(500).send("Server Error");
    }
});

module.exports = router;
