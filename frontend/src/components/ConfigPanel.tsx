import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Tooltip } from './ui/tooltip';
import { SimulatorConfig, CoverType } from '../types';
import { useGeolocation } from '../hooks/useGeolocation';
import { MapPin, Loader2, AlertCircle, Clock, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import { getUserTimezone, getCommonTimezones, detectTimezoneFromCoordinates } from '../utils/timezone';

interface ConfigPanelProps {
  config: SimulatorConfig;
  onConfigChange: (config: SimulatorConfig) => void;
  onSave: () => void;
}

export const ConfigPanel: React.FC<ConfigPanelProps> = ({
  config,
  onConfigChange,
  onSave,
}) => {
  const { latitude, longitude, loading, error, requestLocation, clearError } = useGeolocation();

  // Collapsible sections state
  const [isLocationExpanded, setIsLocationExpanded] = useState(true);
  const [isWindowExpanded, setIsWindowExpanded] = useState(true);
  const updateConfig = (updates: Partial<SimulatorConfig>) => {
    onConfigChange({ ...config, ...updates });
  };

  const updateLocation = (updates: Partial<typeof config.location>) => {
    updateConfig({ location: { ...config.location, ...updates } });
  };

  const updateWindow = (updates: Partial<typeof config.window>) => {
    updateConfig({ window: { ...config.window, ...updates } });
  };

  const updateCover = (updates: Partial<typeof config.cover>) => {
    updateConfig({ cover: { ...config.cover, ...updates } });
  };

  const updateClimate = (updates: Partial<typeof config.climate>) => {
    updateConfig({ climate: { ...config.climate, ...updates } });
  };

  // Handle geolocation result
  React.useEffect(() => {
    if (latitude !== null && longitude !== null) {
      const detectedTimezone = detectTimezoneFromCoordinates(latitude, longitude);
      updateLocation({
        latitude,
        longitude,
        timezone: detectedTimezone
      });
      clearError();

      // Auto-save the configuration immediately after location update
      setTimeout(() => {
        onSave();
      }, 100); // Small delay to ensure state update completes
    }
  }, [latitude, longitude, onSave]);

  const handleUseCurrentLocation = () => {
    requestLocation();
  };

  const handleDetectTimezone = () => {
    const detectedTimezone = getUserTimezone();
    updateLocation({ timezone: detectedTimezone });
  };

  const commonTimezones = getCommonTimezones();

  const locationPresets = [
    { name: 'Amsterdam', lat: 52.3676, lng: 4.9041, tz: 'Europe/Amsterdam' },
    { name: 'London', lat: 51.5074, lng: -0.1278, tz: 'Europe/London' },
    { name: 'New York', lat: 40.7128, lng: -74.0060, tz: 'America/New_York' },
    { name: 'Los Angeles', lat: 34.0522, lng: -118.2437, tz: 'America/Los_Angeles' },
    { name: 'Tokyo', lat: 35.6762, lng: 139.6503, tz: 'Asia/Tokyo' },
    { name: 'Sydney', lat: -33.8688, lng: 151.2093, tz: 'Australia/Sydney' },
  ];

  const handleLocationPreset = (preset: typeof locationPresets[0]) => {
    updateLocation({
      latitude: preset.lat,
      longitude: preset.lng,
      timezone: preset.tz,
    });
  };

  return (
    <div className="space-y-6">
      {/* Location Configuration */}
      <Card>
        <CardHeader>
          <CardTitle
            className="flex items-center justify-between cursor-pointer select-none"
            onClick={() => setIsLocationExpanded(!isLocationExpanded)}
          >
            <div className="flex items-center gap-2">
              Location
              {isLocationExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleUseCurrentLocation();
              }}
              disabled={loading}
              className="flex items-center gap-2"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <MapPin className="h-4 w-4" />
              )}
              {loading ? 'Getting Location...' : 'Use Current Location'}
            </Button>
          </CardTitle>
        </CardHeader>
        {isLocationExpanded && (
        <CardContent className="space-y-4">
          {/* Geolocation Error Display */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearError}
                className="ml-auto h-auto p-1 text-destructive hover:text-destructive/80"
              >
                ×
              </Button>
            </div>
          )}

          {/* Success Message */}
          {latitude !== null && longitude !== null && !error && (
            <div className="flex items-center gap-2 p-3 bg-green-50 text-green-700 rounded-lg text-sm">
              <MapPin className="h-4 w-4 flex-shrink-0" />
              <span>Location updated successfully!</span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1 text-sm font-medium mb-1">
                Latitude
                <Tooltip content="Geographic latitude in degrees. Positive values are North, negative values are South. Affects sun path calculations throughout the year.">
                  <HelpCircle className="h-3 w-3 text-muted-foreground" />
                </Tooltip>
              </label>
              <input
                type="number"
                value={config.location.latitude}
                onChange={(e) => updateLocation({ latitude: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 border rounded-md"
                step="0.0001"
                min="-90"
                max="90"
              />
            </div>
            <div>
              <label className="flex items-center gap-1 text-sm font-medium mb-1">
                Longitude
                <Tooltip content="Geographic longitude in degrees. Positive values are East, negative values are West. Used for timezone calculations and precise sun positioning.">
                  <HelpCircle className="h-3 w-3 text-muted-foreground" />
                </Tooltip>
              </label>
              <input
                type="number"
                value={config.location.longitude}
                onChange={(e) => updateLocation({ longitude: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 border rounded-md"
                step="0.0001"
                min="-180"
                max="180"
              />
            </div>
          </div>
          <div>
            <label className="flex items-center gap-1 text-sm font-medium mb-1">
              Elevation (m)
              <Tooltip content="Height above sea level in meters. Higher elevations can affect atmospheric refraction and sun angle calculations, though the effect is minimal for most applications.">
                <HelpCircle className="h-3 w-3 text-muted-foreground" />
              </Tooltip>
            </label>
            <input
              type="number"
              value={config.location.elevation}
              onChange={(e) => updateLocation({ elevation: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 border rounded-md"
              min="0"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="flex items-center gap-1 text-sm font-medium">
                Timezone
                <Tooltip content="Local timezone for accurate time-based sun position calculations. Used when calculating sun position from date/time instead of manual positioning.">
                  <HelpCircle className="h-3 w-3 text-muted-foreground" />
                </Tooltip>
              </label>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDetectTimezone}
                className="flex items-center gap-2 h-7 px-2 text-xs"
              >
                <Clock className="h-3 w-3" />
                Auto-detect
              </Button>
            </div>
            <select
              value={config.location.timezone}
              onChange={(e) => updateLocation({ timezone: e.target.value })}
              className="w-full px-3 py-2 border rounded-md"
            >
              {commonTimezones.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
              {/* Show current value if it's not in the common list */}
              {!commonTimezones.find(tz => tz.value === config.location.timezone) && (
                <option value={config.location.timezone}>
                  {config.location.timezone}
                </option>
              )}
            </select>
          </div>

          {/* Location Presets */}
          <div>
            <label className="block text-sm font-medium mb-2">Quick Locations</label>
            <div className="grid grid-cols-2 gap-2">
              {locationPresets.map((preset) => (
                <Button
                  key={preset.name}
                  variant="outline"
                  size="sm"
                  onClick={() => handleLocationPreset(preset)}
                  className="text-xs"
                >
                  {preset.name}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
        )}
      </Card>

      {/* Window Configuration */}
      <Card>
        <CardHeader>
          <CardTitle
            className="flex items-center gap-2 cursor-pointer select-none"
            onClick={() => setIsWindowExpanded(!isWindowExpanded)}
          >
            Window
            {isWindowExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </CardTitle>
        </CardHeader>
        {isWindowExpanded && (
        <CardContent className="space-y-4">
          <div>
            <label className="flex items-center gap-1 text-sm font-medium mb-2">
              Azimuth: {config.window.azimuth}°
              <Tooltip content="Direction the window faces in degrees. 0° = North, 90° = East, 180° = South, 270° = West. This determines when the sun will shine directly through the window.">
                <HelpCircle className="h-3 w-3 text-muted-foreground" />
              </Tooltip>
            </label>
            <Slider
              value={[config.window.azimuth]}
              onValueChange={(value) => updateWindow({ azimuth: value[0] })}
              max={359}
              min={0}
              step={1}
              className="w-full"
            />
          </div>
          <div>
            <label className="flex items-center gap-1 text-sm font-medium mb-1">
              Height (m)
              <Tooltip content="Physical height of the window in meters. Used to calculate how much blind coverage is needed to block sunlight at different angles.">
                <HelpCircle className="h-3 w-3 text-muted-foreground" />
              </Tooltip>
            </label>
            <input
              type="number"
              value={config.window.height}
              onChange={(e) => updateWindow({ height: parseFloat(e.target.value) || 2.0 })}
              className="w-full px-3 py-2 border rounded-md"
              min="0.1"
              step="0.1"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1 text-sm font-medium mb-2">
                Left FOV: {config.window.field_of_view_left}°
                <Tooltip content="Left field of view in degrees. Defines how far left from the window's center direction the cover will respond to sunlight. Larger values mean the cover activates when sun is further to the left.">
                  <HelpCircle className="h-3 w-3 text-muted-foreground" />
                </Tooltip>
              </label>
              <Slider
                value={[config.window.field_of_view_left]}
                onValueChange={(value) => updateWindow({ field_of_view_left: value[0] })}
                max={90}
                min={0}
                step={1}
                className="w-full"
              />
            </div>
            <div>
              <label className="flex items-center gap-1 text-sm font-medium mb-2">
                Right FOV: {config.window.field_of_view_right}°
                <Tooltip content="Right field of view in degrees. Defines how far right from the window's center direction the cover will respond to sunlight. Larger values mean the cover activates when sun is further to the right.">
                  <HelpCircle className="h-3 w-3 text-muted-foreground" />
                </Tooltip>
              </label>
              <Slider
                value={[config.window.field_of_view_right]}
                onValueChange={(value) => updateWindow({ field_of_view_right: value[0] })}
                max={90}
                min={0}
                step={1}
                className="w-full"
              />
            </div>
          </div>
        </CardContent>
        )}
      </Card>

      {/* Cover Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Cover</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="flex items-center gap-1 text-sm font-medium mb-1">
              Cover Type
              <Tooltip content="Type of window covering. Vertical Blind: moves up/down, Awning: extends horizontally outward, Tilt Blind: adjusts slat angle. Different types use different calculation algorithms.">
                <HelpCircle className="h-3 w-3 text-muted-foreground" />
              </Tooltip>
            </label>
            <select
              value={config.cover.cover_type}
              onChange={(e) => updateCover({ cover_type: e.target.value as CoverType })}
              className="w-full px-3 py-2 border rounded-md"
            >
              <option value={CoverType.BLIND}>Vertical Blind</option>
              <option value={CoverType.AWNING}>Awning</option>
              <option value={CoverType.TILT}>Tilt Blind</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1 text-sm font-medium mb-2">
                Min Position: {config.cover.min_position}%
                <Tooltip content="Minimum cover position as a percentage. The cover will never close less than this amount, even when no sun protection is needed. Useful for privacy or partial light blocking.">
                  <HelpCircle className="h-3 w-3 text-muted-foreground" />
                </Tooltip>
              </label>
              <Slider
                value={[config.cover.min_position]}
                onValueChange={(value) => updateCover({ min_position: value[0] })}
                max={100}
                min={0}
                step={1}
                className="w-full"
              />
            </div>
            <div>
              <label className="flex items-center gap-1 text-sm font-medium mb-2">
                Max Position: {config.cover.max_position}%
                <Tooltip content="Maximum cover position as a percentage. The cover will never extend beyond this point, even for maximum sun protection. Useful to prevent full room darkening.">
                  <HelpCircle className="h-3 w-3 text-muted-foreground" />
                </Tooltip>
              </label>
              <Slider
                value={[config.cover.max_position]}
                onValueChange={(value) => updateCover({ max_position: value[0] })}
                max={100}
                min={0}
                step={1}
                className="w-full"
              />
            </div>
          </div>

          {/* Cover-specific parameters */}
          {config.cover.cover_type === CoverType.BLIND && (
            <div>
              <label className="flex items-center gap-1 text-sm font-medium mb-1">
                Distance from Window (m)
                <Tooltip content="Distance between the window and the blind in meters. Larger distances require the blind to extend further down to block angled sunlight. Affects the geometric shadow calculation.">
                  <HelpCircle className="h-3 w-3 text-muted-foreground" />
                </Tooltip>
              </label>
              <input
                type="number"
                value={config.cover.distance || 0.5}
                onChange={(e) => updateCover({ distance: parseFloat(e.target.value) || 0.5 })}
                className="w-full px-3 py-2 border rounded-md"
                min="0.1"
                step="0.1"
              />
            </div>
          )}

          {config.cover.cover_type === CoverType.AWNING && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-1 text-sm font-medium mb-1">
                  Awning Angle (°)
                  <Tooltip content="Downward angle of the awning in degrees. 0° = horizontal, positive values angle downward. Affects how the awning blocks sunlight at different elevations.">
                    <HelpCircle className="h-3 w-3 text-muted-foreground" />
                  </Tooltip>
                </label>
                <input
                  type="number"
                  value={config.cover.awning_angle || 0}
                  onChange={(e) => updateCover({ awning_angle: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border rounded-md"
                  min="-45"
                  max="45"
                  step="1"
                />
              </div>
              <div>
                <label className="flex items-center gap-1 text-sm font-medium mb-1">
                  Max Length (m)
                  <Tooltip content="Maximum extension length of the awning in meters. The awning will extend up to this distance to provide optimal sun protection based on sun angle.">
                    <HelpCircle className="h-3 w-3 text-muted-foreground" />
                  </Tooltip>
                </label>
                <input
                  type="number"
                  value={config.cover.awning_length || 2.0}
                  onChange={(e) => updateCover({ awning_length: parseFloat(e.target.value) || 2.0 })}
                  className="w-full px-3 py-2 border rounded-md"
                  min="0.1"
                  step="0.1"
                />
              </div>
            </div>
          )}

          {config.cover.cover_type === CoverType.TILT && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-1 text-sm font-medium mb-1">
                  Slat Distance (m)
                  <Tooltip content="Vertical spacing between horizontal slats in meters. Larger spacing allows more light through but may require steeper angles to block direct sunlight.">
                    <HelpCircle className="h-3 w-3 text-muted-foreground" />
                  </Tooltip>
                </label>
                <input
                  type="number"
                  value={config.cover.slat_distance || 0.05}
                  onChange={(e) => updateCover({ slat_distance: parseFloat(e.target.value) || 0.05 })}
                  className="w-full px-3 py-2 border rounded-md"
                  min="0.001"
                  step="0.001"
                />
              </div>
              <div>
                <label className="flex items-center gap-1 text-sm font-medium mb-1">
                  Slat Depth (m)
                  <Tooltip content="Physical depth/thickness of each slat in meters. Deeper slats provide better light blocking but may require steeper tilt angles to maintain visibility.">
                    <HelpCircle className="h-3 w-3 text-muted-foreground" />
                  </Tooltip>
                </label>
                <input
                  type="number"
                  value={config.cover.slat_depth || 0.025}
                  onChange={(e) => updateCover({ slat_depth: parseFloat(e.target.value) || 0.025 })}
                  className="w-full px-3 py-2 border rounded-md"
                  min="0.001"
                  step="0.001"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Climate Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Climate Mode</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="climate-enabled"
              checked={config.climate.enabled}
              onChange={(e) => updateClimate({ enabled: e.target.checked })}
              className="rounded"
            />
            <label htmlFor="climate-enabled" className="flex items-center gap-1 text-sm font-medium">
              Enable Climate Mode
              <Tooltip content="When enabled, cover position will consider indoor and outdoor temperatures to balance sun protection with heating/cooling needs. Helps optimize energy efficiency.">
                <HelpCircle className="h-3 w-3 text-muted-foreground" />
              </Tooltip>
            </label>
          </div>

          {config.climate.enabled && (
            <>
              <div>
                <label className="flex items-center gap-1 text-sm font-medium mb-1">
                  Target Temperature (°C)
                  <Tooltip content="Desired indoor temperature in Celsius. The system will adjust cover position to help maintain this temperature by blocking summer heat or allowing winter solar gain.">
                    <HelpCircle className="h-3 w-3 text-muted-foreground" />
                  </Tooltip>
                </label>
                <input
                  type="number"
                  value={config.climate.target_temperature}
                  onChange={(e) => updateClimate({ target_temperature: parseFloat(e.target.value) || 21 })}
                  className="w-full px-3 py-2 border rounded-md"
                  step="0.5"
                />
              </div>
              <div>
                <label className="flex items-center gap-1 text-sm font-medium mb-1">
                  Temperature Tolerance (°C)
                  <Tooltip content="Acceptable temperature range around the target. Larger tolerance values result in less frequent cover adjustments for temperature control.">
                    <HelpCircle className="h-3 w-3 text-muted-foreground" />
                  </Tooltip>
                </label>
                <input
                  type="number"
                  value={config.climate.temperature_tolerance}
                  onChange={(e) => updateClimate({ temperature_tolerance: parseFloat(e.target.value) || 2 })}
                  className="w-full px-3 py-2 border rounded-md"
                  min="0.1"
                  step="0.1"
                />
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="presence-enabled"
                  checked={config.climate.presence_enabled}
                  onChange={(e) => updateClimate({ presence_enabled: e.target.checked })}
                  className="rounded"
                />
                <label htmlFor="presence-enabled" className="flex items-center gap-1 text-sm font-medium">
                  Consider Presence
                  <Tooltip content="When enabled, the system will only optimize for temperature comfort when people are present. Useful for saving energy when rooms are unoccupied.">
                    <HelpCircle className="h-3 w-3 text-muted-foreground" />
                  </Tooltip>
                </label>
              </div>
              {config.climate.presence_enabled && (
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="is-present"
                    checked={config.climate.is_present}
                    onChange={(e) => updateClimate({ is_present: e.target.checked })}
                    className="rounded"
                  />
                  <label htmlFor="is-present" className="flex items-center gap-1 text-sm font-medium">
                    Currently Present
                    <Tooltip content="Indicates whether people are currently present in the room. When unchecked, climate optimization may be reduced or disabled to save energy.">
                      <HelpCircle className="h-3 w-3 text-muted-foreground" />
                    </Tooltip>
                  </label>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Button onClick={onSave} className="w-full">
        Save Configuration
      </Button>
    </div>
  );
};