import { useEffect } from 'react';
import { useState } from 'react';
import Navbar from './components/Navbar';
import Cards from './components/Card';
import Charting from './components/Charting';
import { io } from 'socket.io-client';


const socket = io('http://localhost:5000');





function App() {
  const [teleData, setteleData] = useState(null);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const liveData = await fetch("http://localhost:5000/app/dashboard");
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
 });
 return()=>{
  socket.off('connect'); //close the current socket and the dashboard , the doc is on another page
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

export default App;