/**
 * Get the user's current timezone
 */
export const getUserTimezone = (): string => {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
};

/**
 * Get a list of common timezones for dropdown
 */
export const getCommonTimezones = (): { value: string; label: string }[] => {
  return [
    { value: 'UTC', label: 'UTC' },
    { value: 'Europe/London', label: 'Europe/London' },
    { value: 'Europe/Paris', label: 'Europe/Paris' },
    { value: 'Europe/Berlin', label: 'Europe/Berlin' },
    { value: 'Europe/Amsterdam', label: 'Europe/Amsterdam' },
    { value: 'Europe/Rome', label: 'Europe/Rome' },
    { value: 'Europe/Madrid', label: 'Europe/Madrid' },
    { value: 'Europe/Stockholm', label: 'Europe/Stockholm' },
    { value: 'America/New_York', label: 'America/New_York (ET)' },
    { value: 'America/Chicago', label: 'America/Chicago (CT)' },
    { value: 'America/Denver', label: 'America/Denver (MT)' },
    { value: 'America/Los_Angeles', label: 'America/Los_Angeles (PT)' },
    { value: 'America/Toronto', label: 'America/Toronto' },
    { value: 'America/Sao_Paulo', label: 'America/Sao_Paulo' },
    { value: 'Asia/Tokyo', label: 'Asia/Tokyo' },
    { value: 'Asia/Shanghai', label: 'Asia/Shanghai' },
    { value: 'Asia/Kolkata', label: 'Asia/Kolkata' },
    { value: 'Asia/Dubai', label: 'Asia/Dubai' },
    { value: 'Australia/Sydney', label: 'Australia/Sydney' },
    { value: 'Australia/Melbourne', label: 'Australia/Melbourne' },
    { value: 'Pacific/Auckland', label: 'Pacific/Auckland' },
  ];
};

/**
 * Detect timezone based on coordinates (basic implementation)
 * In a real app, you might use a service like TimeZoneDB or Google Time Zone API
 */
export const detectTimezoneFromCoordinates = (lat: number, lng: number): string => {
  // This is a very basic implementation - for production use a proper timezone API
  const userTz = getUserTimezone();

  // If we can't determine from coordinates, return user's current timezone
  return userTz;
};