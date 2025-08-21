const Order = require("../models/Order");

exports.getSalesData = async (req, res) => {
  try {
    const startDate = new Date(req.query.startDate); // Example: 2025-02-20
const endDate = new Date(req.query.endDate); // Example: 2025-02-23

const salesData = await Order.aggregate([
  { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
  { $group: { _id: "$createdAt", totalRevenue: { $sum: "$totalAmount" }, unitsSold: { $sum: { $sum: "$items.quantity" } } } }
]);
    res.json(salesData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
