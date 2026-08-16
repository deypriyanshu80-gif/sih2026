import { useEffect } from 'react';
import { useState } from 'react';
import Navbar from './components/Navbar';
import Cards from './components/Card';
import Charting from './components/Charting';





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
    const interval = setInterval(fetchData, 2000);
    return () => {
      clearInterval(interval);
    };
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