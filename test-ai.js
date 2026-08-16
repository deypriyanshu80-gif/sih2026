require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Check if the key is actually loading
console.log("Loading API Key ending in:", process.env.GEMINI_API_KEY.slice(-4));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function runTest() {
  try {
    console.log("Attempting to connect to Gemini...");
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    
    const result = await model.generateContent("Reply with the word 'Success' if you can read this.");
    console.log("\nRESPONSE:");
    console.log(result.response.text());
  } catch (error) {
    console.log("\nCRASH REPORT:");
    console.error(error);
  }
}

runTest();