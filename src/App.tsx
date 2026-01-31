import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './lib/supabase';
import type { Session } from '@supabase/supabase-js';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import Categories from './components/Categories';
import './index.css'; // Ensure Tailwind is applied

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#242424] text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={!session ? <Auth /> : <Navigate to="/dashboard" replace />}
        />
        <Route
          path="/auth"
          element={!session ? <Auth /> : <Navigate to="/dashboard" replace />}
        />
        <Route
          path="/dashboard"
          element={
            session ? <Dashboard /> : <Navigate to="/" replace />
          }
        />
        {/* Placeholder routes for now */}
        <Route path="/transactions" element={session ? <Dashboard /> : <Navigate to="/" replace />} />
        <Route path="/categories" element={session ? <Categories /> : <Navigate to="/" replace />} />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
