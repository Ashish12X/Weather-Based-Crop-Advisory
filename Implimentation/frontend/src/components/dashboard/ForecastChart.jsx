import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { formatHour, formatShortDate } from '../../utils/formatters.js';

export function TemperatureChart({ hourly = [] }) {
  const data = hourly.slice(0, 18).map((item) => ({
    label: formatHour(item.time),
    temp: item.temperature,
    humidity: item.humidity,
  }));

  if (data.length === 0) return null;

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1B5E3A" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#1B5E3A" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E7EBE2" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#536157' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#536157' }}
            axisLine={false}
            tickLine={false}
            unit="°"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E1E5DC',
              borderRadius: '8px',
              fontSize: '12px',
            }}
          />
          <Area
            type="monotone"
            dataKey="temp"
            name="Temp (°C)"
            stroke="#1B5E3A"
            strokeWidth={2.2}
            fill="url(#tempFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RainForecastChart({ daily = [] }) {
  const data = daily.map((item) => ({
    label: formatShortDate(item.date).split(',')[0],
    rainProb: item.rainProbability ?? 0,
    precip: item.precipitationSum ?? 0,
  }));

  if (data.length === 0) return null;

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E7EBE2" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#536157' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#536157' }}
            axisLine={false}
            tickLine={false}
            domain={[0, 100]}
            unit="%"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E1E5DC',
              borderRadius: '8px',
              fontSize: '12px',
            }}
          />
          <Bar
            dataKey="rainProb"
            name="Rain Probability (%)"
            fill="#2E774D"
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
