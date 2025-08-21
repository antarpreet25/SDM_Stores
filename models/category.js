const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  imagePath: { type: String } // Stores category image
});

module.exports = mongoose.models.Category || mongoose.model("Category", categorySchema);
