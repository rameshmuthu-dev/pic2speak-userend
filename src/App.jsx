import React, { lazy, Suspense } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdventureMap from './pages/AdventureMap';

const HomePage = lazy(() => import('./home/HomePage'));
const ProtectedRoute = lazy(() => import('./components/ProtectedRoute'));
const SentenceList = lazy(() => import('./pages/SentenceList'));
const PlayHub = lazy(() => import('./pages/playhub/PlayHub'));
const SentenceBuilder = lazy(() => import('./pages/playhub/games/SentenceBuilder'));
const StandaloneGamePage = lazy(() => import('./pages/playhub/StandaloneGamePage'));

function App() {
  const location = useLocation();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const isFullscreenPage =
    location.pathname === '/adventure-map' ||
    location.pathname === '/play' ||
    location.pathname === '/play/sentence-builder' ||
    location.pathname.startsWith('/play/') ||
    location.pathname.startsWith('/sentence-list/');

  return (
    <div className="font-sans min-h-screen w-full max-w-full overflow-x-hidden bg-warm-cream flex flex-col">
      <Navbar />
      <main className={isFullscreenPage ? 'grow flex flex-col min-h-0 w-full' : 'container mx-auto px-4 py-6 grow w-full max-w-full overflow-x-hidden'}>
        <Suspense fallback={<div className="text-center py-10 text-xl font-semibold">Loading...</div>}>
          <Routes>
            <Route 
              path="/" 
              element={isAuthenticated ? <Navigate to="/adventure-map" replace /> : <HomePage />} 
            />
            <Route element={<ProtectedRoute />}>
              <Route path="/adventure-map" element={<AdventureMap />} />
              <Route path="/play" element={<PlayHub />} />
              <Route path="/play/sentence-builder" element={<SentenceBuilder />} />
              {/* Standalone games — rendered by StandaloneGamePage which
                  reads :gameKey and either renders the game or shows a
                  "coming soon / not yet implemented" fallback. */}
              <Route path="/play/:gameKey" element={<StandaloneGamePage />} />
              <Route path="/sentence-list/:lessonMasterId" element={<SentenceList />} />
            </Route>
          </Routes>
        </Suspense>
      </main>
      {!isFullscreenPage && <Footer />}
    </div>
  );
}

export default App;