"""Main Flask routes"""

from flask import Blueprint, render_template, request, jsonify, current_app
from app.weather_service import WeatherService
from functools import lru_cache
import time

main_bp = Blueprint('main', __name__)

# Simple in-memory cache
_cache = {}
_cache_timestamps = {}

def get_weather_service() -> WeatherService:
    """Get configured weather service"""
    return WeatherService(current_app.config['OPENWEATHER_API_KEY'])

def get_cached_weather(city: str, timeout: int = 600) -> dict:
    """Get weather from cache or fetch fresh data"""
    current_time = time.time()
    
    # Check if we have cached data that's still valid
    if city in _cache and city in _cache_timestamps:
        if current_time - _cache_timestamps[city] < timeout:
            return _cache[city]
    
    # Fetch fresh data
    service = get_weather_service()
    weather_data = service.get_weather(city)
    
    if weather_data:
        _cache[city] = weather_data
        _cache_timestamps[city] = current_time
    
    return weather_data

@main_bp.route('/')
def index():
    """Render main page"""
    return render_template('index.html')

@main_bp.route('/api/weather', methods=['POST'])
def get_weather():
    """API endpoint to fetch weather for a city"""
    try:
        data = request.get_json()
        
        if not data or 'city' not in data:
            return jsonify({
                'success': False,
                'error': 'City name is required'
            }), 400
        
        city = data['city'].strip()
        
        # Validate city input
        if not city or len(city) > 100:
            return jsonify({
                'success': False,
                'error': 'Invalid city name'
            }), 400
        
        # Check if API key is configured
        if not current_app.config['OPENWEATHER_API_KEY']:
            return jsonify({
                'success': False,
                'error': 'OpenWeatherMap API key is not configured'
            }), 500
        
        # Get weather data (with caching)
        weather_data = get_cached_weather(city)
        
        if not weather_data:
            return jsonify({
                'success': False,
                'error': 'City not found or API error occurred'
            }), 404
        
        return jsonify(weather_data), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'An error occurred while fetching weather data'
        }), 500
