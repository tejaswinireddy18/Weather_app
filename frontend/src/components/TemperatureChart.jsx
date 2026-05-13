// components/TemperatureChart.jsx
// Temperature trend chart for the next 24 hours using Recharts.

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { buildChartData } from '../utils/helpers';

// Custom tooltip with branded styling
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      padding: '12px 16px',
      fontSize: '13px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
    }}>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 8, fontWeight: 600 }}>{label}</p>
      {payload.map(entry => (
        <div key={entry.name} style={{ color: entry.color, fontWeight: 600, marginBottom: 4 }}>
          {entry.name === 'temp' ? `🌡 ${entry.value}°C` :
           entry.name === 'humidity' ? `💧 ${entry.value}%` :
           `💨 ${entry.value} km/h`}
        </div>
      ))}
    </div>
  );
}

export default function TemperatureChart({ forecastData }) {
  const chartData = buildChartData(forecastData.list || []);

  return (
    <div className="chart-card">
      <div className="section-header chart-title-row">
        <h2 className="section-title">24-Hour Trend</h2>
        <div className="section-line" />
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            {/* Temperature gradient fill */}
            <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4f8ef7" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#4f8ef7" stopOpacity={0} />
            </linearGradient>
            {/* Humidity gradient fill */}
            <linearGradient id="humGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(79,142,247,0.08)"
            vertical={false}
          />

          <XAxis
            dataKey="time"
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />

          <Tooltip content={<CustomTooltip />} />

          <Legend
            wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)', paddingTop: 16 }}
            formatter={(name) =>
              name === 'temp' ? 'Temperature (°C)' :
              name === 'humidity' ? 'Humidity (%)' : 'Wind (km/h)'
            }
          />

          <Area
            type="monotone"
            dataKey="temp"
            stroke="#4f8ef7"
            strokeWidth={2.5}
            fill="url(#tempGrad)"
            dot={false}
            activeDot={{ r: 5, fill: '#4f8ef7', strokeWidth: 0 }}
          />

          <Area
            type="monotone"
            dataKey="humidity"
            stroke="#22d3ee"
            strokeWidth={2}
            fill="url(#humGrad)"
            dot={false}
            activeDot={{ r: 4, fill: '#22d3ee', strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
