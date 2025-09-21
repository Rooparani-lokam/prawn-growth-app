// AquaFarm Pro - Main JavaScript

// Global variables
let charts = {};
let farmData = {};
let currentTheme = 'light';

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    console.log('🌊 AquaFarm Pro initializing...');

    initializeApp();
    setupEventListeners();

    console.log('✅ AquaFarm Pro initialized successfully');
});

function initializeApp() {
    // Load saved theme
    const savedTheme = localStorage.getItem('aquafarm-theme');
    if (savedTheme) {
        currentTheme = savedTheme;
        applyTheme(currentTheme);
    }

    // Initialize tooltips if Bootstrap is available
    if (typeof bootstrap !== 'undefined') {
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map(function (tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl);
        });
    }

    // Initialize smooth scrolling
    initializeSmoothScrolling();

    // Load farm statistics
    loadFarmStatistics();

    // Start real-time updates
    startRealTimeUpdates();
}

function setupEventListeners() {
    // Navigation click handlers
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', handleNavigation);
    });

    // Form submission handlers
    document.querySelectorAll('form').forEach(form => {
        form.addEventListener('submit', handleFormSubmission);
    });

    // Button click handlers
    document.addEventListener('click', function(e) {
        if (e.target.matches('.btn-calculate')) {
            handleCalculation(e);
        }

        if (e.target.matches('.btn-export')) {
            handleExport(e);
        }

        if (e.target.matches('.btn-refresh')) {
            handleRefresh(e);
        }
    });

    // Window resize handler
    window.addEventListener('resize', debounce(handleWindowResize, 300));

    // Before unload handler
    window.addEventListener('beforeunload', function() {
        saveFarmData();
    });
}

function initializeSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Farm Statistics Management
async function loadFarmStatistics() {
    try {
        showLoadingState('farm-stats');

        const response = await fetch('/api/farm-stats');
        if (response.ok) {
            const stats = await response.json();
            updateFarmStatistics(stats);
        } else {
            console.warn('Failed to load farm statistics');
            // Use fallback data
            updateFarmStatistics(getFallbackStats());
        }
    } catch (error) {
        console.error('Error loading farm statistics:', error);
        updateFarmStatistics(getFallbackStats());
    } finally {
        hideLoadingState('farm-stats');
    }
}

function updateFarmStatistics(stats) {
    farmData.stats = stats;

    // Update UI elements
    updateElement('totalPrawns', formatNumber(stats.total_prawns));
    updateElement('survivalRate', stats.survival_rate + '%');
    updateElement('avgWeight', stats.avg_weight + 'g');
    updateElement('waterTemp', stats.water_temp + '°C');
    updateElement('phLevel', stats.ph_level);
    updateElement('dissolvedOxygen', stats.dissolved_oxygen + ' mg/L');

    // Update last updated timestamp
    updateElement('lastUpdated', formatDateTime(stats.last_updated));

    // Trigger custom event
    document.dispatchEvent(new CustomEvent('farmStatsUpdated', { detail: stats }));
}

function getFallbackStats() {
    return {
        total_prawns: 1247,
        survival_rate: 85.3,
        avg_weight: 28.5,
        water_temp: 28.4,
        ph_level: 7.7,
        dissolved_oxygen: 6.2,
        last_updated: new Date().toISOString()
    };
}

// Real-time Updates
function startRealTimeUpdates() {
    // Update farm stats every 30 seconds
    setInterval(loadFarmStatistics, 30000);

    // Update charts every 60 seconds
    setInterval(updateCharts, 60000);

    // Update time displays every second
    setInterval(updateTimeDisplays, 1000);
}

function updateCharts() {
    Object.keys(charts).forEach(chartId => {
        if (charts[chartId] && typeof charts[chartId].update === 'function') {
            // Add slight randomization to simulate real-time data
            updateChartData(charts[chartId]);
            charts[chartId].update('none');
        }
    });
}

function updateChartData(chart) {
    if (chart.data && chart.data.datasets) {
        chart.data.datasets.forEach(dataset => {
            if (dataset.data && Array.isArray(dataset.data)) {
                dataset.data = dataset.data.map(value => {
                    if (typeof value === 'number') {
                        const variation = value * 0.02; // 2% variation
                        return value + (Math.random() - 0.5) * variation;
                    }
                    return value;
                });
            }
        });
    }
}

function updateTimeDisplays() {
    const now = new Date();
    document.querySelectorAll('.live-time').forEach(element => {
        element.textContent = formatTime(now);
    });

    document.querySelectorAll('.live-date').forEach(element => {
        element.textContent = formatDate(now);
    });
}

// Event Handlers
function handleNavigation(e) {
    const link = e.target.closest('.nav-link');
    if (link) {
        // Add active state management
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        // Track navigation
        trackEvent('navigation', 'click', link.href);
    }
}

function handleFormSubmission(e) {
    e.preventDefault();
    const form = e.target;

    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing...';
        submitBtn.disabled = true;

        // Reset after delay (simulate processing)
        setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            showNotification('Form submitted successfully!', 'success');
        }, 2000);
    }
}

function handleCalculation(e) {
    const button = e.target;
    const form = button.closest('form') || button.closest('.calculator');

    if (form) {
        showLoadingButton(button);

        // Simulate calculation
        setTimeout(() => {
            performCalculation(form);
            hideLoadingButton(button);
        }, 1000);
    }
}

function handleExport(e) {
    const button = e.target;
    const exportType = button.dataset.export || 'csv';
    const dataSource = button.dataset.source || 'current-view';

    showLoadingButton(button);

    setTimeout(() => {
        exportData(dataSource, exportType);
        hideLoadingButton(button);
        showNotification(`Data exported as ${exportType.toUpperCase()}`, 'success');
    }, 1500);
}

function handleRefresh(e) {
    const button = e.target;
    const target = button.dataset.target || 'page';

    showLoadingButton(button);

    if (target === 'stats') {
        loadFarmStatistics().finally(() => {
            hideLoadingButton(button);
        });
    } else if (target === 'charts') {
        updateCharts();
        setTimeout(() => hideLoadingButton(button), 1000);
    } else {
        // Refresh entire page
        setTimeout(() => {
            window.location.reload();
        }, 500);
    }
}

function handleWindowResize() {
    // Resize charts
    Object.values(charts).forEach(chart => {
        if (chart && typeof chart.resize === 'function') {
            chart.resize();
        }
    });

    // Adjust layout elements
    adjustResponsiveElements();
}

// Calculation Functions
function performCalculation(form) {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    // Determine calculation type
    if (form.classList.contains('feed-calculator')) {
        calculateFeedRequirements(data);
    } else if (form.classList.contains('growth-calculator')) {
        calculateGrowthPrediction(data);
    } else if (form.classList.contains('water-calculator')) {
        calculateWaterParameters(data);
    }
}

function calculateFeedRequirements(data) {
    const prawnCount = parseInt(data.prawnCount) || 1000;
    const avgWeight = parseFloat(data.avgWeight) || 25;
    const feedingRate = parseFloat(data.feedingRate) || 3;

    const totalBiomass = (prawnCount * avgWeight) / 1000; // kg
    const dailyFeed = totalBiomass * (feedingRate / 100);

    // Update results
    updateElement('dailyFeedResult', formatNumber(dailyFeed, 2) + ' kg');
    updateElement('weeklyFeedResult', formatNumber(dailyFeed * 7, 2) + ' kg');
    updateElement('monthlyFeedResult', formatNumber(dailyFeed * 30, 2) + ' kg');
    updateElement('feedCostResult', '$' + formatNumber(dailyFeed * 30 * 1.25, 2));
}

function calculateGrowthPrediction(data) {
    const currentWeight = parseFloat(data.currentWeight) || 25;
    const currentAge = parseInt(data.currentAge) || 90;
    const targetWeight = parseFloat(data.targetWeight) || 40;

    // Simple linear growth model
    const dailyGrowthRate = currentWeight / currentAge;
    const daysToTarget = Math.ceil((targetWeight - currentWeight) / dailyGrowthRate);

    updateElement('predictedDays', daysToTarget + ' days');
    updateElement('predictedDate', formatDate(new Date(Date.now() + daysToTarget * 24 * 60 * 60 * 1000)));
    updateElement('growthRate', formatNumber(dailyGrowthRate, 2) + ' g/day');
}

function calculateWaterParameters(data) {
    const temperature = parseFloat(data.temperature) || 28;
    const ph = parseFloat(data.ph) || 7.5;
    const oxygen = parseFloat(data.oxygen) || 6;

    // Calculate water quality score
    let score = 100;

    // Temperature scoring (optimal: 26-30°C)
    if (temperature < 24 || temperature > 32) score -= 20;
    else if (temperature < 26 || temperature > 30) score -= 10;

    // pH scoring (optimal: 7.0-8.5)
    if (ph < 6.5 || ph > 9.0) score -= 25;
    else if (ph < 7.0 || ph > 8.5) score -= 10;

    // Oxygen scoring (optimal: >5 mg/L)
    if (oxygen < 3) score -= 30;
    else if (oxygen < 5) score -= 15;

    updateElement('waterQualityScore', Math.max(0, score) + '%');
    updateElement('waterStatus', score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : 'Needs Attention');
}

// Export Functions
function exportData(source, format) {
    let data = [];
    let filename = 'aquafarm_data';

    // Gather data based on source
    switch (source) {
        case 'farm-stats':
            data = [farmData.stats];
            filename = 'farm_statistics';
            break;
        case 'growth-data':
            data = farmData.growth || [];
            filename = 'growth_data';
            break;
        case 'water-quality':
            data = farmData.waterQuality || [];
            filename = 'water_quality';
            break;
        default:
            data = [farmData.stats];
    }

    if (format === 'csv') {
        exportToCSV(data, filename);
    } else if (format === 'json') {
        exportToJSON(data, filename);
    } else if (format === 'pdf') {
        exportToPDF(data, filename);
    }
}

function exportToCSV(data, filename) {
    if (!data || data.length === 0) return;

    const headers = Object.keys(data[0]);
    const csvContent = [
        headers.join(','),
        ...data.map(row => headers.map(header => row[header] || '').join(','))
    ].join('\n');

    downloadFile(csvContent, filename + '.csv', 'text/csv');
}

function exportToJSON(data, filename) {
    const jsonContent = JSON.stringify(data, null, 2);
    downloadFile(jsonContent, filename + '.json', 'application/json');
}

function exportToPDF(data, filename) {
    // Simplified PDF export (would need a PDF library in production)
    const textContent = `AquaFarm Pro Report\n\n${JSON.stringify(data, null, 2)}`;
    downloadFile(textContent, filename + '.txt', 'text/plain');
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// UI Helper Functions
function updateElement(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

function showLoadingState(targetId) {
    const target = document.getElementById(targetId);
    if (target) {
        target.classList.add('loading');
    }
}

function hideLoadingState(targetId) {
    const target = document.getElementById(targetId);
    if (target) {
        target.classList.remove('loading');
    }
}

function showLoadingButton(button) {
    if (!button) return;

    button.dataset.originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing...';
    button.disabled = true;
}

function hideLoadingButton(button) {
    if (!button) return;

    button.innerHTML = button.dataset.originalText || button.innerHTML;
    button.disabled = false;
    delete button.dataset.originalText;
}

function showNotification(message, type = 'info', duration = 4000) {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed notification-toast`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';

    const iconMap = {
        'success': 'check-circle',
        'error': 'exclamation-triangle',
        'warning': 'exclamation-circle',
        'info': 'info-circle'
    };

    notification.innerHTML = `
        <i class="fas fa-${iconMap[type] || 'info-circle'} me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    document.body.appendChild(notification);

    // Auto-remove
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, duration);
}

function adjustResponsiveElements() {
    const screenWidth = window.innerWidth;

    // Adjust card layouts for mobile
    if (screenWidth < 768) {
        document.querySelectorAll('.feature-card').forEach(card => {
            card.classList.add('mb-3');
        });
    }

    // Adjust table responsiveness
    document.querySelectorAll('table').forEach(table => {
        const wrapper = table.closest('.table-responsive');
        if (wrapper) {
            wrapper.style.overflowX = screenWidth < 992 ? 'auto' : 'visible';
        }
    });
}

// Utility Functions
function formatNumber(number, decimals = 0) {
    if (typeof number !== 'number') return number;
    return number.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });
}

function formatDateTime(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatDate(date) {
    if (!(date instanceof Date)) return '';
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatTime(date) {
    if (!(date instanceof Date)) return '';
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function saveFarmData() {
    localStorage.setItem('aquafarm-data', JSON.stringify(farmData));
}

function loadFarmData() {
    const saved = localStorage.getItem('aquafarm-data');
    if (saved) {
        farmData = JSON.parse(saved);
    }
}

function trackEvent(category, action, label) {
    console.log(`📊 Event: ${category} - ${action} - ${label}`);
    // In production, this would send to analytics service
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('aquafarm-theme', theme);
}

// Chart Management
function registerChart(id, chart) {
    charts[id] = chart;
}

function destroyChart(id) {
    if (charts[id]) {
        charts[id].destroy();
        delete charts[id];
    }
}

// API Helper Functions
async function apiRequest(url, options = {}) {
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    try {
        const response = await fetch(url, { ...defaultOptions, ...options });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('API request failed:', error);
        throw error;
    }
}

// Export functions for global access
window.AquaFarmPro = {
    updateFarmStatistics,
    showNotification,
    exportData,
    registerChart,
    destroyChart,
    apiRequest,
    trackEvent
};

// Add notification styles
const notificationStyles = `
.notification-toast {
    animation: slideInRight 0.3s ease-out;
    max-width: 350px;
    word-wrap: break-word;
}

.notification-toast.fade {
    transition: opacity 0.15s linear;
}

@keyframes slideInRight {
    from {
        transform: translateX(100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
}

.loading {
    position: relative;
    pointer-events: none;
    opacity: 0.7;
}

.loading::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 20px;
    height: 20px;
    margin: -10px 0 0 -10px;
    border: 2px solid #f3f3f3;
    border-top: 2px solid #007bff;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}
`;

// Inject notification styles
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);

console.log('🌊 AquaFarm Pro JavaScript loaded successfully');