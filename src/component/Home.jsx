import React from 'react'

function Home() {
  const [city, setCity] = React.useState('')
  const [weatherData, setWeatherData] = React.useState()
  const [forecast, setForecast] = React.useState([])
  const [tempUnit, setTempUnit] = React.useState('C')
  const [errorMessage, setErrorMessage] = React.useState('')

  const getThemeClass = (weatherMain) => {
    if (!weatherMain) return 'theme-default'
    const main = weatherMain.toLowerCase()
    if (main === 'clear') return 'theme-clear'
    if (main === 'clouds') return 'theme-clouds'
    if (main === 'rain' || main === 'drizzle' || main === 'thunderstorm') return 'theme-rain'
    if (main === 'snow') return 'theme-snow'
    return 'theme-default'
  }

  const shellClass = `home-shell ${getThemeClass(weatherData?.weather?.[0]?.main)}`

  const handleChange = () => {
    if (!city.trim()) {
      setErrorMessage('Please enter a city name.')
      setWeatherData(undefined)
      setForecast([])
      return
    }

    fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=0fefbda4c54fd1d146172388908d14e9&units=metric`)
      .then((res) => res.json())
      .then((data) => {
        if (data.cod !== '200') {
          setWeatherData(undefined)
          setForecast([])
          setErrorMessage(data.message || 'City not found. Please try again.')
          return
        }

        setErrorMessage('')
        setWeatherData({
          name: data.city.name,
          country: data.city.country,
          ...data.list[0],
        })

        const groupedByDate = data.list.reduce((group, item) => {
          const date = item.dt_txt.split(' ')[0]
          group[date] = group[date] || []
          group[date].push(item)
          return group
        }, {})

        const forecastDays = Object.keys(groupedByDate)
          .slice(0, 5)
          .map((date) => {
            const dayItems = groupedByDate[date]
            const midday = dayItems.find((item) => item.dt_txt.includes('12:00:00')) || dayItems[Math.floor(dayItems.length / 2)]
            const avgTemp = Math.round(
              dayItems.reduce((sum, item) => sum + item.main.temp, 0) / dayItems.length,
            )
            return {
              date,
              temp: avgTemp,
              description: midday.weather[0].description,
              icon: midday.weather[0].icon,
              main: midday.weather[0].main,
            }
          })

        setForecast(forecastDays)
      })
      .catch((err) => {
        console.log(err)
        setWeatherData(undefined)
        setForecast([])
        setErrorMessage('Failed to load weather data.')
      })
  }

  const convertTemp = (temp) => {
    if (tempUnit === 'F') {
      return Math.round((temp * 9) / 5 + 32)
    }
    return Math.round(temp)
  }
  return (
    <div className={shellClass}>
      <div className="hero-panel">
        <div className="hero-badge">Live Forecast</div>

        <h1 className="hero-title">Weather App</h1>
        <p className="hero-subtitle">Search any city for an instant weather snapshot.</p>
      </div>
      <section className="lookup-card">
        <div className="lookup-row">
          <label htmlFor="city"></label>
          <input
            id="city"
            type="text"
            placeholder="Enter city name"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button className="lookup-button" onClick={handleChange}>
            Get Weather
          </button>
        </div>

        {errorMessage && (
          <p className="error-message">{errorMessage}</p>
        )}
        {weatherData && (
          <article className="weather-panel">
            <div className="weather-header">
              <span className="weather-tag">Current</span>
              <h2>Weather in {weatherData.name}, {weatherData.country}</h2>
            </div>
            <div className="weather-main-info">
              <img
                src={weatherData?.weather?.[0]?.icon ? `http://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png` : ''}
                alt="Weather icon"
                className="weather-icon"
              />
              <div>
                <p className="weather-current-temp">{convertTemp(weatherData.main.temp)}°{tempUnit}</p>
                <p className="weather-current-desc">{weatherData.weather[0].description}</p>
              </div>
            </div>
            <div className="weather-grid">
              <div className="weather-stat">
                <strong>{weatherData.main.humidity}%</strong>
                <span>Humidity</span>
              </div>
              <div className="weather-stat">
                <strong>{weatherData.wind.speed} m/s</strong>
                <span>Wind Speed</span>
              </div>
              <div className="weather-stat">
                <strong>{weatherData.main.pressure} hPa</strong>
                <span>Pressure</span>
              </div>
              <div className="weather-stat">
                <strong>{weatherData.main.sea_level ?? '--'}</strong>
                <span>Sea Level</span>
              </div>
            </div>
            <button className="unit-toggle" onClick={() => setTempUnit(tempUnit === 'C' ? 'F' : 'C')}>
              Switch to {tempUnit === 'C' ? 'Fahrenheit' : 'Celsius'}
            </button>

            {forecast.length > 0 && (
              <div className="forecast-section">
                <h3>5-Day Forecast</h3>
                <div className="forecast-grid">
                  {forecast.map((day) => (
                    <div key={day.date} className="forecast-card">
                      <p className="forecast-date">{new Date(day.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                      <img
                        src={`http://openweathermap.org/img/wn/${day.icon}@2x.png`}
                        alt={day.description}
                        className="forecast-icon"
                      />
                      <p className="forecast-temp">{convertTemp(day.temp)}°{tempUnit}</p>
                      <p className="forecast-desc">{day.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>
        )}
      </section>
    </div>
  )
}

export default Home
