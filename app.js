
//const {GoogleGenerativeAI}=require("@google/generative-ai");

//const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);       //initialising the api key
require("dotenv").config();

const { OpenAI } = require("openai");

const express=require("express");

const cors=require('cors');

const Data = require("./models/data");

const mongoose  = require("mongoose");

const http=require("http");
const session=require("express-session");

const {Server}=require("socket.io");
const app=express();
const server = http.createServer(app);//setup of the new server with websocket

//part1 of handshake
const io=new Server(server,{
  cors:{
    origin:"http://localhost:5173",
    methods :["GET","POST"]
  }

})
app.use((req,res,next)=>{
  req.io=io; //.attaching .io to every incoming request
  next();
})

app.use(express.json()); //parsing json data
mongoose.connect(process.env.MONGO_URI)
.then(()=>{
    console.log("connected to mongoDB")
}
)
.catch((err)=>{
    console.log("mongodb connection error");
})
app.use(cors());    //adding CORS to prevent express js from not recogniing my react app requests
app.get("/",(req,res)=>{
    res.send("working");

})
app.use(session({
  secret: 'my_super_secret_dev_key_123', 
  resave: false, 
  saveUninitialized: false, 
  cookie: {
    secure: false, // keep false for localhost HTTP
    httpOnly: true, // blocks frontend JS from reading the cookie
    maxAge: 1000 * 60 * 60 * 24 // math for 24 hours in milliseconds
  }
}))
const authman=require("./routes/auth.js");
app.use('/app/auth',authman); //requiring route auth in /auth path

//auth middleware to check for valid user
const permission=(req,res,next)=>{
    if(!req.session.userId)
    {
        return res.status(401).json({message:"unauthorized user"});
    }
    next();
}
let lastseen=Date.now();
//for sending data to frontend
app.get("/app/dashboard",permission,async(req,res)=>{
   try{ let recentData=await Data.find()
    .sort({timestamp:-1})  //recent data first
    .limit(20);     //limits to 20 requests at a particular instant
    if(recentData.length==0)
       { console.log("error loading data fromn DB");
    return res.status(200).json({ message: "Waiting for data" });
        }
    const samplelength=Math.min(20,recentData.length);
    let totalscore=0;
    let totalfreq=0;
    for(let i=0;i<samplelength;i++)
    {
        totalscore+=Number(recentData[i].tremor_score);
        totalfreq+=Number(recentData[i].frequency);
    }
    const avgscore=(totalscore/samplelength).toFixed(2);
    const avgfreq=(totalfreq/samplelength).toFixed(2);
res.status(200).json({   //initital load in before the websocket server kicks in
            current: recentData[0],
            average10s: {
                tremor_score: avgscore,
                frequency: avgfreq,
            },
            history: recentData
        });
   }
   catch(err){
    console.log("error fetching data",err);
    res.status(200).json({ error: "Failed to fetch data" });
   }
})
const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});
app.get("/app/ai-summary",permission,async(req,res)=>{
    try{
        let newInfo= await Data.find() //FETCHING DATA TO GEMINI FROM EXPRESS/DB
        .sort({timestamp:-1})  //recent data first
        .limit(20);     //limits to 20 requests at a particular instant
        if(newInfo.length==0)
        {
            return res.status(200).json({summary:"waiting for patient data"});
        }
        let sumscore=0;
        let sumfreq=0;
        const size=newInfo.length;
        for(let i=0;i<size;i++)
        {
            sumscore+=Number(newInfo[i].tremor_score);
            sumfreq+=Number(newInfo[i].frequency);
        }
        const avgscore=(sumscore/size).toFixed(2);
        const avgfreq=(sumfreq/size).toFixed(2);
        const StringData=JSON.stringify(newInfo)
        // 3. Create a highly efficient, actionable prompt
    const prompt = `You are a clinical AI monitoring a patient with hand tremors. 
    The patient's 10-second average tremor score is ${avgscore} and average frequency is ${avgfreq}. 
    First, provide a brief 1-sentence summary of their current hand stability. 
    Then, provide 1 or 2 short, immediate suggestions for the patient (e.g., "Rest your hand on a flat surface", "Take a deep breath", or "Consult a doctor if this persists"). 
    Keep the total response under 4 sentences. Use simple, reassuring, everyday language.`;
        //ADDING AI STUFF
      const completion = await groq.chat.completions.create({
      model: "llama-3.1",
      messages: [{ role: "user", content: prompt }],
      //temperature: 0.3,
    });

    const AIresponse = completion.choices[0].message.content;
    res.status(200).json({ summary: AIresponse });

  
    }
    catch(err){                  //backup for api
        console.log("API connection failed , booting up local demo");
       const fallbackSummary = "Patient telemetry indicates moderate resting tremors. Suggestion: Instruct the patient to rest their hand on a flat surface and monitor for 60 seconds.";
       res.status(200).json({ summary: fallbackSummary });
    }

})
app.post("/app/dashboard",async(req,res)=>{
    try{
    lastseen=Date.now();                        //calculates time of previous request
    console.log(req.body);
    
    let newData= new Data({                //extracting data from DB
        tremor_score:req.body.tremor_score,
        frequency:req.body.frequency,
        analysis:req.body.analysis,
        thumb:req.body.thumb,
        index:req.body.index,
        middle:req.body.middle,
        ring:req.body.ring,
        little:req.body.little


    });

    await newData.save();
    let recentData=await Data.find()
    .sort({timestamp:-1})  //recent data first
    .limit(20);     //limits to 20 requests at a particular instant
    if(recentData.length==0)
       { console.log("error loading data fromn DB");
    return res.status(200).json({ message: "Waiting for data" });
        }
    const samplelength=Math.min(20,recentData.length);
    let totalscore=0;
    let totalfreq=0;
    for(let i=0;i<samplelength;i++)
    {
        totalscore+=Number(recentData[i].tremor_score);
        totalfreq+=Number(recentData[i].frequency);
    }
    const avgscore=(totalscore/samplelength).toFixed(2);
    const avgfreq=(totalfreq/samplelength).toFixed(2);
 req.io.to('patient-1').emit('LiveUpdate', {   //takes the bakcend and avg calc data to frontend via websockets, and immediately fires data for the frontend
                                 //websocket to receive   
            current: recentData[0],
            average10s: {
                tremor_score: avgscore,
                frequency: avgfreq,
            },
            history: recentData
        });
    res.status(201).json({message:"data saved succesfully"});
}
catch(err)
{
    console.log("Error found",err);
    res.status(500).json({error:"Error while saving data"});   //500 for error
}
})
app.get("/app/status",async(req,res)=>{
    const timeDiff=Date.now()-lastseen;    //3s buffer=offline //calculating the time gap between the current time and the prev request time
    if(timeDiff>3000){
        res.json({ status: "OFFLINE" });
    }
    else
        res.json({ status: "ONLINE" });
})
io.on("connection",(socket)=>{
  console.log(`handhshake successful with ${socket.id}`);
  socket.on('patientRoom',(roomName)=>{
    socket.join(roomName);
    console.log(`Socket ${socket.id} just joined room: ${roomName}`);
  })
})
//app.listen(5000,"0.0.0.0",()=>{    console.log("server is listening");})
server.listen(5000,()=>
  console.log("server is listening")
);

