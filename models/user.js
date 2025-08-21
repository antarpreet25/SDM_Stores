const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
    id: String,
    email: String,
    password: String,
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }], // Stores product IDs
    cart: [
        {
            product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" }
        }
    ]
});

module.exports = mongoose.model("User", UserSchema);
