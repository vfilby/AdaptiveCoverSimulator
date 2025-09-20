import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { SunPosition, CoverState, CoverType } from '../types';

interface SunPositionControlProps {
  sunPosition: SunPosition;
  onSunPositionChange: (position: SunPosition) => void;
  onTimeChange: (timestamp: string) => void;
  coverState: CoverState | null;
  isConnected: boolean;
}

export const SunPositionControl: React.FC<SunPositionControlProps> = ({
  sunPosition,
  onSunPositionChange,
  onTimeChange,
  coverState,
  isConnected,
}) => {
  const [isManualMode, setIsManualMode] = useState(false);
  const [selectedDate, setSelectedDate] = useState(() => {
    const date = new Date(sunPosition.timestamp);
    return date.toISOString().split('T')[0];
  });
  const [selectedTime, setSelectedTime] = useState(() => {
    const date = new Date(sunPosition.timestamp);
    return date.toTimeString().split(' ')[0].substring(0, 5);
  });

  // Day simulation state
  const [simulationProgress, setSimulationProgress] = useState(0);
  const [sunTimes, setSunTimes] = useState<{sunrise?: string, sunset?: string}>({});

  const handleManualPositionChange = (azimuth?: number, elevation?: number) => {
    const newPosition: SunPosition = {
      ...sunPosition,
      azimuth: azimuth !== undefined ? azimuth : sunPosition.azimuth,
      elevation: elevation !== undefined ? elevation : sunPosition.elevation,
      timestamp: new Date().toISOString(),
    };
    onSunPositionChange(newPosition);
  };

  const handleTimeChange = () => {
    const datetime = new Date(`${selectedDate}T${selectedTime}`);
    onTimeChange(datetime.toISOString());
  };

  const setCurrentTime = () => {
    const now = new Date();
    setSelectedDate(now.toISOString().split('T')[0]);
    setSelectedTime(now.toTimeString().split(' ')[0].substring(0, 5));
    onTimeChange(now.toISOString());
  };

  const fetchSunTimes = async (date: string) => {
    try {
      const response = await fetch('/api/sun-times', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ date: date + 'T00:00:00.000Z' }),
      });
      if (response.ok) {
        const times = await response.json();
        setSunTimes(times);
      }
    } catch (error) {
      console.error('Error fetching sun times:', error);
      setSunTimes({});
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getPositionDescription = (position: number, coverType: CoverType): string => {
    switch (coverType) {
      case CoverType.BLIND:
        return position > 0
          ? `${position.toFixed(1)}% down`
          : 'Fully open';
      case CoverType.AWNING:
        return position > 0
          ? `${position.toFixed(1)}% extended`
          : 'Fully retracted';
      case CoverType.TILT:
        return position > 0
          ? `${position.toFixed(1)}% tilted`
          : 'Fully open';
      default:
        return `${position.toFixed(1)}%`;
    }
  };

  const getPositionColor = (position: number): string => {
    if (position === 0) return 'text-green-600';
    if (position < 30) return 'text-yellow-600';
    if (position < 70) return 'text-orange-600';
    return 'text-red-600';
  };

  // Calculate current simulation date/time (0-24 hours)
  const getCurrentSimulationTime = (): Date => {
    const hoursInDay = simulationProgress * 24;
    const simulationDate = new Date(selectedDate);
    simulationDate.setHours(Math.floor(hoursInDay));
    simulationDate.setMinutes((hoursInDay % 1) * 60);
    simulationDate.setSeconds(0);
    simulationDate.setMilliseconds(0);
    return simulationDate;
  };

  const formatSimulationTime = (): string => {
    const simTime = getCurrentSimulationTime();

    // Use the configured timezone if available
    const timezone = coverState?.config?.location?.timezone || 'UTC';

    try {
      return simTime.toLocaleString('en-US', {
        timeZone: timezone,
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short'
      });
    } catch (error) {
      // Fallback if timezone is invalid
      return simTime.toLocaleString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };



  // Fetch sun times when date changes
  useEffect(() => {
    fetchSunTimes(selectedDate);
  }, [selectedDate]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sun Position Control</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Current Position Display */}
        <div className="grid grid-cols-2 gap-3 p-3 bg-muted rounded-lg">
          <div className="text-center">
            <div className="text-xs text-muted-foreground">Azimuth</div>
            <div className="text-xl font-bold">{sunPosition.azimuth.toFixed(1)}°</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-muted-foreground">Elevation</div>
            <div className="text-xl font-bold">{sunPosition.elevation.toFixed(1)}°</div>
          </div>
        </div>

        <div className="text-xs text-muted-foreground text-center">
          Updated: {formatTime(sunPosition.timestamp)}
        </div>

        {/* Mode Toggle */}
        <div className="flex space-x-2">
          <Button
            variant={!isManualMode ? "default" : "outline"}
            onClick={() => setIsManualMode(false)}
            className="flex-1"
          >
            Time-based
          </Button>
          <Button
            variant={isManualMode ? "default" : "outline"}
            onClick={() => setIsManualMode(true)}
            className="flex-1"
          >
            Manual
          </Button>
        </div>

        {/* Time-based Controls */}
        {!isManualMode && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium mb-1">Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-2 py-1 border rounded text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Time</label>
                <input
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full px-2 py-1 border rounded text-sm"
                />
              </div>
            </div>
            <div className="flex space-x-2">
              <Button
                onClick={handleTimeChange}
                size="sm"
                className="flex-1"
              >
                Update
              </Button>
              <Button
                onClick={setCurrentTime}
                variant="outline"
                size="sm"
              >
                Now
              </Button>
            </div>

            {/* Day Simulation Controls */}
            <div className="pt-3 border-t space-y-3">
              <div className="text-xs font-medium">Day Simulation</div>

              {/* Simulation Progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Progress: {(simulationProgress * 100).toFixed(0)}%</span>
                  <span>{(simulationProgress * 24).toFixed(1)}h</span>
                </div>
                <div className="text-center text-xs font-medium">
                  {formatSimulationTime()}
                </div>
                {sunTimes.sunrise && sunTimes.sunset && (
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>🌅 {new Date(sunTimes.sunrise).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    <span>🌇 {new Date(sunTimes.sunset).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                )}

                {/* Draggable Progress Bar */}
                <div className="space-y-1">
                  <Slider
                    value={[simulationProgress * 100]}
                    onValueChange={(value) => {
                      const newProgress = value[0] / 100;
                      setSimulationProgress(newProgress);
                      const simulationTime = getCurrentSimulationTime();
                      onTimeChange(simulationTime.toISOString());
                    }}
                    max={100}
                    min={0}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>00:00</span>
                    <span>24:00</span>
                  </div>
                </div>
              </div>

              <div className="text-xs text-muted-foreground text-center">
                Drag the slider to scrub through the selected date
              </div>
            </div>
          </div>
        )}

        {/* Manual Controls */}
        {isManualMode && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1">
                Azimuth: {sunPosition.azimuth.toFixed(1)}°
              </label>
              <Slider
                value={[sunPosition.azimuth]}
                onValueChange={(value) => handleManualPositionChange(value[0], undefined)}
                max={359}
                min={0}
                step={1}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Elevation: {sunPosition.elevation.toFixed(1)}°
              </label>
              <Slider
                value={[Math.max(-90, Math.min(90, sunPosition.elevation))]}
                onValueChange={(value) => handleManualPositionChange(undefined, value[0])}
                max={90}
                min={-90}
                step={1}
                className="w-full"
              />
            </div>
          </div>
        )}

        {/* Quick Presets */}
        <div className="space-y-2">
          <div className="text-xs font-medium">Quick Presets</div>
          <div className="grid grid-cols-2 gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleManualPositionChange(90, 45)}
              className="text-xs px-2 py-1 h-auto"
            >
              Morning
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleManualPositionChange(180, 60)}
              className="text-xs px-2 py-1 h-auto"
            >
              Noon
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleManualPositionChange(270, 30)}
              className="text-xs px-2 py-1 h-auto"
            >
              Evening
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleManualPositionChange(0, -10)}
              className="text-xs px-2 py-1 h-auto"
            >
              Night
            </Button>
          </div>
        </div>

        {/* Cover State Section */}
        <div className="pt-4 border-t space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium">Cover State</h4>
            <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
          </div>

          {coverState ? (
            <>
              {/* Position Display */}
              <div className="text-center">
                <div className={`text-2xl font-bold ${getPositionColor(coverState.position)}`}>
                  {coverState.position.toFixed(1)}%
                </div>
                <div className="text-xs text-muted-foreground">
                  {getPositionDescription(coverState.position, coverState.config.cover.cover_type)}
                </div>
              </div>

              {/* Visual Position Indicator */}
              <div className="relative">
                <div className="w-full h-3 bg-gray-200 rounded-lg overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${coverState.position}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>Open</span>
                  <span>Closed</span>
                </div>
              </div>

              {/* Cover Information */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="col-span-2 flex justify-between">
                  <span className="text-muted-foreground">Cover Type:</span>
                  <span className="font-medium capitalize">
                    {coverState.config.cover.cover_type.replace('_', ' ')}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Window:</span>
                  <span className="font-medium">{coverState.config.window.azimuth}°</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <span className={`font-medium ${coverState.sun_position.elevation > 0 ? 'text-yellow-600' : 'text-gray-600'}`}>
                    {coverState.sun_position.elevation > 0 ? 'Day' : 'Night'}
                  </span>
                </div>

                {/* Field of View Check */}
                {(() => {
                  const gamma = ((coverState.config.window.azimuth - coverState.sun_position.azimuth + 180) % 360) - 180;
                  const inFOV = gamma >= -coverState.config.window.field_of_view_left &&
                               gamma <= coverState.config.window.field_of_view_right;
                  return (
                    <div className="col-span-2 flex justify-between">
                      <span className="text-muted-foreground">In Field of View:</span>
                      <span className={`font-medium ${inFOV ? 'text-green-600' : 'text-gray-600'}`}>
                        {inFOV ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  );
                })()}
              </div>

              {/* Calculation Time */}
              <div className="text-xs text-muted-foreground text-center">
                Cover Updated: {formatTime(coverState.calculated_at)}
              </div>
            </>
          ) : (
            <div className="text-center text-muted-foreground text-sm">
              {isConnected ? 'Loading cover state...' : 'Disconnected'}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};