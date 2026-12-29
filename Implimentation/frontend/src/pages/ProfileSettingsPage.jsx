import { useEffect, useState } from 'react';
import { MapPin, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { cropService } from '../services/cropService.js';
import { extractErrorMessage } from '../services/api.js';
import { Card, CardHeader } from '../components/common/Card.jsx';
import { Button } from '../components/common/Button.jsx';
import { Input, Select } from '../components/common/Input.jsx';
import { LocationSearchModal } from '../components/dashboard/LocationSearchModal.jsx';
import { formatLocationLabel } from '../utils/formatters.js';

export function ProfileSettingsPage() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();

  const [crops, setCrops] = useState([]);
  const [name, setName] = useState(user?.name || '');
  const [preferredCropId, setPreferredCropId] = useState(user?.preferredCropId || '');
  const [preferredCropStage, setPreferredCropStage] = useState(user?.preferredCropStage || '');
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [savingLoc, setSavingLoc] = useState(false);

  useEffect(() => {
    cropService.getCrops().then(setCrops).catch(() => {});
  }, []);

  const selectedCrop = crops.find((c) => c._id === preferredCropId) || null;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        preferredCropId: preferredCropId || null,
        preferredCropStage: preferredCropStage || '',
      });
      toast.success('Profile preferences updated.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveLocation = async (loc) => {
    setSavingLoc(true);
    try {
      await updateProfile({ location: loc });
      setModalOpen(false);
      toast.success(`Saved default location: ${loc.name}`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update location.'));
    } finally {
      setSavingLoc(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-display font-bold text-ink">Profile &amp; Preferences</h1>
        <p className="text-sm text-ink-muted mt-0.5">
          Manage your account details, default farming location, and preferred crop.
        </p>
      </div>

      <Card>
        <CardHeader
          title="Default Farming Location"
          subtitle="Used automatically on your dashboard and advisory generator"
        />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-border bg-subtle/40 p-4">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-ink">
                {formatLocationLabel(user?.location)}
              </p>
              {user?.location && (
                <p className="text-xs text-ink-muted tabular-nums mt-0.5">
                  Lat {user.location.latitude.toFixed(4)}° · Lon {user.location.longitude.toFixed(4)}°
                </p>
              )}
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setModalOpen(true)}>
            Change Location
          </Button>
        </div>
      </Card>

      <Card>
        <CardHeader title="Account & Crop Defaults" />
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Email Address"
              name="email"
              value={user?.email || ''}
              disabled
              className="bg-subtle/60 text-ink-muted cursor-not-allowed"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Select
              label="Preferred Crop"
              name="preferredCropId"
              value={preferredCropId}
              onChange={(e) => {
                const id = e.target.value;
                setPreferredCropId(id);
                const c = crops.find((item) => item._id === id);
                setPreferredCropStage(c?.growthStages?.[0] || '');
              }}
            >
              <option value="">None selected</option>
              {crops.map((crop) => (
                <option key={crop._id} value={crop._id}>
                  {crop.name}
                </option>
              ))}
            </Select>

            <Select
              label="Default Growth Stage"
              name="preferredCropStage"
              value={preferredCropStage}
              onChange={(e) => setPreferredCropStage(e.target.value)}
              disabled={!selectedCrop}
            >
              <option value="">Select stage</option>
              {(selectedCrop?.growthStages || []).map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </Select>
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" loading={saving}>
              <Save className="w-4 h-4" />
              Save Preferences
            </Button>
          </div>
        </form>
      </Card>

      <LocationSearchModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSelect={handleSaveLocation}
        currentLocation={user?.location}
        saving={savingLoc}
      />
    </div>
  );
}
