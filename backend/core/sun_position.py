"""
Sun position calculations extracted from adaptive-cover
"""
from datetime import datetime, timedelta
from typing import List, Tuple, Optional
from astral import LocationInfo, Observer
from astral.sun import sun, azimuth, elevation


class SunPositionCalculator:
    """Calculate sun position based on geographic location and time"""

    def __init__(self, latitude: float, longitude: float, elevation: float = 0, timezone: str = "UTC"):
        self.latitude = latitude
        self.longitude = longitude
        self.elevation = elevation
        self.timezone = timezone
        self.location = LocationInfo(
            name="Simulator",
            region="",
            timezone=timezone,
            latitude=latitude,
            longitude=longitude
        )
        self.observer = Observer(latitude=latitude, longitude=longitude, elevation=elevation)

    def get_sun_position(self, dt: datetime) -> Tuple[float, float]:
        """
        Get sun azimuth and elevation for a specific datetime

        Returns:
            Tuple[float, float]: (azimuth, elevation) in degrees
        """
        try:
            sun_azimuth = azimuth(self.observer, dt)
            sun_elevation = elevation(self.observer, dt)
            return float(sun_azimuth), float(sun_elevation)
        except Exception:
            return 0.0, 0.0

    def get_sun_positions_for_day(self, date: datetime, interval_minutes: int = 5) -> List[Tuple[datetime, float, float]]:
        """
        Get sun positions for an entire day at specified intervals

        Args:
            date: Date for calculations
            interval_minutes: Interval between calculations in minutes

        Returns:
            List of (datetime, azimuth, elevation) tuples
        """
        positions = []
        start_time = date.replace(hour=0, minute=0, second=0, microsecond=0)
        end_time = start_time + timedelta(days=1)

        current_time = start_time
        while current_time < end_time:
            azimuth, elevation = self.get_sun_position(current_time)
            positions.append((current_time, azimuth, elevation))
            current_time += timedelta(minutes=interval_minutes)

        return positions

    def get_sunrise_sunset(self, date: datetime) -> Tuple[Optional[datetime], Optional[datetime]]:
        """
        Get sunrise and sunset times for a specific date

        Returns:
            Tuple[Optional[datetime], Optional[datetime]]: (sunrise, sunset)
        """
        try:
            sun_times = sun(self.observer, date=date.date())
            sunrise = sun_times['sunrise']
            sunset = sun_times['sunset']

            # Fix timezone issue: if sunset appears to be before sunrise,
            # it's likely the previous day's sunset. Get the correct sunset.
            if sunset < sunrise:
                # Get the next day's sunset
                next_day = date.date() + timedelta(days=1)
                next_sun_times = sun(self.observer, date=next_day)
                sunset = next_sun_times['sunset']

            return sunrise, sunset
        except Exception:
            return None, None

    def is_sun_up(self, dt: datetime) -> bool:
        """Check if sun is above horizon at given time"""
        _, elevation = self.get_sun_position(dt)
        return elevation > 0

    def get_solar_noon(self, date: datetime) -> Optional[datetime]:
        """Get solar noon time for a specific date"""
        try:
            sun_times = sun(self.observer, date=date.date())
            return sun_times['noon']
        except Exception:
            return None