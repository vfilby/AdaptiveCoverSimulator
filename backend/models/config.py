"""
Configuration models for the adaptive cover simulator
"""
from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum


class CoverType(str, Enum):
    BLIND = "blind"
    AWNING = "awning"
    TILT = "tilt"


class LocationConfig(BaseModel):
    """Geographic location configuration"""
    latitude: float = Field(..., ge=-90, le=90, description="Latitude in degrees")
    longitude: float = Field(..., ge=-180, le=180, description="Longitude in degrees")
    elevation: float = Field(default=0, ge=0, description="Elevation in meters")
    timezone: str = Field(default="UTC", description="Timezone identifier")


class WindowConfig(BaseModel):
    """Window configuration parameters"""
    azimuth: float = Field(..., ge=0, lt=360, description="Window azimuth in degrees")
    height: float = Field(default=2.0, gt=0, description="Window height in meters")
    field_of_view_left: float = Field(default=45.0, ge=0, le=90, description="Left field of view in degrees")
    field_of_view_right: float = Field(default=45.0, ge=0, le=90, description="Right field of view in degrees")


class CoverConfig(BaseModel):
    """Cover-specific configuration parameters"""
    cover_type: CoverType
    min_position: float = Field(default=0, ge=0, le=100, description="Minimum cover position %")
    max_position: float = Field(default=100, ge=0, le=100, description="Maximum cover position %")

    # Vertical blind specific
    distance: Optional[float] = Field(default=0.5, gt=0, description="Distance from window to blind in meters")

    # Awning specific
    awning_angle: Optional[float] = Field(default=0, ge=-45, le=45, description="Awning angle in degrees")
    awning_length: Optional[float] = Field(default=2.0, gt=0, description="Maximum awning length in meters")

    # Tilt blind specific
    slat_distance: Optional[float] = Field(default=0.05, gt=0, description="Distance between slats in meters")
    slat_depth: Optional[float] = Field(default=0.025, gt=0, description="Depth of each slat in meters")


class ClimateConfig(BaseModel):
    """Climate mode configuration"""
    enabled: bool = Field(default=False, description="Enable climate mode")
    target_temperature: float = Field(default=21.0, description="Target temperature in Celsius")
    temperature_tolerance: float = Field(default=2.0, gt=0, description="Temperature tolerance in Celsius")
    presence_enabled: bool = Field(default=False, description="Consider presence in calculations")
    is_present: bool = Field(default=True, description="Current presence status")
    outdoor_temperature: Optional[float] = Field(default=None, description="Outdoor temperature in Celsius")
    indoor_temperature: Optional[float] = Field(default=None, description="Indoor temperature in Celsius")


class SimulatorConfig(BaseModel):
    """Complete simulator configuration"""
    location: LocationConfig
    window: WindowConfig
    cover: CoverConfig
    climate: ClimateConfig = Field(default_factory=ClimateConfig)


class SunPosition(BaseModel):
    """Sun position data"""
    azimuth: float = Field(..., description="Sun azimuth in degrees")
    elevation: float = Field(..., description="Sun elevation in degrees")
    timestamp: str = Field(..., description="ISO timestamp")


class CoverState(BaseModel):
    """Current cover state"""
    position: float = Field(..., ge=0, le=100, description="Cover position percentage")
    sun_position: SunPosition
    config: SimulatorConfig
    calculated_at: str = Field(..., description="ISO timestamp when calculated")