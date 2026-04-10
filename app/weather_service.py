"""Weather service for OpenWeatherMap API integration"""

import requests
import urllib3
from typing import Optional, Dict, Any

# Disable SSL warnings for development (will use verify=False)
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

# Weather condition to emoji mapping
WEATHER_EMOJI_MAP = {
    '01d': '☀️',   # clear sky day
    '01n': '🌙',   # clear sky night
    '02d': '⛅',   # few clouds day
    '02n': '☁️',   # few clouds night
    '03d': '☁️',   # scattered clouds day
    '03n': '☁️',   # scattered clouds night
    '04d': '☁️',   # broken clouds day
    '04n': '☁️',   # broken clouds night
    '09d': '🌧️',   # shower rain day
    '09n': '🌧️',   # shower rain night
    '10d': '🌦️',   # rain day
    '10n': '🌧️',   # rain night
    '11d': '⛈️',   # thunderstorm day
    '11n': '⛈️',   # thunderstorm night
    '13d': '❄️',   # snow day
    '13n': '❄️',   # snow night
    '50d': '🌫️',   # mist day
    '50n': '🌫️',   # mist night
}

class WeatherService:
    """Service for fetching weather data from OpenWeatherMap API"""
    
    def __init__(self, api_key: str, base_url: str = 'https://api.openweathermap.org/data/2.5'):
        """Initialize weather service with API key"""
        self.api_key = api_key
        self.base_url = base_url
    
    def get_weather(self, city: str) -> Optional[Dict[str, Any]]:
        """
        Fetch current weather and 5-day forecast for a city
        
        Args:
            city: City name
            
        Returns:
            Dictionary with weather data or None if error occurs
        """
        if not self.api_key:
            print("ERROR: API key is not set")
            return None
        
        # Define URLs outside try block so they're available in except
        current_url = f"{self.base_url}/weather"
        forecast_url = f"{self.base_url}/forecast"
        
        try:
            params = {
                'q': city,
                'appid': self.api_key,
                'units': 'metric'  # Celsius
            }
            
            print(f"DEBUG: Fetching weather for city: {city}")
            print(f"DEBUG: Using API URL: {current_url}")
            
            # Fetch current weather (verify=False for development SSL issues)
            current_response = requests.get(current_url, params=params, timeout=5, verify=False)
            print(f"DEBUG: Current weather response status: {current_response.status_code}")
            print(f"DEBUG: Current weather response: {current_response.text[:200]}")
            current_response.raise_for_status()
            current_data = current_response.json()
            
            # Fetch 5-day forecast
            forecast_response = requests.get(forecast_url, params=params, timeout=5, verify=False)
            print(f"DEBUG: Forecast response status: {forecast_response.status_code}")
            forecast_response.raise_for_status()
            forecast_data = forecast_response.json()
            
            # Parse and structure the data
            return self._parse_weather_data(current_data, forecast_data)
            
        except requests.exceptions.HTTPError as e:
            print(f"ERROR: HTTP error: {e.response.status_code} - {e.response.text}")
            if e.response.status_code == 404:
                return None  # City not found
            return None
        except requests.exceptions.SSLError as e:
            print(f"ERROR: SSL error - {str(e)}")
            print("WORKAROUND: Retrying without SSL verification...")
            # Retry without SSL verification as fallback
            try:
                params = {
                    'q': city,
                    'appid': self.api_key,
                    'units': 'metric'
                }
                current_response = requests.get(current_url, params=params, timeout=5, verify=False)
                current_response.raise_for_status()
                current_data = current_response.json()
                
                forecast_response = requests.get(forecast_url, params=params, timeout=5, verify=False)
                forecast_response.raise_for_status()
                forecast_data = forecast_response.json()
                
                return self._parse_weather_data(current_data, forecast_data)
            except Exception as retry_error:
                print(f"ERROR: Retry failed - {str(retry_error)}")
                return None
        except requests.exceptions.Timeout:
            print("ERROR: Request timeout")
            return None
        except Exception as e:
            print(f"ERROR: {type(e).__name__}: {str(e)}")
            import traceback
            traceback.print_exc()
            return None
    
    def _parse_weather_data(self, current_data: Dict, forecast_data: Dict) -> Dict[str, Any]:
        """Parse OpenWeatherMap API responses into structured format"""
        
        # Parse current weather
        current = current_data['list'][0] if 'list' in current_data else current_data
        weather_info = current['weather'][0]
        main_info = current['main']
        
        result = {
            'success': True,
            'city': current_data.get('name', 'Unknown'),
            'country': current_data.get('sys', {}).get('country', ''),
            'current': {
                'temperature': round(main_info['temp']),
                'feels_like': round(main_info['feels_like']),
                'condition': weather_info['main'],
                'humidity': main_info['humidity'],
                'wind_speed': round(current['wind']['speed']),
                'icon': self._get_emoji(weather_info['icon'])
            },
            'forecast': []
        }
        
        # Parse 5-day forecast (one entry per day at noon)
        seen_days = set()
        for item in forecast_data['list']:
            # Get the date at noon to avoid duplicates
            date = item['dt_txt'].split()[0]
            if date in seen_days or len(result['forecast']) >= 5:
                continue
            
            # Only take entries around noon
            if '12:' in item['dt_txt'] or len(result['forecast']) == 0:
                seen_days.add(date)
                weather = item['weather'][0]
                main = item['main']
                
                result['forecast'].append({
                    'date': date,
                    'high': round(main['temp_max']),
                    'low': round(main['temp_min']),
                    'condition': weather['main'],
                    'icon': self._get_emoji(weather['icon'])
                })
        
        # If we don't have 5 days, fill with additional data points
        for item in forecast_data['list']:
            if len(result['forecast']) >= 5:
                break
            date = item['dt_txt'].split()[0]
            if date not in seen_days:
                seen_days.add(date)
                weather = item['weather'][0]
                main = item['main']
                
                result['forecast'].append({
                    'date': date,
                    'high': round(main['temp_max']),
                    'low': round(main['temp_min']),
                    'condition': weather['main'],
                    'icon': self._get_emoji(weather['icon'])
                })
        
        return result
    
    @staticmethod
    def _get_emoji(weather_code: str) -> str:
        """Get emoji for weather condition code"""
        return WEATHER_EMOJI_MAP.get(weather_code, '🌤️')
