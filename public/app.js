(function () {
    'use strict';

    const REFRESH_INTERVAL_MS = 2000;
    const API_ENDPOINT = '/api/stats';

    const els = {
        loading: document.getElementById('loading-state'),
        error: document.getElementById('error-state'),
        errorMessage: document.getElementById('error-message'),
        grid: document.getElementById('cards-grid'),
        statusDot: document.getElementById('status-dot'),
        statusText: document.getElementById('status-text'),
        lastUpdated: document.getElementById('last-updated'),

        cpuValue: document.getElementById('cpu-usage-value'),
        cpuProgress: document.getElementById('cpu-progress'),
        cpuModel: document.getElementById('cpu-model'),
        cpuCoresBadge: document.getElementById('cpu-cores-badge'),

        ramValue: document.getElementById('ram-usage-value'),
        ramProgress: document.getElementById('ram-progress'),
        ramUsed: document.getElementById('ram-used'),
        ramAvailable: document.getElementById('ram-available'),
        ramTotal: document.getElementById('ram-total'),
        ramTotalBadge: document.getElementById('ram-total-badge'),

        sysHostname: document.getElementById('system-hostname'),
        sysOs: document.getElementById('system-os'),
        sysUptime: document.getElementById('system-uptime'),

        load1: document.getElementById('load-1'),
        load5: document.getElementById('load-5'),
        load15: document.getElementById('load-15'),

        diskList: document.getElementById('disk-list'),
    };

    let firstLoadComplete = false;

    function formatBytes(bytes) {
        if (bytes == null || isNaN(bytes)) return '--';
        const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
        let value = Number(bytes);
        let unitIndex = 0;
        while (value >= 1024 && unitIndex < units.length - 1) {
            value /= 1024;
            unitIndex += 1;
        }
        const decimals = unitIndex >= 3 ? 2 : (value >= 100 ? 0 : 1);
        return `${value.toFixed(decimals)} ${units[unitIndex]}`;
    }

    function formatGB(bytes) {
        if (bytes == null || isNaN(bytes)) return '--';
        const gb = Number(bytes) / (1024 ** 3);
        const decimals = gb >= 100 ? 0 : (gb >= 10 ? 1 : 2);
        return `${gb.toFixed(decimals)} GB`;
    }

    function formatPercent(value) {
        if (value == null || isNaN(value)) return '--';
        return Number(value).toFixed(1);
    }

    function formatUptime(seconds) {
        if (seconds == null || isNaN(seconds)) return '--';
        const total = Math.floor(Number(seconds));
        const days = Math.floor(total / 86400);
        const hours = Math.floor((total % 86400) / 3600);
        const minutes = Math.floor((total % 3600) / 60);
        const pad = (n) => String(n).padStart(2, '0');
        return `${pad(hours)}:${pad(minutes)}:${pad(days)}`;
    }

    function formatLoad(value) {
        if (value == null || isNaN(value)) return '--';
        return Number(value).toFixed(2);
    }

    function severityClassFor(percent) {
        if (percent == null || isNaN(percent)) return '';
        if (percent >= 85) return 'progress-fill--danger';
        if (percent >= 65) return 'progress-fill--warning';
        return '';
    }

    function setProgress(el, percent, baseClass) {
        const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
        el.style.width = `${clamped}%`;
        el.parentElement.setAttribute('aria-valuenow', clamped.toFixed(0));
        el.className = `progress-fill ${baseClass}`.trim();
        const severity = severityClassFor(clamped);
        if (severity) el.classList.add(severity);
    }

    function setText(el, value) {
        if (!el) return;
        const next = value == null ? '--' : String(value);
        if (el.textContent !== next) el.textContent = next;
    }

    function getCpuUsagePercent(data) {
        const cpu = data.cpu || {};
        const candidates = [cpu.usage, cpu.usagePercent, cpu.percent, cpu.load];
        for (const c of candidates) {
            if (typeof c === 'number' && !isNaN(c)) {
                return c <= 1 ? c * 100 : c;
            }
        }
        if (Array.isArray(data.loadavg) && cpu.cores) {
            return Math.min(100, (data.loadavg[0] / cpu.cores) * 100);
        }
        return null;
    }

    function getRamInfo(data) {
        const mem = data.memory || data.ram || {};
        const total = mem.total ?? mem.totalBytes;
        const free = mem.free ?? mem.available ?? mem.availableBytes;
        const used = mem.used ?? (total != null && free != null ? total - free : null);
        const available = mem.available ?? mem.free ?? (total != null && used != null ? total - used : null);
        let percent = mem.usagePercent ?? mem.percent;
        if (percent == null && total && used != null) {
            percent = (used / total) * 100;
        } else if (typeof percent === 'number' && percent <= 1) {
            percent = percent * 100;
        }
        return { total, used, available, percent };
    }

    function renderCpu(data) {
        const cpu = data.cpu || {};
        const percent = getCpuUsagePercent(data);
        setText(els.cpuValue, percent != null ? formatPercent(percent) : '--');
        setProgress(els.cpuProgress, percent ?? 0, 'progress-fill--cpu');

        const cores = cpu.cores ?? cpu.count ?? (Array.isArray(cpu.cpus) ? cpu.cpus.length : null);
        setText(els.cpuCoresBadge, cores != null ? `${cores} cores` : '-- cores');

        const model = cpu.model || cpu.brand || (Array.isArray(cpu.cpus) && cpu.cpus[0]?.model) || '';
        const speed = cpu.speed || (Array.isArray(cpu.cpus) && cpu.cpus[0]?.speed);
        const modelText = [model, speed ? `${speed} MHz` : ''].filter(Boolean).join(' • ');
        setText(els.cpuModel, modelText || '--');
    }

    function renderRam(data) {
        const { total, used, available, percent } = getRamInfo(data);
        setText(els.ramValue, percent != null ? formatPercent(percent) : '--');
        setProgress(els.ramProgress, percent ?? 0, 'progress-fill--ram');
        setText(els.ramUsed, formatGB(used));
        setText(els.ramAvailable, formatGB(available));
        setText(els.ramTotal, formatGB(total));
        setText(els.ramTotalBadge, total != null ? formatGB(total) : '--');
    }

    function renderSystem(data) {
        const sys = data.system || {};
        setText(els.sysHostname, sys.hostname || data.hostname || '--');
        const platform = sys.platform || data.platform;
        const release = sys.release || data.release;
        const distro = sys.distro || sys.osName;
        const osText = distro
            ? `${distro}${release ? ` ${release}` : ''}`
            : (platform ? `${platform}${release ? ` ${release}` : ''}` : '--');
        setText(els.sysOs, osText);

        const uptime = sys.uptime ?? data.uptime;
        setText(els.sysUptime, formatUptime(uptime));
    }

    function renderLoad(data) {
        const load = data.loadavg || data.load || (data.cpu && data.cpu.loadavg) || [];
        setText(els.load1, formatLoad(load[0]));
        setText(els.load5, formatLoad(load[1]));
        setText(els.load15, formatLoad(load[2]));
    }

    function renderDisk(data) {
        const disks = Array.isArray(data.disks) ? data.disks
            : (Array.isArray(data.disk) ? data.disk : null);
        const single = !disks && data.disk && typeof data.disk === 'object' ? [data.disk] : null;
        const list = disks || single || [];

        if (!list.length) {
            els.diskList.innerHTML = '<p class="card-meta">No disk data available.</p>';
            return;
        }

        const existingRows = els.diskList.querySelectorAll('.disk-row');
        if (existingRows.length !== list.length) {
            els.diskList.innerHTML = '';
            list.forEach((_, i) => {
                const row = document.createElement('div');
                row.className = 'disk-row';
                row.dataset.index = String(i);
                row.innerHTML = `
                    <div class="disk-row-header">
                        <span class="disk-mount" data-field="mount">--</span>
                        <span class="disk-numbers" data-field="numbers">--</span>
                    </div>
                    <div class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100">
                        <div class="progress-fill" data-field="progress"></div>
                    </div>
                `;
                els.diskList.appendChild(row);
            });
        }

        list.forEach((d, i) => {
            const row = els.diskList.querySelector(`.disk-row[data-index="${i}"]`);
            if (!row) return;
            const total = d.total ?? d.size;
            const used = d.used ?? (total != null && d.free != null ? total - d.free : null);
            const free = d.free ?? d.available ?? (total != null && used != null ? total - used : null);
            let percent = d.usagePercent ?? d.percent ?? d.use;
            if (percent == null && total && used != null) percent = (used / total) * 100;
            else if (typeof percent === 'number' && percent <= 1) percent = percent * 100;

            const mount = d.mount || d.mountpoint || d.fs || d.filesystem || `Disk ${i + 1}`;
            setText(row.querySelector('[data-field="mount"]'), mount);
            setText(
                row.querySelector('[data-field="numbers"]'),
                `${formatGB(used)} / ${formatGB(total)} • ${formatGB(free)} free • ${formatPercent(percent)}%`
            );
            const progressEl = row.querySelector('[data-field="progress"]');
            setProgress(progressEl, percent ?? 0, '');
        });
    }

    function showCards() {
        if (els.loading.hidden) return;
        els.loading.hidden = true;
        els.error.hidden = true;
        els.grid.hidden = false;
    }

    function showError(message) {
        if (firstLoadComplete) {
            els.statusDot.classList.remove('is-live');
            els.statusDot.classList.add('is-error');
            setText(els.statusText, 'Connection issue');
            return;
        }
        els.loading.hidden = true;
        els.grid.hidden = true;
        els.error.hidden = false;
        setText(els.errorMessage, message || 'Retrying automatically...');
    }

    function setLiveStatus() {
        els.statusDot.classList.remove('is-error');
        els.statusDot.classList.add('is-live');
        setText(els.statusText, 'Live');
        const now = new Date();
        const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setText(els.lastUpdated, `Updated ${time}`);
    }

    function render(data) {
        try {
            renderCpu(data);
            renderRam(data);
            renderSystem(data);
            renderLoad(data);
            renderDisk(data);
            showCards();
            setLiveStatus();
            firstLoadComplete = true;
        } catch (err) {
            console.error('Render error', err);
            showError('Received malformed data from the server.');
        }
    }

    async function fetchStats() {
        try {
            const res = await fetch(API_ENDPOINT, { cache: 'no-store' });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            render(data);
        } catch (err) {
            console.warn('Failed to fetch stats', err);
            showError(`Unable to load metrics (${err.message}).`);
        }
    }

    fetchStats();
    setInterval(fetchStats, REFRESH_INTERVAL_MS);
})();
