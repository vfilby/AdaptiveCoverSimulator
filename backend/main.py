"""
FastAPI backend for Adaptive Cover Simulator
"""
import logging
from datetime import datetime, timezone
from typing import Dict, Any

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import ValidationError

from models.config import SimulatorConfig, SunPosition, CoverState, CoverType
from core.sun_position import SunPositionCalculator
from core.calculations import calculate_cover_position, CoverType as CalcCoverType
from websocket.manager import manager

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Adaptive Cover Simulator", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global state
current_config: SimulatorConfig = None
sun_calculator: SunPositionCalculator = None
current_sun_position: SunPosition = None


def initialize_default_config():
    """Initialize with default configuration"""
    global current_config, sun_calculator, current_sun_position

    from models.config import LocationConfig, WindowConfig, CoverConfig, ClimateConfig

    current_config = SimulatorConfig(
        location=LocationConfig(
            latitude=52.3676,  # Amsterdam
            longitude=4.9041,
            elevation=0,
            timezone="Europe/Amsterdam"
        ),
        window=WindowConfig(
            azimuth=180,  # South-facing
            height=2.0,
            field_of_view_left=45.0,
            field_of_view_right=45.0
        ),
        cover=CoverConfig(
            cover_type=CoverType.BLIND,
            min_position=0,
            max_position=100,
            distance=0.5
        ),
        climate=ClimateConfig()
    )

    sun_calculator = SunPositionCalculator(
        latitude=current_config.location.latitude,
        longitude=current_config.location.longitude,
        elevation=current_config.location.elevation,
        timezone=current_config.location.timezone
    )

    # Initialize with current time
    now = datetime.now(timezone.utc)
    azimuth, elevation = sun_calculator.get_sun_position(now)
    current_sun_position = SunPosition(
        azimuth=azimuth,
        elevation=elevation,
        timestamp=now.isoformat()
    )


@app.on_event("startup")
async def startup_event():
    """Initialize the application"""
    initialize_default_config()
    logger.info("Adaptive Cover Simulator started")


@app.get("/")
async def root():
    """Health check endpoint"""
    return {"message": "Adaptive Cover Simulator API", "status": "running"}


@app.get("/api/config")
async def get_config():
    """Get current configuration"""
    if current_config is None:
        raise HTTPException(status_code=500, detail="Configuration not initialized")
    return current_config


@app.post("/api/config")
async def update_config(config: SimulatorConfig):
    """Update configuration"""
    global current_config, sun_calculator

    try:
        logger.info(f"CONFIG UPDATE - Received location: lat={config.location.latitude}, lon={config.location.longitude}, tz={config.location.timezone}")
        logger.info(f"CONFIG UPDATE - Received window azimuth: {config.window.azimuth}°")

        current_config = config

        # Update sun calculator if location changed
        sun_calculator = SunPositionCalculator(
            latitude=config.location.latitude,
            longitude=config.location.longitude,
            elevation=config.location.elevation,
            timezone=config.location.timezone
        )

        logger.info(f"CONFIG UPDATE - Set global current_config location: lat={current_config.location.latitude}, lon={current_config.location.longitude}")
        logger.info(f"CONFIG UPDATE - Set global current_config.window.azimuth: {current_config.window.azimuth}°")

        # Broadcast configuration update
        await manager.broadcast_config_update(config.model_dump())

        # Recalculate cover position with new config
        cover_state = calculate_current_cover_state()
        await manager.broadcast_cover_state_update(cover_state.model_dump())

        return {"status": "success", "message": "Configuration updated"}

    except Exception as e:
        logger.error(f"Error updating configuration: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/sun-position")
async def get_sun_position():
    """Get current sun position"""
    if current_sun_position is None:
        raise HTTPException(status_code=500, detail="Sun position not initialized")
    return current_sun_position


@app.post("/api/sun-position")
async def update_sun_position(sun_position: SunPosition):
    """Update sun position manually"""
    global current_sun_position

    try:
        current_sun_position = sun_position

        # Broadcast sun position update
        await manager.broadcast_sun_position_update(sun_position.model_dump())

        # Recalculate cover position
        cover_state = calculate_current_cover_state()
        await manager.broadcast_cover_state_update(cover_state.model_dump())

        return {"status": "success", "message": "Sun position updated"}

    except Exception as e:
        logger.error(f"Error updating sun position: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/sun-position/time")
async def update_sun_position_by_time(request: Dict[str, Any]):
    """Update sun position based on datetime"""
    global current_sun_position

    try:
        timestamp_str = request.get("timestamp")
        if not timestamp_str:
            raise ValueError("Timestamp is required")

        dt = datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
        azimuth, elevation = sun_calculator.get_sun_position(dt)

        current_sun_position = SunPosition(
            azimuth=azimuth,
            elevation=elevation,
            timestamp=dt.isoformat()
        )

        # Broadcast updates
        await manager.broadcast_sun_position_update(current_sun_position.model_dump())

        # Recalculate cover position
        cover_state = calculate_current_cover_state()
        await manager.broadcast_cover_state_update(cover_state.model_dump())

        return {"status": "success", "sun_position": current_sun_position}

    except Exception as e:
        logger.error(f"Error updating sun position by time: {e}")
        raise HTTPException(status_code=400, detail=str(e))


def calculate_current_cover_state() -> CoverState:
    """Calculate current cover state based on configuration and sun position"""
    if not current_config or not current_sun_position:
        raise ValueError("Configuration or sun position not initialized")

    # Map CoverType to CalcCoverType
    cover_type_map = {
        CoverType.BLIND: CalcCoverType.BLIND,
        CoverType.AWNING: CalcCoverType.AWNING,
        CoverType.TILT: CalcCoverType.TILT
    }

    calc_cover_type = cover_type_map[current_config.cover.cover_type]

    # Prepare kwargs for calculation
    kwargs = {
        'window_height': current_config.window.height,
    }

    if calc_cover_type == CalcCoverType.BLIND:
        kwargs['distance'] = current_config.cover.distance or 0.5
    elif calc_cover_type == CalcCoverType.AWNING:
        kwargs['awning_angle'] = current_config.cover.awning_angle or 0.0
        kwargs['awning_length'] = current_config.cover.awning_length or 2.0
    elif calc_cover_type == CalcCoverType.TILT:
        kwargs['slat_distance'] = current_config.cover.slat_distance or 0.05
        kwargs['slat_depth'] = current_config.cover.slat_depth or 0.025

    # Debug logging
    logger.info(f"Cover calculation - Window azimuth: {current_config.window.azimuth}°, Sun azimuth: {current_sun_position.azimuth}°, Sun elevation: {current_sun_position.elevation}°")

    # Calculate position
    position = calculate_cover_position(
        cover_type=calc_cover_type,
        solar_azimuth=current_sun_position.azimuth,
        solar_elevation=current_sun_position.elevation,
        window_azimuth=current_config.window.azimuth,
        field_of_view_left=current_config.window.field_of_view_left,
        field_of_view_right=current_config.window.field_of_view_right,
        **kwargs
    )

    logger.info(f"Calculated cover position: {position}%")

    # Apply min/max constraints
    position = max(current_config.cover.min_position,
                  min(current_config.cover.max_position, position))

    return CoverState(
        position=position,
        sun_position=current_sun_position,
        config=current_config,
        calculated_at=datetime.now(timezone.utc).isoformat()
    )


@app.get("/api/cover-state")
async def get_cover_state():
    """Get current cover state"""
    try:
        cover_state = calculate_current_cover_state()
        return cover_state
    except Exception as e:
        logger.error(f"Error calculating cover state: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/sun-times")
async def get_sun_times(request: Dict[str, Any]):
    """Get sunrise and sunset times for a specific date"""
    try:
        date_str = request.get("date")
        if not date_str:
            raise ValueError("Date is required")

        date = datetime.fromisoformat(date_str.replace('Z', '+00:00'))
        sunrise, sunset = sun_calculator.get_sunrise_sunset(date)

        result = {}
        if sunrise:
            result["sunrise"] = sunrise.isoformat()
        if sunset:
            result["sunset"] = sunset.isoformat()

        return result

    except Exception as e:
        logger.error(f"Error getting sun times: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time updates"""
    await manager.connect(websocket)

    try:
        # Send initial state
        if current_config:
            await manager.send_personal_message(
                {"type": "config_update", "data": current_config.model_dump()},
                websocket
            )

        if current_sun_position:
            await manager.send_personal_message(
                {"type": "sun_position_update", "data": current_sun_position.model_dump()},
                websocket
            )

        try:
            cover_state = calculate_current_cover_state()
            await manager.send_personal_message(
                {"type": "cover_state_update", "data": cover_state.model_dump()},
                websocket
            )
        except Exception as e:
            logger.error(f"Error sending initial cover state: {e}")

        # Keep connection alive
        while True:
            data = await websocket.receive_text()
            # Echo received data (can be used for ping/pong)
            await websocket.send_text(f"Echo: {data}")

    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        manager.disconnect(websocket)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)