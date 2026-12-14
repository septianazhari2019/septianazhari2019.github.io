// Rainfall Dashboard (static version)
// Fetches daily precipitation directly from the Open-Meteo archive API in the browser.

const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive';
// The archive is updated with a delay of about five days.
const ARCHIVE_DELAY_DAYS = 5;

const LOCATIONS = {
  jakarta: { name: 'Jakarta', latitude: -6.2088, longitude: 106.8456 },
  bogor: { name: 'Bogor', latitude: -6.595, longitude: 106.8166 },
  bandung: { name: 'Bandung', latitude: -6.9175, longitude: 107.6191 },
  tasikmalaya: { name: 'Tasikmalaya', latitude: -7.3274, longitude: 108.2207 },
  denpasar: { name: 'Denpasar', latitude: -8.6705, longitude: 115.2126 },
};

const els = {
  location: document.getElementById('location'),
  days: document.getElementById('days'),
  status: document.getElementById('status'),
  cards: document.getElementById('cards'),
  canvas: document.getElementById('chart'),
};

let chart = null;

// ---------- Helpers (same logic as the Express version) ----------

const formatDate = (d) => d.toISOString().slice(0, 10);
const round1 = (n) => Math.round(n * 10) / 10;

function getDateRange(days, today = new Date()) {
  const end = new Date(today);
  end.setUTCDate(end.getUTCDate() - ARCHIVE_DELAY_DAYS);

  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (days - 1));

  return { start: formatDate(start), end: formatDate(end) };
}

function summarize(dates, values) {
  const points = dates
    .map((date, i) => ({ date, mm: values[i] }))
    .filter((p) => typeof p.mm === 'number');

  const total = points.reduce((sum, p) => sum + p.mm, 0);
  const wetDays = points.filter((p) => p.mm >= 1).length;
  const maxDay = points.reduce((best, p) => (!best || p.mm > best.mm ? p : best), null);

  const monthlyTotals = {};
  for (const p of points) {
    const key = p.date.slice(0, 7);
    monthlyTotals[key] = (monthlyTotals[key] ?? 0) + p.mm;
  }

  return {
    days: points.length,
    totalMm: round1(total),
    averageDailyMm: points.length ? round1(total / points.length) : 0,
    wetDays,
    maxDay: maxDay ? { date: maxDay.date, mm: round1(maxDay.mm) } : null,
    monthly: Object.entries(monthlyTotals).map(([month, mm]) => ({ month, mm: round1(mm) })),
  };
}

async function fetchRainfall(location, days) {
  const range = getDateRange(days);
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    start_date: range.start,
    end_date: range.end,
    daily: 'precipitation_sum',
    timezone: 'Asia/Jakarta',
  });

  const res = await fetch(`${ARCHIVE_URL}?${params}`);
  if (!res.ok) throw new Error(`Open-Meteo responded with status ${res.status}`);

  const data = await res.json();
  if (!data.daily?.time || !data.daily?.precipitation_sum) {
    throw new Error('Unexpected response format from Open-Meteo');
  }

  return { ...range, ...summarize(data.daily.time, data.daily.precipitation_sum), location: location.name };
}

// ---------- UI ----------

function loadLocations() {
  els.location.innerHTML = Object.entries(LOCATIONS)
    .map(([id, loc]) => `<option value="${id}">${loc.name}</option>`)
    .join('');
}

function statCard(label, value) {
  return `<div class="card"><span>${label}</span><strong>${value}</strong></div>`;
}

function render(data) {
  els.cards.innerHTML = [
    statCard('Total rainfall', `${data.totalMm} mm`),
    statCard('Average per day', `${data.averageDailyMm} mm`),
    statCard('Rainy days (≥ 1 mm)', `${data.wetDays} of ${data.days}`),
    statCard('Wettest day', data.maxDay ? `${data.maxDay.mm} mm (${data.maxDay.date})` : '—'),
  ].join('');

  const config = {
    type: 'bar',
    data: {
      labels: data.monthly.map((m) => m.month),
      datasets: [
        {
          label: 'Monthly rainfall (mm)',
          data: data.monthly.map((m) => m.mm),
          backgroundColor: '#3b82f6',
          borderRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      scales: { y: { beginAtZero: true, title: { display: true, text: 'mm' } } },
    },
  };

  if (chart) chart.destroy();
  chart = new Chart(els.canvas, config);
}

async function update() {
  els.status.textContent = 'Loading…';
  els.cards.innerHTML = '';

  try {
    const location = LOCATIONS[els.location.value];
    const data = await fetchRainfall(location, Number(els.days.value));
    els.status.textContent = `${data.location}: ${data.start} to ${data.end}`;
    render(data);
  } catch (err) {
    els.status.textContent = `Error: ${err.message}`;
  }
}

els.location.addEventListener('change', update);
els.days.addEventListener('change', update);

loadLocations();
update();
