setInterval(async()=>{
    const fakeData={
    tremor_score: (Math.random() * 2000).toFixed(2), // Random score between 0-2000
    frequency: (Math.random() * 10).toFixed(2),      // Random frequency between 0-10
    analysis: "Simulated",
    thumb: Math.floor(Math.random() * 100),
    index: Math.floor(Math.random() * 100),
    middle: Math.floor(Math.random() * 100),
    ring: Math.floor(Math.random() * 100),
    little: Math.floor(Math.random() * 100)
    };
    try{
        const response=await fetch("http://localhost:5000/app/dashboard",{
            method:"POST",
            headers:{
                "Content-Type": "application/json",
            },
            body:JSON.stringify(fakeData),
        });
        if(response.ok)
          {  console.log(`[ ONLINE] Sent simulated data: Freq ${fakeData.frequency}, Score ${fakeData.tremor_score}`);
    }
    else{
        console.log("[ERROR],BACKEND rejected data");
    }
    }catch(err){
        console.log("could not connect to express");
    }
},1000);