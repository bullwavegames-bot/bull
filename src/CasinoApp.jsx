import React, { useState, useEffect, useRef } from 'react';
import Matter from 'matter-js';
import { getCurrentUser, logoutUser } from './auth';

// Game Metadata Configuration
const gameMeta = {
  dice: { title: 'Dice', emoji: '🎲' },
  plinko: { title: 'Plinko', emoji: '⚪' },
  limbo: { title: 'Limbo', emoji: '📈' },
  mines: { title: 'Mines', emoji: '💣' },
  wheel: { title: 'Wheel', emoji: '🎡' },
  aviator: { title: 'Aviator', emoji: '✈️' },
  keno: { title: 'Keno', emoji: '🔢' },
  hilo: { title: 'Hi-Lo', emoji: '🃏' },
  roulette: { title: 'Roulette', emoji: '🎯' },
  chicken: { title: 'Chicken Road', emoji: '🐔' },
  moles: { title: 'Moles', emoji: '🐹' },
  flip: { title: 'Coin Flip', emoji: '🪙' },
  pump: { title: 'Pump', emoji: '🎈' },
  wingo: { title: 'WinGo', emoji: '🎨' },
  tradingchart: { title: 'Trading Chart', emoji: '📈' },
  oddeven: { title: 'Odd/Even', emoji: '⚖️' }
};

const outcomeGameNames = {
  dice: 'Dice', plinko: 'Plinko', limbo: 'Limbo', mines: 'Mines',
  wheel: 'Wheel', aviator: 'Aviator', keno: 'Keno', hilo: 'Hi-Lo',
  roulette: 'Roulette', chicken: 'Chicken Road', moles: 'Moles',
  flip: 'Coin Flip', pump: 'Pump', wingo: 'WinGo', tradingchart: 'Trading Chart',
  oddeven: 'Odd/Even'
};

const proPlayers = [
  { name: 'Ace Turner', handle: '@aceturner', tag: 'High Roller', avatar: '🂡', stat: '1.24M won · 320 sessions' },
  { name: 'Nadia Cross', handle: '@nadiac', tag: 'Plinko Specialist', avatar: '⚪', stat: '812K won · 5.1K drops' },
  { name: 'Marcus Reyes', handle: '@mreyes', tag: 'Mines Runner', avatar: '💣', stat: '640K won · 92% cashout rate' },
  { name: 'Priya Shah', handle: '@priyashah', tag: 'Aviator Ace', avatar: '✈️', stat: '2.03M won · 14.2× best flight' },
  { name: 'Diego Reyes', handle: '@diegor', tag: 'Wheel Spinner', avatar: '🎡', stat: '455K won · 1.1K spins' },
  { name: 'Elena Vos', handle: '@elenavos', tag: 'Roulette Pro', avatar: '🎯', stat: '980K won · Green hunter' },
  { name: 'Kenji Tanaka', handle: '@kenjit', tag: 'Keno Grinder', avatar: '🔢', stat: '310K won · 10/10 hit twice' },
  { name: 'Sofia Blanc', handle: '@sofiab', tag: 'Hi-Lo Streaker', avatar: '🃏', stat: '505K won · 21 win streak' },
  { name: 'Omar Hicks', handle: '@omarh', tag: 'Limbo Chaser', avatar: '📈', stat: '1.1M won · 900× top clear' },
  { name: 'Elena Popov', handle: '@lenap', tag: 'Chicken Road Vet', avatar: '🐔', stat: '275K won · Lane 10 finisher' },
  { name: 'Tariq Osei', handle: '@tariqo', tag: 'Coin Flip King', avatar: '🪙', stat: '190K won · 63% win rate' },
  { name: 'Ivy Lam', handle: '@ivylam', tag: 'Pump Daredevil', avatar: '🎈', stat: '340K won · 27 pumps peak' },
  { name: 'Rafael Silva', handle: '@rafaels', tag: 'Moles Hunter', avatar: '🐹', stat: '220K won · 21/22 cleared' }
];

const forYouGames = ['aviator', 'dice', 'mines', 'roulette', 'plinko', 'keno'];

export default function CasinoApp() {
  const [balance, setBalance] = useState(() => {
    return parseFloat(localStorage.getItem('bw_balance') || '1000.00');
  });
  const [currentView, setCurrentView] = useState(() => {
    return localStorage.getItem('bw_last_played') || 'lobby';
  });
  const [savedGames, setSavedGames] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bw_saved_games') || '[]');
    } catch {
      return [];
    }
  });
  const [followingSet, setFollowingSet] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem('bw_following') || '[]'));
    } catch {
      return new Set();
    }
  });
  const [betHistory, setBetHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bw_bet_history') || '[]');
    } catch {
      return [];
    }
  });
  const [sidebarHidden, setSidebarHidden] = useState(false);
  const [comingSoonMessage, setComingSoonMessage] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFollowingOriginals, setIsFollowingOriginals] = useState(false);
  const [originalsPlayingCount, setOriginalsPlayingCount] = useState(2145);
  const [balancePulse, setBalancePulse] = useState(false);

  // Active outcomes states for flash messages in individual panels
  const [outcomes, setOutcomes] = useState({
    dice: null, plinko: null, limbo: null, mines: null, wheel: null,
    aviator: null, keno: null, hilo: null, roulette: null, chicken: null,
    moles: null, flip: null, pump: null, wingo: null, tradingchart: null,
    oddeven: null
  });

  const [playingCounts, setPlayingCounts] = useState({
    dice: 1416, plinko: 707, limbo: 1707, mines: 287, wheel: 386, aviator: 475,
    keno: 1587, hilo: 327, roulette: 969, chicken: 243, moles: 442, flip: 1866,
    pump: 1802, wingo: 1204, tradingchart: 861, oddeven: 1530
  });

  // Local storage synchronizations
  useEffect(() => {
    localStorage.setItem('bw_balance', balance.toFixed(2));
  }, [balance]);

  useEffect(() => {
    localStorage.setItem('bw_saved_games', JSON.stringify(savedGames));
  }, [savedGames]);

  useEffect(() => {
    localStorage.setItem('bw_following', JSON.stringify([...followingSet]));
  }, [followingSet]);

  useEffect(() => {
    localStorage.setItem('bw_bet_history', JSON.stringify(betHistory));
  }, [betHistory]);

  // Handle dynamic player counts ticking
  useEffect(() => {
    const timer = setInterval(() => {
      setPlayingCounts(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(key => {
          next[key] = Math.max(20, next[key] + Math.floor((Math.random() - 0.5) * 14));
        });
        return next;
      });
      setOriginalsPlayingCount(prev => Math.max(500, prev + Math.floor((Math.random() - 0.5) * 30)));
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  // Shared outcomes recorder
  const recordBet = (gameKey, win, net) => {
    const gameName = outcomeGameNames[gameKey] || gameKey;
    setBetHistory(prev => {
      const newHistory = [{ game: gameName, win, net, ts: Date.now() }, ...prev];
      if (newHistory.length > 150) newHistory.length = 150;
      return newHistory;
    });

    if (win) {
      setBalancePulse(true);
      setTimeout(() => setBalancePulse(false), 700);
    }
  };

  // Daily Spin integration: the feature lives outside this component and
  // can't call setBalance/setBetHistory directly, so it dispatches this
  // event instead. Writing straight to localStorage would get silently
  // overwritten the next time this component's own balance/betHistory
  // state saves itself, so credits must land in real state here.
  useEffect(() => {
    function handleDailySpinCredit(e) {
      const amount = Number(e.detail?.amount) || 0;
      if (amount <= 0) return;
      setBalance(b => +(b + amount).toFixed(2));
      setBetHistory(prev => {
        const newHistory = [{ game: 'Daily Spin', win: true, net: amount, ts: Date.now() }, ...prev];
        if (newHistory.length > 150) newHistory.length = 150;
        return newHistory;
      });
      setBalancePulse(true);
      setTimeout(() => setBalancePulse(false), 700);
    }
    window.addEventListener('bw:daily-spin-credit', handleDailySpinCredit);
    return () => window.removeEventListener('bw:daily-spin-credit', handleDailySpinCredit);
  }, []);

  const flashOutcome = (gameKey, win, text) => {
    setOutcomes(prev => ({
      ...prev,
      [gameKey]: text ? { win, text } : null
    }));
  };

  // Saved Games methods
  const isGameSaved = (id) => savedGames.includes(id);
  const toggleSaveGame = (id) => {
    setSavedGames(prev => {
      if (prev.includes(id)) {
        return prev.filter(x => x !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // Following methods
  const togglePlayerFollow = (handle) => {
    setFollowingSet(prev => {
      const next = new Set(prev);
      if (next.has(handle)) {
        next.delete(handle);
      } else {
        next.add(handle);
      }
      return next;
    });
  };

  // Navigations
  const showLobby = () => {
    setCurrentView('lobby');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const showGame = (name) => {
    setCurrentView(name);
    if (gameMeta[name]) {
      localStorage.setItem('bw_last_played', name);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const continuePlaying = () => {
    const last = localStorage.getItem('bw_last_played');
    if (last && gameMeta[last]) {
      showGame(last);
    } else {
      setComingSoonMessage("You haven't played a game yet — pick one from the lobby to get started!");
    }
  };

  // Render original SVGs for game card cover & detail banner
  const renderGameArt = (id) => {
    switch (id) {
      case 'dice':
        return (
          <svg viewBox="0 0 64 64">
            <rect x="6" y="26" width="26" height="26" rx="6" fill="#fff" fillOpacity="0.92" />
            <circle cx="13" cy="33" r="2.4" fill="#3a0d14" />
            <circle cx="25" cy="45" r="2.4" fill="#3a0d14" />
            <circle cx="13" cy="45" r="2.4" fill="#3a0d14" />
            <circle cx="25" cy="33" r="2.4" fill="#3a0d14" />
            <circle cx="19" cy="39" r="2.4" fill="#3a0d14" />
            <rect x="32" y="12" width="26" height="26" rx="6" fill="#D9A62E" />
            <circle cx="39" cy="19" r="2.4" fill="#3a0d14" />
            <circle cx="51" cy="31" r="2.4" fill="#3a0d14" />
            <circle cx="39" cy="31" r="2.4" fill="#3a0d14" />
            <circle cx="51" cy="19" r="2.4" fill="#3a0d14" />
          </svg>
        );
      case 'plinko':
        return (
          <svg viewBox="0 0 64 64">
            <circle cx="32" cy="10" r="4" fill="#fff" />
            <circle cx="24" cy="24" r="3" fill="#8fa0e0" />
            <circle cx="40" cy="24" r="3" fill="#8fa0e0" />
            <circle cx="16" cy="38" r="3" fill="#8fa0e0" />
            <circle cx="32" cy="38" r="3" fill="#8fa0e0" />
            <circle cx="48" cy="38" r="3" fill="#8fa0e0" />
            <rect x="10" y="50" width="10" height="8" rx="2" fill="#D9A62E" />
            <rect x="27" y="50" width="10" height="8" rx="2" fill="#3FCF8E" />
            <rect x="44" y="50" width="10" height="8" rx="2" fill="#D9A62E" />
          </svg>
        );
      case 'limbo':
        return (
          <svg viewBox="0 0 64 64">
            <path d="M8 48 Q 24 48 32 34 T 56 12" stroke="#eafff2" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M46 12 L56 12 L56 22" stroke="#eafff2" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case 'mines':
        return (
          <svg viewBox="0 0 64 64">
            <rect x="8" y="8" width="14" height="14" rx="3" fill="#5c2027" />
            <rect x="25" y="8" width="14" height="14" rx="3" fill="#3a1418" />
            <rect x="42" y="8" width="14" height="14" rx="3" fill="#3a1418" />
            <rect x="8" y="25" width="14" height="14" rx="3" fill="#3a1418" />
            <rect x="25" y="25" width="14" height="14" rx="3" fill="#E5484D" />
            <rect x="42" y="25" width="14" height="14" rx="3" fill="#3a1418" />
            <rect x="8" y="42" width="14" height="14" rx="3" fill="#3a1418" />
            <rect x="25" y="42" width="14" height="14" rx="3" fill="#3a1418" />
            <rect x="42" y="42" width="14" height="14" rx="3" fill="#3a1418" />
            <circle cx="32" cy="32" r="5" fill="#1a0508" />
          </svg>
        );
      case 'wheel':
        return (
          <svg viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="26" fill="#3a1550" />
            <path d="M32 32 L32 6 A26 26 0 0 1 54.5 19 Z" fill="#D9A62E" />
            <path d="M32 32 L54.5 19 A26 26 0 0 1 54.5 45 Z" fill="#a24fcf" />
            <path d="M32 32 L54.5 45 A26 26 0 0 1 32 58 Z" fill="#D9A62E" />
            <path d="M32 32 L32 58 A26 26 0 0 1 9.5 45 Z" fill="#a24fcf" />
            <path d="M32 32 L9.5 45 A26 26 0 0 1 9.5 19 Z" fill="#D9A62E" />
            <path d="M32 32 L9.5 19 A26 26 0 0 1 32 6 Z" fill="#a24fcf" />
            <circle cx="32" cy="32" r="6" fill="#0A0C10" stroke="#D9A62E" strokeWidth="2" />
          </svg>
        );
      case 'aviator':
        return (
          <svg viewBox="0 0 64 64">
            <path d="M8 50 Q 26 50 34 36 T 50 14" stroke="#D9A62E" strokeWidth="3" fill="none" strokeLinecap="round" />
            <g transform="translate(44,10) rotate(-35)">
              <path d="M0 6 L14 0 L0 -6 L3 0 Z" fill="#fff" />
            </g>
          </svg>
        );
      case 'keno':
        return (
          <svg viewBox="0 0 64 64">
            <circle cx="20" cy="24" r="13" fill="#D9A62E" />
            <text x="20" y="29" fontSize="14" fontWeight="800" fill="#3a1f08" textAnchor="middle" fontFamily="monospace">7</text>
            <circle cx="44" cy="20" r="10" fill="#fff" />
            <text x="44" y="24" fontSize="11" fontWeight="800" fill="#3a1f08" textAnchor="middle" fontFamily="monospace">3</text>
            <circle cx="38" cy="42" r="11" fill="#3FCF8E" />
            <text x="38" y="46" fontSize="12" fontWeight="800" fill="#0d2410" textAnchor="middle" fontFamily="monospace">9</text>
          </svg>
        );
      case 'hilo':
        return (
          <svg viewBox="0 0 64 64">
            <g transform="rotate(-14 32 32)">
              <rect x="18" y="12" width="24" height="34" rx="4" fill="#fff" />
              <text x="30" y="30" fontSize="14" fontWeight="800" fill="#0d2410" textAnchor="middle" fontFamily="serif">K</text>
            </g>
            <g transform="rotate(14 32 32)">
              <rect x="22" y="12" width="24" height="34" rx="4" fill="#2f7a48" />
              <text x="34" y="30" fontSize="14" fontWeight="800" fill="#fff" textAnchor="middle" fontFamily="serif">A</text>
            </g>
          </svg>
        );
      case 'roulette':
        return (
          <svg viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="26" fill="#3a1418" />
            <circle cx="32" cy="32" r="26" fill="none" stroke="#D9A62E" strokeWidth="1.5" />
            <path d="M32 32 L32 6 A26 26 0 0 1 50.4 13.6 Z" fill="#E5484D" />
            <path d="M32 32 L50.4 13.6 A26 26 0 0 1 58 32 Z" fill="#1a1a1a" />
            <path d="M32 32 L58 32 A26 26 0 0 1 50.4 50.4 Z" fill="#E5484D" />
            <path d="M32 32 L50.4 50.4 A26 26 0 0 1 32 58 Z" fill="#1a1a1a" />
            <path d="M32 32 L32 58 A26 26 0 0 1 13.6 50.4 Z" fill="#E5484D" />
            <path d="M32 32 L13.6 50.4 A26 26 0 0 1 6 32 Z" fill="#1a1a1a" />
            <path d="M32 32 L6 32 A26 26 0 0 1 13.6 13.6 Z" fill="#3FCF8E" />
            <path d="M32 32 L13.6 13.6 A26 26 0 0 1 32 6 Z" fill="#1a1a1a" />
            <circle cx="32" cy="32" r="7" fill="#0A0C10" stroke="#D9A62E" strokeWidth="2" />
            <circle cx="32" cy="32" r="2.4" fill="#fff" />
          </svg>
        );
      case 'chicken':
        return (
          <svg viewBox="0 0 64 64">
            <rect x="4" y="46" width="56" height="6" rx="2" fill="#4a3a10" />
            <rect x="4" y="46" width="12" height="6" fill="#E5484D" opacity="0.7" />
            <rect x="24" y="46" width="12" height="6" fill="#3FCF8E" opacity="0.55" />
            <rect x="44" y="46" width="12" height="6" fill="#3FCF8E" opacity="0.8" />
            <g transform="translate(20,16)">
              <ellipse cx="10" cy="18" rx="10" ry="9" fill="#fff" />
              <circle cx="10" cy="6" r="7" fill="#fff" />
              <path d="M4 2 L2 -4 L8 0 Z" fill="#E5484D" />
              <circle cx="13" cy="4" r="1.4" fill="#1a1a1a" />
              <path d="M17 5 L23 6 L17 8 Z" fill="#D9A62E" />
            </g>
          </svg>
        );
      case 'moles':
        return (
          <svg viewBox="0 0 64 64">
            <ellipse cx="32" cy="50" rx="28" ry="8" fill="#0f2a0a" />
            <circle cx="16" cy="46" rx="8" r="7" fill="#1a3a12" />
            <circle cx="48" cy="46" r="7" fill="#1a3a12" />
            <circle cx="32" cy="50" r="8" fill="#1a3a12" />
            <g transform="translate(24,20)">
              <ellipse cx="8" cy="14" rx="9" ry="10" fill="#8a5a2a" />
              <circle cx="4" cy="6" r="2.6" fill="#8a5a2a" />
              <circle cx="12" cy="6" r="2.6" fill="#8a5a2a" />
              <ellipse cx="8" cy="16" rx="4" ry="3" fill="#c98a52" />
              <circle cx="5" cy="12" r="1.2" fill="#1a1a1a" />
              <circle cx="11" cy="12" r="1.2" fill="#1a1a1a" />
              <path d="M6 17 Q8 19 10 17" stroke="#1a1a1a" strokeWidth="1" fill="none" />
            </g>
          </svg>
        );
      case 'flip':
        return (
          <svg viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="22" fill="#D9A62E" />
            <circle cx="32" cy="32" r="22" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="2" />
            <circle cx="32" cy="32" r="15" fill="none" stroke="#3a1f08" strokeWidth="1.5" strokeOpacity="0.5" />
            <text x="32" y="39" fontSize="18" fontWeight="800" fill="#3a1f08" textAnchor="middle" fontFamily="serif">H</text>
            <ellipse cx="32" cy="32" rx="22" ry="6" fill="#fff" opacity="0.12" />
          </svg>
        );
      case 'pump':
        return (
          <svg viewBox="0 0 64 64">
            <circle cx="32" cy="30" r="18" fill="#E5484D" />
            <path d="M32 12 Q28 6 32 2 Q36 6 32 12" fill="#3FCF8E" />
            <rect x="29" y="46" width="6" height="12" rx="2" fill="#4a2a4a" />
            <circle cx="32" cy="30" r="18" fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="2" />
            <ellipse cx="26" cy="24" rx="5" ry="7" fill="#fff" opacity="0.18" />
          </svg>
        );
      default:
        const meta = gameMeta[id] || { emoji: '🎮' };
        return <div className="emoji-art">{meta.emoji}</div>;
    }
  };

  const currentUser = getCurrentUser();

  const handleLogout = () => {
    logoutUser();
    window.location.reload();
  };

  const filteredGames = Object.keys(gameMeta).filter(id => {
    return gameMeta[id].title.toLowerCase().includes(searchQuery.trim().toLowerCase());
  });

  return (
    <>
      {/* TOPBAR */}
      <div className="topbar">
        <button className="menu-btn" onClick={() => setSidebarHidden(v => !v)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>
        <div className="pill-toggle">
          <button className="active">Casino</button>
          <button onClick={() => setComingSoonMessage('Sports betting is on the way — check back soon!')}>Sports</button>
        </div>
        <div className="logo" onClick={showLobby}>
          <img src="/images/bullwave-logo.png" alt="Bullwave Games" className="bullwave-logo" />
        </div>
        <div className={`balance ${balancePulse ? 'balance-win-pulse' : ''}`}>
          <span className="label">Credits</span>
          <span className="amount num" id="balanceDisplay">
            {balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className="topbar-actions">
          {currentUser ? (
            <button className="btn-ghost" title="Click to log out" onClick={handleLogout}>
              {currentUser.username}
            </button>
          ) : (
            <>
              <button className="btn-ghost" onClick={() => window.location.href = '/login'}>Login</button>
              <button className="btn-solid" onClick={() => window.location.href = '/register'}>Register</button>
            </>
          )}
        </div>
      </div>

      <div className="app-body">
        {/* SIDEBAR */}
        <aside className={`sidebar ${sidebarHidden ? 'hidden' : ''}`}>
          <div className={`side-item ${currentView === 'saved' ? 'active' : ''}`} onClick={() => showGame('saved')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
            </svg>
            Saved Games
          </div>
          <div className={`side-item ${currentView === 'following' ? 'active' : ''}`} onClick={() => showGame('following')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.6l-1-1a5.5 5.5 0 00-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 000-7.8z" />
            </svg>
            Following
          </div>
          <div className="side-item" onClick={continuePlaying}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
            Continue Playing
          </div>
          <div className={`side-item ${currentView === 'foryou' ? 'active' : ''}`} onClick={() => showGame('foryou')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v4l3 2" />
            </svg>
            Games For You
          </div>
          <div className={`side-item ${currentView === 'mybets' ? 'active' : ''}`} onClick={() => showGame('mybets')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M4 12h10M4 18h7" />
            </svg>
            My Bets
          </div>
          <div className="side-sep"></div>
          <div className="side-label">Games</div>
          <div className="side-item" onClick={showLobby}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="3" />
            </svg>
            Only on Bullwave
          </div>
          <div className="side-item" onClick={() => setComingSoonMessage("New releases coming soon — we're cooking up something new.")}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2l2.5 6.5L21 11l-6.5 2.5L12 20l-2.5-6.5L3 11l6.5-2.5z" />
            </svg>
            New Releases
          </div>
          <div className={`side-item ${currentView === 'lobby' ? 'active' : ''}`} onClick={showLobby}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            Bullwave Originals
          </div>
          <div className={`side-item ${currentView === 'livecasino' ? 'active' : ''}`} onClick={() => showGame('livecasino')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="6" width="18" height="13" rx="2" />
              <path d="M8 3h8" />
            </svg>
            Live Casino
          </div>
        </aside>

        {/* CONTENT COLUMN */}
        <div className="content-col">
          <main>
            {/* LOBBY VIEW */}
            {currentView === 'lobby' && (
              <section id="view-lobby">
                <div className="originals-hero">
                  <div className="originals-logo-tile">
                    <img src="/images/bull-icon.png" alt="Bullwave Bull" />
                  </div>
                  <div className="originals-copy">
                    <h1>Bullwave Originals</h1>
                    <div className="originals-stats">
                      <span>
                        <span className="live-dot"></span>
                        <b id="statPlaying">{originalsPlayingCount.toLocaleString('en-US')}</b> Playing
                      </span>
                      <span><b>16</b> Games</span>
                      <span><b>1,000.00</b> Play Credits</span>
                      <span><b>Demo</b> Wagering</span>
                    </div>
                    <button
                      className={`follow-btn ${isFollowingOriginals ? 'is-following' : ''}`}
                      onClick={() => setIsFollowingOriginals(v => !v)}
                    >
                      {isFollowingOriginals ? '✓ Following' : '♡ Follow'}
                    </button>
                    <p>
                      Original casino games built for speed and transparency. Play Dice, Plinko, Mines, Crash and casino
                      classics like Roulette — all on a play-credit balance, no real money involved.
                    </p>
                  </div>
                  <div className="originals-die">
                    <div className="die-stage">
                      <div className="die">
                        <div className="face f1"><div></div><div></div><div></div><div></div><div className="pip"></div><div></div><div></div><div></div><div></div></div>
                        <div className="face f2"><div className="pip"></div><div></div><div className="pip"></div><div></div><div></div><div></div><div className="pip"></div><div></div><div className="pip"></div></div>
                        <div className="face f3"><div className="pip"></div><div></div><div></div><div></div><div className="pip"></div><div></div><div></div><div></div><div className="pip"></div></div>
                        <div className="face f4"><div className="pip"></div><div></div><div className="pip"></div><div></div><div className="pip"></div><div></div><div className="pip"></div><div></div><div className="pip"></div></div>
                        <div className="face f5"><div className="pip"></div><div></div><div className="pip"></div><div></div><div></div><div></div><div></div><div></div><div></div></div>
                        <div className="face f6"><div className="pip"></div><div className="pip"></div><div className="pip"></div><div></div><div></div><div></div><div className="pip"></div><div className="pip"></div><div className="pip"></div></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="search-bar">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M21 21l-4.3-4.3" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Search Bullwave games"
                    value={searchQuery}
                    onInput={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="filter-row">
                  <div className="filter-chip">All Publishers</div>
                  <div className="spacer"></div>
                  <div className="sort-chip">⇅ Sort</div>
                  <div className="sort-select">Popular ▾</div>
                </div>

                <div className="grid" id="gameGrid">
                  {filteredGames.map(id => (
                    <div className="game-card" key={id} onClick={() => showGame(id)}>
                      <div className={`game-cover cover-${id}`}>
                        <div className="glow"></div>
                        <div className="art">{renderGameArt(id)}</div>
                        <div className="tile-badge">Bullwave Originals</div>
                        <div className="tile-title">{id.toUpperCase()}</div>
                        <div className="play-overlay">
                          <div className="btn">
                            <svg viewBox="0 0 24 24" fill="#171205">
                              <path d="M6 4l14 8-14 8V4z" />
                            </svg>
                          </div>
                        </div>
                      </div>
                      <div className="tile-meta">
                        <span className="live-dot"></span>
                        <span>{playingCounts[id]?.toLocaleString('en-US')} playing</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* SAVED GAMES VIEW */}
            {currentView === 'saved' && (
              <section id="view-saved" className="game-view active">
                <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
                <div className="view-banner cover-mines">
                  <div className="banner-text">
                    <h2>Saved Games</h2>
                    <p>Your pinned games, one tap away.</p>
                  </div>
                  <svg viewBox="0 0 64 64">
                    <path
                      d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"
                      transform="translate(20,12) scale(1.4)"
                      fill="none"
                      stroke="#D9A62E"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
                <div id="savedGamesGrid" className="saved-games-grid">
                  {savedGames.length === 0 ? (
                    <div className="empty-state">
                      No saved games yet. Open any game and tap <b>☆ Save game</b> to pin it here.
                    </div>
                  ) : (
                    savedGames.map(id => {
                      const meta = gameMeta[id] || { title: id, emoji: '🎮' };
                      return (
                        <div className="saved-game-card" key={id} onClick={() => showGame(id)}>
                          <button
                            type="button"
                            className="saved-game-remove"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              toggleSaveGame(id);
                            }}
                            aria-label="Remove"
                          >
                            ✕
                          </button>
                          <div className="saved-game-icon">{meta.emoji}</div>
                          <div className="saved-game-title">{meta.title}</div>
                          <div className="saved-game-play">▶ Play now</div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            )}

            {/* FOLLOWING VIEW */}
            {currentView === 'following' && (
              <section id="view-following" className="game-view active">
                <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
                <div className="view-banner cover-wheel">
                  <div className="banner-text">
                    <h2>Following</h2>
                    <p>Pro players putting up the biggest wins on Bullwave.</p>
                  </div>
                  <svg viewBox="0 0 64 64">
                    <path
                      d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.6l-1-1a5.5 5.5 0 00-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 000-7.8z"
                      transform="translate(10,10) scale(1.3)"
                      fill="#D9A62E"
                    />
                  </svg>
                </div>
                <div id="followingGrid" className="following-grid">
                  {proPlayers.map(p => {
                    const isFollowing = followingSet.has(p.handle);
                    return (
                      <div className="player-card" key={p.handle}>
                        <div className="player-avatar">{p.avatar}</div>
                        <div className="player-info">
                          <div className="player-name">
                            {p.name} <span className="player-handle">{p.handle}</span>
                          </div>
                          <div className="player-tag">{p.tag}</div>
                          <div className="player-stat">{p.stat}</div>
                        </div>
                        <button
                          className={`player-follow-btn ${isFollowing ? 'following' : ''}`}
                          onClick={() => togglePlayerFollow(p.handle)}
                        >
                          {isFollowing ? '✓ Following' : '+ Follow'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* GAMES FOR YOU VIEW */}
            {currentView === 'foryou' && (
              <section id="view-foryou" className="game-view active">
                <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
                <div className="view-banner cover-aviator">
                  <div className="banner-text">
                    <h2>Games For You</h2>
                    <p>The most-played Bullwave Originals right now.</p>
                  </div>
                  <svg viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="9" fill="#D9A62E" />
                  </svg>
                </div>
                <div id="forYouGrid" className="grid">
                  {forYouGames.map(id => {
                    const meta = gameMeta[id];
                    return (
                      <div className="game-card" key={id} onClick={() => showGame(id)}>
                        <div className={`game-cover cover-${id}`}>
                          <div className="glow"></div>
                          <div className="art">{renderGameArt(id)}</div>
                          <div className="tile-badge">🔥 Most Played</div>
                          <div className="tile-title">{meta.title.toUpperCase()}</div>
                          <div className="play-overlay">
                            <div className="btn">
                              <svg viewBox="0 0 24 24" fill="#171205">
                                <path d="M6 4l14 8-14 8V4z" />
                              </svg>
                            </div>
                          </div>
                        </div>
                        <div className="tile-meta">
                          <span className="live-dot"></span>
                          <span>Trending now</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* MY BETS VIEW */}
            {currentView === 'mybets' && (
              <section id="view-mybets" className="game-view active">
                <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
                <div className="view-banner cover-keno">
                  <div className="banner-text">
                    <h2>My Bets</h2>
                    <p>Your recent wins and losses, across every game.</p>
                  </div>
                  <svg viewBox="0 0 64 64">
                    <path
                      d="M4 6h16M4 12h10M4 18h7"
                      transform="translate(20,20) scale(1.2)"
                      stroke="#D9A62E"
                      strokeWidth="2"
                      fill="none"
                    />
                  </svg>
                </div>
                <div className="bet-history-summary">
                  <div className="bet-summary-card">
                    <span>Total wagers</span>
                    <b id="betStatCount" className="num">{betHistory.length}</b>
                  </div>
                  <div className="bet-summary-card">
                    <span>Net result</span>
                    <b
                      id="betStatNet"
                      className="num"
                      style={{
                        color:
                          betHistory.reduce((s, b) => s + b.net, 0) >= 0 ? 'var(--win)' : 'var(--loss)'
                      }}
                    >
                      {((betHistory.reduce((s, b) => s + b.net, 0) >= 0 ? '+' : '') +
                        betHistory.reduce((s, b) => s + b.net, 0).toFixed(2))}
                    </b>
                  </div>
                </div>
                <div id="betHistoryList" className="bet-history-list">
                  {betHistory.length === 0 ? (
                    <div className="empty-state">No bets yet — go play a game!</div>
                  ) : (
                    betHistory.map((b, idx) => {
                      const d = new Date(b.ts);
                      const time = d.toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      });
                      return (
                        <div className={`bet-row ${b.win ? 'win' : 'loss'}`} key={idx}>
                          <div className="bet-row-icon">{b.win ? '▲' : '▼'}</div>
                          <div className="bet-row-game">{b.game}</div>
                          <div className="bet-row-time">{time}</div>
                          <div className="bet-row-amount">
                            {b.win ? '+' : ''}
                            {b.net.toFixed(2)}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            )}

            {/* LIVE CASINO VIEW */}
            {currentView === 'livecasino' && (
              <section id="view-livecasino" className="game-view active">
                <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
                <div className="coming-soon-screen">
                  <div className="coming-soon-icon">🎥</div>
                  <h2>Live Casino</h2>
                  <p>Coming soon</p>
                  <span className="coming-soon-sub">Real dealers, real tables — streaming to Bullwave shortly.</span>
                </div>
              </section>
            )}

            {/* GAMES VIEWS CONTAINER */}
            {currentView === 'dice' && (
              <DiceView
                balance={balance}
                setBalance={setBalance}
                recordBet={recordBet}
                isGameSaved={isGameSaved}
                toggleSaveGame={toggleSaveGame}
                showLobby={showLobby}
                flashOutcome={flashOutcome}
                outcome={outcomes.dice}
              />
            )}

            {currentView === 'plinko' && (
              <PlinkoView
                balance={balance}
                setBalance={setBalance}
                recordBet={recordBet}
                isGameSaved={isGameSaved}
                toggleSaveGame={toggleSaveGame}
                showLobby={showLobby}
                flashOutcome={flashOutcome}
                outcome={outcomes.plinko}
              />
            )}

            {currentView === 'limbo' && (
              <LimboView
                balance={balance}
                setBalance={setBalance}
                recordBet={recordBet}
                isGameSaved={isGameSaved}
                toggleSaveGame={toggleSaveGame}
                showLobby={showLobby}
                flashOutcome={flashOutcome}
                outcome={outcomes.limbo}
              />
            )}

            {currentView === 'mines' && (
              <MinesView
                balance={balance}
                setBalance={setBalance}
                recordBet={recordBet}
                isGameSaved={isGameSaved}
                toggleSaveGame={toggleSaveGame}
                showLobby={showLobby}
                flashOutcome={flashOutcome}
                outcome={outcomes.mines}
              />
            )}

            {currentView === 'wheel' && (
              <WheelView
                balance={balance}
                setBalance={setBalance}
                recordBet={recordBet}
                isGameSaved={isGameSaved}
                toggleSaveGame={toggleSaveGame}
                showLobby={showLobby}
                flashOutcome={flashOutcome}
                outcome={outcomes.wheel}
              />
            )}

            {currentView === 'aviator' && (
              <AviatorView
                balance={balance}
                setBalance={setBalance}
                recordBet={recordBet}
                isGameSaved={isGameSaved}
                toggleSaveGame={toggleSaveGame}
                showLobby={showLobby}
                flashOutcome={flashOutcome}
                outcome={outcomes.aviator}
              />
            )}

            {currentView === 'keno' && (
              <KenoView
                balance={balance}
                setBalance={setBalance}
                recordBet={recordBet}
                isGameSaved={isGameSaved}
                toggleSaveGame={toggleSaveGame}
                showLobby={showLobby}
                flashOutcome={flashOutcome}
                outcome={outcomes.keno}
              />
            )}

            {currentView === 'hilo' && (
              <HiloView
                balance={balance}
                setBalance={setBalance}
                recordBet={recordBet}
                isGameSaved={isGameSaved}
                toggleSaveGame={toggleSaveGame}
                showLobby={showLobby}
                flashOutcome={flashOutcome}
                outcome={outcomes.hilo}
              />
            )}

            {currentView === 'roulette' && (
              <RouletteView
                balance={balance}
                setBalance={setBalance}
                recordBet={recordBet}
                isGameSaved={isGameSaved}
                toggleSaveGame={toggleSaveGame}
                showLobby={showLobby}
                flashOutcome={flashOutcome}
                outcome={outcomes.roulette}
              />
            )}

            {currentView === 'chicken' && (
              <ChickenView
                balance={balance}
                setBalance={setBalance}
                recordBet={recordBet}
                isGameSaved={isGameSaved}
                toggleSaveGame={toggleSaveGame}
                showLobby={showLobby}
                flashOutcome={flashOutcome}
                outcome={outcomes.chicken}
              />
            )}

            {currentView === 'moles' && (
              <MolesView
                balance={balance}
                setBalance={setBalance}
                recordBet={recordBet}
                isGameSaved={isGameSaved}
                toggleSaveGame={toggleSaveGame}
                showLobby={showLobby}
                flashOutcome={flashOutcome}
                outcome={outcomes.moles}
              />
            )}

            {currentView === 'flip' && (
              <FlipView
                balance={balance}
                setBalance={setBalance}
                recordBet={recordBet}
                isGameSaved={isGameSaved}
                toggleSaveGame={toggleSaveGame}
                showLobby={showLobby}
                flashOutcome={flashOutcome}
                outcome={outcomes.flip}
              />
            )}

            {currentView === 'pump' && (
              <PumpView
                balance={balance}
                setBalance={setBalance}
                recordBet={recordBet}
                isGameSaved={isGameSaved}
                toggleSaveGame={toggleSaveGame}
                showLobby={showLobby}
                flashOutcome={flashOutcome}
                outcome={outcomes.pump}
              />
            )}

            {currentView === 'wingo' && (
              <WingoView
                balance={balance}
                setBalance={setBalance}
                recordBet={recordBet}
                isGameSaved={isGameSaved}
                toggleSaveGame={toggleSaveGame}
                showLobby={showLobby}
                flashOutcome={flashOutcome}
                outcome={outcomes.wingo}
              />
            )}

            {currentView === 'tradingchart' && (
              <TradingChartView
                balance={balance}
                setBalance={setBalance}
                recordBet={recordBet}
                isGameSaved={isGameSaved}
                toggleSaveGame={toggleSaveGame}
                showLobby={showLobby}
                flashOutcome={flashOutcome}
                outcome={outcomes.tradingchart}
              />
            )}

            {currentView === 'oddeven' && (
              <OddEvenView
                balance={balance}
                setBalance={setBalance}
                recordBet={recordBet}
                isGameSaved={isGameSaved}
                toggleSaveGame={toggleSaveGame}
                showLobby={showLobby}
                flashOutcome={flashOutcome}
                outcome={outcomes.oddeven}
              />
            )}
          </main>
        </div>
      </div>

      {/* FOOTER */}
      <footer>Demo frontend · play-credit balance only · no real money, payments, or wagering is processed by this page</footer>

      {/* COMING SOON MODAL */}
      {comingSoonMessage && (
        <div className="modal-overlay open" onClick={(e) => e.target === e.currentTarget && setComingSoonMessage(null)}>
          <div className="modal-card">
            <button className="modal-close" onClick={() => setComingSoonMessage(null)}>✕</button>
            <div className="modal-icon">✨</div>
            <h3>Coming Soon</h3>
            <p id="comingSoonMessage">{comingSoonMessage}</p>
            <button className="modal-ok-btn" onClick={() => setComingSoonMessage(null)}>Got it</button>
          </div>
        </div>
      )}
    </>
  );
}

// ==========================================
// 1. DICE VIEW
// ==========================================
function DiceView({ balance, setBalance, recordBet, isGameSaved, toggleSaveGame, showLobby, flashOutcome, outcome }) {
  const [bet, setBet] = useState(10);
  const [diceMode, setDiceMode] = useState('under');
  const [threshold, setThreshold] = useState(50);
  const [rollResult, setRollResult] = useState(50.0);
  const [rolling, setRolling] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const chance = diceMode === 'under' ? threshold : 100 - threshold;
  const boundedChance = Math.max(0.5, Math.min(97.5, chance));
  const mult = 99 / boundedChance;
  const profit = bet * mult - bet;

  const rollDice = () => {
    if (bet <= 0 || rolling) return;
    if (bet > balance) {
      flashOutcome('dice', false, 'Not enough credits');
      return;
    }
    setRolling(true);
    setBalance(b => b - bet);

    const roll = Math.random() * 100;
    const win = diceMode === 'under' ? roll < threshold : roll > threshold;

    setRollResult(roll);
    setShowResult(true);

    setTimeout(() => {
      if (win) {
        const reward = bet * mult;
        setBalance(b => b + reward);
        flashOutcome('dice', true, `Win · +${(reward - bet).toFixed(2)} credits`);
        recordBet('dice', true, reward - bet);
      } else {
        flashOutcome('dice', false, `Loss · -${bet.toFixed(2)} credits`);
        recordBet('dice', false, -bet);
      }
      setRolling(false);
    }, 550);
  };

  return (
    <section id="view-dice" className="game-view active">
      <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
      <button
        type="button"
        className={`save-game-btn ${isGameSaved('dice') ? 'saved' : ''}`}
        onClick={() => toggleSaveGame('dice')}
      >
        {isGameSaved('dice') ? '★ Saved' : '☆ Save game'}
      </button>

      <div className="view-banner cover-dice">
        <div className="banner-text">
          <h2>Dice</h2>
          <p>Roll 0–100, choose your side of the threshold.</p>
        </div>
        <svg viewBox="0 0 64 64">
          <rect x="6" y="26" width="26" height="26" rx="6" fill="#fff" fillOpacity="0.92" />
          <circle cx="13" cy="33" r="2.4" fill="#3a0d14" />
          <circle cx="25" cy="45" r="2.4" fill="#3a0d14" />
          <circle cx="13" cy="45" r="2.4" fill="#3a0d14" />
          <circle cx="25" cy="33" r="2.4" fill="#3a0d14" />
          <circle cx="19" cy="39" r="2.4" fill="#3a0d14" />
          <rect x="32" y="12" width="26" height="26" rx="6" fill="#D9A62E" />
          <circle cx="39" cy="19" r="2.4" fill="#3a0d14" />
          <circle cx="51" cy="31" r="2.4" fill="#3a0d14" />
          <circle cx="39" cy="31" r="2.4" fill="#3a0d14" />
          <circle cx="51" cy="19" r="2.4" fill="#3a0d14" />
        </svg>
      </div>

      <div className="game-layout">
        <div className="panel">
          <div className="field">
            <label>Bet amount</label>
            <div className="bet-input">
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 0))}
                min="1"
                step="1"
              />
              <button onClick={() => setBet(b => Math.max(1, +(b / 2).toFixed(2)))}>½</button>
              <button onClick={() => setBet(b => +(b * 2).toFixed(2))}>2×</button>
            </div>
          </div>
          <div className="field">
            <label>Direction</label>
            <div className="toggle-row">
              <button className={diceMode === 'under' ? 'selected' : ''} onClick={() => setDiceMode('under')}>
                Roll Under
              </button>
              <button className={diceMode === 'over' ? 'selected' : ''} onClick={() => setDiceMode('over')}>
                Roll Over
              </button>
            </div>
          </div>
          <div className="field">
            <label>Threshold: <b className="num" style={{ color: 'var(--text)' }}>{threshold.toFixed(2)}</b></label>
            <input
              type="range"
              min="1"
              max="98"
              value={threshold}
              step="0.5"
              style={{ width: '100%' }}
              onChange={(e) => setThreshold(parseFloat(e.target.value))}
            />
          </div>
          <div className="stat-row">
            <span>Win chance</span>
            <b className="num">{boundedChance.toFixed(2)}%</b>
          </div>
          <div className="stat-row">
            <span>Payout multiplier</span>
            <b className="num">{mult.toFixed(4)}×</b>
          </div>
          <div className="stat-row">
            <span>Profit on win</span>
            <b className="num">{profit.toFixed(2)}</b>
          </div>
          <button className="play-btn" onClick={rollDice} disabled={rolling}>
            Roll
          </button>
        </div>

        <div className="stage">
          <div className="dice-track">
            <div className="track-bar">
              <div
                className="track-fill-loss"
                style={{ width: diceMode === 'under' ? `${100 - threshold}%` : `${threshold}%` }}
              ></div>
              <div
                className="track-fill-win"
                style={{ width: diceMode === 'under' ? `${threshold}%` : `${100 - threshold}%` }}
              ></div>
              <div className="track-marker" style={{ left: `${threshold}%` }}></div>
              <div
                className={`roll-result num ${showResult ? 'show' : ''}`}
                style={{ left: `${rollResult}%`, top: showResult ? '-46px' : '10px' }}
              >
                {rollResult.toFixed(2)}
              </div>
            </div>
            <p className="roll-caption">Last roll lands on the bar above — <b>green</b> zone wins.</p>
          </div>
          {outcome && (
            <div className={`outcome-banner show ${outcome.win ? 'win' : 'loss'}`}>
              {outcome.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 2. PLINKO VIEW (Matter.js Physics Canvas)
// ==========================================
const plinkoRiskProfiles = {
  low: [1.5, 1.2, 1.1, 1.0, 0.5, 1.0, 1.1, 1.2, 1.5],
  medium: [3, 1.8, 1.2, 0.7, 0.4, 0.7, 1.2, 1.8, 3],
  high: [9, 3, 1.2, 0.4, 0.2, 0.4, 1.2, 3, 9]
};

function PlinkoView({ balance, setBalance, recordBet, isGameSaved, toggleSaveGame, showLobby, flashOutcome, outcome }) {
  const [bet, setBet] = useState(10);
  const [risk, setRisk] = useState('low');

  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const activeBallsRef = useRef([]);
  const animFrameIdRef = useRef(null);

  const multipliers = plinkoRiskProfiles[risk];
  const rows = 9;
  const pegRadius = 5;
  const margin = 30;
  const CW = 560;
  const CH = 420;

  // Track dependencies via refs for use inside loops
  const balanceRef = useRef(balance);
  useEffect(() => {
    balanceRef.current = balance;
  }, [balance]);

  const recordBetRef = useRef(recordBet);
  useEffect(() => {
    recordBetRef.current = recordBet;
  }, [recordBet]);

  const flashOutcomeRef = useRef(flashOutcome);
  useEffect(() => {
    flashOutcomeRef.current = flashOutcome;
  }, [flashOutcome]);

  const riskRef = useRef(risk);
  useEffect(() => {
    riskRef.current = risk;
  }, [risk]);

  // Set up Matter.js physics engine on mount
  useEffect(() => {
    const { Engine, World, Bodies } = Matter;
    const engine = Engine.create();
    engine.world.gravity.y = 1.0;
    engineRef.current = engine;

    let pegs = [];
    let slotWalls = [];

    const buildBoard = () => {
      World.clear(engine.world, false);
      pegs = [];
      slotWalls = [];
      const rowSpacing = (CH - 90) / rows;
      for (let r = 0; r < rows; r++) {
        const count = r + 3;
        const totalWidth = CW - margin * 2;
        const spacing = totalWidth / (count - 1 || 1);
        for (let c = 0; c < count; c++) {
          const x = margin + c * spacing;
          const y = 40 + r * rowSpacing;
          const peg = Bodies.circle(x, y, pegRadius, {
            isStatic: true,
            restitution: 0.6,
            friction: 0
          });
          pegs.push(peg);
        }
      }

      const slotCount = plinkoRiskProfiles[riskRef.current].length;
      const slotWidth = (CW - margin * 2) / slotCount;
      for (let i = 0; i <= slotCount; i++) {
        const x = margin + i * slotWidth;
        const wall = Bodies.rectangle(x, CH - 40, 3, 70, { isStatic: true });
        slotWalls.push(wall);
      }

      const floor = Bodies.rectangle(CW / 2, CH - 6, CW, 12, { isStatic: true });
      const leftWall = Bodies.rectangle(-5, CH / 2, 10, CH, { isStatic: true });
      const rightWall = Bodies.rectangle(CW + 5, CH / 2, 10, CH, { isStatic: true });

      World.add(engine.world, [...pegs, ...slotWalls, floor, leftWall, rightWall]);
    };

    buildBoard();

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const checkResolution = () => {
      const activeMults = plinkoRiskProfiles[riskRef.current];
      const slotCount = activeMults.length;
      const slotWidth = (CW - margin * 2) / slotCount;

      activeBallsRef.current.forEach(ball => {
        if (!ball.resolved && ball.position.y > CH - 45) {
          ball.resolved = true;
          let idx = Math.floor((ball.position.x - margin) / slotWidth);
          idx = Math.max(0, Math.min(slotCount - 1, idx));
          const mult = activeMults[idx];
          const payout = ball.ballBet * mult;

          setBalance(b => b + payout);
          const win = mult >= 1;
          flashOutcomeRef.current(
            'plinko',
            win,
            `Landed ${mult}× · ${win ? '+' : ''}${(payout - ball.ballBet).toFixed(2)} credits`
          );
          recordBetRef.current('plinko', win, payout - ball.ballBet);

          setTimeout(() => {
            World.remove(engine.world, ball);
            activeBallsRef.current = activeBallsRef.current.filter(b => b !== ball);
          }, 400);
        }
      });
    };

    const draw = () => {
      ctx.clearRect(0, 0, CW, CH);
      // Pegs
      pegs.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.position.x, p.position.y, pegRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#3a3f4d';
        ctx.fill();
      });
      // Slots
      slotWalls.forEach(w => {
        ctx.fillStyle = '#20242f';
        ctx.fillRect(w.position.x - 1.5, w.position.y - 35, 3, 70);
      });
      // Balls
      activeBallsRef.current.forEach(ball => {
        ctx.beginPath();
        ctx.arc(ball.position.x, ball.position.y, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#D9A62E';
        ctx.shadowColor = 'rgba(217,166,46,0.8)';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      });
    };

    const loop = () => {
      Engine.update(engine, 1000 / 60);
      checkResolution();
      draw();
      animFrameIdRef.current = requestAnimationFrame(loop);
    };

    animFrameIdRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animFrameIdRef.current);
      World.clear(engine.world, false);
      Engine.clear(engine);
    };
  }, [risk]);

  const dropBall = () => {
    if (bet <= 0) return;
    if (bet > balance) {
      flashOutcome('plinko', false, 'Not enough credits');
      return;
    }
    setBalance(b => b - bet);

    const { World, Bodies } = Matter;
    const startX = CW / 2 + (Math.random() * 10 - 5);
    const ball = Bodies.circle(startX, 15, 7, {
      restitution: 0.5,
      friction: 0.02
    });
    ball.ballBet = bet;
    ball.resolved = false;

    World.add(engineRef.current.world, ball);
    activeBallsRef.current.push(ball);
  };

  return (
    <section id="view-plinko" className="game-view active">
      <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
      <button
        type="button"
        className={`save-game-btn ${isGameSaved('plinko') ? 'saved' : ''}`}
        onClick={() => toggleSaveGame('plinko')}
      >
        {isGameSaved('plinko') ? '★ Saved' : '☆ Save game'}
      </button>

      <div className="view-banner cover-plinko">
        <div className="banner-text">
          <h2>Plinko</h2>
          <p>Drop a ball, let the pegs decide, watch the multiplier land.</p>
        </div>
        <svg viewBox="0 0 64 64">
          <circle cx="32" cy="10" r="4" fill="#fff" />
          <circle cx="24" cy="24" r="3" fill="#8fa0e0" />
          <circle cx="40" cy="24" r="3" fill="#8fa0e0" />
          <circle cx="16" cy="38" r="3" fill="#8fa0e0" />
          <circle cx="32" cy="38" r="3" fill="#8fa0e0" />
          <circle cx="48" cy="38" r="3" fill="#8fa0e0" />
          <rect x="10" y="50" width="10" height="8" rx="2" fill="#D9A62E" />
          <rect x="27" y="50" width="10" height="8" rx="2" fill="#3FCF8E" />
          <rect x="44" y="50" width="10" height="8" rx="2" fill="#D9A62E" />
        </svg>
      </div>

      <div className="game-layout">
        <div className="panel">
          <div className="field">
            <label>Bet amount</label>
            <div className="bet-input">
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 0))}
                min="1"
                step="1"
              />
              <button onClick={() => setBet(b => Math.max(1, +(b / 2).toFixed(2)))}>½</button>
              <button onClick={() => setBet(b => +(b * 2).toFixed(2))}>2×</button>
            </div>
          </div>
          <div className="field">
            <label>Risk</label>
            <div className="toggle-row">
              <button className={risk === 'low' ? 'selected' : ''} onClick={() => setRisk('low')}>
                Low
              </button>
              <button className={risk === 'medium' ? 'selected' : ''} onClick={() => setRisk('medium')}>
                Medium
              </button>
              <button className={risk === 'high' ? 'selected' : ''} onClick={() => setRisk('high')}>
                High
              </button>
            </div>
          </div>
          <button className="play-btn" onClick={dropBall}>Drop ball</button>
        </div>

        <div className="stage">
          <canvas ref={canvasRef} width="560" height="420" id="plinkoCanvas"></canvas>
          <div className="plinko-multipliers" id="multiplierRow">
            {multipliers.map((m, i) => {
              const intensity = Math.min(m / 9, 1);
              const bg = `rgba(217,166,46,${0.12 + intensity * 0.35})`;
              const col = intensity > 0.5 ? '#171205' : 'var(--gold-soft)';
              return (
                <span style={{ background: bg, color: col }} key={i}>
                  {m}×
                </span>
              );
            })}
          </div>
          {outcome && (
            <div className={`outcome-banner show ${outcome.win ? 'win' : 'loss'}`}>
              {outcome.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 3. LIMBO VIEW
// ==========================================
function LimboView({ balance, setBalance, recordBet, isGameSaved, toggleSaveGame, showLobby, flashOutcome, outcome }) {
  const [bet, setBet] = useState(10);
  const [target, setTarget] = useState(2.00);
  const [readout, setReadout] = useState(1.00);
  const [rolling, setRolling] = useState(false);
  const [readoutColor, setReadoutColor] = useState('var(--gold-soft)');

  const winChance = 99 / target;
  const profit = bet * target - bet;

  const playLimbo = () => {
    if (bet <= 0 || rolling) return;
    if (bet > balance) {
      flashOutcome('limbo', false, 'Not enough credits');
      return;
    }
    setRolling(true);
    setBalance(b => b - bet);

    const houseEdge = 0.01;
    const r = Math.random();
    const crashPoint = Math.max(1.00, (1 - houseEdge) / (1 - r));
    const win = crashPoint >= target;

    const finalShown = win ? target : crashPoint;
    const duration = 700;
    const start = performance.now();

    const frame = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = 1 + (finalShown - 1) * eased;

      setReadout(current);
      setReadoutColor(win ? 'var(--win)' : 'var(--loss)');

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        if (win) {
          const reward = bet * target;
          setBalance(b => b + reward);
          flashOutcome('limbo', true, `Cleared ${target.toFixed(2)}× · +${(reward - bet).toFixed(2)} credits`);
          recordBet('limbo', true, reward - bet);
        } else {
          flashOutcome('limbo', false, `Stopped at ${crashPoint.toFixed(2)}× · -${bet.toFixed(2)} credits`);
          recordBet('limbo', false, -bet);
        }
        setReadoutColor('var(--gold-soft)');
        setRolling(false);
      }
    };
    requestAnimationFrame(frame);
  };

  return (
    <section id="view-limbo" className="game-view active">
      <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
      <button
        type="button"
        className={`save-game-btn ${isGameSaved('limbo') ? 'saved' : ''}`}
        onClick={() => toggleSaveGame('limbo')}
      >
        {isGameSaved('limbo') ? '★ Saved' : '☆ Save game'}
      </button>

      <div className="view-banner cover-limbo">
        <div className="banner-text">
          <h2>Limbo</h2>
          <p>Set a target multiplier, launch, and see how far it climbs.</p>
        </div>
        <svg viewBox="0 0 64 64">
          <path d="M8 48 Q 24 48 32 34 T 56 12" stroke="#eafff2" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M46 12 L56 12 L56 22" stroke="#eafff2" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <div className="game-layout">
        <div className="panel">
          <div className="field">
            <label>Bet amount</label>
            <div className="bet-input">
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 0))}
                min="1"
                step="1"
              />
              <button onClick={() => setBet(b => Math.max(1, +(b / 2).toFixed(2)))}>½</button>
              <button onClick={() => setBet(b => +(b * 2).toFixed(2))}>2×</button>
            </div>
          </div>
          <div className="field">
            <label>Target multiplier</label>
            <div className="bet-input">
              <input
                type="number"
                value={target}
                onChange={(e) => setTarget(Math.max(1.01, parseFloat(e.target.value) || 0))}
                min="1.01"
                step="0.01"
              />
            </div>
          </div>
          <div className="stat-row">
            <span>Win chance</span>
            <b className="num">{winChance.toFixed(2)}%</b>
          </div>
          <div className="stat-row">
            <span>Profit on win</span>
            <b className="num">{profit.toFixed(2)}</b>
          </div>
          <button className="play-btn" onClick={playLimbo} disabled={rolling}>Launch</button>
        </div>

        <div className="stage">
          <div style={{ width: '100%', maxWidth: '420px', textAlign: 'center' }}>
            <div
              className="num"
              style={{
                fontSize: '56px',
                fontWeight: '800',
                color: readoutColor,
                marginBottom: '6px'
              }}
            >
              {readout.toFixed(2)}×
            </div>
            <p className="roll-caption">Needs to clear <b className="num">{target.toFixed(2)}×</b> to win</p>
          </div>
          {outcome && (
            <div className={`outcome-banner show ${outcome.win ? 'win' : 'loss'}`}>
              {outcome.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 4. MINES VIEW
// ==========================================
const minesMultiplierFor = (revealed, mineCount) => {
  const total = 25;
  const houseEdge = 0.99;
  let mult = 1;
  for (let i = 0; i < revealed; i++) {
    const safeLeft = total - mineCount - i;
    const cellsLeft = total - i;
    mult *= cellsLeft / safeLeft;
  }
  return mult * houseEdge;
};

function MinesView({ balance, setBalance, recordBet, isGameSaved, toggleSaveGame, showLobby, flashOutcome, outcome }) {
  const [bet, setBet] = useState(10);
  const [mineCount, setMineCount] = useState(3);
  const [active, setActive] = useState(false);
  const [revealed, setRevealed] = useState(0);
  const [mines, setMines] = useState(new Set());
  const [grid, setGrid] = useState(Array(25).fill(null)); // 'gem', 'mine', or null

  const mult = revealed > 0 ? minesMultiplierFor(revealed, mineCount) : 1;
  const cashoutVal = bet * mult;

  const startRound = () => {
    if (bet <= 0 || active) return;
    if (bet > balance) {
      flashOutcome('mines', false, 'Not enough credits');
      return;
    }
    setBalance(b => b - bet);

    const minePositions = new Set();
    while (minePositions.size < mineCount) {
      minePositions.add(Math.floor(Math.random() * 25));
    }
    setMines(minePositions);
    setGrid(Array(25).fill(null));
    setRevealed(0);
    setActive(true);
    flashOutcome('mines', false, null); // Clear outcome
  };

  const revealTile = (idx) => {
    if (!active || grid[idx] !== null) return;

    if (mines.has(idx)) {
      // Hit a mine!
      const nextGrid = [...grid];
      mines.forEach(pos => {
        nextGrid[pos] = 'mine';
      });
      nextGrid[idx] = 'exploded';
      setGrid(nextGrid);
      setActive(false);
      flashOutcome('mines', false, `Hit a mine · -${bet.toFixed(2)} credits`);
      recordBet('mines', false, -bet);
    } else {
      const nextGrid = [...grid];
      nextGrid[idx] = 'gem';
      setGrid(nextGrid);
      const nextRevealed = revealed + 1;
      setRevealed(nextRevealed);

      if (nextRevealed === 25 - mineCount) {
        // Automatically cash out if last safe tile is opened
        const finalMult = minesMultiplierFor(nextRevealed, mineCount);
        const payout = bet * finalMult;
        setBalance(b => b + payout);
        flashOutcome('mines', true, `Cashed out at ${finalMult.toFixed(4)}× · +${(payout - bet).toFixed(2)} credits`);
        recordBet('mines', true, payout - bet);
        setActive(false);
      }
    }
  };

  const cashOut = () => {
    if (!active || revealed === 0) return;
    const payout = bet * mult;
    setBalance(b => b + payout);
    flashOutcome('mines', true, `Cashed out at ${mult.toFixed(4)}× · +${(payout - bet).toFixed(2)} credits`);
    recordBet('mines', true, payout - bet);

    // Reveal rest of mines
    const nextGrid = [...grid];
    mines.forEach(pos => {
      if (nextGrid[pos] !== 'exploded') nextGrid[pos] = 'mine';
    });
    setGrid(nextGrid);
    setActive(false);
  };

  return (
    <section id="view-mines" className="game-view active">
      <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
      <button
        type="button"
        className={`save-game-btn ${isGameSaved('mines') ? 'saved' : ''}`}
        onClick={() => toggleSaveGame('mines')}
      >
        {isGameSaved('mines') ? '★ Saved' : '☆ Save game'}
      </button>

      <div className="view-banner cover-mines">
        <div className="banner-text">
          <h2>Mines</h2>
          <p>Reveal safe tiles, avoid the mines, cash out on your terms.</p>
        </div>
        <svg viewBox="0 0 64 64">
          <rect x="8" y="8" width="14" height="14" rx="3" fill="#5c2027" />
          <rect x="25" y="8" width="14" height="14" rx="3" fill="#3a1418" />
          <rect x="42" y="8" width="14" height="14" rx="3" fill="#3a1418" />
          <rect x="8" y="25" width="14" height="14" rx="3" fill="#3a1418" />
          <rect x="25" y="25" width="14" height="14" rx="3" fill="#E5484D" />
          <rect x="42" y="25" width="14" height="14" rx="3" fill="#3a1418" />
          <rect x="8" y="42" width="14" height="14" rx="3" fill="#3a1418" />
          <rect x="25" y="42" width="14" height="14" rx="3" fill="#3a1418" />
          <rect x="42" y="42" width="14" height="14" rx="3" fill="#3a1418" />
          <circle cx="32" cy="32" r="5" fill="#1a0508" />
        </svg>
      </div>

      <div className="game-layout">
        <div className="panel">
          <div className="field">
            <label>Bet amount</label>
            <div className="bet-input">
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 0))}
                min="1"
                step="1"
                disabled={active}
              />
              <button onClick={() => setBet(b => Math.max(1, +(b / 2).toFixed(2)))} disabled={active}>½</button>
              <button onClick={() => setBet(b => +(b * 2).toFixed(2))} disabled={active}>2×</button>
            </div>
          </div>
          <div className="field">
            <label>Mines: <b style={{ color: 'var(--text)' }}>{mineCount}</b></label>
            <input
              type="range"
              min="1"
              max="20"
              value={mineCount}
              style={{ width: '100%' }}
              onChange={(e) => setMineCount(parseInt(e.target.value))}
              disabled={active}
            />
          </div>
          <div className="stat-row">
            <span>Current multiplier</span>
            <b className="num">{mult.toFixed(4)}×</b>
          </div>
          <div className="stat-row">
            <span>Cash out value</span>
            <b className="num">{cashoutVal.toFixed(2)}</b>
          </div>
          {!active ? (
            <button className="play-btn" onClick={startRound}>Start round</button>
          ) : (
            <button className="play-btn" onClick={cashOut} style={{ background: 'var(--win)', color: '#04241a' }}>
              Cash out
            </button>
          )}
        </div>

        <div className="stage">
          <div
            id="minesGrid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: '8px',
              width: '100%',
              maxWidth: '360px'
            }}
          >
            {grid.map((cell, i) => {
              let content = '';
              let bg = 'var(--bg-panel-2)';
              if (cell === 'gem') {
                content = '💎';
                bg = 'rgba(63,207,142,0.18)';
              } else if (cell === 'mine') {
                content = '💣';
                bg = 'rgba(229,72,77,0.15)';
              } else if (cell === 'exploded') {
                content = '💥';
                bg = 'rgba(229,72,77,0.25)';
              }

              return (
                <div
                  key={i}
                  onClick={() => revealTile(i)}
                  style={{
                    aspectRatio: '1',
                    background: bg,
                    border: '1px solid var(--line)',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    cursor: active && cell === null ? 'pointer' : 'default',
                    transition: 'background .15s ease'
                  }}
                >
                  {content}
                </div>
              );
            })}
          </div>
          {outcome && (
            <div className={`outcome-banner show ${outcome.win ? 'win' : 'loss'}`}>
              {outcome.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 5. WHEEL VIEW (HTML Canvas Draw)
// ==========================================
const wheelRiskProfiles = {
  low: [1.2, 1, 1.5, 1, 1.2, 1, 1.5, 1, 1.2, 1, 1.5, 1],
  medium: [1.5, 0, 2, 1, 1.5, 0, 3, 1, 1.5, 0, 2, 1],
  high: [0, 0, 9.9, 0, 0, 2, 0, 0, 19.8, 0, 0, 2]
};

function WheelView({ balance, setBalance, recordBet, isGameSaved, toggleSaveGame, showLobby, flashOutcome, outcome }) {
  const [bet, setBet] = useState(10);
  const [risk, setRisk] = useState('low');
  const canvasRef = useRef(null);
  const [spinning, setSpinning] = useState(false);
  const angleRef = useRef(0);

  const wheelValues = wheelProfiles[risk];

  const drawWheel = (angle) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cx = 140;
    const cy = 140;
    const r = 130;

    ctx.clearRect(0, 0, 280, 280);
    const n = wheelValues.length;
    const seg = (Math.PI * 2) / n;

    for (let i = 0; i < n; i++) {
      const start = angle + i * seg;
      const end = start + seg;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();

      const v = wheelValues[i];
      ctx.fillStyle =
        v === 0
          ? '#20242f'
          : v >= 5
          ? '#D9A62E'
          : v > 1
          ? 'rgba(63,207,142,0.35)'
          : 'rgba(217,166,46,0.15)';
      ctx.fill();
      ctx.strokeStyle = '#0A0C10';
      ctx.lineWidth = 2;
      ctx.stroke();

      const mid = start + seg / 2;
      ctx.save();
      ctx.translate(cx + Math.cos(mid) * r * 0.68, cy + Math.sin(mid) * r * 0.68);
      ctx.rotate(mid + Math.PI / 2);
      ctx.fillStyle = '#EDEEF0';
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(v + '×', 0, 0);
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#0A0C10';
    ctx.fill();
    ctx.strokeStyle = '#D9A62E';
    ctx.stroke();
  };

  useEffect(() => {
    drawWheel(angleRef.current);
  }, [risk]);

  const spinWheel = () => {
    if (bet <= 0 || spinning) return;
    if (bet > balance) {
      flashOutcome('wheel', false, 'Not enough credits');
      return;
    }
    setBalance(b => b - bet);
    setSpinning(true);

    const n = wheelValues.length;
    const seg = (Math.PI * 2) / n;
    const winningIndex = Math.floor(Math.random() * n);

    const targetMid = -Math.PI / 2;
    const extraSpins = 6 * Math.PI * 2;
    const startAngle = angleRef.current;
    const from = startAngle;
    const to = startAngle + extraSpins + (targetMid - seg / 2 - winningIndex * seg - (startAngle % (Math.PI * 2)));

    const duration = 3200;
    const start = performance.now();

    const frame = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      const currentAngle = from + (to - from) * eased;
      angleRef.current = currentAngle;
      drawWheel(currentAngle);

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        const mult = wheelValues[winningIndex];
        const payout = bet * mult;
        const win = mult > 0;
        if (win) {
          setBalance(b => b + payout);
        }
        flashOutcome(
          'wheel',
          win,
          win ? `Landed ${mult}× · +${(payout - bet).toFixed(2)} credits` : `Landed 0× · -${bet.toFixed(2)} credits`
        );
        recordBet('wheel', win, payout - bet);
        setSpinning(false);
      }
    };
    requestAnimationFrame(frame);
  };

  return (
    <section id="view-wheel" className="game-view active">
      <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
      <button
        type="button"
        className={`save-game-btn ${isGameSaved('wheel') ? 'saved' : ''}`}
        onClick={() => toggleSaveGame('wheel')}
      >
        {isGameSaved('wheel') ? '★ Saved' : '☆ Save game'}
      </button>

      <div className="view-banner cover-wheel">
        <div className="banner-text">
          <h2>Wheel</h2>
          <p>Pick your risk, spin, land on a segment multiplier.</p>
        </div>
        <svg viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="26" fill="#3a1550" />
          <path d="M32 32 L32 6 A26 26 0 0 1 54.5 19 Z" fill="#D9A62E" />
          <path d="M32 32 L54.5 19 A26 26 0 0 1 54.5 45 Z" fill="#a24fcf" />
          <path d="M32 32 L54.5 45 A26 26 0 0 1 32 58 Z" fill="#D9A62E" />
          <path d="M32 32 L32 58 A26 26 0 0 1 9.5 45 Z" fill="#a24fcf" />
          <path d="M32 32 L9.5 45 A26 26 0 0 1 9.5 19 Z" fill="#D9A62E" />
          <path d="M32 32 L9.5 19 A26 26 0 0 1 32 6 Z" fill="#a24fcf" />
          <circle cx="32" cy="32" r="6" fill="#0A0C10" stroke="#D9A62E" strokeWidth="2" />
        </svg>
      </div>

      <div className="game-layout">
        <div className="panel">
          <div className="field">
            <label>Bet amount</label>
            <div className="bet-input">
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 0))}
                min="1"
                step="1"
                disabled={spinning}
              />
              <button onClick={() => setBet(b => Math.max(1, +(b / 2).toFixed(2)))} disabled={spinning}>½</button>
              <button onClick={() => setBet(b => +(b * 2).toFixed(2))} disabled={spinning}>2×</button>
            </div>
          </div>
          <div className="field">
            <label>Risk</label>
            <div className="toggle-row">
              <button className={risk === 'low' ? 'selected' : ''} onClick={() => setRisk('low')} disabled={spinning}>
                Low
              </button>
              <button
                className={risk === 'medium' ? 'selected' : ''}
                onClick={() => setRisk('medium')}
                disabled={spinning}
              >
                Medium
              </button>
              <button
                className={risk === 'high' ? 'selected' : ''}
                onClick={() => setRisk('high')}
                disabled={spinning}
              >
                High
              </button>
            </div>
          </div>
          <button className="play-btn" onClick={spinWheel} disabled={spinning}>Spin</button>
        </div>

        <div className="stage">
          <div style={{ width: '280px', height: '280px', position: 'relative' }}>
            <canvas ref={canvasRef} width="280" height="280" id="wheelCanvas"></canvas>
            <div
              style={{
                position: 'absolute',
                top: '-4px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: 0,
                height: 0,
                borderLeft: '12px solid transparent',
                borderRight: '12px solid transparent',
                borderTop: '20px solid var(--gold)',
                filter: 'drop-shadow(0 0 6px rgba(217,166,46,0.6))'
              }}
            ></div>
          </div>
          {outcome && (
            <div className={`outcome-banner show ${outcome.win ? 'win' : 'loss'}`} style={{ marginTop: '22px' }}>
              {outcome.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 6. AVIATOR VIEW (Grid Trajectory flight loop)
// ==========================================
function AviatorView({ balance, setBalance, recordBet, isGameSaved, toggleSaveGame, showLobby, flashOutcome, outcome }) {
  const [bet, setBet] = useState(10);
  const [status, setStatus] = useState('Waiting');
  const [betPlaced, setBetPlaced] = useState(false);
  const [betAmount, setBetAmount] = useState(0);
  const [cashedOut, setCashedOut] = useState(false);
  const [history, setHistory] = useState([1.05, 1.84, 12.4, 1.12, 2.05, 1.5, 4.3]);
  const [currentMult, setCurrentMult] = useState(1.0);
  const [timerText, setTimerText] = useState('5s');

  const canvasRef = useRef(null);
  const stateRef = useRef({
    phase: 'waiting', // waiting, running, crashed
    phaseStart: performance.now(),
    waitDuration: 5000,
    crashDuration: 2000,
    crashPoint: 1.0,
    currentMult: 1.0,
    betPlaced: false,
    betAmount: 0,
    cashedOut: false
  });

  // Track outer values in ref
  const balanceRef = useRef(balance);
  useEffect(() => {
    balanceRef.current = balance;
  }, [balance]);

  // Sync ref properties with state variables that can change
  useEffect(() => {
    stateRef.current.betPlaced = betPlaced;
    stateRef.current.betAmount = betAmount;
    stateRef.current.cashedOut = cashedOut;
  }, [betPlaced, betAmount, cashedOut]);

  const drawAviatorCanvas = (mult) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = 520;
    const H = 320;
    const pad = 40;
    ctx.clearRect(0, 0, W, H);

    const t = mult <= 1 ? 0 : Math.log(mult) / 0.14;
    const tMax = Math.max(t * 1.15, 1);
    const multMax = Math.max(mult * 1.3, 2);

    ctx.strokeStyle = '#242938';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad, H - pad);
    ctx.lineTo(W - pad, H - pad);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(pad, H - pad);
    ctx.lineTo(pad, pad);
    ctx.stroke();

    ctx.strokeStyle = '#D9A62E';
    ctx.lineWidth = 3;
    ctx.beginPath();

    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const s = (t * i) / steps;
      const m = Math.exp(0.14 * s);
      const x = pad + (tMax > 0 ? s / tMax : 0) * (W - 2 * pad);
      const y = H - pad - ((m - 1) / (multMax - 1)) * (H - 2 * pad);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    const endX = pad + (tMax > 0 ? t / tMax : 0) * (W - 2 * pad);
    const endY = H - pad - ((mult - 1) / (multMax - 1)) * (H - 2 * pad);

    ctx.font = '26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✈️', endX, endY - 14);

    ctx.beginPath();
    ctx.arc(endX, endY, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#D9A62E';
    ctx.fill();
  };

  useEffect(() => {
    let active = true;
    let animFrameId = null;

    const tick = (now) => {
      if (!active) return;
      const st = stateRef.current;
      const elapsed = now - st.phaseStart;

      if (st.phase === 'waiting') {
        const remain = Math.max(0, Math.ceil((st.waitDuration - elapsed) / 1000));
        setStatus(`Betting open (${remain}s)`);
        setTimerText('1.00×');
        setCurrentMult(1.0);
        drawAviatorCanvas(1);

        if (elapsed >= st.waitDuration) {
          st.phase = 'running';
          st.phaseStart = now;
          const r = Math.random();
          st.crashPoint = Math.min(100, Math.max(1.00, 0.99 / (1 - r)));
          setStatus('Flying');
        }
      } else if (st.phase === 'running') {
        const t = elapsed / 1000;
        const mult = Math.exp(0.14 * t);
        st.currentMult = mult;
        setCurrentMult(mult);

        if (mult >= st.crashPoint) {
          st.phase = 'crashed';
          st.phaseStart = now;
          setHistory(prev => {
            const next = [st.crashPoint, ...prev];
            if (next.length > 10) next.pop();
            return next;
          });

          if (st.betPlaced && !st.cashedOut) {
            flashOutcome('aviator', false, `Crashed at ${st.crashPoint.toFixed(2)}× · -${st.betAmount.toFixed(2)} credits`);
            recordBet('aviator', false, -st.betAmount);
          }
          setStatus('Crashed');
        } else {
          setTimerText(`${mult.toFixed(2)}×`);
          drawAviatorCanvas(mult);
        }
      } else if (st.phase === 'crashed') {
        setTimerText(`${st.crashPoint.toFixed(2)}×`);
        if (elapsed >= st.crashDuration) {
          st.phase = 'waiting';
          st.phaseStart = now;
          setBetPlaced(false);
          setCashedOut(false);
          setBetAmount(0);
          flashOutcome('aviator', false, null); // Clear outcome
        }
      }

      animFrameId = requestAnimationFrame(tick);
    };

    animFrameId = requestAnimationFrame(tick);

    return () => {
      active = false;
      cancelAnimationFrame(animFrameId);
    };
  }, []);

  const placeBet = () => {
    if (bet <= 0 || betPlaced || status.indexOf('Betting open') === -1) return;
    if (bet > balance) {
      flashOutcome('aviator', false, 'Not enough credits');
      return;
    }
    setBalance(b => b - bet);
    setBetPlaced(true);
    setBetAmount(bet);
  };

  const cashOut = () => {
    if (status !== 'Flying' || !betPlaced || cashedOut) return;
    setCashedOut(true);
    const payout = betAmount * currentMult;
    setBalance(b => b + payout);
    flashOutcome('aviator', true, `Cashed out at ${currentMult.toFixed(2)}× · +${(payout - betAmount).toFixed(2)} credits`);
    recordBet('aviator', true, payout - betAmount);
  };

  return (
    <section id="view-aviator" className="game-view active">
      <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
      <button
        type="button"
        className={`save-game-btn ${isGameSaved('aviator') ? 'saved' : ''}`}
        onClick={() => toggleSaveGame('aviator')}
      >
        {isGameSaved('aviator') ? '★ Saved' : '☆ Save game'}
      </button>

      <div className="view-banner cover-aviator">
        <div className="banner-text">
          <h2>Aviator</h2>
          <p>Bet before takeoff, cash out anytime before it crashes.</p>
        </div>
        <svg viewBox="0 0 64 64">
          <path d="M8 50 Q 26 50 34 36 T 50 14" stroke="#D9A62E" strokeWidth="3" fill="none" strokeLinecap="round" />
          <g transform="translate(44,10) rotate(-35)">
            <path d="M0 6 L14 0 L0 -6 L3 0 Z" fill="#fff" />
          </g>
        </svg>
      </div>

      <div className="game-layout">
        <div className="panel">
          <div className="field">
            <label>Bet amount</label>
            <div className="bet-input">
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 0))}
                min="1"
                step="1"
                disabled={betPlaced && status.indexOf('Betting open') !== -1}
              />
              <button onClick={() => setBet(b => Math.max(1, +(b / 2).toFixed(2)))}>½</button>
              <button onClick={() => setBet(b => +(b * 2).toFixed(2))}>2×</button>
            </div>
          </div>
          <div className="stat-row">
            <span>Round status</span>
            <b>{status}</b>
          </div>
          <div className="stat-row">
            <span>Your bet this round</span>
            <b className="num">{betAmount > 0 ? `${betAmount.toFixed(2)} credits` : 'None'}</b>
          </div>

          {status.indexOf('Betting open') !== -1 ? (
            <button className="play-btn" onClick={placeBet} disabled={betPlaced}>
              {betPlaced ? 'Bet placed' : 'Bet on next round'}
            </button>
          ) : status === 'Flying' && betPlaced && !cashedOut ? (
            <button className="play-btn" onClick={cashOut} style={{ background: 'var(--win)', color: '#04241a' }}>
              Cash out
            </button>
          ) : (
            <button className="play-btn" disabled>
              Waiting for next round
            </button>
          )}

          <div style={{ marginTop: '16px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '11px',
                color: 'var(--muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '8px',
                fontWeight: '700'
              }}
            >
              Recent rounds
            </label>
            <div id="aviatorHistory" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {history.map((v, i) => (
                <span
                  key={i}
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '4px 8px',
                    borderRadius: '100px',
                    background: v < 2 ? 'rgba(229,72,77,0.15)' : 'rgba(63,207,142,0.15)',
                    color: v < 2 ? 'var(--loss)' : 'var(--win)'
                  }}
                >
                  {v.toFixed(2)}×
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="stage" style={{ minHeight: '420px' }}>
          <canvas ref={canvasRef} width="520" height="320" id="aviatorCanvas"></canvas>
          <div
            className="num"
            id="aviatorReadout"
            style={{
              position: 'absolute',
              top: '26px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: '44px',
              fontWeight: 800,
              color: status === 'Crashed' ? 'var(--loss)' : 'var(--gold-soft)'
            }}
          >
            {timerText}
          </div>
          {outcome && (
            <div className={`outcome-banner show ${outcome.win ? 'win' : 'loss'}`}>
              {outcome.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 7. KENO VIEW
// ==========================================
const kenoPayouts = {
  1: [0, 3.8],
  2: [0, 0, 4.2],
  3: [0, 0, 1.5, 10],
  4: [0, 0, 0, 2, 20],
  5: [0, 0, 0, 1.5, 4, 20],
  6: [0, 0, 0, 1, 3, 10, 30],
  7: [0, 0, 0, 0, 2, 5, 15, 40],
  8: [0, 0, 0, 0, 1.5, 3, 8, 25, 50],
  9: [0, 0, 0, 0, 1, 2, 5, 15, 30, 60],
  10: [0, 0, 0, 0, 0.5, 1.5, 3, 8, 20, 40, 80]
};

function KenoView({ balance, setBalance, recordBet, isGameSaved, toggleSaveGame, showLobby, flashOutcome, outcome }) {
  const [bet, setBet] = useState(10);
  const [picks, setPicks] = useState(new Set());
  const [drawn, setDrawn] = useState(new Set());
  const [drawing, setDrawing] = useState(false);

  const togglePick = (n) => {
    if (drawing) return;
    setPicks(prev => {
      const next = new Set(prev);
      if (next.has(n)) {
        next.delete(n);
      } else {
        if (next.size >= 10) return prev;
        next.add(n);
      }
      return next;
    });
  };

  const clear = () => {
    setPicks(new Set());
    setDrawn(new Set());
    flashOutcome('keno', false, null); // Clear outcome
  };

  const drawKeno = () => {
    if (picks.size === 0 || drawing) return;
    if (bet > balance) {
      flashOutcome('keno', false, 'Not enough credits');
      return;
    }
    setDrawing(true);
    setBalance(b => b - bet);

    const hitsSet = new Set();
    while (hitsSet.size < 10) {
      hitsSet.add(1 + Math.floor(Math.random() * 40));
    }
    setDrawn(hitsSet);

    let hits = 0;
    picks.forEach(p => {
      if (hitsSet.has(p)) hits++;
    });

    const table = kenoPayouts[picks.size] || kenoPayouts[10];
    const mult = table[hits] || 0;
    const payout = bet * mult;

    setTimeout(() => {
      if (payout > 0) {
        setBalance(b => b + payout);
        flashOutcome('keno', true, `${hits} of ${picks.size} hit · ${mult}× · +${(payout - bet).toFixed(2)} credits`);
        recordBet('keno', true, payout - bet);
      } else {
        flashOutcome('keno', false, `${hits} of ${picks.size} hit · -${bet.toFixed(2)} credits`);
        recordBet('keno', false, -bet);
      }
      setDrawing(false);
    }, 300);
  };

  return (
    <section id="view-keno" className="game-view active">
      <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
      <button
        type="button"
        className={`save-game-btn ${isGameSaved('keno') ? 'saved' : ''}`}
        onClick={() => toggleSaveGame('keno')}
      >
        {isGameSaved('keno') ? '★ Saved' : '☆ Save game'}
      </button>

      <div className="view-banner cover-keno">
        <div className="banner-text">
          <h2>Keno</h2>
          <p>Pick up to 10 numbers, draw ten, get paid on your hits.</p>
        </div>
        <svg viewBox="0 0 64 64">
          <circle cx="20" cy="24" r="13" fill="#D9A62E" />
          <text x="20" y="29" fontSize="14" fontWeight="800" fill="#3a1f08" textAnchor="middle" fontFamily="monospace">7</text>
          <circle cx="44" cy="20" r="10" fill="#fff" />
          <text x="44" y="24" fontSize="11" fontWeight="800" fill="#3a1f08" textAnchor="middle" fontFamily="monospace">3</text>
          <circle cx="38" cy="42" r="11" fill="#3FCF8E" />
          <text x="38" y="46" fontSize="12" fontWeight="800" fill="#0d2410" textAnchor="middle" fontFamily="monospace">9</text>
        </svg>
      </div>

      <div className="game-layout">
        <div className="panel">
          <div className="field">
            <label>Bet amount</label>
            <div className="bet-input">
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 0))}
                min="1"
                step="1"
                disabled={drawing}
              />
              <button onClick={() => setBet(b => Math.max(1, +(b / 2).toFixed(2)))} disabled={drawing}>½</button>
              <button onClick={() => setBet(b => +(b * 2).toFixed(2))} disabled={drawing}>2×</button>
            </div>
          </div>
          <div className="stat-row">
            <span>Numbers picked</span>
            <b className="num">{picks.size} / 10</b>
          </div>
          <button
            className="play-btn"
            onClick={clear}
            style={{
              background: 'var(--bg-panel-2)',
              color: 'var(--text)',
              border: '1px solid var(--line)',
              marginBottom: '8px'
            }}
            disabled={drawing}
          >
            Clear picks
          </button>
          <button className="play-btn" onClick={drawKeno} disabled={drawing || picks.size === 0}>
            Draw
          </button>
        </div>

        <div className="stage">
          <div
            id="kenoGrid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(8, 1fr)',
              gap: '6px',
              width: '100%',
              maxWidth: '480px'
            }}
          >
            {Array.from({ length: 40 }, (_, i) => i + 1).map(n => {
              const isPicked = picks.has(n);
              const isDrawn = drawn.has(n);
              let cName = 'keno-tile';
              let styleObj = {};
              if (isDrawn) {
                styleObj = { boxShadow: '0 0 0 2px var(--gold-soft) inset' };
                if (isPicked) {
                  cName += ' hit';
                }
              } else if (isPicked) {
                cName += ' picked';
              }
              return (
                <div
                  key={n}
                  className={cName}
                  style={styleObj}
                  onClick={() => togglePick(n)}
                >
                  {n}
                </div>
              );
            })}
          </div>
          {outcome && (
            <div className={`outcome-banner show ${outcome.win ? 'win' : 'loss'}`}>
              {outcome.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 8. HI-LO VIEW
// ==========================================
function HiloView({ balance, setBalance, recordBet, isGameSaved, toggleSaveGame, showLobby, flashOutcome, outcome }) {
  const [bet, setBet] = useState(10);
  const [active, setActive] = useState(false);
  const [mult, setMult] = useState(1.0);
  const [currentVal, setCurrentVal] = useState(2);
  const [nextVal, setNextVal] = useState(null);
  const [showNext, setShowNext] = useState(false);

  const startHilo = () => {
    if (bet <= 0 || active) return;
    if (bet > balance) {
      flashOutcome('hilo', false, 'Not enough credits');
      return;
    }
    setBalance(b => b - bet);
    setMult(1.0);
    setCurrentVal(2 + Math.floor(Math.random() * 13));
    setNextVal(null);
    setShowNext(false);
    setActive(true);
    flashOutcome('hilo', false, null); // Clear outcome
  };

  const guess = (direction) => {
    if (!active) return;
    const drawn = 2 + Math.floor(Math.random() * 13);
    setNextVal(drawn);
    setShowNext(true);

    const above = 14 - currentVal;
    const below = currentVal - 2;
    const favorable = direction === 'higher' ? above : below;
    const correct = favorable > 0 && (direction === 'higher' ? drawn > currentVal : drawn < currentVal);

    if (correct) {
      const houseEdge = 0.99;
      const winMult = (13 / favorable) * houseEdge;
      const nextMult = mult * winMult;
      setMult(nextMult);

      setTimeout(() => {
        setCurrentVal(drawn);
        setShowNext(false);
      }, 500);
    } else {
      flashOutcome('hilo', false, `Broke the streak at ${mult.toFixed(4)}× · -${bet.toFixed(2)} credits`);
      recordBet('hilo', false, -bet);
      setActive(false);
    }
  };

  const cashOut = () => {
    if (!active) return;
    const payout = bet * mult;
    setBalance(b => b + payout);
    flashOutcome('hilo', true, `Cashed out at ${mult.toFixed(4)}× · +${(payout - bet).toFixed(2)} credits`);
    recordBet('hilo', true, payout - bet);
    setActive(false);
  };

  return (
    <section id="view-hilo" className="game-view active">
      <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
      <button
        type="button"
        className={`save-game-btn ${isGameSaved('hilo') ? 'saved' : ''}`}
        onClick={() => toggleSaveGame('hilo')}
      >
        {isGameSaved('hilo') ? '★ Saved' : '☆ Save game'}
      </button>

      <div className="view-banner cover-hilo">
        <div className="banner-text">
          <h2>Hi-Lo</h2>
          <p>Guess higher or lower, chain wins to climb the multiplier.</p>
        </div>
        <svg viewBox="0 0 64 64">
          <g transform="rotate(-14 32 32)">
            <rect x="18" y="12" width="24" height="34" rx="4" fill="#fff" />
            <text x="30" y="30" fontSize="14" fontWeight="800" fill="#0d2410" textAnchor="middle" fontFamily="serif">K</text>
          </g>
          <g transform="rotate(14 32 32)">
            <rect x="22" y="12" width="24" height="34" rx="4" fill="#2f7a48" />
            <text x="34" y="30" fontSize="14" fontWeight="800" fill="#fff" textAnchor="middle" fontFamily="serif">A</text>
          </g>
        </svg>
      </div>

      <div className="game-layout">
        <div className="panel">
          <div className="field">
            <label>Bet amount</label>
            <div className="bet-input">
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 0))}
                min="1"
                step="1"
                disabled={active}
              />
              <button onClick={() => setBet(b => Math.max(1, +(b / 2).toFixed(2)))} disabled={active}>½</button>
              <button onClick={() => setBet(b => +(b * 2).toFixed(2))} disabled={active}>2×</button>
            </div>
          </div>
          <div className="stat-row">
            <span>Current multiplier</span>
            <b className="num">{mult.toFixed(4)}×</b>
          </div>
          <div className="stat-row">
            <span>Cash out value</span>
            <b className="num">{(bet * mult).toFixed(2)}</b>
          </div>
          {!active ? (
            <button className="play-btn" onClick={startHilo}>Start round</button>
          ) : (
            <button className="play-btn" onClick={cashOut} style={{ background: 'var(--win)', color: '#04241a' }}>
              Cash out
            </button>
          )}
        </div>

        <div className="stage">
          <div style={{ display: 'flex', gap: '24px', alignItems: 'center', marginBottom: '26px' }}>
            <div id="hiloCurrentCard" className="hilo-card">
              {active ? getCardLabel(currentVal) : '?'}
            </div>
            <div style={{ fontSize: '28px', color: 'var(--muted)' }}>→</div>
            <div
              id="hiloNextCard"
              className="hilo-card"
              style={{ opacity: showNext ? 1 : 0.4 }}
            >
              {showNext && nextVal !== null ? getCardLabel(nextVal) : '?'}
            </div>
          </div>
          <div className="toggle-row" style={{ width: '100%', maxWidth: '320px' }}>
            <button onClick={() => guess('higher')} disabled={!active || currentVal >= 14}>
              Higher
            </button>
            <button onClick={() => guess('lower')} disabled={!active || currentVal <= 2}>
              Lower
            </button>
          </div>
          {outcome && (
            <div className={`outcome-banner show ${outcome.win ? 'win' : 'loss'}`}>
              {outcome.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 9. ROULETTE VIEW (Spinning circle Canvas)
// ==========================================
function RouletteView({ balance, setBalance, recordBet, isGameSaved, toggleSaveGame, showLobby, flashOutcome, outcome }) {
  const [bet, setBet] = useState(10);
  const [betType, setBetType] = useState('red');
  const [spinning, setSpinning] = useState(false);
  const canvasRef = useRef(null);

  const drawRouletteCanvas = (rotation) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 280, 280);
    ctx.save();
    ctx.translate(140, 140);
    ctx.rotate(rotation);

    const segs = 8;
    const colors = ['#E5484D', '#1a1a1a', '#E5484D', '#1a1a1a', '#E5484D', '#1a1a1a', '#3FCF8E', '#1a1a1a'];
    for (let i = 0; i < segs; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 130, (i / segs) * Math.PI * 2, ((i + 1) / segs) * Math.PI * 2);
      ctx.fillStyle = colors[i];
      ctx.fill();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(140, 140, 34, 0, Math.PI * 2);
    ctx.fillStyle = '#0A0C10';
    ctx.fill();
    ctx.strokeStyle = '#D9A62E';
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  useEffect(() => {
    drawRouletteCanvas(0);
  }, []);

  const spinRoulette = () => {
    if (bet <= 0 || spinning) return;
    if (bet > balance) {
      flashOutcome('roulette', false, 'Not enough credits');
      return;
    }
    setSpinning(true);
    setBalance(b => b - bet);

    const r = Math.random();
    const resultColor = r < 0.027 ? 'green' : r < 0.513 ? 'red' : 'black';
    const spins = 6 + Math.random() * 2;
    const start = performance.now();
    const duration = 2600;

    const frame = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      drawRouletteCanvas(eased * spins * Math.PI * 2);

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        const won = resultColor === betType;
        const mult = resultColor === 'green' ? 14 : 2;
        const net = won ? bet * mult - bet : -bet;
        if (won) {
          setBalance(b => b + bet * mult);
          flashOutcome('roulette', true, `Landed ${resultColor} · ${mult}× · +${net.toFixed(2)} credits`);
        } else {
          flashOutcome('roulette', false, `Landed ${resultColor} · -${bet.toFixed(2)} credits`);
        }
        recordBet('roulette', won, net);
        setSpinning(false);
      }
    };
    requestAnimationFrame(frame);
  };

  return (
    <section id="view-roulette" className="game-view active">
      <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
      <button
        type="button"
        className={`save-game-btn ${isGameSaved('roulette') ? 'saved' : ''}`}
        onClick={() => toggleSaveGame('roulette')}
      >
        {isGameSaved('roulette') ? '★ Saved' : '☆ Save game'}
      </button>

      <div className="view-banner cover-roulette">
        <div className="banner-text">
          <h2>Roulette</h2>
          <p>European single-zero wheel — red, black, green or a straight number.</p>
        </div>
        <svg viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="26" fill="#3a1418" />
          <path d="M32 32 L32 6 A26 26 0 0 1 50.4 13.6 Z" fill="#E5484D" />
          <path d="M32 32 L50.4 13.6 A26 26 0 0 1 58 32 Z" fill="#1a1a1a" />
          <path d="M32 32 L58 32 A26 26 0 0 1 50.4 50.4 Z" fill="#E5484D" />
          <path d="M32 32 L50.4 50.4 A26 26 0 0 1 32 58 Z" fill="#1a1a1a" />
          <path d="M32 32 L32 58 A26 26 0 0 1 13.6 50.4 Z" fill="#E5484D" />
          <path d="M32 32 L13.6 50.4 A26 26 0 0 1 6 32 Z" fill="#1a1a1a" />
          <path d="M32 32 L6 32 A26 26 0 0 1 13.6 13.6 Z" fill="#3FCF8E" />
          <circle cx="32" cy="32" r="7" fill="#0A0C10" stroke="#D9A62E" strokeWidth="2" />
        </svg>
      </div>

      <div className="game-layout">
        <div className="panel">
          <div className="field">
            <label>Bet amount</label>
            <div className="bet-input">
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 0))}
                min="1"
                step="1"
                disabled={spinning}
              />
              <button onClick={() => setBet(b => Math.max(1, +(b / 2).toFixed(2)))} disabled={spinning}>½</button>
              <button onClick={() => setBet(b => +(b * 2).toFixed(2))} disabled={spinning}>2×</button>
            </div>
          </div>
          <div className="field">
            <label>Bet on</label>
            <div className="toggle-row">
              <button
                className={betType === 'red' ? 'selected' : ''}
                onClick={() => setBetType('red')}
                style={{ color: betType === 'red' ? '#fff' : '' }}
                disabled={spinning}
              >
                Red 2×</button>
              <button
                className={betType === 'black' ? 'selected' : ''}
                onClick={() => setBetType('black')}
                disabled={spinning}
              >
                Black 2×</button>
              <button
                className={betType === 'green' ? 'selected' : ''}
                onClick={() => setBetType('green')}
                disabled={spinning}
              >
                Green 14×</button>
            </div>
          </div>
          <button className="play-btn" onClick={spinRoulette} disabled={spinning}>Spin</button>
        </div>

        <div className="stage">
          <div style={{ width: '280px', height: '280px', position: 'relative' }}>
            <canvas ref={canvasRef} width="280" height="280" id="rouletteCanvas"></canvas>
            <div
              style={{
                position: 'absolute',
                top: '-4px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: 0,
                height: 0,
                borderLeft: '12px solid transparent',
                borderRight: '12px solid transparent',
                borderTop: '20px solid var(--gold)',
                filter: 'drop-shadow(0 0 6px rgba(217,166,46,0.6))'
              }}
            ></div>
          </div>
          {outcome && (
            <div className={`outcome-banner show ${outcome.win ? 'win' : 'loss'}`} style={{ marginTop: '22px' }}>
              {outcome.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 10. CHICKEN ROAD VIEW
// ==========================================
const chickenRiskCfg = {
  easy: { crash: 0.06, step: 1.06 },
  medium: { crash: 0.13, step: 1.16 },
  hard: { crash: 0.24, step: 1.32 }
};

function ChickenView({ balance, setBalance, recordBet, isGameSaved, toggleSaveGame, showLobby, flashOutcome, outcome }) {
  const [bet, setBet] = useState(10);
  const [risk, setRisk] = useState('easy');
  const [active, setActive] = useState(false);
  const [lane, setLane] = useState(0);

  const totalLanes = 10;
  const cfg = chickenRiskCfg[risk];
  const currentMult = lane === 0 ? 1.0 : Math.pow(cfg.step, lane) * 0.98;

  const startRound = () => {
    if (bet <= 0 || active) return;
    if (bet > balance) {
      flashOutcome('chicken', false, 'Not enough credits');
      return;
    }
    setBalance(b => b - bet);
    setLane(0);
    setActive(true);
    flashOutcome('chicken', false, null); // Clear outcome
  };

  const step = () => {
    if (!active) return;
    const nextLane = lane + 1;
    const hit = Math.random() < cfg.crash;

    if (hit) {
      flashOutcome('chicken', false, `Hit at lane ${nextLane} · -${bet.toFixed(2)} credits`);
      recordBet('chicken', false, -bet);
      setActive(false);
    } else {
      setLane(nextLane);
      if (nextLane >= totalLanes) {
        // Automatically cash out at lane 10
        const finalMult = Math.pow(cfg.step, totalLanes) * 0.98;
        const payout = bet * finalMult;
        setBalance(b => b + payout);
        flashOutcome('chicken', true, `Cashed out at ${finalMult.toFixed(4)}× · +${(payout - bet).toFixed(2)} credits`);
        recordBet('chicken', true, payout - bet);
        setActive(false);
      }
    }
  };

  const cashOut = () => {
    if (!active) return;
    const mult = lane === 0 ? 1 : Math.pow(cfg.step, lane) * 0.98;
    const payout = bet * mult;
    setBalance(b => b + payout);
    flashOutcome('chicken', true, `Cashed out at ${mult.toFixed(4)}× · +${(payout - bet).toFixed(2)} credits`);
    recordBet('chicken', true, payout - bet);
    setActive(false);
  };

  return (
    <section id="view-chicken" className="game-view active">
      <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
      <button
        type="button"
        className={`save-game-btn ${isGameSaved('chicken') ? 'saved' : ''}`}
        onClick={() => toggleSaveGame('chicken')}
      >
        {isGameSaved('chicken') ? '★ Saved' : '☆ Save game'}
      </button>

      <div className="view-banner cover-chicken">
        <div className="banner-text">
          <h2>Chicken Road</h2>
          <p>Cross lane by lane — every step raises the multiplier.</p>
        </div>
        <svg viewBox="0 0 64 64">
          <g transform="translate(20,16)">
            <ellipse cx="10" cy="18" rx="10" ry="9" fill="#fff" />
            <circle cx="10" cy="6" r="7" fill="#fff" />
            <path d="M4 2 L2 -4 L8 0 Z" fill="#E5484D" />
            <circle cx="13" cy="4" r="1.4" fill="#1a1a1a" />
          </g>
        </svg>
      </div>

      <div className="game-layout">
        <div className="panel">
          <div className="field">
            <label>Bet amount</label>
            <div className="bet-input">
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 0))}
                min="1"
                step="1"
                disabled={active}
              />
              <button onClick={() => setBet(b => Math.max(1, +(b / 2).toFixed(2)))} disabled={active}>½</button>
              <button onClick={() => setBet(b => +(b * 2).toFixed(2))} disabled={active}>2×</button>
            </div>
          </div>
          <div className="field">
            <label>Difficulty</label>
            <div className="toggle-row">
              <button className={risk === 'easy' ? 'selected' : ''} onClick={() => setRisk('easy')} disabled={active}>
                Easy
              </button>
              <button
                className={risk === 'medium' ? 'selected' : ''}
                onClick={() => setRisk('medium')}
                disabled={active}
              >
                Medium
              </button>
              <button className={risk === 'hard' ? 'selected' : ''} onClick={() => setRisk('hard')} disabled={active}>
                Hard
              </button>
            </div>
          </div>
          <div className="stat-row">
            <span>Lane</span>
            <b className="num">{lane} / {totalLanes}</b>
          </div>
          <div className="stat-row">
            <span>Current multiplier</span>
            <b className="num">{currentMult.toFixed(4)}×</b>
          </div>
          {!active ? (
            <button className="play-btn" onClick={startRound}>Start crossing</button>
          ) : (
            <>
              <button className="play-btn" onClick={step}>Next lane</button>
              <button
                className="play-btn"
                onClick={cashOut}
                style={{ display: 'block', marginTop: '8px', background: 'var(--win)', color: '#04241a' }}
              >
                Cash out
              </button>
            </>
          )}
        </div>

        <div className="stage">
          <div
            id="chickenLanes"
            style={{
              display: 'flex',
              gap: '6px',
              width: '100%',
              maxWidth: '560px',
              overflowX: 'auto',
              paddingBottom: '6px'
            }}
          >
            {Array.from({ length: totalLanes }, (_, i) => i + 1).map(i => {
              let bg = 'var(--bg-panel-2)';
              let col = 'var(--muted)';
              let border = '1px solid var(--line)';
              let content = String(i);

              if (i < lane) {
                bg = 'rgba(63,207,142,0.18)';
                col = 'var(--win)';
                border = '1px solid rgba(63,207,142,0.4)';
                content = `${(Math.pow(cfg.step, i) * 0.98).toFixed(2)}×`;
              } else if (i === lane) {
                bg = 'rgba(217,166,46,0.2)';
                col = 'var(--gold-soft)';
                border = '1px solid var(--gold)';
                content = '🐔';
              }

              return (
                <div
                  key={i}
                  style={{
                    minWidth: '52px',
                    height: '70px',
                    borderRadius: '10px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 800,
                    flexShrink: 0,
                    background: bg,
                    color: col,
                    border: border
                  }}
                >
                  {content}
                </div>
              );
            })}
          </div>
          {outcome && (
            <div className={`outcome-banner show ${outcome.win ? 'win' : 'loss'}`}>
              {outcome.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 11. MOLES VIEW
// ==========================================
const molesMultiplierFor = (revealed, moleCount) => {
  const n = 25;
  const m = moleCount;
  const k = revealed;
  let mult = 1;
  for (let i = 0; i < k; i++) {
    mult *= (n - i) / (n - m - i);
  }
  return mult * 0.97;
};

function MolesView({ balance, setBalance, recordBet, isGameSaved, toggleSaveGame, showLobby, flashOutcome, outcome }) {
  const [bet, setBet] = useState(10);
  const [moleCount, setMoleCount] = useState(3);
  const [active, setActive] = useState(false);
  const [revealed, setRevealed] = useState(0);
  const [moles, setMoles] = useState(new Set());
  const [grid, setGrid] = useState(Array(25).fill(null));

  const mult = revealed > 0 ? molesMultiplierFor(revealed, moleCount) : 1;
  const cashoutVal = bet * mult;

  const startRound = () => {
    if (bet <= 0 || active) return;
    if (bet > balance) {
      flashOutcome('moles', false, 'Not enough credits');
      return;
    }
    setBalance(b => b - bet);

    const molePositions = new Set();
    while (molePositions.size < moleCount) {
      molePositions.add(Math.floor(Math.random() * 25));
    }
    setMoles(molePositions);
    setGrid(Array(25).fill(null));
    setRevealed(0);
    setActive(true);
    flashOutcome('moles', false, null); // Clear outcome
  };

  const revealTile = (idx) => {
    if (!active || grid[idx] !== null) return;

    if (moles.has(idx)) {
      // Hit a mole!
      const nextGrid = [...grid];
      moles.forEach(pos => {
        nextGrid[pos] = 'mole';
      });
      setGrid(nextGrid);
      setActive(false);
      flashOutcome('moles', false, `Mole! · -${bet.toFixed(2)} credits`);
      recordBet('moles', false, -bet);
    } else {
      const nextGrid = [...grid];
      nextGrid[idx] = 'grass';
      setGrid(nextGrid);
      const nextRevealed = revealed + 1;
      setRevealed(nextRevealed);

      if (nextRevealed === 25 - moleCount) {
        // Automatically cash out
        const finalMult = molesMultiplierFor(nextRevealed, moleCount);
        const payout = bet * finalMult;
        setBalance(b => b + payout);
        flashOutcome('moles', true, `Cashed out at ${finalMult.toFixed(4)}× · +${(payout - bet).toFixed(2)} credits`);
        recordBet('moles', true, payout - bet);
        setActive(false);
      }
    }
  };

  const cashOut = () => {
    if (!active || revealed === 0) return;
    const payout = bet * mult;
    setBalance(b => b + payout);
    flashOutcome('moles', true, `Cashed out at ${mult.toFixed(4)}× · +${(payout - bet).toFixed(2)} credits`);
    recordBet('moles', true, payout - bet);

    // Reveal rest of moles
    const nextGrid = [...grid];
    moles.forEach(pos => {
      nextGrid[pos] = 'mole';
    });
    setGrid(nextGrid);
    setActive(false);
  };

  return (
    <section id="view-moles" className="game-view active">
      <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
      <button
        type="button"
        className={`save-game-btn ${isGameSaved('moles') ? 'saved' : ''}`}
        onClick={() => toggleSaveGame('moles')}
      >
        {isGameSaved('moles') ? '★ Saved' : '☆ Save game'}
      </button>

      <div className="view-banner cover-moles">
        <div className="banner-text">
          <h2>Moles</h2>
          <p>Pick holes one at a time, avoid the mole, cash out anytime.</p>
        </div>
        <svg viewBox="0 0 64 64">
          <g transform="translate(24,20)">
            <ellipse cx="8" cy="14" rx="9" ry="10" fill="#8a5a2a" />
            <circle cx="4" cy="6" r="2.6" fill="#8a5a2a" />
            <circle cx="12" cy="6" r="2.6" fill="#8a5a2a" />
          </g>
        </svg>
      </div>

      <div className="game-layout">
        <div className="panel">
          <div className="field">
            <label>Bet amount</label>
            <div className="bet-input">
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 0))}
                min="1"
                step="1"
                disabled={active}
              />
              <button onClick={() => setBet(b => Math.max(1, +(b / 2).toFixed(2)))} disabled={active}>½</button>
              <button onClick={() => setBet(b => +(b * 2).toFixed(2))} disabled={active}>2×</button>
            </div>
          </div>
          <div className="field">
            <label>Moles: <b style={{ color: 'var(--text)' }}>{moleCount}</b></label>
            <input
              type="range"
              min="1"
              max="8"
              value={moleCount}
              style={{ width: '100%' }}
              onChange={(e) => setMoleCount(parseInt(e.target.value))}
              disabled={active}
            />
          </div>
          <div className="stat-row">
            <span>Current multiplier</span>
            <b className="num">{mult.toFixed(4)}×</b>
          </div>
          <div className="stat-row">
            <span>Cash out value</span>
            <b className="num">{cashoutVal.toFixed(2)}</b>
          </div>
          {!active ? (
            <button className="play-btn" onClick={startRound}>Start round</button>
          ) : (
            <button className="play-btn" onClick={cashOut} style={{ background: 'var(--win)', color: '#04241a' }}>
              Cash out
            </button>
          )}
        </div>

        <div className="stage">
          <div
            id="molesGrid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: '6px',
              width: '100%',
              maxWidth: '360px'
            }}
          >
            {grid.map((cell, i) => {
              let content = '';
              let bg = 'var(--bg-panel-2)';
              let borderCol = 'var(--line)';

              if (cell === 'grass') {
                content = '🌱';
              } else if (cell === 'mole') {
                content = '🐹';
                bg = 'rgba(229,72,77,0.25)';
                borderCol = 'var(--loss)';
              }

              return (
                <div
                  key={i}
                  className="keno-tile"
                  style={{
                    height: '56px',
                    fontSize: '20px',
                    background: bg,
                    borderColor: borderCol,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: active && cell === null ? 'pointer' : 'default'
                  }}
                  onClick={() => revealTile(i)}
                >
                  {content}
                </div>
              );
            })}
          </div>
          {outcome && (
            <div className={`outcome-banner show ${outcome.win ? 'win' : 'loss'}`}>
              {outcome.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 12. COIN FLIP VIEW (3D CSS rotation)
// ==========================================
function FlipView({ balance, setBalance, recordBet, isGameSaved, toggleSaveGame, showLobby, flashOutcome, outcome }) {
  const [bet, setBet] = useState(10);
  const [call, setCall] = useState('heads');
  const [flipping, setFlipping] = useState(false);
  const [coinResult, setCoinResult] = useState('H');
  const [coinTransform, setCoinTransform] = useState('rotateY(0deg)');
  const [coinTransition, setCoinTransition] = useState('transform .5s ease');

  const playFlip = () => {
    if (bet <= 0 || flipping) return;
    if (bet > balance) {
      flashOutcome('flip', false, 'Not enough credits');
      return;
    }
    setFlipping(true);
    setBalance(b => b - bet);

    const result = Math.random() < 0.5 ? 'heads' : 'tails';
    setCoinTransition('transform .5s ease');
    setCoinTransform('rotateY(1800deg)');

    setTimeout(() => {
      setCoinTransition('none');
      setCoinTransform('rotateY(0deg)');
      setCoinResult(result === 'heads' ? 'H' : 'T');

      const won = result === call;
      const net = won ? bet * 1.98 - bet : -bet;
      if (won) {
        setBalance(b => b + bet * 1.98);
        flashOutcome('flip', true, `Landed ${result} · +${net.toFixed(2)} credits`);
      } else {
        flashOutcome('flip', false, `Landed ${result} · -${bet.toFixed(2)} credits`);
      }
      recordBet('flip', won, net);
      setFlipping(false);
    }, 550);
  };

  return (
    <section id="view-flip" className="game-view active">
      <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
      <button
        type="button"
        className={`save-game-btn ${isGameSaved('flip') ? 'saved' : ''}`}
        onClick={() => toggleSaveGame('flip')}
      >
        {isGameSaved('flip') ? '★ Saved' : '☆ Save game'}
      </button>

      <div className="view-banner cover-flip">
        <div className="banner-text">
          <h2>Coin Flip</h2>
          <p>Pick heads or tails, flip the coin, double your stake.</p>
        </div>
        <svg viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="22" fill="#D9A62E" />
          <circle cx="32" cy="32" r="22" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="2" />
          <circle cx="32" cy="32" r="15" fill="none" stroke="#3a1f08" strokeWidth="1.5" strokeOpacity="0.5" />
          <text x="32" y="39" fontSize="18" fontWeight="800" fill="#3a1f08" textAnchor="middle" fontFamily="serif">H</text>
          <ellipse cx="32" cy="32" rx="22" ry="6" fill="#fff" opacity="0.12" />
        </svg>
      </div>

      <div className="game-layout">
        <div className="panel">
          <div className="field">
            <label>Bet amount</label>
            <div className="bet-input">
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 0))}
                min="1"
                step="1"
                disabled={flipping}
              />
              <button onClick={() => setBet(b => Math.max(1, +(b / 2).toFixed(2)))} disabled={flipping}>½</button>
              <button onClick={() => setBet(b => +(b * 2).toFixed(2))} disabled={flipping}>2×</button>
            </div>
          </div>
          <div className="field">
            <label>Your call</label>
            <div className="toggle-row">
              <button className={call === 'heads' ? 'selected' : ''} onClick={() => setCall('heads')} disabled={flipping}>
                Heads
              </button>
              <button className={call === 'tails' ? 'selected' : ''} onClick={() => setCall('tails')} disabled={flipping}>
                Tails
              </button>
            </div>
          </div>
          <button className="play-btn" onClick={playFlip} disabled={flipping}>Flip coin</button>
        </div>

        <div className="stage">
          <div
            id="flipCoin"
            style={{
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              background: 'var(--gold)',
              border: '4px solid var(--gold-soft)',
              color: '#3a1f08',
              fontSize: '44px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'serif',
              boxShadow: '0 10px 24px rgba(0,0,0,0.4)',
              transform: coinTransform,
              transition: coinTransition
            }}
          >
            {coinResult}
          </div>
          {outcome && (
            <div className={`outcome-banner show ${outcome.win ? 'win' : 'loss'}`} style={{ marginTop: '22px' }}>
              {outcome.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 13. PUMP VIEW (Balloon sizing animation)
// ==========================================
function PumpView({ balance, setBalance, recordBet, isGameSaved, toggleSaveGame, showLobby, flashOutcome, outcome }) {
  const [bet, setBet] = useState(10);
  const [active, setActive] = useState(false);
  const [pumps, setPumps] = useState(0);
  const [scale, setScale] = useState(1);
  const [opacity, setOpacity] = useState(1);

  const getMult = (p) => Math.pow(1.09, p) * 0.98;
  const currentMult = pumps === 0 ? 1.0 : getMult(pumps);

  const startRound = () => {
    if (bet <= 0 || active) return;
    if (bet > balance) {
      flashOutcome('pump', false, 'Not enough credits');
      return;
    }
    setBalance(b => b - bet);
    setPumps(0);
    setScale(1);
    setOpacity(1);
    setActive(true);
    flashOutcome('pump', false, null); // Clear outcome
  };

  const doPump = () => {
    if (!active) return;
    const nextPumps = pumps + 1;
    setPumps(nextPumps);
    setScale(1 + nextPumps * 0.09);

    const popChance = 0.03 + nextPumps * 0.012;
    if (Math.random() < popChance) {
      // POP!
      setScale(0.2);
      setOpacity(0);
      flashOutcome('pump', false, `Popped at ${nextPumps} pumps · -${bet.toFixed(2)} credits`);
      recordBet('pump', false, -bet);
      setActive(false);

      setTimeout(() => {
        setOpacity(1);
        setScale(1);
      }, 900);
    }
  };

  const cashOut = () => {
    if (!active) return;
    const mult = pumps === 0 ? 1 : getMult(pumps);
    const payout = bet * mult;
    setBalance(b => b + payout);
    flashOutcome('pump', true, `Cashed out at ${mult.toFixed(4)}× · +${(payout - bet).toFixed(2)} credits`);
    recordBet('pump', true, payout - bet);
    setActive(false);

    setTimeout(() => {
      setOpacity(1);
      setScale(1);
    }, 900);
  };

  return (
    <section id="view-pump" className="game-view active">
      <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
      <button
        type="button"
        className={`save-game-btn ${isGameSaved('pump') ? 'saved' : ''}`}
        onClick={() => toggleSaveGame('pump')}
      >
        {isGameSaved('pump') ? '★ Saved' : '☆ Save game'}
      </button>

      <div className="view-banner cover-pump">
        <div className="banner-text">
          <h2>Pump</h2>
          <p>Pump the balloon to raise the multiplier, cash out before it pops.</p>
        </div>
        <svg viewBox="0 0 64 64">
          <circle cx="32" cy="30" r="18" fill="#E5484D" />
          <path d="M32 12 Q28 6 32 2 Q36 6 32 12" fill="#3FCF8E" />
          <rect x="29" y="46" width="6" height="12" rx="2" fill="#4a2a4a" />
          <circle cx="32" cy="30" r="18" fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="2" />
          <ellipse cx="26" cy="24" rx="5" ry="7" fill="#fff" opacity="0.18" />
        </svg>
      </div>

      <div className="game-layout">
        <div className="panel">
          <div className="field">
            <label>Bet amount</label>
            <div className="bet-input">
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 0))}
                min="1"
                step="1"
                disabled={active}
              />
              <button onClick={() => setBet(b => Math.max(1, +(b / 2).toFixed(2)))} disabled={active}>½</button>
              <button onClick={() => setBet(b => +(b * 2).toFixed(2))} disabled={active}>2×</button>
            </div>
          </div>
          <div className="stat-row">
            <span>Pumps</span>
            <b id="pumpCount" className="num">{pumps}</b>
          </div>
          <div className="stat-row">
            <span>Current multiplier</span>
            <b id="pumpMult" className="num">{currentMult.toFixed(4)}×</b>
          </div>
          {!active ? (
            <button className="play-btn" onClick={startRound}>Start round</button>
          ) : (
            <>
              <button className="play-btn" onClick={doPump}>Pump</button>
              <button
                className="play-btn"
                onClick={cashOut}
                style={{ display: 'block', marginTop: '8px', background: 'var(--win)', color: '#04241a' }}
              >
                Cash out
              </button>
            </>
          )}
        </div>

        <div className="stage">
          <div
            id="pumpBalloon"
            style={{
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 30%, #f08a8a, #E5484D)',
              boxShadow: '0 10px 24px rgba(0,0,0,0.4)',
              transition: 'transform .18s cubic-bezier(.2,.9,.25,1), opacity .18s ease',
              transform: `scale(${scale})`,
              opacity: opacity
            }}
          ></div>
          {outcome && (
            <div className={`outcome-banner show ${outcome.win ? 'win' : 'loss'}`} style={{ marginTop: '22px' }}>
              {outcome.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 14. WINGO VIEW (Color segment countdown loop)
// ==========================================
const wingoColorMap = {
  violet: [0, 5],
  red: [1, 3, 7, 9],
  green: [2, 4, 6, 8]
};
const getWingoColor = (n) => {
  if (wingoColorMap.violet.includes(n)) return 'violet';
  if (wingoColorMap.red.includes(n)) return 'red';
  return 'green';
};
const wingoMultipliers = { red: 1.96, green: 1.96, violet: 4.90 };

function WingoView({ balance, setBalance, recordBet, isGameSaved, toggleSaveGame, showLobby, flashOutcome, outcome }) {
  const [bet, setBet] = useState(10);
  const [status, setStatus] = useState('Betting open');
  const [pick, setPick] = useState(null);
  const [betPlaced, setBetPlaced] = useState(0);
  const [history, setHistory] = useState([
    { number: 4, color: 'green' }, { number: 0, color: 'violet' },
    { number: 1, color: 'red' }, { number: 7, color: 'red' },
    { number: 2, color: 'green' }
  ]);
  const [timer, setTimer] = useState(15);
  const [resultNum, setResultNum] = useState('?');
  const [resultBg, setResultBg] = useState('var(--bg-panel-2)');
  const [resultBorder, setResultBorder] = useState('var(--line)');

  // Run the tick loop
  const pickRef = useRef(null);
  const betPlacedRef = useRef(0);
  useEffect(() => {
    pickRef.current = pick;
    betPlacedRef.current = betPlaced;
  }, [pick, betPlaced]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(t => {
        if (t <= 1) {
          // Resolve round at 0s
          setStatus('Result');
          const finalNum = Math.floor(Math.random() * 10);
          const finalColor = getWingoColor(finalNum);
          const colorVal = finalColor === 'red' ? 'var(--loss)' : finalColor === 'green' ? 'var(--win)' : '#a24fcf';

          setResultNum(finalNum);
          setResultBg(colorVal);
          setResultBorder(colorVal);

          setHistory(prev => {
            const next = [{ number: finalNum, color: finalColor }, ...prev];
            if (next.length > 12) next.pop();
            return next;
          });

          // Check bets
          const chosen = pickRef.current;
          const wager = betPlacedRef.current;
          if (chosen && wager > 0) {
            const win = chosen === finalColor;
            const mult = wingoMultipliers[finalColor];
            const payout = wager * mult;
            const net = win ? payout - wager : -wager;
            if (win) {
              setBalance(b => b + payout);
              flashOutcome('wingo', true, `${finalNum} landed ${finalColor} · +${net.toFixed(2)} credits`);
            } else {
              flashOutcome('wingo', false, `${finalNum} landed ${finalColor} · -${wager.toFixed(2)} credits`);
            }
            recordBet('wingo', win, net);
          }

          // Clear choices
          setPick(null);
          setBetPlaced(0);

          setTimeout(() => {
            setStatus('Betting open');
            setResultNum('?');
            setResultBg('var(--bg-panel-2)');
            setResultBorder('var(--line)');
            flashOutcome('wingo', false, null); // Clear outcome
          }, 2500);

          return 15;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const selectColor = (color) => {
    if (status !== 'Betting open' || pick !== null) return;
    if (bet > balance) {
      flashOutcome('wingo', false, 'Not enough credits');
      return;
    }
    setBalance(b => b - bet);
    setPick(color);
    setBetPlaced(bet);
  };

  return (
    <section id="view-wingo" className="game-view active">
      <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
      <button
        type="button"
        className={`save-game-btn ${isGameSaved('wingo') ? 'saved' : ''}`}
        onClick={() => toggleSaveGame('wingo')}
      >
        {isGameSaved('wingo') ? '★ Saved' : '☆ Save game'}
      </button>

      <div className="view-banner cover-wingo">
        <div className="banner-text">
          <h2>WinGo</h2>
          <p>Pick a color before the timer runs out — Red, Green or Violet.</p>
        </div>
        <div style={{ fontSize: '44px', position: 'absolute', right: '34px', top: '50%', transform: 'translateY(-50%)' }}>🎨</div>
      </div>

      <div className="game-layout">
        <div className="panel">
          <div className="field">
            <label>Bet amount</label>
            <div className="bet-input">
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 0))}
                min="1"
                step="1"
                disabled={pick !== null}
              />
              <button onClick={() => setBet(b => Math.max(1, +(b / 2).toFixed(2)))} disabled={pick !== null}>½</button>
              <button onClick={() => setBet(b => +(b * 2).toFixed(2))} disabled={pick !== null}>2×</button>
            </div>
          </div>
          <div className="stat-row">
            <span>Round status</span>
            <b>{status}</b>
          </div>
          <div className="stat-row">
            <span>Your pick this round</span>
            <b className="num">
              {pick ? `${pick.charAt(0).toUpperCase() + pick.slice(1)} · ${betPlaced.toFixed(2)} credits` : 'None'}
            </b>
          </div>
          <div style={{ marginTop: '16px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '11px',
                color: 'var(--muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '8px',
                fontWeight: '700'
              }}
            >
              Recent results
            </label>
            <div id="wingoHistory" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {history.map((h, idx) => {
                const bg = h.color === 'red' ? 'var(--loss)' : h.color === 'green' ? 'var(--win)' : '#a24fcf';
                return (
                  <span
                    key={idx}
                    style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px',
                      fontWeight: 800,
                      color: '#fff',
                      background: bg
                    }}
                  >
                    {h.number}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="stage">
          <div
            className="num"
            id="wingoTimer"
            style={{ fontSize: '40px', fontWeight: 800, color: 'var(--gold-soft)', marginBottom: '20px' }}
          >
            {timer}s
          </div>
          <div
            id="wingoResultNumber"
            style={{
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '38px',
              fontWeight: 800,
              color: '#fff',
              background: resultBg,
              borderColor: resultBorder,
              borderStyle: 'solid',
              borderWidth: '3px',
              marginBottom: '26px',
              transition: 'background .3s ease, border-color .3s ease'
            }}
          >
            {resultNum}
          </div>
          <div className="toggle-row" style={{ width: '100%', maxWidth: '420px', gap: '10px' }}>
            <button
              onClick={() => selectColor('red')}
              style={{ borderColor: 'var(--loss)', flex: 1 }}
              className={pick === 'red' ? 'selected' : ''}
              disabled={status !== 'Betting open' || pick !== null}
            >
              Red<br />
              <span className="num" style={{ fontSize: '11px' }}>1.96×</span>
            </button>
            <button
              onClick={() => selectColor('green')}
              style={{ borderColor: 'var(--win)', flex: 1 }}
              className={pick === 'green' ? 'selected' : ''}
              disabled={status !== 'Betting open' || pick !== null}
            >
              Green<br />
              <span className="num" style={{ fontSize: '11px' }}>1.96×</span>
            </button>
            <button
              onClick={() => selectColor('violet')}
              style={{ borderColor: '#a24fcf', flex: 1 }}
              className={pick === 'violet' ? 'selected' : ''}
              disabled={status !== 'Betting open' || pick !== null}
            >
              Violet<br />
              <span className="num" style={{ fontSize: '11px' }}>4.90×</span>
            </button>
          </div>
          {outcome && (
            <div className={`outcome-banner show ${outcome.win ? 'win' : 'loss'}`} style={{ marginTop: '22px' }}>
              {outcome.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 15. TRADING CHART VIEW (Candle Canvas loop)
// ==========================================
function TradingChartView({
  balance,
  setBalance,
  recordBet,
  isGameSaved,
  toggleSaveGame,
  showLobby,
  flashOutcome,
  outcome
}) {
  const [bet, setBet] = useState(10);
  const [pos, setPos] = useState(null); // 'up' or 'down'
  const [betAmount, setBetAmount] = useState(0);
  const [refPrice, setRefPrice] = useState(null);
  const [status, setStatus] = useState('Betting open');
  const [price, setPrice] = useState(100.0);

  const canvasRef = useRef(null);
  const stateRef = useRef({
    price: 100.0,
    candles: [],
    phase: 'betting',
    timeLeft: 10.0,
    position: null,
    betAmount: 0,
    refPrice: null
  });

  // Sync ref properties with variables that can change
  useEffect(() => {
    stateRef.current.position = pos;
    stateRef.current.betAmount = betAmount;
    stateRef.current.refPrice = refPrice;
  }, [pos, betAmount, refPrice]);

  const drawTradingChart = (candles) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const tctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const pad = 30;
    tctx.clearRect(0, 0, W, H);
    if (candles.length === 0) return;

    const allVals = candles.flatMap(c => [c.high, c.low]);
    const minV = Math.min(...allVals);
    const maxV = Math.max(...allVals);
    const range = Math.max(0.5, maxV - minV);
    const candleW = (W - 2 * pad) / 40;

    candles.forEach((c, i) => {
      const x = pad + i * candleW;
      const yFor = (v) => H - pad - ((v - minV) / range) * (H - 2 * pad);
      const up = c.close >= c.open;

      tctx.strokeStyle = up ? '#3FCF8E' : '#E5484D';
      tctx.fillStyle = up ? '#3FCF8E' : '#E5484D';
      tctx.lineWidth = 1;
      tctx.beginPath();
      tctx.moveTo(x + candleW * 0.5, yFor(c.high));
      tctx.lineTo(x + candleW * 0.5, yFor(c.low));
      tctx.stroke();

      const bodyTop = yFor(Math.max(c.open, c.close));
      const bodyBot = yFor(Math.min(c.open, c.close));
      tctx.fillRect(x + candleW * 0.15, bodyTop, candleW * 0.7, Math.max(1, bodyBot - bodyTop));
    });
  };

  const generateCandle = (st) => {
    const open = st.price;
    const close = open + (Math.random() - 0.5) * 2.4;
    const high = Math.max(open, close) + Math.random() * 0.6;
    const low = Math.min(open, close) - Math.random() * 0.6;
    st.price = close;
    st.candles.push({ open, close, high, low });
    if (st.candles.length > 40) st.candles.shift();
  };

  useEffect(() => {
    const st = stateRef.current;
    if (st.candles.length === 0) {
      for (let i = 0; i < 40; i++) generateCandle(st);
    }
    setPrice(st.price);
    drawTradingChart(st.candles);

    const interval = setInterval(() => {
      generateCandle(st);
      setPrice(st.price);
      drawTradingChart(st.candles);

      if (st.phase === 'betting') {
        st.timeLeft -= 0.5;
        const remain = Math.max(0, Math.ceil(st.timeLeft));
        setStatus(`Betting open (${remain}s)`);
        if (st.timeLeft <= 0) {
          st.phase = 'locked';
          st.timeLeft = 4.0;
          setStatus('Locked — round resolving');
        }
      } else {
        st.timeLeft -= 0.5;
        if (st.timeLeft <= 0) {
          // Resolve round
          const curPos = st.position;
          const wager = st.betAmount;
          const refP = st.refPrice;
          const curP = st.price;

          if (curPos && wager > 0 && refP !== null) {
            const win = curPos === 'up' ? curP > refP : curP < refP;
            const net = win ? wager * 1.96 - wager : -wager;
            if (win) {
              setBalance(b => b + wager * 1.96);
              flashOutcome(
                'tradingchart',
                true,
                `${refP.toFixed(2)} → ${curP.toFixed(2)} · +${net.toFixed(2)} credits`
              );
            } else {
              flashOutcome(
                'tradingchart',
                false,
                `${refP.toFixed(2)} → ${curP.toFixed(2)} · -${wager.toFixed(2)} credits`
              );
            }
            recordBet('tradingchart', win, net);
          }

          // Reset position
          setPos(null);
          setBetAmount(0);
          setRefPrice(null);

          st.position = null;
          st.betAmount = 0;
          st.refPrice = null;

          st.phase = 'betting';
          st.timeLeft = 10.0;
          setStatus('Betting open (10s)');
          flashOutcome('tradingchart', false, null); // Clear outcome
        }
      }
    }, 500);

    return () => clearInterval(interval);
  }, []);

  const placeBet = (dir) => {
    const st = stateRef.current;
    if (st.phase !== 'betting' || pos !== null) return;
    if (bet > balance) {
      flashOutcome('tradingchart', false, 'Not enough credits');
      return;
    }
    setBalance(b => b - bet);
    setPos(dir);
    setBetAmount(bet);
    setRefPrice(price);
  };

  return (
    <section id="view-tradingchart" className="game-view active">
      <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
      <button
        type="button"
        className={`save-game-btn ${isGameSaved('tradingchart') ? 'saved' : ''}`}
        onClick={() => toggleSaveGame('tradingchart')}
      >
        {isGameSaved('tradingchart') ? '★ Saved' : '☆ Save game'}
      </button>

      <div className="view-banner cover-tradingchart">
        <div className="banner-text">
          <h2>Trading Chart</h2>
          <p>Watch the candles move — bet Up or Down before the round locks.</p>
        </div>
        <div style={{ fontSize: '44px', position: 'absolute', right: '34px', top: '50%', transform: 'translateY(-50%)' }}>📈</div>
      </div>

      <div className="game-layout">
        <div className="panel">
          <div className="field">
            <label>Bet amount</label>
            <div className="bet-input">
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 0))}
                min="1"
                step="1"
                disabled={pos !== null}
              />
              <button onClick={() => setBet(b => Math.max(1, +(b / 2).toFixed(2)))} disabled={pos !== null}>½</button>
              <button onClick={() => setBet(b => +(b * 2).toFixed(2))} disabled={pos !== null}>2×</button>
            </div>
          </div>
          <div className="stat-row">
            <span>Round status</span>
            <b>{status}</b>
          </div>
          <div className="stat-row">
            <span>Your position</span>
            <b className="num">
              {pos ? `${pos === 'up' ? '▲ Up' : '▼ Down'} from ${refPrice?.toFixed(2)}` : 'None'}
            </b>
          </div>
          <div className="toggle-row" style={{ marginTop: '10px' }}>
            <button
              onClick={() => placeBet('up')}
              style={{ color: 'var(--win)' }}
              className={pos === 'up' ? 'selected' : ''}
              disabled={pos !== null || status.indexOf('Betting open') === -1}
            >
              ▲ Up 1.96×</button>
            <button
              onClick={() => placeBet('down')}
              style={{ color: 'var(--loss)' }}
              className={pos === 'down' ? 'selected' : ''}
              disabled={pos !== null || status.indexOf('Betting open') === -1}
            >
              ▼ Down 1.96×</button>
          </div>
        </div>

        <div className="stage" style={{ minHeight: '420px' }}>
          <canvas ref={canvasRef} width="560" height="320" id="tradingCanvas"></canvas>
          <div
            className="num"
            id="tradingPrice"
            style={{
              position: 'absolute',
              top: '26px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: '26px',
              fontWeight: 800,
              color: 'var(--gold-soft)'
            }}
          >
            {price.toFixed(2)}
          </div>
          {outcome && (
            <div className={`outcome-banner show ${outcome.win ? 'win' : 'loss'}`}>
              {outcome.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 16. ODD / EVEN VIEW
// ==========================================
function OddEvenView({ balance, setBalance, recordBet, isGameSaved, toggleSaveGame, showLobby, flashOutcome, outcome }) {
  const [bet, setBet] = useState(10);
  const [call, setCall] = useState('odd');
  const [drawn, setDrawn] = useState('?');
  const [borderCol, setBorderCol] = useState('var(--line)');
  const [drawing, setDrawing] = useState(false);

  const playOddEven = () => {
    if (bet <= 0 || drawing) return;
    if (bet > balance) {
      flashOutcome('oddeven', false, 'Not enough credits');
      return;
    }
    setDrawing(true);
    setBalance(b => b - bet);

    const val = Math.floor(Math.random() * 100);
    const result = val % 2 === 1 ? 'odd' : 'even';
    setDrawn(val);
    setBorderCol(result === 'odd' ? 'var(--gold)' : 'var(--win)');

    const won = result === call;
    const mult = 1.98;
    const net = won ? bet * mult - bet : -bet;

    setTimeout(() => {
      if (won) {
        setBalance(b => b + bet * mult);
        flashOutcome('oddeven', true, `${val} is ${result} · +${net.toFixed(2)} credits`);
      } else {
        flashOutcome('oddeven', false, `${val} is ${result} · -${bet.toFixed(2)} credits`);
      }
      recordBet('oddeven', won, net);
      setDrawing(false);
    }, 300);
  };

  return (
    <section id="view-oddeven" className="game-view active">
      <button className="back-btn" onClick={showLobby}>← Back to lobby</button>
      <button
        type="button"
        className={`save-game-btn ${isGameSaved('oddeven') ? 'saved' : ''}`}
        onClick={() => toggleSaveGame('oddeven')}
      >
        {isGameSaved('oddeven') ? '★ Saved' : '☆ Save game'}
      </button>

      <div className="view-banner cover-oddeven">
        <div className="banner-text">
          <h2>Odd / Even</h2>
          <p>Call it — odd or even, a number 0–99 decides.</p>
        </div>
        <div style={{ fontSize: '44px', position: 'absolute', right: '34px', top: '50%', transform: 'translateY(-50%)' }}>⚖️</div>
      </div>

      <div className="game-layout">
        <div className="panel">
          <div className="field">
            <label>Bet amount</label>
            <div className="bet-input">
              <input
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseFloat(e.target.value) || 0))}
                min="1"
                step="1"
                disabled={drawing}
              />
              <button onClick={() => setBet(b => Math.max(1, +(b / 2).toFixed(2)))} disabled={drawing}>½</button>
              <button onClick={() => setBet(b => +(b * 2).toFixed(2))} disabled={drawing}>2×</button>
            </div>
          </div>
          <div className="field">
            <label>Your call</label>
            <div className="toggle-row">
              <button className={call === 'odd' ? 'selected' : ''} onClick={() => setCall('odd')} disabled={drawing}>
                Odd
              </button>
              <button className={call === 'even' ? 'selected' : ''} onClick={() => setCall('even')} disabled={drawing}>
                Even
              </button>
            </div>
          </div>
          <div className="stat-row">
            <span>Payout multiplier</span>
            <b className="num">1.9800×</b>
          </div>
          <button className="play-btn" onClick={playOddEven} disabled={drawing}>Draw</button>
        </div>

        <div className="stage">
          <div
            id="oddEvenNumber"
            style={{
              width: '130px',
              height: '130px',
              borderRadius: '50%',
              background: 'var(--bg-panel-2)',
              borderColor: borderCol,
              borderStyle: 'solid',
              borderWidth: '3px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '44px',
              fontWeight: 800,
              color: 'var(--text)',
              boxShadow: '0 10px 24px rgba(0,0,0,0.4)',
              transition: 'border-color .3s ease'
            }}
          >
            {drawn}
          </div>
          {outcome && (
            <div className={`outcome-banner show ${outcome.win ? 'win' : 'loss'}`} style={{ marginTop: '22px' }}>
              {outcome.text}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
