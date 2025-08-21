const mongoose = require("mongoose");
const Category = require("../models/category");
const Product = require("./models/Product");


// Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/myapp", {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

//Product Categories inserted successfully

// const categories = [
//   { name: "Maintainance", imagePath: "public/Images/maintenance.png" },
//   { name: "Engine", imagePath: "public/Images/car-engine.png" },
//   { name: "Body", imagePath: "public/Images/chassis.png" },
//   { name: "Ac", imagePath: "public/Images/conditioner.png" },
//   { name: "Acc", imagePath: "public/Images/spray-gun.png" },
//   { name: "Wiring", imagePath: "public/Images/wiring.png" }
// ];

// Category.insertMany(categories)
//   .then(() => console.log("Categories added successfully"))
//   .catch((err) => console.error("Error adding categories:", err));




// Define product data with category names (not IDs)
const productsData = [
  { name: "Belt", price: 1299.99, imagePath: "public/Images/Maintainance/Belt.jpeg", categoryName: "Maintainance" },
  { name: "Brake Pads", price: 2499.99, imagePath: "public/Images/Maintainance/Brakepads.jpeg", categoryName: "Maintainance" },
  { name: "Clutch", price: 3999.99, imagePath: "public/Images/Maintainance/Clutch.jpeg", categoryName: "Maintainance" },
  { name: "Filters", price: 7999.99, imagePath: "public/Images/Maintainance/Filters.jpeg", categoryName: "Maintainance" },
  { name: "Horn", price: 1299.99, imagePath: "public/Images/Maintainance/Horn.jpeg", categoryName: "Maintainance" },
  { name: "Shock Absorbers", price: 2499.99, imagePath: "public/Images/Maintainance/ShockAbs.jpeg", categoryName: "Maintainance" },
  { name: "Air Supply", price: 3999.99, imagePath: "public/Images/Engine/AirSupply.jpeg", categoryName: "Engine" },
  { name: "Engine Block", price: 7999.99, imagePath: "public/Images/Engine/EngineBlock.jpeg", categoryName: "Engine" },
  { name: "Flywheel", price: 1299.99, imagePath: "public/Images/Engine/Flywheel.jpeg", categoryName: "Engine" },
  { name: "Oil Dipstick", price: 2499.99, imagePath: "public/Images/Engine/OilDipstick.jpeg", categoryName: "Engine" },
  { name: "Radiator Cap", price: 3999.99, imagePath: "public/Images/Engine/RadCap.jpeg", categoryName: "Engine" },
  { name: "Throttle Body", price: 7999.99, imagePath: "public/Images/Engine/ThrottleBody.jpeg", categoryName: "Engine" },
  { name: "Bumper", price: 3999.99, imagePath: "public/Images/Body/Bumper.jpeg", categoryName: "Body" },
  { name: "Bumper Bracket", price: 7999.99, imagePath: "Images/Body/Tucking/BumperBracket.jpeg", categoryName: "Body" },
  { name: "Fender", price: 1299.99, imagePath: "public/Images/Body/Fender.jpeg", categoryName: "Body" },
  { name: "AC Compressor", price: 2499.99, imagePath: "public/Images/Ac/AcCompressor.jpeg", categoryName: "Ac" },
  { name: "AC Control Unit", price: 3999.99, imagePath: "public/Images/Ac/ACcontrolUnit.jpeg", categoryName: "Ac" },
  { name: "AC Filter", price: 7999.99, imagePath: "public/Images/Ac/AcFilter.jpeg", categoryName: "Ac" },
  { name: "AC Vent", price: 2499.99, imagePath: "public/Images/Ac/ACvent.jpeg", categoryName: "Ac" },
  { name: "Blower Motor", price: 3999.99, imagePath: "public/Images/Ac/BlowerMotor.jpeg", categoryName: "Ac" },
  { name: "Condessor", price: 7999.99, imagePath: "public/Images/Ac/Condessor.jpeg", categoryName: "Ac" },
  { name: "Mobile Holders", price: 2499.99, imagePath: "public/Images/Acc/MobileHolders.jpeg", categoryName: "Acc" },
  { name: "Monograms", price: 3999.99, imagePath: "public/Images/Acc/Monogram.jpeg", categoryName: "Acc" },
  { name: "Rear Camera", price: 7999.99, imagePath: "public/Images/Acc/RearCamera.jpeg", categoryName: "Acc" },
  { name: "Battery", price: 2499.99, imagePath: "public/Images/Wiring/Battery.jpeg", categoryName: "Wiring" },
  { name: "Battery Terminal", price: 3999.99, imagePath: "public/Images/Wiring/BatteryTerminal.jpeg", categoryName: "Wiring" },
  { name: "Fuse", price: 7999.99, imagePath: "public/Images/Wiring/Fuse.jpeg", categoryName: "Wiring" }
];

// Step 1: Fetch categories and map names to IDs
Category.find({})
  .then(categories => {
    const categoryMap = {};
    categories.forEach(category => {
      categoryMap[category.name] = category._id; // Store ID by name
    });

    // Step 2: Replace category names with IDs in products
    const productsWithIDs = productsData.map(product => ({
      name: product.name,
      price: product.price,
      imagePath: product.imagePath,
      category: categoryMap[product.categoryName] // Assign correct category ID
    }));

    // Step 3: Insert products into the database
    return Product.insertMany(productsWithIDs);
  })
  .then(() => {
    console.log("✅ Products added successfully!");
    mongoose.connection.close();
  })
  .catch(err => {
    console.error("❌ Error:", err);
    mongoose.connection.close();
  });
