import { useEffect } from 'react';
import { useState } from 'react';
import Navbar from './Navbar';
import Cards from './Card';
import Charting from './Charting';
import { io } from 'socket.io-client';


const socket = io('http://localhost:5000');





function Dashboard() {
  const [teleData, setteleData] = useState(null);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const liveData = await fetch("http://localhost:5000/app/dashboard",
          {credentials:"include"});//sends the cookie past the auth m'ware
        const json = await liveData.json();
        if (json && json.current) {
          setteleData(json);
        }
      } catch (err) {
        console.log("failed to fetch data from express", err);
      }
    };
    fetchData();
    //part2 of handshake
 socket.on('connect',()=>{
  console.log("handshake done and my id is :",socket.id);
  socket.emit('patientRoom', 'patient-1');//inside here because we want the patient to be inside a room and then recieve data
 });
 socket.on('LiveUpdate',(incomingData)=>{
  console.log("new data came in from backend",incomingData);
  setteleData(incomingData);  //so that react renders the numbers coming from backend
  //puts data to patient-1 room
 })

 return()=>{
  socket.off('connect'); //close the current socket and the dashboard , the doc is on another page
   socket.off('LiveUpdate');
 }
  }, []);

  return(
    <div className='app-container'>
      <Navbar />
      <Cards data={teleData}/>
      <Charting />
    </div>
  );
}

export default Dashboard;