import { useCallback, useEffect, useState } from 'react';
import {
  MapPin,
  RefreshCw,
  Thermometer,
  Droplets,
  Wind,
  CloudRain,
  CloudOff,
  Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { weatherService } from '../services/weatherService.js';
import { extractErrorMessage } from '../services/api.js';
import { Card, CardHeader } from '../components/common/Card.jsx';
import { Button } from '../components/common/Button.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { Spinner } from '../components/common/Spinner.jsx';
import { WeatherStatCard } from '../components/dashboard/WeatherStatCard.jsx';
import { TemperatureChart, RainForecastChart } from '../components/dashboard/ForecastChart.jsx';
import { LocationSearchModal } from '../components/dashboard/LocationSearchModal.jsx';
import { WeatherIcon } from '../utils/weatherIcons.jsx';
import { formatDateTime, formatLocationLabel, formatShortDate } from '../utils/formatters.js';

export function WeatherPage() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();

  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [savingLoc, setSavingLoc] = useState(false);

  const loadForecast = useCallback(
    async (forceRefresh = false) => {
      if (!user?.location?.latitude || !user?.location?.longitude) {
        setWeather(null);
        return;
      }
      setLoading(true);
      setError('');
      try {
        const data = await weatherService.getForecast(
          user.location.latitude,
          user.location.longitude,
          forceRefresh
        );
        setWeather(data);
        if (forceRefresh) toast.success('Weather data refreshed from Open-Meteo.');
      } catch (err) {
        setWeather(null);
        setError(extractErrorMessage(err, 'Weather service is currently unavailable.'));
      } finally {
        setLoading(false);
      }
    },
    [user?.location?.latitude, user?.location?.longitude, toast]
  );

  useEffect(() => {
    loadForecast(false);
  }, [loadForecast]);

  const handleSelectLocation = async (loc) => {
    setSavingLoc(true);
    try {
      await updateProfile({ location: loc });
      setModalOpen(false);
      toast.success(`Location updated to ${loc.name}.`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to update location.'));
    } finally {
      setSavingLoc(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink">Weather Forecast</h1>
          <p className="text-sm text-ink-muted mt-0.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-brand-600" />
              {formatLocationLabel(user?.location)}
            </span>
            {weather?.fetchedAt && (
              <span className="inline-flex items-center gap-1 text-xs text-ink-soft">
                · <Clock className="w-3 h-3" /> Last updated {formatDateTime(weather.fetchedAt)}
                {weather.fromCache ? ' (cached)' : ''}
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={() => setModalOpen(true)}>
            <MapPin className="w-4 h-4" />
            Change Location
          </Button>
          {user?.location && (
            <Button size="sm" loading={loading} onClick={() => loadForecast(true)}>
              <RefreshCw className="w-4 h-4" />
              Refresh Weather
            </Button>
          )}
        </div>
      </div>

      {!user?.location && (
        <Card>
          <EmptyState
            icon={MapPin}
            title="No location saved"
            description="Search and save your farming location to view current conditions and 7-day forecasts."
            action={<Button onClick={() => setModalOpen(true)}>Select Location</Button>}
          />
        </Card>
      )}

      {user?.location && loading && !weather && (
        <Card>
          <Spinner label="Retrieving live forecast from Open-Meteo..." />
        </Card>
      )}

      {user?.location && error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <CloudOff className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
          <div className="flex-1">
            <p className="font-semibold">Live Weather Unavailable</p>
            <p className="text-xs text-red-700 mt-0.5">{error}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => loadForecast(true)}>
            Try Again
          </Button>
        </div>
      )}

      {weather?.current && (
        <>
          <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-subtle flex items-center justify-center">
                <WeatherIcon category={weather.current.conditionCategory} className="w-8 h-8" />
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-display font-bold text-ink tabular-nums">
                    {weather.current.temperature?.toFixed(1)}°C
                  </span>
                  <span className="text-sm text-ink-muted">{weather.current.condition}</span>
                </div>
                <p className="text-xs text-ink-soft mt-0.5">
                  Feels like {weather.current.feelsLike?.toFixed(1) ?? '—'}°C · Timezone:{' '}
                  {weather.timezone} · Provider: {weather.provider}
                </p>
              </div>
            </div>
            <div className="text-xs text-ink-muted sm:text-right">
              <p className="font-medium text-ink">Coordinates</p>
              <p className="tabular-nums mt-0.5">
                {weather.coordinates.latitude.toFixed(4)}° N,{' '}
                {weather.coordinates.longitude.toFixed(4)}° E
              </p>
            </div>
          </Card>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <WeatherStatCard
              icon={Thermometer}
              label="Air Temperature"
              value={weather.current.temperature?.toFixed(1)}
              unit="°C"
              hint={`Feels like ${weather.current.feelsLike?.toFixed(1) ?? '—'} °C`}
              tone="amber"
            />
            <WeatherStatCard
              icon={Droplets}
              label="Relative Humidity"
              value={weather.current.humidity}
              unit="%"
              hint={weather.current.isWet ? 'Wet weather indicator active' : 'No active wet signal'}
              tone="sky"
            />
            <WeatherStatCard
              icon={Wind}
              label="Wind Speed"
              value={weather.current.windSpeed?.toFixed(1)}
              unit="km/h"
              hint="10m above ground"
              tone="brand"
            />
            <WeatherStatCard
              icon={CloudRain}
              label="Rain Probability"
              value={weather.current.rainProbability}
              unit="%"
              hint={`Precipitation: ${weather.current.precipitation ?? 0} mm`}
              tone="earth"
            />
          </div>

          <div className="grid lg:grid-cols-2 gap-5">
            <Card>
              <CardHeader
                title="Hourly Temperature (Next 18h)"
                subtitle="Source: Open-Meteo hourly forecast"
              />
              <TemperatureChart hourly={weather.hourly} />
            </Card>
            <Card>
              <CardHeader
                title="7-Day Rain Probability"
                subtitle="Maximum daily probability of precipitation"
              />
              <RainForecastChart daily={weather.daily} />
            </Card>
          </div>

          <Card>
            <CardHeader
              title="7-Day Detailed Forecast"
              subtitle="Daily temperature range, rainfall, and maximum wind speed"
            />
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-ink-muted uppercase tracking-wider border-b border-border bg-subtle/60">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Condition</th>
                    <th className="px-4 py-3">Min / Max Temp</th>
                    <th className="px-4 py-3">Rain Prob.</th>
                    <th className="px-4 py-3">Precipitation</th>
                    <th className="px-4 py-3">Max Wind</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs">
                  {weather.daily.map((day) => (
                    <tr key={day.date} className="hover:bg-subtle/40">
                      <td className="px-4 py-3 font-medium text-ink whitespace-nowrap">
                        {formatShortDate(day.date)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-2 text-ink">
                          <WeatherIcon category={day.conditionCategory} className="w-4 h-4" />
                          {day.condition}
                        </span>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-ink">
                        {day.tempMin?.toFixed(1) ?? '—'}° /{' '}
                        <span className="font-semibold">{day.tempMax?.toFixed(1) ?? '—'}°C</span>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-sky-700 font-medium">
                        {day.rainProbability ?? '—'}%
                      </td>
                      <td className="px-4 py-3 tabular-nums text-ink-muted">
                        {day.precipitationSum ?? 0} mm
                      </td>
                      <td className="px-4 py-3 tabular-nums text-ink-muted">
                        {day.windSpeedMax?.toFixed(1) ?? '—'} km/h
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      <LocationSearchModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSelect={handleSelectLocation}
        currentLocation={user?.location}
        saving={savingLoc}
      />
    </div>
  );
}
