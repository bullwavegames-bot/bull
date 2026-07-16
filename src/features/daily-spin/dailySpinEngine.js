// Prize wheel segments — credits awarded (no bet required).
export const DAILY_SPIN_SEGMENTS = [
  { credits: 10, weight: 22, tier: 'common' },
  { credits: 15, weight: 18, tier: 'common' },
  { credits: 20, weight: 16, tier: 'common' },
  { credits: 25, weight: 14, tier: 'common' },
  { credits: 50, weight: 12, tier: 'uncommon' },
  { credits: 75, weight: 8, tier: 'uncommon' },
  { credits: 100, weight: 5, tier: 'rare' },
  { credits: 150, weight: 3, tier: 'rare' },
  { credits: 250, weight: 1.5, tier: 'epic' },
  { credits: 500, weight: 0.5, tier: 'jackpot' },
];

const segmentColors = {
  common: 'rgba(217,166,46,0.18)',
  uncommon: 'rgba(63,207,142,0.28)',
  rare: 'rgba(63,207,142,0.42)',
  epic: '#B8860B',
  jackpot: '#D9A62E',
};

export function pickWeightedSegment() {
  const total = DAILY_SPIN_SEGMENTS.reduce((s, seg) => s + seg.weight, 0);
  let roll = Math.random() * total;
  for (let i = 0; i < DAILY_SPIN_SEGMENTS.length; i++) {
    roll -= DAILY_SPIN_SEGMENTS[i].weight;
    if (roll <= 0) return i;
  }
  return DAILY_SPIN_SEGMENTS.length - 1;
}

export function drawDailyWheel(ctx, angle) {
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const r = 130;
  const n = DAILY_SPIN_SEGMENTS.length;
  const seg = (Math.PI * 2) / n;

  ctx.clearRect(0, 0, size, size);

  for (let i = 0; i < n; i++) {
    const start = angle + i * seg;
    const end = start + seg;
    const item = DAILY_SPIN_SEGMENTS[i];

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, end);
    ctx.closePath();
    ctx.fillStyle = segmentColors[item.tier] || segmentColors.common;
    ctx.fill();
    ctx.strokeStyle = '#0A0C10';
    ctx.lineWidth = 2;
    ctx.stroke();

    const mid = start + seg / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(mid) * r * 0.68, cy + Math.sin(mid) * r * 0.68);
    ctx.rotate(mid + Math.PI / 2);
    ctx.fillStyle = item.tier === 'jackpot' ? '#171205' : '#EDEEF0';
    ctx.font = item.credits >= 100 ? 'bold 11px monospace' : 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${item.credits}`, 0, -4);
    ctx.font = 'bold 9px monospace';
    ctx.fillText('CR', 0, 8);
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#0A0C10';
  ctx.fill();
  ctx.strokeStyle = '#D9A62E';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function spinDailyWheel(canvas, winningIndex, onFrame, onComplete) {
  const ctx = canvas.getContext('2d');
  const n = DAILY_SPIN_SEGMENTS.length;
  const seg = (Math.PI * 2) / n;
  const targetMid = -Math.PI / 2;
  const extraSpins = 6 * Math.PI * 2;
  const duration = 3400;
  const start = performance.now();

  let angle = 0;
  const from = angle;
  const to = extraSpins + (targetMid - seg / 2 - winningIndex * seg);

  function animate(now) {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 4);
    angle = from + (to - from) * eased;
    drawDailyWheel(ctx, angle);
    onFrame?.(angle, p);

    if (p < 1) {
      requestAnimationFrame(animate);
    } else {
      const prize = DAILY_SPIN_SEGMENTS[winningIndex].credits;
      onComplete?.(prize, winningIndex);
    }
  }

  requestAnimationFrame(animate);
}
