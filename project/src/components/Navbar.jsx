import React from 'react';
import  { useState, useEffect } from 'react';
import './Navbar.css';

const Navbar = () => {
  const [deviceStatus,setdeviceStatus]=useState("CONNECTING..");
  useEffect(()=>{
    const fetchStatus=async()=>{
      try{
      const state=await fetch("http://localhost:5000/app/status");
      const json=await state.json();
      if(json && json.status)
      {
        setdeviceStatus(json.status);
      }
      }
      catch(err){
        console.log("could not fetch status",err);
        setdeviceStatus("OFFLINE");
      }
    };
    fetchStatus();
    const statusInterval=setInterval(fetchStatus,2000);
    return()=>{
      clearInterval(statusInterval);
    }

  },[]);
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        
        <h2>NeuroGrip</h2> 
      </div>
      
      <div className="navbar-status">
        <div className="status-indicator">
          <h1>{deviceStatus}</h1>
        </div>
        
      </div>
    </nav>
  );
};

export default Navbar;