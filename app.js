require("dotenv").config();
const { OpenAI } = require("openai");
const express = require("express");
const cors = require("cors");
const Data = require("./models/data");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("connected to mongoDB");
  })
  .catch((err) => {
    console.log("mongodb connection error:", err.message);
  });

app.get("/", (req, res) => {
  res.send("working");
});

let lastseen = Date.now();

app.get("/app/dashboard", async (req, res) => {
  try {
    let recentData = await Data.find()
      .sort({ timestamp: -1 })
      .limit(20); 

    if (recentData.length == 0) {
      console.log("Database is empty. Waiting for sensor data...");
      return res.status(200).json({ message: "Waiting for data" });
    }

    const samplelength = Math.min(20, recentData.length);
    let totalscore = 0;
    let totalfreq = 0;

    for (let i = 0; i < samplelength; i++) {
      totalscore += Number(recentData[i].tremor_score);
      totalfreq += Number(recentData[i].frequency);
    }

    const avgscore = (totalscore / samplelength).toFixed(2);
    const avgfreq = (totalfreq / samplelength).toFixed(2);

    res.status(200).json({
      current: recentData[0],
      average10s: {
        tremor_score: avgscore,
        frequency: avgfreq,
      },
      history: recentData,
    });
  } catch (err) {
    console.log("error fetching data:", err.message);
    res.status(500).json({ error: "Failed to fetch data" });
  }
});

//cloud ai
const cloudAI = new OpenAI({
      apiKey: process.env.GROQ_API_KEY, // Dummy key to prevent SDK crashes
  baseURL: "https://api.groq.com/openai/v1",
});

//local ai
const localAI = new OpenAI({
  apiKey: "ollama", // Dummy key to prevent SDK crashes
  baseURL: "http://127.0.0.1:11434/v1", // Points directly to his local machine
});

app.get("/app/ai-summary", async (req, res) => {
  try {
    let newInfo = await Data.find()
      .sort({ timestamp: -1 })
      .limit(20); 

    if (newInfo.length == 0) {
      return res.status(200).json({ summary: "waiting for patient data" });
    }

    let sumscore = 0;
    let sumfreq = 0;
    const size = newInfo.length;

    for (let i = 0; i < size; i++) {
      sumscore += Number(newInfo[i].tremor_score);
      sumfreq += Number(newInfo[i].frequency);
    }

    const avgscore = (sumscore / size).toFixed(2);
    const avgfreq = (sumfreq / size).toFixed(2);

    const prompt = `You are a clinical AI monitoring a patient with hand tremors. 
    The patient's 10-second average tremor score is ${avgscore} and average frequency is ${avgfreq}. 
    First, provide a brief 1-sentence summary of their current hand stability. 
    Then, provide 1 or 2 short, immediate suggestions for the patient (e.g., "Rest your hand on a flat surface", "Take a deep breath", or "Consult a doctor if this persists"). 
    Keep the total response under 4 sentences. Use simple, reassuring, everyday language.`;
    try{
        //cloud ai aage
        console.log("Attempting to connect to Groq Cloud...");
  const cloudCompletion = await cloudAI.chat.completions.create(
        {
          model: " openai/gpt-oss-20b",
          messages: [{ role: "user", content: prompt }]
        },
        { timeout: 4000 } // Passed as the second argument!
      );
      const AIresponse = cloudCompletion.choices[0].message.content;
      console.log("Success: Used Groq Cloud AI");
      return res.status(200).json({ summary: AIresponse, source: "Groq" });

    }
    catch (cloudError) {
     //localAI fallback
      console.log("Groq connection failed or timed out. Falling back to local Llama 3.1...");
      const localCompletion = await localAI.chat.completions.create({
        model: "llama3.1",
        messages: [{ role: "user", content: prompt }],
      });

      const AIresponse = localCompletion.choices[0].message.content;
      console.log("Success: Used Local Edge AI");
      return res.status(200).json({ summary: AIresponse, source: "Local Llama 3.1" });
    }

 } catch (err) { 
    console.log("Local AI connection failed, booting up local demo:", err.message);
    const fallbackSummary = "Patient telemetry indicates moderate resting tremors. Suggestion: Instruct the patient to rest their hand on a flat surface and monitor for 60 seconds.";
    res.status(200).json({ summary: fallbackSummary });
  }
});

app.post("/app/dashboard", async (req, res) => {
  try {
    lastseen = Date.now();
    console.log("Data received:", req.body);

    let newData = new Data({
      tremor_score: req.body.tremor_score,
      frequency: req.body.frequency,
      analysis: req.body.analysis,
      thumb: req.body.thumb,
      index: req.body.index,
      middle: req.body.middle,
      ring: req.body.ring,
      little: req.body.little
    });

    await newData.save();
    res.status(201).json({ message: "data saved successfully" });
  } catch (err) {
    console.log("Error found saving data:", err.message);
    res.status(500).json({ error: "Error while saving data" }); 
  }
});

app.get("/app/status", async (req, res) => {
  const timeDiff = Date.now() - lastseen; 
  if (timeDiff > 3000) {
    res.json({ status: "OFFLINE" });
  } else {
    res.json({ status: "ONLINE" });
  }
});

app.listen(5000, "0.0.0.0", () => {
  console.log("server is listening on port 5000");
});