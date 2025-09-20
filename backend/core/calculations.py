"""
Cover position calculations extracted and adapted from adaptive-cover
"""
import math
from typing import Optional, Tuple
from enum import Enum


class CoverType(Enum):
    BLIND = "blind"
    AWNING = "awning"
    TILT = "tilt"


def normalize_angle(angle: float) -> float:
    """Normalize angle to -180 to 180 range"""
    return ((angle + 180) % 360) - 180


def clip(value: float, min_val: float, max_val: float) -> float:
    """Clip value to min/max range"""
    return max(min_val, min(max_val, value))


def calculate_vertical_position(
    solar_azimuth: float,
    solar_elevation: float,
    window_azimuth: float,
    window_height: float,
    distance: float = 0.5
) -> float:
    """
    Calculate vertical blind position based on sun position

    Args:
        solar_azimuth: Sun's azimuth angle in degrees
        solar_elevation: Sun's elevation angle in degrees
        window_azimuth: Window's azimuth orientation in degrees
        window_height: Height of the window in meters
        distance: Distance from window to blind in meters

    Returns:
        Blind position as percentage (0-100)
    """
    if solar_elevation <= 0:
        return 0.0

    # Calculate gamma (surface solar azimuth)
    gamma = normalize_angle(window_azimuth - solar_azimuth)

    # Check if sun is in front of window (within ±90 degrees)
    if abs(gamma) > 90:
        return 0.0

    try:
        # Calculate blind height needed to block direct sunlight
        gamma_rad = math.radians(gamma)
        elevation_rad = math.radians(solar_elevation)

        blind_height = clip(
            (distance / math.cos(gamma_rad)) * math.tan(elevation_rad),
            0,
            window_height
        )

        # Convert to percentage
        position = (blind_height / window_height) * 100
        return clip(position, 0, 100)

    except (ZeroDivisionError, ValueError):
        return 0.0


def calculate_horizontal_position(
    solar_azimuth: float,
    solar_elevation: float,
    window_azimuth: float,
    window_height: float,
    awning_angle: float = 0.0,
    awning_length: float = 2.0
) -> float:
    """
    Calculate horizontal awning position based on sun position

    Args:
        solar_azimuth: Sun's azimuth angle in degrees
        solar_elevation: Sun's elevation angle in degrees
        window_azimuth: Window's azimuth orientation in degrees
        window_height: Height of the window in meters
        awning_angle: Angle of the awning in degrees
        awning_length: Maximum length of the awning in meters

    Returns:
        Awning position as percentage (0-100)
    """
    if solar_elevation <= 0:
        return 0.0

    # Calculate gamma (surface solar azimuth)
    gamma = normalize_angle(window_azimuth - solar_azimuth)

    # Check if sun is in front of window
    if abs(gamma) > 90:
        return 0.0

    try:
        gamma_rad = math.radians(gamma)
        elevation_rad = math.radians(solar_elevation)
        awning_angle_rad = math.radians(awning_angle)

        # Complex calculation for awning positioning
        if awning_angle == 0:
            # Horizontal awning
            required_length = window_height / math.tan(elevation_rad)
        else:
            # Angled awning
            tan_beta = math.tan(elevation_rad) / math.cos(gamma_rad)
            beta_rad = math.atan(tan_beta)

            cos_awning = math.cos(awning_angle_rad)
            sin_awning = math.sin(awning_angle_rad)

            numerator = window_height
            denominator = (math.tan(beta_rad) * cos_awning) + sin_awning

            required_length = numerator / denominator if denominator != 0 else 0

        # Convert to percentage
        position = (required_length / awning_length) * 100
        return clip(position, 0, 100)

    except (ZeroDivisionError, ValueError):
        return 0.0


def calculate_tilt_position(
    solar_azimuth: float,
    solar_elevation: float,
    window_azimuth: float,
    slat_distance: float = 0.05,
    slat_depth: float = 0.025
) -> float:
    """
    Calculate tilt blind position based on sun position

    Args:
        solar_azimuth: Sun's azimuth angle in degrees
        solar_elevation: Sun's elevation angle in degrees
        window_azimuth: Window's azimuth orientation in degrees
        slat_distance: Distance between slats in meters
        slat_depth: Depth of each slat in meters

    Returns:
        Tilt angle as percentage (0-100)
    """
    if solar_elevation <= 0:
        return 0.0

    # Calculate gamma and beta
    gamma = normalize_angle(window_azimuth - solar_azimuth)

    if abs(gamma) > 90:
        return 0.0

    try:
        gamma_rad = math.radians(gamma)
        elevation_rad = math.radians(solar_elevation)

        # Calculate beta angle
        tan_beta = math.tan(elevation_rad) / math.cos(gamma_rad)
        beta_rad = math.atan(tan_beta)

        # Calculate optimal slat angle
        distance_ratio = slat_distance / slat_depth
        tan_beta_sq = tan_beta ** 2
        sqrt_term = math.sqrt(tan_beta_sq - (distance_ratio ** 2) + 1)

        slat_angle_rad = 2 * math.atan(
            (tan_beta + sqrt_term) / (1 + distance_ratio)
        )

        slat_angle_deg = math.degrees(slat_angle_rad)

        # Convert to percentage (0-90 degrees maps to 0-100%)
        position = clip(slat_angle_deg / 90 * 100, 0, 100)
        return position

    except (ZeroDivisionError, ValueError):
        return 0.0


def calculate_cover_position(
    cover_type: CoverType,
    solar_azimuth: float,
    solar_elevation: float,
    window_azimuth: float,
    field_of_view_left: float = 45.0,
    field_of_view_right: float = 45.0,
    **kwargs
) -> float:
    """
    Calculate cover position based on cover type and sun position

    Args:
        cover_type: Type of cover (BLIND, AWNING, TILT)
        solar_azimuth: Sun's azimuth angle in degrees
        solar_elevation: Sun's elevation angle in degrees
        window_azimuth: Window's azimuth orientation in degrees
        field_of_view_left: Left field of view in degrees
        field_of_view_right: Right field of view in degrees
        **kwargs: Additional parameters specific to cover type

    Returns:
        Cover position as percentage (0-100)
    """
    # Check if sun is within field of view
    gamma = normalize_angle(window_azimuth - solar_azimuth)

    if gamma < -field_of_view_left or gamma > field_of_view_right:
        return 0.0

    if cover_type == CoverType.BLIND:
        return calculate_vertical_position(
            solar_azimuth,
            solar_elevation,
            window_azimuth,
            kwargs.get('window_height', 2.0),
            kwargs.get('distance', 0.5)
        )
    elif cover_type == CoverType.AWNING:
        return calculate_horizontal_position(
            solar_azimuth,
            solar_elevation,
            window_azimuth,
            kwargs.get('window_height', 2.0),
            kwargs.get('awning_angle', 0.0),
            kwargs.get('awning_length', 2.0)
        )
    elif cover_type == CoverType.TILT:
        return calculate_tilt_position(
            solar_azimuth,
            solar_elevation,
            window_azimuth,
            kwargs.get('slat_distance', 0.05),
            kwargs.get('slat_depth', 0.025)
        )
    else:
        return 0.0