import { useEffect, useState } from 'react';
import './Charting.css';
function Charting(){
    const [aiSummary,setaiSummary]=useState("Generate AI summary....");
    useEffect(()=>{
        const fetchSummary=async()=>{   //fetching ai updates to the frontend
            try{
            const fetchAi=await fetch("http://localhost:5000/app/ai-summary");
            const data=await fetchAi.json();
            if(data && data.summary){
                setaiSummary(data.summary);
            }
        }
        catch(err){
            console.log("failed to fetch ai summary",err);
            setaiSummary("could not load AI insight");
            
        }
        }
        fetchSummary();
        const aiInterval=setInterval(fetchSummary,10000);
        return()=>{
            clearInterval(aiInterval);
        }


    }, []);
    
    return(
        <div className='chart-container'>
            <div className='chart-placeholder'>
                <h3 className='aisize'>AI insight:</h3>
                <p>{aiSummary}</p>

            </div>
        </div>
    )
}
export default Charting;