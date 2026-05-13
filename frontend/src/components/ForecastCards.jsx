// components/ForecastCards.jsx
// 5-day forecast display, one card per day.

import { groupForecastByDay, getDayName, getIconUrl } from '../utils/helpers';

export default function ForecastCards({ forecastData }) {
  const { list, city } = forecastData;
  const days = groupForecastByDay(list, city.timezone);

  return (
    <section>
      <div className="section-header">
        <h2 className="section-title">5-Day Forecast</h2>
        <div className="section-line" />
      </div>

      <div className="forecast-grid">
        {days.map((day) => {
          const tempC = Math.round(day.main.temp - 273.15);
          const minC = Math.round(day.main.temp_min - 273.15);
          const condition = day.weather[0];
          const dayLabel = getDayName(day.dt, city.timezone);

          return (
            <div key={day.dt} className="forecast-card">
              <div className="forecast-day">{dayLabel}</div>
              <img
                className="forecast-icon"
                src={getIconUrl(condition.icon)}
                alt={condition.description}
              />
              <div className="forecast-desc">{condition.description}</div>
              <div className="forecast-temps">
                <span className="forecast-high">{tempC}°</span>
                <span className="forecast-low">{minC}°</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
