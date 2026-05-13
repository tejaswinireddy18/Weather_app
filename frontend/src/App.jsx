// App.jsx
// Root component — wires together all sections: header, search, current weather,
// forecast cards, and temperature trend chart.

import SearchBar from './components/SearchBar';
import CurrentWeather from './components/CurrentWeather';
import ForecastCards from './components/ForecastCards';
import TemperatureChart from './components/TemperatureChart';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';
import { useWeather } from './hooks/useWeather';
import { useTheme } from './hooks/useTheme';

export default function App() {
  const { weatherData, loading, error, search } = useWeather();
  const { theme, toggle } = useTheme();

  return (
    <div className="app-wrapper">
      {/* ── Header ── */}
      <header className="header">
        <div className="container">
          <div className="header-inner">
            <div className="logo">
              <span className="logo-icon">🌤️</span>
              <span className="logo-text">WeatherLens</span>
            </div>

            <div className="header-actions">
              <button className="theme-toggle" onClick={toggle} aria-label="Toggle theme">
                {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container">
        {/* ── Search Bar ── */}
        <SearchBar onSearch={search} loading={loading} />

        {/* ── Main Content Area ── */}
        <main className="main-content">
          {/* Loading state */}
          {loading && <LoadingSpinner />}

          {/* Error state */}
          {!loading && error && <ErrorMessage message={error} />}

          {/* Welcome / empty state */}
          {!loading && !error && !weatherData && (
            <div className="welcome-container">
              <span className="welcome-emoji">🌍</span>
              <h2 className="welcome-title">Explore the World's Weather</h2>
              <p className="welcome-sub">
                Type any city name above to get real-time conditions,
                a 5-day forecast, and a 24-hour trend chart.
              </p>
            </div>
          )}

          {/* Weather data */}
          {!loading && !error && weatherData && (
            <>
              {/* Current conditions */}
              <CurrentWeather data={weatherData.current} />

              {/* 24-hour temperature trend chart */}
              <TemperatureChart forecastData={weatherData.forecast} />

              {/* 5-day forecast cards */}
              <ForecastCards forecastData={weatherData.forecast} />
            </>
          )}
        </main>
      </div>
    </div>
  );
}
