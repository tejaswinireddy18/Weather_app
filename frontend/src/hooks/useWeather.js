// hooks/useWeather.js
// Custom hook that manages weather data fetching, loading, and error state.

import { useState, useCallback } from 'react';
import { fetchWeather } from '../services/weatherApi';

export function useWeather() {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const search = useCallback(async (city) => {
    if (!city?.trim()) return;

    setLoading(true);
    setError(null);
    setWeatherData(null);

    try {
      const data = await fetchWeather(city);
      setWeatherData(data);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  return { weatherData, loading, error, search };
}
