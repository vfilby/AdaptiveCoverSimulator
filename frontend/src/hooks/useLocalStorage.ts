import { useState, useEffect } from 'react';

/**
 * Custom hook for managing localStorage with JSON serialization
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  // Get value from localStorage or use initial value
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Update localStorage when state changes
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      // Allow value to be a function so we have the same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  };

  // Remove item from localStorage
  const removeValue = () => {
    try {
      window.localStorage.removeItem(key);
      setStoredValue(initialValue);
    } catch (error) {
      console.warn(`Error removing localStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue, removeValue] as const;
}

/**
 * Utility functions for managing simulator settings in localStorage
 */
export const StorageKeys = {
  LOCATION: 'adaptive-cover-sim-location',
  WINDOW: 'adaptive-cover-sim-window',
  COVER: 'adaptive-cover-sim-cover',
  CLIMATE: 'adaptive-cover-sim-climate',
  LAST_SUN_POSITION: 'adaptive-cover-sim-sun-position',
} as const;

export type LocationSettings = {
  latitude: number;
  longitude: number;
  elevation: number;
  timezone: string;
};

export type WindowSettings = {
  azimuth: number;
  height: number;
  field_of_view_left: number;
  field_of_view_right: number;
};

export type CoverSettings = {
  cover_type: string;
  min_position: number;
  max_position: number;
  distance?: number;
  awning_angle?: number;
  awning_length?: number;
  slat_distance?: number;
  slat_depth?: number;
};

export type ClimateSettings = {
  enabled: boolean;
  target_temperature: number;
  temperature_tolerance: number;
  presence_enabled: boolean;
  is_present: boolean;
  outdoor_temperature?: number;
  indoor_temperature?: number;
};

export type SunPositionSettings = {
  azimuth: number;
  elevation: number;
  timestamp: string;
};