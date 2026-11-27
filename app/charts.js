// Hearth & Ledger — canvas charts, drawn by hand. No libraries, no network:
// a spending donut and grouped month bars, both with real figures and labels.
import { CATEGORIES } from './data.js';

function setupCanvas(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 600;
  const height = heightCss;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

export function drawDonut(canvas, spent) {
  const { ctx, width, height } = setupCanvas(canvas, 220);
  const cx = 110;
  const cy = 110;
  const radius = 88;
  const hole = 58;
  const total = CATEGORIES.reduce((s, c) => s + (spent[c.id] || 0), 0);
  ctx.clearRect(0, 0, width, height);
  if (total <= 0) {
    ctx.fillStyle = '#6d6357';
    ctx.font = '14px Avenir, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No spending yet', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const c of CATEGORIES) {
    const value = spent[c.id] || 0;
    if (value <= 0) continue;
    const sweep = (value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = c.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, hole, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#2b2620';
  ctx.font = '700 22px Avenir, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 2);
  ctx.fillStyle = '#6d6357';
  ctx.font = '12px Avenir, system-ui, sans-serif';
  ctx.fillText('spent this month', cx, cy + 18);
}

export function drawMonthBars(canvas, months) {
  // months: [{ label, spent, income }] — one grouped bar pair per month.
  const { ctx, width, height } = setupCanvas(canvas, 260);
  ctx.clearRect(0, 0, width, height);
  const padLeft = 56;
  const padBottom = 30;
  const padTop = 16;
  const chartW = width - padLeft - 16;
  const chartH = height - padTop - padBottom;
  const max = Math.max(...months.map((m) => m.income), ...months.map((m) => m.spent)) * 1.08;
  ctx.font = '12px Avenir, system-ui, sans-serif';
  ctx.fillStyle = '#6d6357';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const value = (max / 1.08 / 4) * i;
    const y = padTop + chartH - (value / max) * chartH;
    ctx.strokeStyle = '#e3d7c2';
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - 16, y);
    ctx.stroke();
    ctx.fillText('$' + Math.round(value).toLocaleString('en-US'), padLeft - 8, y + 4);
  }
  const slot = chartW / months.length;
  const barW = Math.min(46, slot / 4);
  months.forEach((m, i) => {
    const x0 = padLeft + i * slot + slot / 2;
    const spentH = (m.spent / max) * chartH;
    const incomeH = (m.income / max) * chartH;
    ctx.fillStyle = '#1f4d3a';
    ctx.fillRect(x0 - barW - 4, padTop + chartH - spentH, barW, spentH);
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(x0 + 4, padTop + chartH - incomeH, barW, incomeH);
    ctx.fillStyle = '#2b2620';
    ctx.font = '700 12px Avenir, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('$' + Math.round(m.spent).toLocaleString('en-US'), x0 - barW / 2 - 2, padTop + chartH - spentH - 6);
    ctx.fillText('$' + Math.round(m.income).toLocaleString('en-US'), x0 + barW / 2 + 2, padTop + chartH - incomeH - 6);
    ctx.fillStyle = '#6d6357';
    ctx.font = '13px Avenir, system-ui, sans-serif';
    ctx.fillText(m.label, x0, height - 8);
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1f4d3a';
  ctx.fillRect(padLeft, 2, 10, 10);
  ctx.fillStyle = '#2b2620';
  ctx.fillText('Spent', padLeft + 15, 11);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(padLeft + 62, 2, 10, 10);
  ctx.fillStyle = '#2b2620';
  ctx.fillText('Income', padLeft + 77, 11);
}
