const express = require("express");
const router = express.Router();
const Order = require("../models/Order");

router.get("/sales-data", async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        let filter = {};
        if (startDate && endDate) {
            filter.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate + "T23:59:59.999Z"), // Ensures the entire endDate is included
            };
        }

        const salesData = await Order.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    totalSales: { $sum: "$totalAmount" },
                    unitsSold: { $sum: { $sum: "$items.quantity" } },
                    orderCount: { $sum: 1 },
                }
            },
            { $sort: { _id: 1 } }
        ]);

        res.json(salesData);
    } catch (error) {
        console.error("Error fetching sales data:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});


router.get("/earliest-order", async (req, res) => {
    try {
        const earliestOrder = await Order.find().sort({ createdAt: 1 }).limit(1);
        if (earliestOrder.length === 0) {
            return res.json({ earliestDate: null });
        }
        res.json({ earliestDate: earliestOrder[0].createdAt });
    } catch (error) {
        console.error("Error fetching earliest order:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});



module.exports = router;
