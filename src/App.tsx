import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { doc, getDocFromCache, getDocFromServer } from 'firebase/firestore';
import { db } from './lib/firebase';
import Layout from './components/Layout';
import Home from './pages/Home';
import Onboarding from './pages/Onboarding';
import AIAssistant from './pages/AIAssistant';
import Plans from './pages/Plans';
import Workout from './pages/Workout';
import Tracker from './pages/Tracker';

export default function App() {
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    }
    testConnection();
  }, []);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/ai" element={<AIAssistant />} />
        <Route path="/plans" element={<Plans />} />
        <Route path="/workout" element={<Workout />} />
        <Route path="/tracker" element={<Tracker />} />
      </Route>
    </Routes>
  );
}
