// services/weatherApi.js
// All API calls go through our Cloudflare Worker backend proxy.
// The OpenWeather API key is NEVER exposed in the frontend.

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8787';

/**
 * Fetches current weather + 5-day forecast for a given city.
 * @param {string} city - City name to search
 * @returns {Promise<{current: object, forecast: object}>}
 */
export async function fetchWeather(city) {
  if (!city || !city.trim()) {
    throw new Error('Please enter a city name.');
  }

  const encodedCity = encodeURIComponent(city.trim());

  // Fetch both current weather and forecast in parallel
  const [currentRes, forecastRes] = await Promise.all([
    fetch(`${API_BASE}/weather?city=${encodedCity}`),
    fetch(`${API_BASE}/forecast?city=${encodedCity}`)
  ]);

  // Handle HTTP errors from the worker
  if (!currentRes.ok) {
    const err = await currentRes.json().catch(() => ({}));
    throw new Error(err.error || `City "${city}" not found. Check the spelling and try again.`);
  }

  if (!forecastRes.ok) {
    const err = await forecastRes.json().catch(() => ({}));
    throw new Error(err.error || 'Could not load forecast data.');
  }

  const current = await currentRes.json();
  const forecast = await forecastRes.json();

  return { current, forecast };
}
