// utils/helpers.js

/**
 * Converts Kelvin to Celsius
 */
export const kelvinToCelsius = (k) => Math.round(k - 273.15);

/**
 * Converts Kelvin to Fahrenheit
 */
export const kelvinToFahrenheit = (k) => Math.round((k - 273.15) * 9/5 + 32);

/**
 * Returns a short day name from a Unix timestamp (e.g. "Mon", "Tue")
 */
export const getDayName = (timestamp, timezone = 0) => {
  const date = new Date((timestamp + timezone) * 1000);
  return date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
};

/**
 * Returns formatted time string from Unix timestamp
 */
export const formatTime = (timestamp) => {
  const date = new Date(timestamp * 1000);
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

/**
 * Returns OpenWeather icon URL
 */
export const getIconUrl = (iconCode, size = '2x') =>
  `https://openweathermap.org/img/wn/${iconCode}@${size}.png`;

/**
 * Groups forecast list by day — takes the noon entry or first entry per day.
 * Returns an array of up to 5 day objects.
 */
export const groupForecastByDay = (list = [], timezone = 0) => {
  const days = {};

  list.forEach(item => {
    const date = new Date((item.dt + timezone) * 1000);
    const dayKey = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
    const hour = date.getUTCHours();

    if (!days[dayKey]) {
      days[dayKey] = { ...item, dayKey };
    } else if (Math.abs(hour - 12) < Math.abs(new Date((days[dayKey].dt + timezone) * 1000).getUTCHours() - 12)) {
      // Prefer the entry closest to noon
      days[dayKey] = { ...item, dayKey };
    }
  });

  // Skip today (index 0), take next 5 days
  return Object.values(days).slice(1, 6);
};

/**
 * Builds hourly chart data from the forecast list (next 24 hours = 8 entries)
 */
export const buildChartData = (list = []) => {
  return list.slice(0, 8).map(item => ({
    time: new Date(item.dt * 1000).toLocaleTimeString('en-US', { hour: '2-digit', hour12: true }),
    temp: Math.round(item.main.temp - 273.15),
    humidity: item.main.humidity,
    wind: Math.round(item.wind.speed * 3.6), // m/s → km/h
  }));
};

/**
 * Wind speed in km/h with direction label
 */
export const windDirection = (deg) => {
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  return dirs[Math.round(deg / 45) % 8];
};

/**
 * UV / visibility description
 */
export const visibilityLabel = (meters) => {
  if (meters >= 10000) return 'Excellent';
  if (meters >= 5000) return 'Good';
  if (meters >= 2000) return 'Moderate';
  return 'Poor';
};
