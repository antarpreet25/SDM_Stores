const mongoose = require("mongoose");
const AutoIncrement = require("mongoose-sequence")(mongoose);

const OrderSchema = new mongoose.Schema(
    {
        orderNumber: { type: Number, unique: true }, // Auto-incremented order number
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        items: [
            {
                product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
                name: String,
                price: Number,
                quantity: { type: Number, default: 1 }, // ✅ Tracks units sold per item
            }
        ],
        totalAmount: { type: Number, required: true },
        status: { type: String, enum: ["Pending", "Delivered"], default: "Pending" },
    },
    { timestamps: true } // ✅ Automatically adds `createdAt` and `updatedAt`
);

// ✅ Apply Auto-Increment Plugin to `orderNumber`
OrderSchema.plugin(AutoIncrement, { inc_field: "orderNumber" });

// ✅ Add an index for better query performance
OrderSchema.index({ createdAt: 1 });

module.exports = mongoose.model("Order", OrderSchema);
