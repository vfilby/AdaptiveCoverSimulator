"""
WebSocket connection manager for real-time updates
"""
import json
from typing import List, Dict, Any
from fastapi import WebSocket, WebSocketDisconnect
import logging

logger = logging.getLogger(__name__)


class ConnectionManager:
    """Manages WebSocket connections and broadcasting"""

    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        """Accept a new WebSocket connection"""
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"WebSocket connected. Total connections: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        """Remove a WebSocket connection"""
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        logger.info(f"WebSocket disconnected. Total connections: {len(self.active_connections)}")

    async def send_personal_message(self, message: Dict[str, Any], websocket: WebSocket):
        """Send a message to a specific WebSocket connection"""
        try:
            await websocket.send_text(json.dumps(message))
        except Exception as e:
            logger.error(f"Error sending personal message: {e}")
            self.disconnect(websocket)

    async def broadcast(self, message: Dict[str, Any]):
        """Broadcast a message to all connected WebSocket clients"""
        if not self.active_connections:
            return

        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_text(json.dumps(message))
            except Exception as e:
                logger.error(f"Error broadcasting to connection: {e}")
                disconnected.append(connection)

        # Remove disconnected clients
        for connection in disconnected:
            self.disconnect(connection)

    async def broadcast_config_update(self, config: Dict[str, Any]):
        """Broadcast configuration update to all clients"""
        message = {
            "type": "config_update",
            "data": config
        }
        await self.broadcast(message)

    async def broadcast_sun_position_update(self, sun_position: Dict[str, Any]):
        """Broadcast sun position update to all clients"""
        message = {
            "type": "sun_position_update",
            "data": sun_position
        }
        await self.broadcast(message)

    async def broadcast_cover_state_update(self, cover_state: Dict[str, Any]):
        """Broadcast cover state update to all clients"""
        message = {
            "type": "cover_state_update",
            "data": cover_state
        }
        await self.broadcast(message)

    async def broadcast_error(self, error_message: str):
        """Broadcast error message to all clients"""
        message = {
            "type": "error",
            "data": {"message": error_message}
        }
        await self.broadcast(message)


# Global connection manager instance
manager = ConnectionManager()