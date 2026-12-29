import { useState } from 'react';
import { MapPin, Search, AlertCircle, Check } from 'lucide-react';
import { Modal } from '../common/Modal.jsx';
import { Button } from '../common/Button.jsx';
import { Input } from '../common/Input.jsx';
import { weatherService } from '../../services/weatherService.js';
import { extractErrorMessage } from '../../services/api.js';

export function LocationSearchModal({ open, onClose, onSelect, currentLocation, saving = false }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setError('Enter at least 2 characters to search for a city or town.');
      return;
    }

    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const locations = await weatherService.searchLocations(trimmed);
      setResults(locations);
      if (locations.length === 0) {
        setError(`No matching locations found for "${trimmed}". Try a nearby city or district.`);
      }
    } catch (err) {
      setResults([]);
      setError(extractErrorMessage(err, 'Unable to search locations right now.'));
    } finally {
      setLoading(false);
    }
  };

  const handlePick = (loc) => {
    onSelect({
      name: loc.name,
      admin1: loc.admin1 || '',
      country: loc.country || '',
      latitude: loc.latitude,
      longitude: loc.longitude,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Select Farming Location"
      subtitle="Search via Open-Meteo Geocoding API to save your field coordinates."
    >
      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <Input
          name="locationQuery"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search city, town, or district (e.g. Nashik, Pune)"
          autoFocus
        />
        <Button type="submit" loading={loading} className="shrink-0">
          <Search className="w-4 h-4" />
          Search
        </Button>
      </form>

      {error && (
        <div className="mb-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-2 max-h-72 overflow-y-auto">
        {results.map((loc) => {
          const isCurrent =
            currentLocation &&
            Math.abs(currentLocation.latitude - loc.latitude) < 0.001 &&
            Math.abs(currentLocation.longitude - loc.longitude) < 0.001;

          return (
            <button
              key={loc.id}
              type="button"
              disabled={saving}
              onClick={() => handlePick(loc)}
              className={`w-full text-left flex items-center justify-between gap-3 rounded-lg border px-3.5 py-3 transition-colors ${
                isCurrent
                  ? 'border-brand-500 bg-brand-50/70'
                  : 'border-border hover:border-brand-300 hover:bg-subtle/60'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <MapPin className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{loc.name}</p>
                  <p className="text-xs text-ink-muted truncate">
                    {[loc.admin1, loc.country].filter(Boolean).join(', ')} ·{' '}
                    <span className="tabular-nums">
                      {loc.latitude.toFixed(2)}°, {loc.longitude.toFixed(2)}°
                    </span>
                  </p>
                </div>
              </div>
              {isCurrent && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 shrink-0">
                  <Check className="w-3.5 h-3.5" />
                  Saved
                </span>
              )}
            </button>
          );
        })}

        {!searched && results.length === 0 && (
          <p className="text-xs text-ink-soft text-center py-6">
            Enter a location name above to retrieve verified coordinates for live weather forecasts.
          </p>
        )}
      </div>
    </Modal>
  );
}
