import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import History from './pages/History';
import useSocket from './hooks/useSocket';

function AppContent() {
  // Initialize Socket.io connection and listeners
  useSocket();

  return (
    <div className="min-h-screen bg-[#0f0f1a] bg-dots text-slate-100 flex flex-col font-sans selection:bg-primary/30 selection:text-white">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/history" element={<History />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
