const express = require('express');
const os = require('os');
const path = require('path');

let checkDiskSpace = null;
try {
  checkDiskSpace = require('check-disk-space').default;
} catch (_) {
  checkDiskSpace = null;
}

const app = express();
const PORT = 3000;
const HOST = 'localhost';

app.use(express.static(path.join(__dirname, 'public')));

let prevCpuTimes = sampleCpuTimes();

function sampleCpuTimes() {
  const cpus = os.cpus() || [];
  let idle = 0;
  let total = 0;
  for (const cpu of cpus) {
    const t = cpu.times;
    idle += t.idle;
    total += t.user + t.nice + t.sys + t.idle + t.irq;
  }
  return { idle, total };
}

function cpuUsagePercent() {
  try {
    const curr = sampleCpuTimes();
    const idleDiff = curr.idle - prevCpuTimes.idle;
    const totalDiff = curr.total - prevCpuTimes.total;
    prevCpuTimes = curr;
    if (totalDiff <= 0) return 0;
    const usage = (1 - idleDiff / totalDiff) * 100;
    return Math.max(0, Math.min(100, +usage.toFixed(2)));
  } catch (_) {
    return null;
  }
}

setInterval(() => {
  prevCpuTimes = sampleCpuTimes();
}, 1000).unref();

function bytesToGB(bytes) {
  return +(bytes / (1024 ** 3)).toFixed(2);
}

function formatUptime(seconds) {
  const s = Math.floor(seconds);
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  return `${days}:${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function osName() {
  const platform = os.platform();
  const map = { darwin: 'macOS', win32: 'Windows', linux: 'Linux', freebsd: 'FreeBSD', openbsd: 'OpenBSD', sunos: 'SunOS', aix: 'AIX' };
  const name = map[platform] || platform;
  return `${name} ${os.release()}`;
}

function getLoadAverages() {
  try {
    const [one, five, fifteen] = os.loadavg();
    if (os.platform() === 'win32' && one === 0 && five === 0 && fifteen === 0) {
      return null;
    }
    return [+one.toFixed(2), +five.toFixed(2), +fifteen.toFixed(2)];
  } catch (_) {
    return null;
  }
}

async function getDiskInfo() {
  if (!checkDiskSpace) return null;
  try {
    const probePath = os.platform() === 'win32' ? 'C:\\' : '/';
    const info = await checkDiskSpace(probePath);
    const total = bytesToGB(info.size);
    const free = bytesToGB(info.free);
    const used = +(total - free).toFixed(2);
    const percentage = total > 0 ? +((used / total) * 100).toFixed(2) : 0;
    return { path: probePath, total, used, free, percentage };
  } catch (_) {
    return null;
  }
}

app.get('/api/stats', async (req, res) => {
  try {
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;

    const ram = {
      total: bytesToGB(totalMem),
      used: bytesToGB(usedMem),
      available: bytesToGB(freeMem),
      percent: totalMem > 0 ? +((usedMem / totalMem) * 100).toFixed(2) : 0,
    };

    const system = {
      platform: (() => {
        const map = { darwin: 'macOS', win32: 'Windows', linux: 'Linux', freebsd: 'FreeBSD', openbsd: 'OpenBSD', sunos: 'SunOS', aix: 'AIX' };
        return map[os.platform()] || os.platform();
      })(),
      release: os.release(),
      hostname: os.hostname(),
      uptime: os.uptime(),
    };

    const cores = (os.cpus() || []).length;
    const cpu = {
      usage: cpuUsagePercent(),
      cores,
      model: ((os.cpus() || [])[0] || {}).model || 'unknown',
    };

    const loadavg = getLoadAverages();
    const disk = await getDiskInfo();

    res.json({
      timestamp: new Date().toISOString(),
      cpu,
      ram,
      system,
      loadavg,
      disk,
    });
  } catch (err) {
    res.status(500).json({ error: 'failed to collect metrics', message: err.message });
  }
});

app.listen(PORT, HOST, () => {
  console.log(`System metrics server listening on http://${HOST}:${PORT}`);
});
