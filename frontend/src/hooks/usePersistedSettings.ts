import { useLocalStorage, StorageKeys, LocationSettings, WindowSettings, CoverSettings, ClimateSettings, SunPositionSettings } from './useLocalStorage';
import { SimulatorConfig, SunPosition } from '../types';

/**
 * Hook for managing persisted simulator settings
 */
export const usePersistedSettings = () => {
  const [locationSettings, setLocationSettings] = useLocalStorage<LocationSettings | null>(StorageKeys.LOCATION, null);
  const [windowSettings, setWindowSettings] = useLocalStorage<WindowSettings | null>(StorageKeys.WINDOW, null);
  const [coverSettings, setCoverSettings] = useLocalStorage<CoverSettings | null>(StorageKeys.COVER, null);
  const [climateSettings, setClimateSettings] = useLocalStorage<ClimateSettings | null>(StorageKeys.CLIMATE, null);
  const [lastSunPosition, setLastSunPosition] = useLocalStorage<SunPositionSettings | null>(StorageKeys.LAST_SUN_POSITION, null);

  /**
   * Save current configuration to localStorage
   */
  const saveConfig = (config: SimulatorConfig) => {
    try {
      setLocationSettings({
        latitude: config.location.latitude,
        longitude: config.location.longitude,
        elevation: config.location.elevation,
        timezone: config.location.timezone,
      });

      setWindowSettings({
        azimuth: config.window.azimuth,
        height: config.window.height,
        field_of_view_left: config.window.field_of_view_left,
        field_of_view_right: config.window.field_of_view_right,
      });

      setCoverSettings({
        cover_type: config.cover.cover_type,
        min_position: config.cover.min_position,
        max_position: config.cover.max_position,
        distance: config.cover.distance,
        awning_angle: config.cover.awning_angle,
        awning_length: config.cover.awning_length,
        slat_distance: config.cover.slat_distance,
        slat_depth: config.cover.slat_depth,
      });

      setClimateSettings({
        enabled: config.climate.enabled,
        target_temperature: config.climate.target_temperature,
        temperature_tolerance: config.climate.temperature_tolerance,
        presence_enabled: config.climate.presence_enabled,
        is_present: config.climate.is_present,
        outdoor_temperature: config.climate.outdoor_temperature,
        indoor_temperature: config.climate.indoor_temperature,
      });

      console.log('Settings saved to localStorage');
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  /**
   * Save sun position to localStorage
   */
  const saveSunPosition = (sunPosition: SunPosition) => {
    try {
      setLastSunPosition({
        azimuth: sunPosition.azimuth,
        elevation: sunPosition.elevation,
        timestamp: sunPosition.timestamp,
      });
    } catch (error) {
      console.error('Error saving sun position:', error);
    }
  };

  /**
   * Apply saved settings to a config object
   */
  const applySavedSettings = (baseConfig: SimulatorConfig): SimulatorConfig => {
    const updatedConfig = { ...baseConfig };

    // Apply location settings
    if (locationSettings) {
      updatedConfig.location = {
        ...updatedConfig.location,
        ...locationSettings,
      };
    }

    // Apply window settings
    if (windowSettings) {
      updatedConfig.window = {
        ...updatedConfig.window,
        ...windowSettings,
      };
    }

    // Apply cover settings
    if (coverSettings) {
      updatedConfig.cover = {
        ...updatedConfig.cover,
        ...coverSettings,
      };
    }

    // Apply climate settings
    if (climateSettings) {
      updatedConfig.climate = {
        ...updatedConfig.climate,
        ...climateSettings,
      };
    }

    return updatedConfig;
  };

  /**
   * Get saved sun position
   */
  const getSavedSunPosition = (): SunPosition | null => {
    if (!lastSunPosition) return null;

    return {
      azimuth: lastSunPosition.azimuth,
      elevation: lastSunPosition.elevation,
      timestamp: lastSunPosition.timestamp,
    };
  };

  /**
   * Check if we have any saved settings
   */
  const hasSavedSettings = (): boolean => {
    return !!(locationSettings || windowSettings || coverSettings || climateSettings);
  };

  /**
   * Clear all saved settings
   */
  const clearAllSettings = () => {
    setLocationSettings(null);
    setWindowSettings(null);
    setCoverSettings(null);
    setClimateSettings(null);
    setLastSunPosition(null);
    console.log('All settings cleared from localStorage');
  };

  /**
   * Get a summary of what settings are saved
   */
  const getSavedSettingsSummary = () => {
    const summary = {
      location: !!locationSettings,
      window: !!windowSettings,
      cover: !!coverSettings,
      climate: !!climateSettings,
      sunPosition: !!lastSunPosition,
    };

    const savedCount = Object.values(summary).filter(Boolean).length;

    return {
      ...summary,
      totalSaved: savedCount,
      hasSavedSettings: savedCount > 0,
    };
  };

  return {
    // Settings data
    locationSettings,
    windowSettings,
    coverSettings,
    climateSettings,
    lastSunPosition,

    // Actions
    saveConfig,
    saveSunPosition,
    applySavedSettings,
    getSavedSunPosition,
    hasSavedSettings,
    clearAllSettings,
    getSavedSettingsSummary,

    // Individual setters (for manual control)
    setLocationSettings,
    setWindowSettings,
    setCoverSettings,
    setClimateSettings,
    setLastSunPosition,
  };
};