import React, { useEffect, useRef, useState } from 'react';
import {
  canSpinToday,
  formatCountdown,
  getStreak,
  msUntilNextSpin,
  recordSpin,
} from './dailySpinStorage';
import {
  DAILY_SPIN_SEGMENTS,
  drawDailyWheel,
  pickWeightedSegment,
  spinDailyWheel,
} from './dailySpinEngine';

export default function DailySpinModal({ open, user, onClose, onClaimed }) {
  const canvasRef = useRef(null);
  const [spinning, setSpinning] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [outcome, setOutcome] = useState('');
  const [outcomeClass, setOutcomeClass] = useState('waiting');
  const [prize, setPrize] = useState(0);
  const [countdown, setCountdown] = useState('');
  const [streak, setStreak] = useState(getStreak());
  const eligible = canSpinToday();

  useEffect(() => {
    if (!open) return undefined;

    setSpinning(false);
    setClaimed(false);
    setOutcome('');
    setOutcomeClass('waiting');
    setPrize(0);
    setStreak(getStreak());

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      drawDailyWheel(ctx, 0);
    }

    if (!eligible) {
      const tick = () => setCountdown(formatCountdown(msUntilNextSpin()));
      tick();
      const id = setInterval(tick, 1000);
      return () => clearInterval(id);
    }

    return undefined;
  }, [open, eligible]);

  function handleSpin() {
    if (spinning || !eligible || !user) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    setSpinning(true);
    setOutcome('Spinning...');
    setOutcomeClass('waiting');

    const winningIndex = pickWeightedSegment();

    spinDailyWheel(canvas, winningIndex, null, (wonPrize) => {
      setPrize(wonPrize);
      setSpinning(false);
      setOutcome(`You won ${wonPrize} credits!`);
      setOutcomeClass('win');
    });
  }

  function handleClaim() {
    if (!prize || claimed) return;

    const result = recordSpin(prize);
    // Let CasinoApp (which owns the real balance/betHistory state) pick
    // this up — see the listener added in CasinoApp.jsx.
    window.dispatchEvent(new CustomEvent('bw:daily-spin-credit', { detail: { amount: prize } }));
    setStreak(result.streak);
    setClaimed(true);
    setOutcome(`+${prize} credits added to your balance`);
    onClaimed?.(result);
  }

  function handleClose() {
    if (spinning) return;
    onClose?.();
  }

  if (!open) return null;

  return (
    <div
      className={`daily-spin-overlay${open ? ' open' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget && !spinning) handleClose();
      }}
    >
      <div className="daily-spin-card" role="dialog" aria-labelledby="daily-spin-title">
        <button type="button" className="daily-spin-close" onClick={handleClose} disabled={spinning}>
          ✕
        </button>

        <div className="daily-spin-badge">Free daily reward</div>
        <h3 id="daily-spin-title">Daily Spin</h3>
        <p className="subtitle">
          {user
            ? `Welcome back${user.username ? `, ${user.username}` : ''} — spin once per day for free play credits.`
            : 'Log in to claim your free daily spin.'}
        </p>

        <div className="daily-spin-stats">
          <div className="daily-spin-stat">
            <span className="label">Streak</span>
            <span className="value num">{streak} day{streak === 1 ? '' : 's'}</span>
          </div>
          <div className="daily-spin-stat">
            <span className="label">Prizes</span>
            <span className="value num">{DAILY_SPIN_SEGMENTS.length}</span>
          </div>
        </div>

        <div className="daily-spin-wheel-wrap">
          <div className="daily-spin-pointer" aria-hidden="true" />
          <canvas ref={canvasRef} className="daily-spin-canvas" width={280} height={280} />
        </div>

        <div className={`daily-spin-outcome ${outcomeClass}`}>
          {!user && 'Please log in to spin.'}
          {user && !eligible && !outcome && `Next spin in ${countdown}`}
          {outcome}
        </div>

        <div className="daily-spin-actions">
          {!claimed && prize > 0 ? (
            <button type="button" className="daily-spin-claim-btn" onClick={handleClaim}>
              Claim {prize} credits
            </button>
          ) : (
            <button
              type="button"
              className="daily-spin-spin-btn"
              onClick={user ? (eligible ? handleSpin : handleClose) : () => { window.location.href = '/login'; }}
              disabled={spinning || (user && !eligible)}
            >
              {!user && 'Log in to spin'}
              {user && eligible && (spinning ? 'Spinning...' : 'Spin now')}
              {user && !eligible && 'Come back tomorrow'}
            </button>
          )}
        </div>

        <p className="daily-spin-note">
          Prizes range from {DAILY_SPIN_SEGMENTS[0].credits} to {DAILY_SPIN_SEGMENTS[DAILY_SPIN_SEGMENTS.length - 1].credits} credits.
          Rewards are stored locally in this demo build.
        </p>
      </div>
    </div>
  );
}
