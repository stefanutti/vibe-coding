const express = require('express');
const os = require('os');
const path = require('path');

const app = express();
const PORT = 5555;

// CPU usage tracking
let lastCPUReading = null;
let lastCPUTime = Date.now();

function calculateCPUUsage() {
  const cpus = os.cpus();
  const now = Date.now();

  let totalIdle = 0;
  let totalTick = 0;

  cpus.forEach(cpu => {
    for (const type in cpu.times) {
      totalTick += cpu.times[type];
    }
    totalIdle += cpu.times.idle;
  });

  if (lastCPUReading === null) {
    lastCPUReading = { totalTick, totalIdle };
    lastCPUTime = now;
    return 0;
  }

  const timeDiff = now - lastCPUTime;
  const totalDiff = totalTick - lastCPUReading.totalTick;
  const idleDiff = totalIdle - lastCPUReading.totalIdle;

  const cpuUsagePercent = 100 - ~~(100 * idleDiff / totalDiff);

  lastCPUReading = { totalTick, totalIdle };
  lastCPUTime = now;

  return Math.max(0, Math.min(100, cpuUsagePercent));
}

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// API endpoint for system stats
app.get('/api/stats', (req, res) => {
  const cpuCores = os.cpus().length;
  const cpuUsage = calculateCPUUsage();

  const totalMemory = os.totalmem();
  const freeMemory = os.freemem();
  const usedMemory = totalMemory - freeMemory;

  const ramTotal = Math.round(totalMemory / 1024 / 1024);
  const ramUsed = Math.round(usedMemory / 1024 / 1024);
  const ramFree = Math.round(freeMemory / 1024 / 1024);
  const ramPercent = Math.round((usedMemory / totalMemory) * 100);

  res.json({
    cpuCores,
    cpuUsage,
    ramTotal,
    ramUsed,
    ramFree,
    ramPercent
  });
});

// Serve index.html for root path
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`vibe-dashboard backend listening on port ${PORT}`);
});
