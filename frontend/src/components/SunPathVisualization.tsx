import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { SunPosition, SimulatorConfig } from '../types';

interface SunPathVisualizationProps {
  sunPosition: SunPosition;
  config: SimulatorConfig | null;
  coverPosition: number;
}

export const SunPathVisualization: React.FC<SunPathVisualizationProps> = ({
  sunPosition,
  config,
  coverPosition,
}) => {
  const SVG_SIZE = 350;
  const CENTER = SVG_SIZE / 2;
  const RADIUS = 150;

  // Convert polar coordinates (azimuth, elevation) to cartesian coordinates
  const getSunXY = (azimuth: number, elevation: number) => {
    // Convert elevation to radius (0° elevation = edge, 90° elevation = center)
    const r = RADIUS * (1 - elevation / 90);
    // Convert azimuth to angle (0° = North = top, 90° = East = right)
    const angleRad = ((azimuth - 90) * Math.PI) / 180;

    const x = CENTER + r * Math.cos(angleRad);
    const y = CENTER + r * Math.sin(angleRad);

    return { x, y };
  };

  // Get window field of view lines
  const getWindowFOVLines = () => {
    if (!config) return null;

    const windowAzimuth = config.window.azimuth;
    const leftFOV = config.window.field_of_view_left;
    const rightFOV = config.window.field_of_view_right;

    const leftAzimuth = (windowAzimuth - leftFOV + 360) % 360;
    const rightAzimuth = (windowAzimuth + rightFOV) % 360;

    // Draw lines from center to edge for field of view
    const getLineEnd = (azimuth: number) => {
      const angleRad = ((azimuth - 90) * Math.PI) / 180;
      return {
        x: CENTER + RADIUS * Math.cos(angleRad),
        y: CENTER + RADIUS * Math.sin(angleRad),
      };
    };

    const leftEnd = getLineEnd(leftAzimuth);
    const rightEnd = getLineEnd(rightAzimuth);
    const windowEnd = getLineEnd(windowAzimuth);

    return {
      leftLine: `M${CENTER},${CENTER} L${leftEnd.x},${leftEnd.y}`,
      rightLine: `M${CENTER},${CENTER} L${rightEnd.x},${rightEnd.y}`,
      windowLine: `M${CENTER},${CENTER} L${windowEnd.x},${windowEnd.y}`,
      windowAzimuth,
      leftAzimuth,
      rightAzimuth,
    };
  };

  // Check if sun is in field of view
  const isInFOV = useMemo(() => {
    if (!config) return false;

    const gamma = ((config.window.azimuth - sunPosition.azimuth + 180) % 360) - 180;
    return gamma >= -config.window.field_of_view_left &&
           gamma <= config.window.field_of_view_right;
  }, [sunPosition.azimuth, config]);

  const sunXY = getSunXY(sunPosition.azimuth, sunPosition.elevation);
  const windowFOV = getWindowFOVLines();

  // Create compass labels
  const compassLabels = [
    { label: 'N', azimuth: 0 },
    { label: 'E', azimuth: 90 },
    { label: 'S', azimuth: 180 },
    { label: 'W', azimuth: 270 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sun Position & Field of View</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center space-y-4">
          {/* SVG Visualization */}
          <svg width={SVG_SIZE} height={SVG_SIZE} className="border rounded-lg bg-sky-50">
            {/* Background circles for elevation */}
            <circle cx={CENTER} cy={CENTER} r={RADIUS * 0.33} fill="none" stroke="#e5e7eb" strokeWidth="1" strokeDasharray="2,2" />
            <circle cx={CENTER} cy={CENTER} r={RADIUS * 0.67} fill="none" stroke="#e5e7eb" strokeWidth="1" strokeDasharray="2,2" />
            <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" stroke="#374151" strokeWidth="2" />

            {/* Elevation labels */}
            <text x={CENTER + 5} y={CENTER - RADIUS * 0.33 + 5} fontSize="10" fill="#6b7280">60°</text>
            <text x={CENTER + 5} y={CENTER - RADIUS * 0.67 + 5} fontSize="10" fill="#6b7280">30°</text>
            <text x={CENTER + 5} y={CENTER - RADIUS + 15} fontSize="10" fill="#6b7280">0°</text>

            {/* Compass labels */}
            {compassLabels.map(({ label, azimuth }) => {
              const pos = getSunXY(azimuth, -10); // Place outside the circle
              return (
                <text
                  key={label}
                  x={pos.x}
                  y={pos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="14"
                  fontWeight="bold"
                  fill="#374151"
                >
                  {label}
                </text>
              );
            })}

            {/* Window field of view */}
            {windowFOV && (
              <g>
                {/* FOV area */}
                <path
                  d={`M${CENTER},${CENTER} L${getSunXY(windowFOV.leftAzimuth, 0).x},${getSunXY(windowFOV.leftAzimuth, 0).y} A${RADIUS},${RADIUS} 0 0,1 ${getSunXY(windowFOV.rightAzimuth, 0).x},${getSunXY(windowFOV.rightAzimuth, 0).y} Z`}
                  fill="rgba(59, 130, 246, 0.1)"
                  stroke="none"
                />

                {/* Window direction line */}
                <path d={windowFOV.windowLine} stroke="#2563eb" strokeWidth="3" />

                {/* FOV boundary lines */}
                <path d={windowFOV.leftLine} stroke="#2563eb" strokeWidth="1" strokeDasharray="3,3" />
                <path d={windowFOV.rightLine} stroke="#2563eb" strokeWidth="1" strokeDasharray="3,3" />
              </g>
            )}

            {/* Sun position */}
            <circle
              cx={sunXY.x}
              cy={sunXY.y}
              r="8"
              fill={sunPosition.elevation > 0 ? "#fbbf24" : "#6b7280"}
              stroke={isInFOV && sunPosition.elevation > 0 ? "#f59e0b" : "#374151"}
              strokeWidth="2"
            />

            {/* Sun elevation indicator line */}
            {sunPosition.elevation > 0 && (
              <line
                x1={CENTER}
                y1={CENTER}
                x2={sunXY.x}
                y2={sunXY.y}
                stroke="#fbbf24"
                strokeWidth="1"
                strokeDasharray="2,2"
                opacity="0.5"
              />
            )}

            {/* Center point */}
            <circle cx={CENTER} cy={CENTER} r="3" fill="#374151" />
          </svg>

          {/* Information Panel */}
          <div className="grid grid-cols-2 gap-4 w-full max-w-md text-sm">
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="font-medium">Sun Position</div>
              <div className="text-muted-foreground">
                Az: {sunPosition.azimuth.toFixed(1)}°<br />
                El: {sunPosition.elevation.toFixed(1)}°
              </div>
            </div>

            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="font-medium">Cover Position</div>
              <div className="text-muted-foreground">
                {coverPosition.toFixed(1)}%<br />
                {isInFOV && sunPosition.elevation > 0 ? '🔆 Active' : '⭕ Inactive'}
              </div>
            </div>

            {config && (
              <>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="font-medium">Window</div>
                  <div className="text-muted-foreground">
                    Az: {config.window.azimuth}°<br />
                    FOV: ±{Math.max(config.window.field_of_view_left, config.window.field_of_view_right)}°
                  </div>
                </div>

                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="font-medium">Status</div>
                  <div className="text-muted-foreground">
                    {sunPosition.elevation <= 0 ? 'Night' :
                     isInFOV ? 'Sun on Window' : 'Sun Away'}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap justify-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <div className="w-3 h-0.5 bg-blue-600"></div>
              <span>Window Direction</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-0.5 bg-blue-600 border-dashed border border-blue-600"></div>
              <span>Field of View</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-yellow-400 rounded-full border border-yellow-600"></div>
              <span>Sun Position</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};