// worker/src/index.js
// Cloudflare Worker — secure backend proxy for OpenWeather API.
//
// ENDPOINTS:
//   GET /weather?city=London      → current weather
//   GET /forecast?city=London     → 5-day / 3-hour forecast
//
// The OPENWEATHER_API_KEY is stored as a Cloudflare secret and
// is never exposed to the frontend.

// ── CORS headers — allow the frontend origin to call the worker ──
function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };
}

// ── Helper: return a JSON response with CORS headers ──
function jsonResponse(data, status = 200, request) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
      ...corsHeaders(request),
    },
  });
}

// ── Helper: validate the city query param ─
function getCity(url) {
  const city = url.searchParams.get('city')?.trim();
  if (!city) return null;
  // Basic sanity check — city names shouldn't exceed 100 chars
  if (city.length > 100) return null;
  return city;
}

// ── Resolve a search query to lat/lon coordinates via OpenWeather Geocoding ──
async function resolveLocation(query, apiKey, geoBaseUrl) {
  const url = `${geoBaseUrl}/direct?q=${encodeURIComponent(query)}&limit=5&appid=${apiKey}`;
  const res = await fetch(url);

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw { status: 502, message: err.message || `Unable to resolve location "${query}".` };
  }

  const locations = await res.json();
  if (!Array.isArray(locations) || locations.length === 0) {
    throw { status: 404, message: `Location "${query}" not found.` };
  }

  const normalizedQuery = query.trim().toLowerCase();

  const preferred = locations.find(loc => {
    const name = (loc.name || '').toLowerCase();
    const state = (loc.state || '').toLowerCase();
    const country = (loc.country || '').toLowerCase();

    return (
      name === normalizedQuery ||
      state === normalizedQuery ||
      country === normalizedQuery ||
      name.includes(normalizedQuery) ||
      state.includes(normalizedQuery) ||
      country.includes(normalizedQuery)
    );
  });

  if (preferred) {
    return preferred;
  }

  return locations[0];
}

// ── Fetch current weather from OpenWeather ──
async function getCurrentWeather(city, apiKey, baseUrl, geoBaseUrl) {
  const location = await resolveLocation(city, apiKey, geoBaseUrl);
  const url = `${baseUrl}/weather?lat=${location.lat}&lon=${location.lon}&appid=${apiKey}`;
  const res = await fetch(url);

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const status = res.status === 404 ? 404 : 502;
    throw { status, message: err.message || `Could not load weather for "${city}".` };
  }

  const data = await res.json();

  return {
    id: data.id,
    name: data.name,
    sys: { country: data.sys.country, sunrise: data.sys.sunrise, sunset: data.sys.sunset },
    coord: data.coord,
    weather: data.weather,
    main: data.main,
    wind: data.wind,
    clouds: data.clouds,
    visibility: data.visibility,
    dt: data.dt,
    timezone: data.timezone,
  };
}

// ── Fetch 5-day forecast from OpenWeather ──
async function getForecast(city, apiKey, baseUrl, geoBaseUrl) {
  const location = await resolveLocation(city, apiKey, geoBaseUrl);
  const url = `${baseUrl}/forecast?lat=${location.lat}&lon=${location.lon}&appid=${apiKey}&cnt=40`;
  const res = await fetch(url);

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const status = res.status === 404 ? 404 : 502;
    throw { status, message: err.message || `Unable to load forecast for "${city}".` };
  }

  const data = await res.json();

  return {
    city: {
      name: data.city.name,
      country: data.city.country,
      timezone: data.city.timezone,
    },
    list: data.list.map(item => ({
      dt: item.dt,
      main: item.main,
      weather: item.weather,
      wind: item.wind,
      clouds: item.clouds,
      pop: item.pop,
      dt_txt: item.dt_txt,
    })),
  };
}

// ── Main Worker handler ──
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Handle CORS preflight requests
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    // Only allow GET requests
    if (request.method !== 'GET') {
      return jsonResponse({ error: 'Method not allowed.' }, 405, request);
    }

    // Ensure the API key secret is set
    if (!env.OPENWEATHER_API_KEY) {
      console.error('OPENWEATHER_API_KEY secret is not set!');
      console.error('OPENWEATHER_API_KEY type:', typeof env.OPENWEATHER_API_KEY);
      console.error('OPENWEATHER_API_KEY value length:', env.OPENWEATHER_API_KEY?.length);
      return jsonResponse({ error: 'Server configuration error.' }, 500, request);
    }

    const baseUrl = env.OPENWEATHER_BASE_URL || 'https://api.openweathermap.org/data/2.5';

    try {
      // ── Route: GET /weather?city=... ──
      if (url.pathname === '/weather') {
        const city = getCity(url);
        if (!city) {
          return jsonResponse({ error: 'Missing or invalid "city" query parameter.' }, 400, request);
        }

        const geoBaseUrl = env.OPENWEATHER_GEO_BASE_URL || 'https://api.openweathermap.org/geo/1.0';
        const data = await getCurrentWeather(city, env.OPENWEATHER_API_KEY, baseUrl, geoBaseUrl);
        return jsonResponse(data, 200, request);
      }

      // ── Route: GET /forecast?city=... ──
      if (url.pathname === '/forecast') {
        const city = getCity(url);
        if (!city) {
          return jsonResponse({ error: 'Missing or invalid "city" query parameter.' }, 400, request);
        }

        const geoBaseUrl = env.OPENWEATHER_GEO_BASE_URL || 'https://api.openweathermap.org/geo/1.0';
        const data = await getForecast(city, env.OPENWEATHER_API_KEY, baseUrl, geoBaseUrl);
        return jsonResponse(data, 200, request);
      }

      // ── Route: GET / (health check) ──
      if (url.pathname === '/') {
        return jsonResponse({ status: 'ok', message: 'WeatherLens Worker is running 🌤️' }, 200, request);
      }

      // 404 for anything else
      return jsonResponse({ error: 'Not found.' }, 404, request);

    } catch (err) {
      // Structured error thrown by our helpers
      if (err.status && err.message) {
        return jsonResponse({ error: err.message }, err.status, request);
      }

      // Unexpected error
      console.error('Worker error:', err);
      return jsonResponse({ error: 'An unexpected error occurred.' }, 500, request);
    }
  },
};
