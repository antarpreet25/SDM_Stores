const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    imagePath: {
        type: String,
        required: true
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category", // Reference to the Category model
        required: true
    },
    stock: {
        type: Number,
        default: 0
    }
});

// Ensure the model is only created once
module.exports = mongoose.models.Product || mongoose.model("Product", productSchema);
