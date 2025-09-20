# Testing the Adaptive Cover Simulator

## Quick Start

1. **Start the application:**
   ```bash
   ./start.sh
   ```

2. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000

## API Testing

### Health Check
```bash
curl http://localhost:8000/
```

### Get Configuration
```bash
curl http://localhost:8000/api/config
```

### Get Current Sun Position
```bash
curl http://localhost:8000/api/sun-position
```

### Get Cover State
```bash
curl http://localhost:8000/api/cover-state
```

### Update Sun Position Manually
```bash
curl -X POST http://localhost:8000/api/sun-position \
  -H "Content-Type: application/json" \
  -d '{"azimuth": 180, "elevation": 45, "timestamp": "2024-06-21T12:00:00Z"}'
```

### Update Sun Position by Time
```bash
curl -X POST http://localhost:8000/api/sun-position/time \
  -H "Content-Type: application/json" \
  -d '{"timestamp": "2024-06-21T12:00:00Z"}'
```

## Test Scenarios

### Scenario 1: South-facing window at noon
- Window azimuth: 180° (South)
- Sun position: Azimuth 180°, Elevation 60°
- Expected: High cover position to block direct sunlight

### Scenario 2: Window with limited field of view
- Window azimuth: 180°
- Field of view: ±30°
- Sun azimuth: 240° (outside FOV)
- Expected: Cover position 0% (sun not affecting window)

### Scenario 3: Different cover types
- **Vertical Blind**: Position calculated based on sun penetration depth
- **Awning**: Extension calculated based on sun angle and awning geometry
- **Tilt Blind**: Slat angle calculated to block direct sunlight

### Scenario 4: Climate mode
- Enable climate mode
- Set target temperature and presence
- Cover should consider environmental factors in addition to sun position

## Frontend Testing

### Browser Permissions
When testing geolocation features:
1. **Allow location access** when prompted by the browser
2. **For local development (localhost):** Most browsers allow geolocation
3. **Error handling:** Test with location blocked to see error messages
4. **Accuracy:** Location accuracy depends on your device and environment

### Configuration Panel
1. **Location Settings:**
   - Use "Use Current Location" button to auto-detect coordinates
   - Try "Auto-detect" timezone button
   - Test location presets (Amsterdam, London, New York, etc.)
   - Manually adjust coordinates and observe sun position updates
2. **Window Configuration:**
   - Modify window azimuth and field of view
   - Adjust window height
3. **Cover Settings:**
   - Switch between cover types and adjust parameters
   - Test min/max position limits
4. **Climate Mode:**
   - Enable climate mode and test different scenarios

### Sun Position Control
1. Use manual mode to set specific sun positions
2. Use time-based mode to simulate different times/dates
3. Test quick presets (Morning East, Noon South, etc.)

### Visualization
1. Observe sun position on the polar plot
2. Verify field of view visualization
3. Check cover position updates in real-time

## Expected Behavior

### Sun Below Horizon (Night)
- Cover position should be 0% regardless of azimuth
- Visualization should show inactive state

### Sun Within Field of View
- Cover position calculated based on sun elevation and cover type
- Visualization should highlight active sun tracking

### Sun Outside Field of View
- Cover position should be 0%
- Sun position still shown but marked as inactive

### Configuration Changes
- Real-time updates through WebSocket
- All connected clients should see changes immediately
- Cover position recalculated instantly