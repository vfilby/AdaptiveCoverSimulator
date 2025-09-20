export enum CoverType {
  BLIND = "blind",
  AWNING = "awning",
  TILT = "tilt",
}

export interface LocationConfig {
  latitude: number;
  longitude: number;
  elevation: number;
  timezone: string;
}

export interface WindowConfig {
  azimuth: number;
  height: number;
  field_of_view_left: number;
  field_of_view_right: number;
}

export interface CoverConfig {
  cover_type: CoverType;
  min_position: number;
  max_position: number;
  distance?: number;
  awning_angle?: number;
  awning_length?: number;
  slat_distance?: number;
  slat_depth?: number;
}

export interface ClimateConfig {
  enabled: boolean;
  target_temperature: number;
  temperature_tolerance: number;
  presence_enabled: boolean;
  is_present: boolean;
  outdoor_temperature?: number;
  indoor_temperature?: number;
}

export interface SimulatorConfig {
  location: LocationConfig;
  window: WindowConfig;
  cover: CoverConfig;
  climate: ClimateConfig;
}

export interface SunPosition {
  azimuth: number;
  elevation: number;
  timestamp: string;
}

export interface CoverState {
  position: number;
  sun_position: SunPosition;
  config: SimulatorConfig;
  calculated_at: string;
}

export interface WebSocketMessage {
  type: string;
  data: any;
}