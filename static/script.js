/**
 * Weather App Frontend Logic
 */

// DOM Elements
const searchForm = document.getElementById('searchForm');
const cityInput = document.getElementById('cityInput');
const errorMessage = document.getElementById('errorMessage');
const loadingSpinner = document.getElementById('loadingSpinner');
const currentWeatherSection = document.getElementById('currentWeatherSection');
const forecastSection = document.getElementById('forecastSection');
const unitToggle = document.getElementById('unitToggle');

// State
let isFahrenheit = false;
let lastWeatherData = null;

// Unit conversion
function toF(c) { return Math.round(c * 9 / 5 + 32); }
function formatTemp(c) { return isFahrenheit ? toF(c) : c; }
function unitLabel() { return isFahrenheit ? '°F' : '°C'; }

// Toggle handler
unitToggle.addEventListener('click', () => {
    isFahrenheit = !isFahrenheit;
    unitToggle.textContent = isFahrenheit ? '°C' : '°F';
    unitToggle.classList.toggle('active', isFahrenheit);
    if (lastWeatherData) renderWeather(lastWeatherData);
});

// Event Listeners
searchForm.addEventListener('submit', handleSearch);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch(e);
});

async function handleSearch(e) {
    e.preventDefault();

    const city = cityInput.value.trim();
    if (!city) {
        showError('Please enter a city name');
        return;
    }

    hideError();
    showLoading(true);

    try {
        const response = await fetch('/api/weather', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ city })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            showError(data.error || 'Failed to fetch weather data');
            return;
        }

        lastWeatherData = data;
        renderWeather(data);

    } catch (error) {
        console.error('Error:', error);
        showError('An error occurred while fetching weather data. Please try again.');
    } finally {
        showLoading(false);
    }
}

function renderWeather(data) {
    renderCurrentWeather(data);
    renderForecast(data.forecast);
}

function renderCurrentWeather(data) {
    const current = data.current;

    document.getElementById('cityName').textContent = data.city;
    document.getElementById('country').textContent = data.country ? `(${data.country})` : '';
    document.getElementById('weatherIcon').textContent = current.icon;
    document.getElementById('temperature').textContent = formatTemp(current.temperature);
    document.getElementById('tempUnit').textContent = unitLabel();
    document.getElementById('condition').textContent = current.condition;
    document.getElementById('feelsLike').textContent = `Feels like ${formatTemp(current.feels_like)}${unitLabel()}`;
    document.getElementById('humidity').textContent = `${current.humidity}%`;
    document.getElementById('windSpeed').textContent = `${current.wind_speed} m/s`;

    currentWeatherSection.style.display = 'block';
}

function renderForecast(forecast) {
    const container = document.getElementById('forecastCards');
    container.innerHTML = '';

    if (!forecast || forecast.length === 0) return;

    forecast.forEach((day, index) => {
        const card = document.createElement('div');
        card.className = 'forecast-card';

        const date = new Date(day.date + 'T00:00:00');
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayName = days[date.getDay()];
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        card.innerHTML = `
            <div class="forecast-date">${dayName}</div>
            <div class="forecast-date" style="font-size: 0.85em; color: #ccc;">${dateStr}</div>
            <div class="forecast-icon">${day.icon}</div>
            <div class="forecast-condition">${day.condition}</div>
            <div class="forecast-temps">
                <div class="forecast-temp">
                    <div class="forecast-temp-label">High</div>
                    <div class="forecast-temp-value high">${formatTemp(day.high)}${unitLabel()}</div>
                </div>
                <div class="forecast-temp">
                    <div class="forecast-temp-label">Low</div>
                    <div class="forecast-temp-value low">${formatTemp(day.low)}${unitLabel()}</div>
                </div>
            </div>
        `;
        card.style.animationDelay = `${index * 0.1}s`;
        container.appendChild(card);
    });

    forecastSection.style.display = 'block';
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
}

function hideError() {
    errorMessage.textContent = '';
    errorMessage.style.display = 'none';
}

function showLoading(show) {
    loadingSpinner.style.display = show ? 'flex' : 'none';
}

window.addEventListener('load', () => { cityInput.focus(); });
