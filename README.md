# Weather App

A modern Flask web application that displays current weather and 5-day forecast for any city. Enter a city name and get real-time weather data with emoji weather icons.

## Features

- 🔍 City search with real-time weather data
- 🌡️ Current weather display (temperature, humidity, wind speed, condition)
- 📅 5-day weather forecast
- 🎨 Responsive, modern UI with blue/cyan color scheme
- ⚡ Fast caching to minimize API calls
- 📱 Works on desktop, tablet, and mobile devices

## Setup Instructions

### Prerequisites

- Python 3.8+
- pip (Python package manager)

### Installation

1. **Clone/navigate to the project folder**
   ```bash
   cd weather-app
   ```

2. **Create and activate virtual environment**
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up OpenWeatherMap API key**
   - Go to [OpenWeatherMap](https://openweathermap.org/api)
   - Sign up for a free account
   - Get your free API key from the account dashboard
   - Copy `.env.example` to `.env`:
     ```bash
     cp .env.example .env  # On Windows: copy .env.example .env
     ```
   - Open `.env` and add your API key:
     ```
     OPENWEATHER_API_KEY=your_api_key_here
     ```

### Running the App

```bash
python run.py
```

The app will be available at `http://localhost:5000/`

## Project Structure

```
weather-app/
├── app/
│   ├── __init__.py           # Flask app factory
│   ├── main.py               # Route handlers
│   └── weather_service.py    # OpenWeatherMap API integration
├── static/
│   ├── style.css             # Styling
│   └── script.js             # Frontend logic
├── templates/
│   └── index.html            # Main page template
├── config.py                 # Configuration settings
├── run.py                    # Entry point
├── requirements.txt          # Python dependencies
├── .env.example              # Environment variables template
└── README.md                 # This file
```

## API Endpoints

### GET `/`
Returns the main HTML page with search form and weather display.

### POST `/api/weather`
Fetches weather data for a specified city.

**Request:**
```json
{
  "city": "London"
}
```

**Response (Success):**
```json
{
  "success": true,
  "city": "London",
  "country": "GB",
  "current": {
    "temperature": 15,
    "feels_like": 14,
    "condition": "Cloudy",
    "humidity": 72,
    "wind_speed": 12,
    "icon": "☁️"
  },
  "forecast": [
    {
      "date": "2026-04-11",
      "high": 16,
      "low": 12,
      "condition": "Rainy",
      "icon": "🌧️"
    },
    ...
  ]
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": "City not found"
}
```

## Troubleshooting

**"API key is missing" error:**
- Make sure you've created a `.env` file with your OpenWeatherMap API key

**"City not found" error:**
- Check that the city name is spelled correctly
- Some cities require country disambiguation (e.g., "London, GB")

**"Rate limit exceeded" error:**
- The free OpenWeatherMap tier allows 60 requests per minute
- The app implements 10-minute caching to minimize API calls

## Technology Stack

- **Backend:** Flask (Python web framework)
- **API:** OpenWeatherMap (current + 5-day forecast)
- **Frontend:** HTML, CSS, Vanilla JavaScript
- **Deployment Ready:** Can be deployed to Heroku, AWS, DigitalOcean, etc.

## License

MIT
