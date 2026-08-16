const mongoose = require("mongoose");
require("dotenv").config();
const Data = require("./models/data"); // Make sure this path matches your setup

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("Connected to MongoDB...");
      await Data.deleteMany({});    // This tells Mongoose to delete every document that matches the {} filter (which is everything)
    console.log("All mock data deleted successfully!");
    process.exit(0); // Kills the script once it is done
  })
  .catch((err) => {
    console.log("Error connecting to DB:", err);
  });