const express=require("express");
const Data = require("./models/data");
const mongoose  = require("mongoose");

const app=express();
app.use(express.json()); //parsing json data
mongoose.connect("mongodb://127.0.0.1:27017/neuropulse")
.then(()=>{
    console.log("connected to mongoDB")
}
)
.catch((err)=>{
    console.log("mongodb connection error");
})
app.get("/",(req,res)=>{
    res.send("working");

})
let lastseen=Date.now();
//for sending data to frontend
app.get("/app/dashboard",async(req,res)=>{
   try{ let recentData=await Data.find()
    .sort({timestamp:-1})  //recent data first
    .limit(20);     //limits to 20 requests at a particular instant
    res.status(200).json(recentData);
   }
   catch(err){
    console.log("error fetching data",err);
    res.status(200).json({ error: "Failed to fetch data" });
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
app.listen(5000,"0.0.0.0",()=>{
    console.log("server is listening");
})