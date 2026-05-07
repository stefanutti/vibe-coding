const statusEl = document.getElementById('status');
const cpuPercentageEl = document.getElementById('cpu-percentage');
const cpuBarEl = document.getElementById('cpu-bar');
const cpuValueEl = document.getElementById('cpu-value');
const cpuCoresEl = document.getElementById('cpu-cores');

const memPercentageEl = document.getElementById('mem-percentage');
const memBarEl = document.getElementById('mem-bar');
const memValueEl = document.getElementById('mem-value');
const memAvailableEl = document.getElementById('mem-available');

let isConnected = false;

async function fetchStats() {
  try {
    const response = await fetch('/api/stats');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    updateUI(data);

    if (!isConnected) {
      isConnected = true;
      statusEl.textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
      statusEl.style.color = '#00d4ff';
    }
  } catch (error) {
    isConnected = false;
    statusEl.textContent = `Error: ${error.message}`;
    statusEl.style.color = '#ff6b6b';
    console.error('Fetch error:', error);
  }
}

function updateUI(data) {
  const { cpuUsage, cpuCores, ramUsagePercent, ramFree } = data;

  cpuPercentageEl.textContent = cpuUsage.toFixed(1);
  cpuValueEl.textContent = cpuUsage.toFixed(1) + '%';
  cpuBarEl.style.width = cpuUsage + '%';
  cpuCoresEl.textContent = cpuCores + ' cores';

  memPercentageEl.textContent = ramUsagePercent.toFixed(1);
  memValueEl.textContent = ramUsagePercent.toFixed(1) + '%';
  memBarEl.style.width = ramUsagePercent + '%';
  memAvailableEl.textContent = (ramFree / 1024 / 1024 / 1024).toFixed(2) + ' GB';
}

fetchStats();
setInterval(fetchStats, 1000);
