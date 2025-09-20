import { SimulatorConfig, SunPosition, CoverState } from '../types';

const API_BASE_URL = '/api';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new ApiError(response.status, errorText || `HTTP ${response.status}`);
  }

  return response.json();
}

export const api = {
  // Configuration endpoints
  async getConfig(): Promise<SimulatorConfig> {
    return apiRequest<SimulatorConfig>('/config');
  },

  async updateConfig(config: SimulatorConfig): Promise<{ status: string; message: string }> {
    return apiRequest('/config', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  },

  // Sun position endpoints
  async getSunPosition(): Promise<SunPosition> {
    return apiRequest<SunPosition>('/sun-position');
  },

  async updateSunPosition(sunPosition: SunPosition): Promise<{ status: string; message: string }> {
    return apiRequest('/sun-position', {
      method: 'POST',
      body: JSON.stringify(sunPosition),
    });
  },

  async updateSunPositionByTime(timestamp: string): Promise<{ status: string; sun_position: SunPosition }> {
    return apiRequest('/sun-position/time', {
      method: 'POST',
      body: JSON.stringify({ timestamp }),
    });
  },

  // Cover state endpoint
  async getCoverState(): Promise<CoverState> {
    return apiRequest<CoverState>('/cover-state');
  },
};

export { ApiError };