import React, { useEffect, useState } from 'react';
import DailySpinModal from './DailySpinModal';
import { canSpinToday } from './dailySpinStorage';
import './dailySpin.css';

// This overlay is only ever mounted by App.jsx once a logged-in user is
// confirmed (see App.jsx), so it doesn't need to re-check auth itself —
// it just takes the user as a prop.
export default function DailySpinOverlay({ user }) {
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!user) return undefined;

    const topbar = document.querySelector('.topbar');
    const balance = document.querySelector('.balance');
    if (topbar && balance && !document.getElementById('dailySpinBtn')) {
      const btn = document.createElement('button');
      btn.id = 'dailySpinBtn';
      btn.type = 'button';
      btn.className = `daily-spin-btn${canSpinToday() ? ' ready' : ''}`;
      btn.innerHTML = '<span class="dot"></span><span>Daily Spin</span>';
      btn.onclick = () => setModalOpen(true);
      topbar.insertBefore(btn, balance.nextSibling);
    }

    // Auto-pop right after login/register (and on any fresh load while
    // eligible) — same behavior as before, just gated on the user prop
    // instead of a synchronous localStorage auth check.
    let popTimer;
    if (canSpinToday()) {
      popTimer = window.setTimeout(() => setModalOpen(true), 900);
    }

    return () => {
      window.clearTimeout(popTimer);
      document.getElementById('dailySpinBtn')?.remove();
    };
  }, [user]);

  function refreshButton() {
    const btn = document.getElementById('dailySpinBtn');
    if (btn) btn.classList.toggle('ready', canSpinToday());
  }

  if (!user) return null;

  return (
    <DailySpinModal
      open={modalOpen}
      user={user}
      onClose={() => { setModalOpen(false); refreshButton(); }}
      onClaimed={refreshButton}
    />
  );
}
