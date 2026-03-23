import { useState } from 'react'
import './App.css'

const API_KEY = '3528a78a2ee60577ec0ba5b4b68dc908'

const POPULAR_CITIES = [
  // India
  { name: 'Delhi', country: 'IN' },
  { name: 'Mumbai', country: 'IN' },
  { name: 'Bangalore', country: 'IN' },
  { name: 'Kolkata', country: 'IN' },
  { name: 'Chennai', country: 'IN' },
  { name: 'Hyderabad', country: 'IN' },
  { name: 'Jaipur', country: 'IN' },
  { name: 'Pune', country: 'IN' },
  
  // International
  { name: 'London', country: 'GB' },
  { name: 'New York', country: 'US' },
  { name: 'Tokyo', country: 'JP' },
  { name: 'Paris', country: 'FR' },
  { name: 'Sydney', country: 'AU' },
  { name: 'Dubai', country: 'AE' },
  { name: 'Singapore', country: 'SG' },
  { name: 'Toronto', country: 'CA' },
  { name: 'Berlin', country: 'DE' },
  { name: 'Barcelona', country: 'ES' },
  { name: 'Amsterdam', country: 'NL' },
  { name: 'Bangkok', country: 'TH' },
  { name: 'Istanbul', country: 'TR' },
  { name: 'Moscow', country: 'RU' },
  { name: 'Mexico City', country: 'MX' },
  { name: 'São Paulo', country: 'BR' },
]

function App() {
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [unit, setUnit] = useState('C')
  const [history, setHistory] = useState([])

  const fetchWeather = async (cityName) => {
    if (!cityName.trim()) {
      setError('Please enter a city name')
      return
    }

    setLoading(true)
    setError('')
    setWeather(null)

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&units=${unit === 'C' ? 'metric' : 'imperial'}&appid=${API_KEY}`
    console.log('Fetching URL:', url)
    console.log('API Key being used:', API_KEY)

    try {
      const response = await fetch(url)
      console.log('Response status:', response.status)

      if (!response.ok) {
        const errorData = await response.json()
        console.log('Error data:', errorData)
        throw new Error(errorData.message || 'City not found')
      }

      const data = await response.json()
      console.log('Weather data received:', data)
      setWeather({
        city: data.name,
        country: data.sys.country,
        temperature: Math.round(data.main.temp),
        condition: data.weather[0].main,
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
      })

      setCity('')
      addToHistory(data.name)
    } catch (err) {
      console.error('Weather fetch error:', err)
      setError(err.message || 'Failed to fetch weather data. Check your API key.')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    fetchWeather(city)
  }

  const toggleUnit = () => {
    setUnit(unit === 'C' ? 'F' : 'C')
    if (weather) {
      fetchWeather(weather.city)
    }
  }

  const addToHistory = (cityName) => {
    setHistory((prev) => {
      const filtered = prev.filter((c) => c !== cityName)
      return [cityName, ...filtered].slice(0, 5)
    })
  }

  return (
    <div className="container">
      <header className="header">
        <h1>☁️ Simple Weather Checker</h1>
        <p>Check weather for any city worldwide</p>
      </header>

      <main className="main">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Search for a city..."
            className="search-input"
          />
          <button type="submit" className="search-btn">
            🔍 Search
          </button>
          <button
            type="button"
            onClick={toggleUnit}
            className="unit-toggle"
            title="Toggle between Celsius and Fahrenheit"
          >
            °{unit}
          </button>
        </form>

        {error && <div className="error-message">⚠️ {error}</div>}

        {loading && <div className="loading-message">⏳ Loading weather data...</div>}

        {weather && (
          <div className="weather-card">
            <div className="weather-header">
              <h2>
                📍 {weather.city}, {weather.country}
              </h2>
              {weather.icon && (
                <img
                  src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
                  alt={weather.condition}
                  className="weather-icon"
                />
              )}
            </div>

            <div className="temperature">
              {weather.temperature}°{unit}
            </div>

            <div className="condition">{weather.description}</div>

            <div className="details">
              <div className="detail-item">
                <span className="label">💧 Humidity</span>
                <span className="value">{weather.humidity}%</span>
              </div>
              <div className="detail-item">
                <span className="label">💨 Wind Speed</span>
                <span className="value">
                  {weather.windSpeed} {unit === 'C' ? 'm/s' : 'mph'}
                </span>
              </div>
            </div>
          </div>
        )}

        {history.length > 0 && (
          <div className="history">
            <h3>📌 Recent Searches</h3>
            <div className="history-list">
              {history.map((historyCity) => (
                <button
                  key={historyCity}
                  onClick={() => fetchWeather(historyCity)}
                  className="history-btn"
                >
                  {historyCity}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="popular-cities">
          <h3>🌍 Popular Cities</h3>
          <div className="cities-grid">
            {POPULAR_CITIES.map((cityObj) => (
              <button
                key={`${cityObj.name}-${cityObj.country}`}
                onClick={() => fetchWeather(cityObj.name)}
                className="city-btn"
                title={`View weather for ${cityObj.name}, ${cityObj.country}`}
              >
                <span className="city-name">{cityObj.name}</span>
                <span className="city-country">{cityObj.country}</span>
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
