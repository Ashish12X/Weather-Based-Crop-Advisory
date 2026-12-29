import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Thermometer,
  Droplets,
  Wind,
  CloudRain,
  RefreshCw,
  Sprout,
  AlertTriangle,
  ArrowRight,
  CloudOff,
  Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { weatherService } from '../services/weatherService.js';
import { cropService } from '../services/cropService.js';
import { advisoryService } from '../services/advisoryService.js';
import { extractErrorMessage } from '../services/api.js';
import { Card, CardHeader } from '../components/common/Card.jsx';
import { Button } from '../components/common/Button.jsx';
import { Badge, SeverityBadge } from '../components/common/Badge.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { Spinner } from '../components/common/Spinner.jsx';
import { WeatherStatCard } from '../components/dashboard/WeatherStatCard.jsx';
import { TemperatureChart } from '../components/dashboard/ForecastChart.jsx';
import { LocationSearchModal } from '../components/dashboard/LocationSearchModal.jsx';
import { AdvisoryResultCard } from '../components/dashboard/AdvisoryResultCard.jsx';
import { WeatherIcon } from '../utils/weatherIcons.jsx';
import { formatDateTime, formatLocationLabel, formatShortDate } from '../utils/formatters.js';

export function FarmerDashboard() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();

  const [weather, setWeather] = useState(null);
  const [weatherError, setWeatherError] = useState('');
  const [weatherLoading, setWeatherLoading] = useState(false);

  const [crops, setCrops] = useState([]);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [savingLocation, setSavingLocation] = useState(false);

  const selectedCrop = crops.find((c) => c._id === user?.preferredCropId) || null;
  const latestAdvisory = history[0] || null;
  const activeAlerts = latestAdvisory?.triggeredRules || [];

  const loadWeather = useCallback(
    async (refresh = false) => {
      if (!user?.location?.latitude || !user?.location?.longitude) {
        setWeather(null);
        setWeatherError('');
        return;
      }
      setWeatherLoading(true);
      setWeatherError('');
      try {
        const data = await weatherService.getForecast(
          user.location.latitude,
          user.location.longitude,
          refresh
        );
        setWeather(data);
      } catch (err) {
        setWeather(null);
        setWeatherError(
          extractErrorMessage(err, 'Live weather data is currently unavailable.')
        );
      } finally {
        setWeatherLoading(false);
      }
    },
    [user?.location?.latitude, user?.location?.longitude]
  );

  useEffect(() => {
    loadWeather(false);
  }, [loadWeather]);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      cropService.getCrops().catch(() => []),
      advisoryService.getHistory({ limit: 5 }).catch(() => ({ items: [] })),
    ]).then(([cropList, historyRes]) => {
      if (!mounted) return;
      setCrops(cropList);
      setHistory(historyRes.items || []);
      setHistoryLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSaveLocation = async (loc) => {
    setSavingLocation(true);
    try {
      await updateProfile({ location: loc });
      setLocationModalOpen(false);
      toast.success(`Farming location set to ${loc.name}.`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save location.'));
    } finally {
      setSavingLocation(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink">
            Welcome, {user?.name?.split(' ')[0] || 'Farmer'}
          </h1>
          <p className="text-sm text-ink-muted mt-0.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-brand-600" />
              {formatLocationLabel(user?.location)}
            </span>
            {weather?.fetchedAt && (
              <span className="inline-flex items-center gap-1 text-xs text-ink-soft">
                · <Clock className="w-3 h-3" /> Updated {formatDateTime(weather.fetchedAt)}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setLocationModalOpen(true)}
          >
            <MapPin className="w-4 h-4" />
            {user?.location ? 'Change Location' : 'Set Location'}
          </Button>
          {user?.location && (
            <Button
              variant="secondary"
              size="sm"
              loading={weatherLoading}
              onClick={() => loadWeather(true)}
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
          )}
          <Link
            to="/advisory"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition-colors"
          >
            <Sprout className="w-4 h-4" />
            Generate Advisory
          </Link>
        </div>
      </div>

      {/* Weather unavailable or missing location */}
      {!user?.location && (
        <Card>
          <EmptyState
            icon={MapPin}
            title="Select your farming location"
            description="Choose your city or district to fetch real-time Open-Meteo weather observations, 7-day forecasts, and crop-specific advisories."
            action={
              <Button onClick={() => setLocationModalOpen(true)}>
                <MapPin className="w-4 h-4" />
                Choose Location
              </Button>
            }
          />
        </Card>
      )}

      {user?.location && weatherLoading && !weather && (
        <Card>
          <Spinner label="Fetching live weather from Open-Meteo..." />
        </Card>
      )}

      {user?.location && weatherError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <CloudOff className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
          <div className="flex-1">
            <p className="font-semibold">Weather data unavailable</p>
            <p className="text-xs text-red-700 mt-0.5">{weatherError}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => loadWeather(true)}>
            Retry
          </Button>
        </div>
      )}

      {/* Live Weather Summary */}
      {weather?.current && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <WeatherStatCard
              icon={Thermometer}
              label="Temperature"
              value={weather.current.temperature?.toFixed(1)}
              unit="°C"
              hint={
                weather.current.feelsLike !== null
                  ? `Feels like ${weather.current.feelsLike.toFixed(1)} °C`
                  : weather.current.condition
              }
              tone="amber"
            />
            <WeatherStatCard
              icon={Droplets}
              label="Humidity"
              value={weather.current.humidity}
              unit="%"
              hint={weather.current.condition}
              tone="sky"
            />
            <WeatherStatCard
              icon={Wind}
              label="Wind Speed"
              value={weather.current.windSpeed?.toFixed(1)}
              unit="km/h"
              hint="Measured at 10m height"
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

          <div className="grid lg:grid-cols-12 gap-5">
            {/* Temperature Trend */}
            <Card className="lg:col-span-8">
              <CardHeader
                title="Upcoming Temperature Trend"
                subtitle={`Next 18 hours · Source: ${weather.provider}`}
                action={
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted">
                    <WeatherIcon category={weather.current.conditionCategory} className="w-5 h-5" />
                    <span>{weather.current.condition}</span>
                  </div>
                }
              />
              <TemperatureChart hourly={weather.hourly} />
            </Card>

            {/* Selected Crop & Alerts */}
            <div className="lg:col-span-4 space-y-5">
              <Card>
                <CardHeader
                  title="Selected Crop"
                  subtitle="Saved field profile"
                  action={
                    <Link to="/advisory" className="text-xs font-semibold text-brand-700 hover:underline">
                      Change
                    </Link>
                  }
                />
                {selectedCrop ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-lg font-display font-bold text-ink">
                          {selectedCrop.name}
                        </p>
                        <p className="text-xs text-ink-muted">{selectedCrop.season}</p>
                      </div>
                      <Badge tone="brand">{user.preferredCropStage || selectedCrop.growthStages[0]}</Badge>
                    </div>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      {selectedCrop.description}
                    </p>
                  </div>
                ) : (
                  <EmptyState
                    icon={Sprout}
                    title="No crop selected"
                    description="Pick a crop and growth stage to tailor your advisory."
                    action={
                      <Link
                        to="/advisory"
                        className="text-xs font-semibold text-brand-700 hover:underline"
                      >
                        Select Crop →
                      </Link>
                    }
                  />
                )}
              </Card>

              <Card>
                <CardHeader
                  title="Active Alerts"
                  subtitle="From your latest advisory"
                  action={
                    activeAlerts.length > 0 && (
                      <Badge tone="red">{activeAlerts.length}</Badge>
                    )
                  }
                />
                {activeAlerts.length === 0 ? (
                  <p className="text-xs text-ink-muted">
                    No active weather alerts triggered in your most recent advisory.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {activeAlerts.slice(0, 3).map((alert, i) => (
                      <div
                        key={`${alert.ruleId}-${i}`}
                        className="flex items-start justify-between gap-2 rounded-lg border border-border bg-subtle/50 p-2.5"
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-ink truncate">
                              {alert.ruleId}: {alert.title}
                            </p>
                            <p className="text-[11px] text-ink-muted mt-0.5 line-clamp-2">
                              {alert.recommendedAction}
                            </p>
                          </div>
                        </div>
                        <SeverityBadge severity={alert.severity} />
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </div>

          {/* 5-day compact forecast */}
          {weather.daily?.length > 0 && (
            <Card>
              <CardHeader
                title="5-Day Outlook"
                subtitle="Daily temperature range and rain probability"
                action={
                  <Link
                    to="/weather"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                  >
                    Full Forecast
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                }
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {weather.daily.slice(0, 5).map((day) => (
                  <div
                    key={day.date}
                    className="rounded-lg border border-border bg-canvas/50 p-3 flex flex-col gap-2"
                  >
                    <p className="text-xs font-semibold text-ink">{formatShortDate(day.date)}</p>
                    <div className="flex items-center gap-2">
                      <WeatherIcon category={day.conditionCategory} className="w-5 h-5" />
                      <span className="text-[11px] text-ink-muted truncate">{day.condition}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-1 border-t border-border/70">
                      <span className="font-semibold text-ink tabular-nums">
                        {Math.round(day.tempMax ?? 0)}° / {Math.round(day.tempMin ?? 0)}°
                      </span>
                      <span className="text-sky-700 font-medium tabular-nums">
                        {day.rainProbability ?? 0}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}

      {/* Latest Advisory */}
      <Card>
        <CardHeader
          title="Latest Crop Advisory"
          subtitle="Most recent rule-engine evaluation saved to your account"
          action={
            <Link to="/advisory" className="text-xs font-semibold text-brand-700 hover:underline">
              New Advisory →
            </Link>
          }
        />
        {historyLoading ? (
          <Spinner size="sm" label="Loading latest advisory..." />
        ) : latestAdvisory ? (
          <AdvisoryResultCard advisory={latestAdvisory} />
        ) : (
          <EmptyState
            icon={Sprout}
            title="No advisories generated yet"
            description="Generate your first crop advisory to evaluate live weather conditions against active rules."
            action={
              <Link
                to="/advisory"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition-colors"
              >
                Generate First Advisory
              </Link>
            }
          />
        )}
      </Card>

      {/* Recent Advisory History */}
      {history.length > 0 && (
        <Card>
          <CardHeader
            title="Recent Advisory History"
            action={
              <Link to="/history" className="text-xs font-semibold text-brand-700 hover:underline">
                View All →
              </Link>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-ink-muted border-b border-border">
                <tr>
                  <th className="py-2.5 pr-4 font-medium">Crop &amp; Stage</th>
                  <th className="py-2.5 pr-4 font-medium">Location</th>
                  <th className="py-2.5 pr-4 font-medium">Rules Triggered</th>
                  <th className="py-2.5 pr-4 font-medium">Severity</th>
                  <th className="py-2.5 font-medium">Generated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {history.map((item) => (
                  <tr key={item._id} className="hover:bg-subtle/40">
                    <td className="py-3 pr-4 font-medium text-ink">
                      {item.cropName} <span className="text-ink-soft">· {item.cropStage}</span>
                    </td>
                    <td className="py-3 pr-4 text-ink-muted">{item.location?.name}</td>
                    <td className="py-3 pr-4">
                      {item.triggeredRules?.length > 0
                        ? item.triggeredRules.map((r) => r.ruleId).join(', ')
                        : 'None'}
                    </td>
                    <td className="py-3 pr-4">
                      <SeverityBadge severity={item.overallSeverity} />
                    </td>
                    <td className="py-3 text-ink-soft whitespace-nowrap">
                      {formatDateTime(item.generatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <LocationSearchModal
        open={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        onSelect={handleSaveLocation}
        currentLocation={user?.location}
        saving={savingLocation}
      />
    </div>
  );
}
