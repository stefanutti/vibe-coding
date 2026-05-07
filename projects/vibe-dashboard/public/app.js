// DOM Elements
const cpuValue = document.getElementById('cpu-value');
const cpuBar = document.getElementById('cpu-bar');
const cpuDetail = document.getElementById('cpu-detail');

const memoryValue = document.getElementById('memory-value');
const memoryBar = document.getElementById('memory-bar');
const memoryDetail = document.getElementById('memory-detail');

const statusDot = document.getElementById('status-indicator');
const statusText = document.getElementById('status-text');
const lastUpdate = document.getElementById('last-update');

// Configuration
const POLL_INTERVAL = 1000; // milliseconds
const API_ENDPOINT = '/api/stats';

// State
let lastUpdateTime = null;
let isConnected = false;

// Utility functions
function formatPercentage(value) {
    return Math.round(value * 100) / 100;
}

function formatTimestamp(date) {
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
}

function updateConnectionStatus(connected) {
    isConnected = connected;

    if (connected) {
        statusDot.classList.remove('error');
        statusDot.classList.add('active');
        statusText.textContent = 'Connected';
    } else {
        statusDot.classList.add('error');
        statusDot.classList.remove('active');
        statusText.textContent = 'Disconnected';
    }
}

function updateLastUpdate() {
    lastUpdateTime = new Date();
    lastUpdate.textContent = formatTimestamp(lastUpdateTime);
}

function updateMetric(valueElement, barElement, detailElement, percentage, label) {
    const formattedValue = formatPercentage(percentage);

    // Update value display
    valueElement.textContent = formattedValue.toFixed(1);

    // Update progress bar
    barElement.style.width = percentage + '%';

    // Update detail text
    detailElement.textContent = `${label}: ${formattedValue.toFixed(1)}%`;
}

function updateUI(data) {
    if (!data || typeof data !== 'object') {
        console.error('Invalid data received:', data);
        return;
    }

    // Extract values
    const cpu = parseFloat(data.cpu);
    const memory = parseFloat(data.memory);

    // Validate data
    if (isNaN(cpu) || isNaN(memory)) {
        console.error('Invalid metrics data:', { cpu, memory });
        return;
    }

    // Clamp values to 0-100
    const cpuPercent = Math.max(0, Math.min(100, cpu));
    const memoryPercent = Math.max(0, Math.min(100, memory));

    // Update UI
    updateMetric(cpuValue, cpuBar, cpuDetail, cpuPercent, 'CPU');
    updateMetric(memoryValue, memoryBar, memoryDetail, memoryPercent, 'Memory');

    // Update connection status and timestamp
    updateConnectionStatus(true);
    updateLastUpdate();
}

async function fetchStats() {
    try {
        const response = await fetch(API_ENDPOINT);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        updateUI(data);
    } catch (error) {
        console.error('Failed to fetch stats:', error);
        updateConnectionStatus(false);

        // Show error in detail fields if we're disconnected
        if (!isConnected) {
            cpuDetail.textContent = 'Connection lost';
            memoryDetail.textContent = 'Retrying...';
        }
    }
}

// Initialize
function init() {
    // Fetch immediately on startup
    fetchStats();

    // Set up polling
    setInterval(fetchStats, POLL_INTERVAL);

    console.log('Dashboard initialized - polling every', POLL_INTERVAL, 'ms');
}

// Start the dashboard when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
