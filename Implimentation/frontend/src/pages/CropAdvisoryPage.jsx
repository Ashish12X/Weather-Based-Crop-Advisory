import { useEffect, useState } from 'react';
import { MapPin, Sprout, Sparkles, CheckCircle2, CloudOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { cropService } from '../services/cropService.js';
import { advisoryService } from '../services/advisoryService.js';
import { extractErrorMessage } from '../services/api.js';
import { Card, CardHeader } from '../components/common/Card.jsx';
import { Button } from '../components/common/Button.jsx';
import { Select } from '../components/common/Input.jsx';
import { Spinner } from '../components/common/Spinner.jsx';
import { AdvisoryResultCard } from '../components/dashboard/AdvisoryResultCard.jsx';
import { LocationSearchModal } from '../components/dashboard/LocationSearchModal.jsx';
import { formatLocationLabel } from '../utils/formatters.js';

export function CropAdvisoryPage() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();

  const [crops, setCrops] = useState([]);
  const [cropsLoading, setCropsLoading] = useState(true);
  const [selectedCropId, setSelectedCropId] = useState(user?.preferredCropId || '');
  const [selectedStage, setSelectedStage] = useState(user?.preferredCropStage || '');
  const [generating, setGenerating] = useState(false);
  const [advisory, setAdvisory] = useState(null);
  const [weatherSnapshot, setWeatherSnapshot] = useState(null);
  const [error, setError] = useState('');
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [savingLoc, setSavingLoc] = useState(false);

  useEffect(() => {
    cropService
      .getCrops()
      .then((list) => {
        setCrops(list);
        const preferred =
          list.find((c) => c._id === user?.preferredCropId) || list[0] || null;
        if (preferred) {
          setSelectedCropId(preferred._id);
          setSelectedStage(
            user?.preferredCropStage && preferred.growthStages.includes(user.preferredCropStage)
              ? user.preferredCropStage
              : preferred.growthStages[0] || ''
          );
        }
      })
      .catch((err) => {
        setError(extractErrorMessage(err, 'Unable to load supported crops.'));
      })
      .finally(() => setCropsLoading(false));
  }, [user?.preferredCropId, user?.preferredCropStage]);

  const activeCrop = crops.find((c) => c._id === selectedCropId) || null;

  const handleCropChange = (cropId) => {
    setSelectedCropId(cropId);
    const nextCrop = crops.find((c) => c._id === cropId);
    setSelectedStage(nextCrop?.growthStages?.[0] || '');
    setError('');
  };

  const handleSaveLocation = async (loc) => {
    setSavingLoc(true);
    try {
      await updateProfile({ location: loc });
      setLocationModalOpen(false);
      toast.success(`Farming location saved: ${loc.name}`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save location.'));
    } finally {
      setSavingLoc(false);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!user?.location) {
      setError('Please select your farming location first.');
      setLocationModalOpen(true);
      return;
    }
    if (!selectedCropId || !selectedStage) {
      setError('Please choose both a crop and a growth stage.');
      return;
    }

    setGenerating(true);
    setError('');
    try {
      const res = await advisoryService.generate({
        cropId: selectedCropId,
        cropStage: selectedStage,
        location: user.location,
        forceRefresh: true,
      });

      setAdvisory(res.data.advisory);
      setWeatherSnapshot(res.data.weather);

      // Persist crop preference silently for convenience
      updateProfile({
        preferredCropId: selectedCropId,
        preferredCropStage: selectedStage,
      }).catch(() => {});

      if (res.data.advisory.weatherAvailable) {
        toast.success('Crop advisory generated and saved to history.');
      } else {
        toast.error('Weather data unavailable — no weather-based advice generated.');
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not generate crop advisory.'));
    } finally {
      setGenerating(false);
    }
  };

  if (cropsLoading) {
    return <Spinner label="Loading crop catalog..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-ink">Crop Advisory Generator</h1>
        <p className="text-sm text-ink-muted mt-0.5">
          Evaluate live weather conditions against active advisory rules for your selected crop and growth stage.
        </p>
      </div>

      {/* Form Card */}
      <Card>
        <CardHeader
          title="1. Configure Field & Crop Selection"
          subtitle="Select a location, crop, and current growth stage"
        />

        <form onSubmit={handleGenerate} className="space-y-5">
          <div className="grid md:grid-cols-3 gap-4">
            {/* Location box */}
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">
                Farming Location
              </label>
              <button
                type="button"
                onClick={() => setLocationModalOpen(true)}
                className="w-full flex items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-left hover:border-brand-400 transition-colors focus-ring"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <MapPin className="w-4 h-4 text-brand-600 shrink-0" />
                  <span className="truncate text-ink">
                    {user?.location ? formatLocationLabel(user.location) : 'Click to search location'}
                  </span>
                </span>
                <span className="text-xs font-medium text-brand-700 shrink-0">Edit</span>
              </button>
            </div>

            <Select
              label="Crop"
              name="crop"
              value={selectedCropId}
              onChange={(e) => handleCropChange(e.target.value)}
            >
              {crops.map((crop) => (
                <option key={crop._id} value={crop._id}>
                  {crop.name} ({crop.category})
                </option>
              ))}
            </Select>

            <Select
              label="Growth Stage"
              name="stage"
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value)}
            >
              {(activeCrop?.growthStages || []).map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </Select>
          </div>

          {/* Crop visual selector cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            {crops.map((crop) => {
              const isSelected = crop._id === selectedCropId;
              return (
                <button
                  key={crop._id}
                  type="button"
                  onClick={() => handleCropChange(crop._id)}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    isSelected
                      ? 'border-brand-600 bg-brand-50/70 text-brand-900'
                      : 'border-border bg-surface text-ink-muted hover:border-brand-300 hover:text-ink'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Sprout
                      className={`w-4 h-4 shrink-0 ${isSelected ? 'text-brand-600' : 'text-ink-soft'}`}
                    />
                    <span className="text-xs font-semibold truncate">{crop.name}</span>
                  </span>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0" />}
                </button>
              );
            })}
          </div>

          {activeCrop && (
            <div className="rounded-lg bg-subtle/70 border border-border px-4 py-3 text-xs text-ink-muted flex flex-wrap items-center justify-between gap-3">
              <p className="max-w-2xl">
                <strong className="text-ink">{activeCrop.name}:</strong> {activeCrop.description}
              </p>
              <span className="text-[11px] text-ink-soft tabular-nums">
                Suitable range: {activeCrop.suitableWeatherInformation?.tempMin}°–
                {activeCrop.suitableWeatherInformation?.tempMax}°C · Humidity{' '}
                {activeCrop.suitableWeatherInformation?.humidityMin}%–
                {activeCrop.suitableWeatherInformation?.humidityMax}%
              </span>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="flex justify-end">
            <Button type="submit" loading={generating} size="lg">
              <Sparkles className="w-4 h-4" />
              Generate Crop Advisory
            </Button>
          </div>
        </form>
      </Card>

      {/* Result Card */}
      {advisory && (
        <Card>
          <CardHeader
            title="2. Advisory Evaluation Result"
            subtitle="Evaluated against active advisory rules in the backend engine"
          />

          {weatherSnapshot?.available && weatherSnapshot?.current && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <div className="rounded-lg bg-subtle/60 border border-border px-3 py-2.5">
                <p className="text-[11px] text-ink-soft">Temperature</p>
                <p className="text-sm font-bold text-ink tabular-nums">
                  {weatherSnapshot.current.temperature?.toFixed(1)} °C
                </p>
              </div>
              <div className="rounded-lg bg-subtle/60 border border-border px-3 py-2.5">
                <p className="text-[11px] text-ink-soft">Humidity</p>
                <p className="text-sm font-bold text-ink tabular-nums">
                  {weatherSnapshot.current.humidity} %
                </p>
              </div>
              <div className="rounded-lg bg-subtle/60 border border-border px-3 py-2.5">
                <p className="text-[11px] text-ink-soft">Wind Speed</p>
                <p className="text-sm font-bold text-ink tabular-nums">
                  {weatherSnapshot.current.windSpeed?.toFixed(1)} km/h
                </p>
              </div>
              <div className="rounded-lg bg-subtle/60 border border-border px-3 py-2.5">
                <p className="text-[11px] text-ink-soft">Rain Probability</p>
                <p className="text-sm font-bold text-ink tabular-nums">
                  {weatherSnapshot.current.rainProbability} %
                </p>
              </div>
            </div>
          )}

          {weatherSnapshot && !weatherSnapshot.available && (
            <div className="mb-4 flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              <CloudOff className="w-4 h-4 shrink-0" />
              <span>Open-Meteo returned unavailable status; R05 was triggered safely.</span>
            </div>
          )}

          <AdvisoryResultCard advisory={advisory} />
        </Card>
      )}

      <LocationSearchModal
        open={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        onSelect={handleSaveLocation}
        currentLocation={user?.location}
        saving={savingLoc}
      />
    </div>
  );
}
