// components/CurrentWeather.jsx
// Displays current temperature, condition, icon, and key weather stats.

import { getIconUrl, windDirection, visibilityLabel } from '../utils/helpers';

export default function CurrentWeather({ data }) {
  const { name, sys, main, weather, wind, visibility } = data;
  const condition = weather[0];
  const tempC = Math.round(main.temp - 273.15);
  const feelsC = Math.round(main.feels_like - 273.15);
  const windKph = Math.round(wind.speed * 3.6);
  const windDir = windDirection(wind.deg || 0);
  const visLabel = visibilityLabel(visibility || 0);

  // Stats to display in grid
  const stats = [
    { icon: '💧', label: 'Humidity', value: main.humidity, unit: '%' },
    { icon: '💨', label: 'Wind', value: `${windKph} ${windDir}`, unit: 'km/h' },
    { icon: '🌡️', label: 'Feels like', value: feelsC, unit: '°C' },
    { icon: '📊', label: 'Pressure', value: main.pressure, unit: 'hPa' },
    { icon: '👁️', label: 'Visibility', value: visLabel, unit: '' },
    { icon: '☁️', label: 'Cloud cover', value: data.clouds?.all || 0, unit: '%' },
  ];

  return (
    <div className="current-weather">
      <div className="weather-top">
        {/* Location + Temperature */}
        <div className="weather-location">
          <h1 className="city-name">{name}</h1>
          <span className="country-badge">📍 {sys.country}</span>

          <div className="temp-display">
            <span className="temp-value">{tempC}</span>
            <span className="temp-unit">°C</span>
          </div>
          <p className="feels-like">Feels like {feelsC}°C</p>
        </div>

        {/* Icon + Condition */}
        <div className="weather-icon-block">
          <img
            className="weather-icon-img"
            src={getIconUrl(condition.icon, '4x')}
            alt={condition.description}
          />
          <p className="condition-label">{condition.description}</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map(stat => (
          <div key={stat.label} className="stat-card">
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-label">{stat.label}</div>
            <div className="stat-value-row">
              <span className="stat-value">{stat.value}</span>
              {stat.unit && <span className="stat-unit">{stat.unit}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
