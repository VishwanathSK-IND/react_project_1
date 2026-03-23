import { useState } from 'react'
import './App.css'

const API_KEY = '3528a78a2ee60577ec0ba5b4b68dc908'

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

    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&units=${unit === 'C' ? 'metric' : 'imperial'}&appid=${API_KEY}`
      )

      if (!response.ok) {
        throw new Error('City not found')
      }

      const data = await response.json()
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
      setError(err.message)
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
      </header>

      <main className="main">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Enter city name..."
            className="search-input"
          />
          <button type="submit" className="search-btn">
            Search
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

        {error && <div className="error-message">{error}</div>}

        {loading && <div className="loading-message">Loading weather data...</div>}

        {weather && (
          <div className="weather-card">
            <div className="weather-header">
              <h2>
                {weather.city}, {weather.country}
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
                <span className="label">Humidity:</span>
                <span className="value">{weather.humidity}%</span>
              </div>
              <div className="detail-item">
                <span className="label">Wind Speed:</span>
                <span className="value">
                  {weather.windSpeed} {unit === 'C' ? 'm/s' : 'mph'}
                </span>
              </div>
            </div>
          </div>
        )}

        {history.length > 0 && (
          <div className="history">
            <h3>Recent Searches</h3>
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
      </main>
    </div>
  )
}

export default App
