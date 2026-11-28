import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Gamepad2, ArrowLeft, Clock, Layers, AlertCircle } from 'lucide-react';
import API from '../../api/api';
import Loading from '../../ui/Loading';

/**
 * StandaloneGamePage
 * ──────────────────
 * Catch-all renderer for `/play/:gameKey` routes that do NOT use the
 * Adventure Map lesson flow (e.g. Word Match, Speed Quiz, Story Train, …).
 *
 * Currently renders a "Coming Soon / In Development" holding screen for any
 * game that isn't yet implemented client-side.  As you add real game
 * components, replace the `GAME_COMPONENTS` map below:
 *
 *   const GAME_COMPONENTS = {
 *     word_match:  lazy(() => import('./games/WordMatch')),
 *     speed_quiz:  lazy(() => import('./games/SpeedQuiz')),
 *     story_train: lazy(() => import('./games/StoryTrain')),
 *   };
 */

// ── Add implemented game components here as you build them ─────────────────
const GAME_COMPONENTS = {
  // word_match: React.lazy(() => import('./games/WordMatch')),
  // speed_quiz: React.lazy(() => import('./games/SpeedQuiz')),
};
// ───────────────────────────────────────────────────────────────────────────

const StandaloneGamePage = () => {
  const { gameKey } = useParams();
  const navigate = useNavigate();

  const [gameConfig, setGameConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Guard: sentence-builder should never land here — redirect it
    if (gameKey === 'sentence-builder') {
      navigate('/play/sentence-builder', { replace: true });
      return;
    }

    const fetchConfig = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await API.get('/games');
        const allGames = Array.isArray(res.data?.data) ? res.data.data : [];
        const found = allGames.find((g) => g.gameKey === gameKey);
        if (!found) {
          setError(`No game found with key "${gameKey}".`);
        } else {
          setGameConfig(found);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load game configuration.');
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, [gameKey, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-[#0b0e1b] flex items-center justify-center">
        <Loading message={`Loading ${gameKey}…`} />
      </div>
    );
  }

  if (error || !gameConfig) {
    return (
      <div className="min-h-screen w-full bg-[#0b0e1b] flex flex-col items-center justify-center gap-6 px-4">
        <AlertCircle className="w-16 h-16 text-red-400" />
        <p className="text-red-200 font-bold text-lg text-center">{error || 'Game not found.'}</p>
        <button
          onClick={() => navigate('/play')}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold flex items-center gap-2 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Play Hub
        </button>
      </div>
    );
  }

  // If a real component is registered for this gameKey, render it
  const GameComponent = GAME_COMPONENTS[gameKey];
  if (GameComponent) {
    return (
      <React.Suspense
        fallback={
          <div className="min-h-screen w-full bg-[#0b0e1b] flex items-center justify-center">
            <Loading message={`Starting ${gameConfig.title}…`} />
          </div>
        }
      >
        <GameComponent gameConfig={gameConfig} />
      </React.Suspense>
    );
  }

  // ── Holding / Coming-Soon screen ──────────────────────────────────────────
  return (
    <div className="min-h-screen w-full bg-[#0b0e1b] text-slate-100 flex flex-col overflow-x-hidden">
      <div className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto px-4 py-10 text-center gap-8">

        {/* Back button */}
        <button
          onClick={() => navigate('/play')}
          className="self-start flex items-center gap-2 text-slate-400 hover:text-teal-300 text-sm font-bold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Play Hub
        </button>

        {/* Thumbnail */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative w-full max-w-md rounded-3xl overflow-hidden border border-indigo-900/60 shadow-2xl"
        >
          {gameConfig.thumbnailUrl ? (
            <img
              src={gameConfig.thumbnailUrl}
              alt={gameConfig.title}
              className="w-full h-52 sm:h-64 object-cover grayscale-[30%]"
            />
          ) : (
            <div className="w-full h-52 sm:h-64 bg-indigo-950/40 flex items-center justify-center">
              <Gamepad2 className="w-20 h-20 text-slate-700" />
            </div>
          )}

          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e1b]/90 via-[#0b0e1b]/30 to-transparent" />

          <div className="absolute bottom-0 left-0 right-0 p-6 text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold mb-2">
              <Clock className="w-3.5 h-3.5" />
              Coming Soon
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {gameConfig.title}
            </h1>
          </div>
        </motion.div>

        {/* Description */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="space-y-3"
        >
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            {gameConfig.description || 'This game is currently in development.'}
          </p>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/60 border border-slate-800 text-slate-500 text-xs font-bold">
            <Layers className="w-3.5 h-3.5" />
            Standalone Game · <code className="font-mono">{gameConfig.gameKey}</code>
          </div>
        </motion.div>

        {/* CTA */}
        <button
          onClick={() => navigate('/play')}
          className="px-8 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-black text-sm transition-all shadow-[0_0_20px_rgba(45,212,191,0.3)] active:scale-95"
        >
          Explore Other Games
        </button>
      </div>
    </div>
  );
};

export default StandaloneGamePage;
