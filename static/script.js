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

// Event Listeners
searchForm.addEventListener('submit', handleSearch);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSearch(e);
    }
});

/**
 * Handle search form submission
 */
async function handleSearch(e) {
    e.preventDefault();
    
    const city = cityInput.value.trim();
    
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    
    // Clear previous error messages
    hideError();
    
    // Show loading spinner
    showLoading(true);
    
    try {
        console.log(`Searching for city: ${city}`);
        const response = await fetch('/api/weather', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ city })
        });
        
        console.log(`Response status: ${response.status}`);
        const data = await response.json();
        console.log(`Response data:`, data);
        
        if (!response.ok || !data.success) {
            showError(data.error || 'Failed to fetch weather data');
            return;
        }
        
        // Display weather data
        displayWeather(data);
        console.log('Weather displayed successfully');
        
    } catch (error) {
        console.error('Error:', error);
        showError('An error occurred while fetching weather data. Please try again.');
    } finally {
        showLoading(false);
    }
}

/**
 * Display weather data
 */
function displayWeather(data) {
    try {
        // Display current weather
        displayCurrentWeather(data);
        
        // Display forecast
        displayForecast(data.forecast);
        console.log('All weather data rendered successfully');
    } catch (error) {
        console.error('Error displaying weather:', error);
        showError('Error displaying weather data. Please try again.');
        throw error;
    }
}

/**
 * Display current weather
 */
function displayCurrentWeather(data) {
    try {
        const current = data.current;
        
        document.getElementById('cityName').textContent = data.city;
        document.getElementById('country').textContent = data.country ? `(${data.country})` : '';
        document.getElementById('weatherIcon').textContent = current.icon;
        document.getElementById('temperature').textContent = current.temperature;
        document.getElementById('condition').textContent = current.condition;
        document.getElementById('feelsLike').textContent = `Feels like ${current.feels_like}°C`;
        document.getElementById('humidity').textContent = `${current.humidity}%`;
        document.getElementById('windSpeed').textContent = `${current.wind_speed} m/s`;
        
        currentWeatherSection.style.display = 'block';
        console.log('Current weather rendered');
    } catch (error) {
        console.error('Error displaying current weather:', error);
        throw error;
    }
}

/**
 * Display 5-day forecast
 */
function displayForecast(forecast) {
    try {
        const forecastCardsContainer = document.getElementById('forecastCards');
        forecastCardsContainer.innerHTML = '';
        
        if (!forecast || forecast.length === 0) {
            console.warn('No forecast data available');
            return;
        }
        
        forecast.forEach((day, index) => {
            try {
                const card = createForecastCard(day, index);
                forecastCardsContainer.appendChild(card);
            } catch (error) {
                console.error(`Error creating forecast card for index ${index}:`, error);
            }
        });
        
        forecastSection.style.display = 'block';
        console.log('Forecast displayed');
    } catch (error) {
        console.error('Error displaying forecast:', error);
        throw error;
    }
}

/**
 * Create a forecast card element
 */
function createForecastCard(day, index) {
    try {
        const card = document.createElement('div');
        card.className = 'forecast-card';
        
        // Format date
        const date = new Date(day.date + 'T00:00:00');  // Add time to avoid timezone issues
        const dayName = formatDayName(date);
        const dateStr = formatDateString(date);
        
        card.innerHTML = `
            <div class="forecast-date">${dayName}</div>
            <div class="forecast-date" style="font-size: 0.85em; color: #ccc;">${dateStr}</div>
            <div class="forecast-icon">${day.icon}</div>
            <div class="forecast-condition">${day.condition}</div>
            <div class="forecast-temps">
                <div class="forecast-temp">
                    <div class="forecast-temp-label">High</div>
                    <div class="forecast-temp-value high">${day.high}°C</div>
                </div>
                <div class="forecast-temp">
                    <div class="forecast-temp-label">Low</div>
                    <div class="forecast-temp-value low">${day.low}°C</div>
                </div>
            </div>
        `;
        
        // Add stagger animation
        card.style.animationDelay = `${index * 0.1}s`;
        
        return card;
    } catch (error) {
        console.error('Error creating card:', error, day);
        // Return a minimal card to avoid breaking the entire forecast
        const card = document.createElement('div');
        card.className = 'forecast-card';
        card.textContent = `Error loading forecast for ${day.date}`;
        return card;
    }
}

/**
 * Format day name from date
 */
function formatDayName(date) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
}

/**
 * Format date string (e.g., "Apr 11")
 */
function formatDateString(date) {
    const options = { month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

/**
 * Show error message
 */
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
}

/**
 * Hide error message
 */
function hideError() {
    errorMessage.textContent = '';
    errorMessage.style.display = 'none';
}

/**
 * Show/hide loading spinner
 */
function showLoading(show) {
    loadingSpinner.style.display = show ? 'flex' : 'none';
}

// Optional: Focus on input when page loads
window.addEventListener('load', () => {
    cityInput.focus();
});
