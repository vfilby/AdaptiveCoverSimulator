import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { CoverState, CoverType } from '../types';

interface CoverStateDisplayProps {
  coverState: CoverState | null;
  isConnected: boolean;
}

export const CoverStateDisplay: React.FC<CoverStateDisplayProps> = ({
  coverState,
  isConnected,
}) => {
  if (!coverState) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Cover State</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground">
            {isConnected ? 'Loading...' : 'Disconnected'}
          </div>
        </CardContent>
      </Card>
    );
  }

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

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Cover State
          <div className={`h-3 w-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Position Display */}
        <div className="text-center">
          <div className="text-3xl font-bold mb-1 ${getPositionColor(coverState.position)}">
            {coverState.position.toFixed(1)}%
          </div>
          <div className="text-xs text-muted-foreground">
            {getPositionDescription(coverState.position, coverState.config.cover.cover_type)}
          </div>
        </div>

        {/* Visual Position Indicator */}
        <div className="relative">
          <div className="w-full h-4 bg-gray-200 rounded-lg overflow-hidden">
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
            <span className="text-muted-foreground">Sun Az:</span>
            <span className="font-medium">{coverState.sun_position.azimuth.toFixed(0)}°</span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted-foreground">Sun El:</span>
            <span className="font-medium">{coverState.sun_position.elevation.toFixed(0)}°</span>
          </div>

          {/* Sun Status */}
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
        <div className="pt-2 border-t text-xs text-muted-foreground text-center">
          Updated: {formatTime(coverState.calculated_at)}
        </div>
      </CardContent>
    </Card>
  );
};