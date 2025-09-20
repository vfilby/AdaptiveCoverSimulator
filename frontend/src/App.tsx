import React, { useState, useEffect, useCallback } from 'react';
import { ConfigPanel } from './components/ConfigPanel';
import { SunPositionControl } from './components/SunPositionControl';
import { SunPathVisualization } from './components/SunPathVisualization';
import { SettingsControl } from './components/SettingsControl';
import { useWebSocket } from './hooks/useWebSocket';
import { usePersistedSettings } from './hooks/usePersistedSettings';
import { api, ApiError } from './utils/api';
import { SimulatorConfig, SunPosition, CoverState, WebSocketMessage } from './types';

function App() {
  const [config, setConfig] = useState<SimulatorConfig | null>(null);
  const [sunPosition, setSunPosition] = useState<SunPosition | null>(null);
  const [coverState, setCoverState] = useState<CoverState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Persistent settings
  const persistedSettings = usePersistedSettings();

  // WebSocket connection
  const handleWebSocketMessage = useCallback((message: WebSocketMessage) => {
    switch (message.type) {
      case 'config_update':
        setConfig(message.data);
        break;
      case 'sun_position_update':
        setSunPosition(message.data);
        break;
      case 'cover_state_update':
        setCoverState(message.data);
        break;
      case 'error':
        setError(message.data.message);
        setTimeout(() => setError(null), 5000);
        break;
      default:
        console.log('Unknown message type:', message.type);
    }
  }, []);

  const { isConnected } = useWebSocket('ws://localhost:8000/ws', handleWebSocketMessage);

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [configData, sunPositionData, coverStateData] = await Promise.all([
          api.getConfig(),
          api.getSunPosition(),
          api.getCoverState(),
        ]);

        // Apply saved settings to the config
        const configWithSavedSettings = persistedSettings.applySavedSettings(configData);

        // If we have saved settings, update the backend with them
        if (persistedSettings.hasSavedSettings()) {
          await api.updateConfig(configWithSavedSettings);
          console.log('Applied saved settings to configuration');
        }

        setConfig(configWithSavedSettings);

        // Check for saved sun position
        const savedSunPosition = persistedSettings.getSavedSunPosition();
        if (savedSunPosition) {
          setSunPosition(savedSunPosition);
          await api.updateSunPosition(savedSunPosition);
          console.log('Restored saved sun position');
        } else {
          setSunPosition(sunPositionData);
        }

        setCoverState(coverStateData);
      } catch (err) {
        console.error('Error loading initial data:', err);
        if (err instanceof ApiError) {
          setError(`Failed to load data: ${err.message}`);
        } else {
          setError('Failed to load initial data');
        }
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);

  // Handle configuration save
  const handleConfigSave = async () => {
    if (!config) return;

    try {
      setError(null);
      await api.updateConfig(config);

      // Save settings to localStorage
      persistedSettings.saveConfig(config);

      // The updated state will come through WebSocket
    } catch (err) {
      console.error('Error saving configuration:', err);
      if (err instanceof ApiError) {
        setError(`Failed to save configuration: ${err.message}`);
      } else {
        setError('Failed to save configuration');
      }
    }
  };

  // Handle sun position changes
  const handleSunPositionChange = async (newPosition: SunPosition) => {
    try {
      setError(null);
      await api.updateSunPosition(newPosition);

      // Save sun position to localStorage
      persistedSettings.saveSunPosition(newPosition);

      // The updated state will come through WebSocket
    } catch (err) {
      console.error('Error updating sun position:', err);
      if (err instanceof ApiError) {
        setError(`Failed to update sun position: ${err.message}`);
      } else {
        setError('Failed to update sun position');
      }
    }
  };

  // Handle time-based sun position changes
  const handleTimeChange = async (timestamp: string) => {
    try {
      setError(null);
      await api.updateSunPositionByTime(timestamp);
      // The updated state will come through WebSocket
    } catch (err) {
      console.error('Error updating sun position by time:', err);
      if (err instanceof ApiError) {
        setError(`Failed to update sun position: ${err.message}`);
      } else {
        setError('Failed to update sun position');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <div className="text-lg">Loading Adaptive Cover Simulator...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Adaptive Cover Simulator</h1>
            <div className="flex items-center space-x-2">
              <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-sm text-muted-foreground">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="bg-destructive text-destructive-foreground px-4 py-3">
          <div className="container mx-auto">
            <div className="flex items-center justify-between">
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="ml-4 hover:opacity-75"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="container mx-auto px-4 py-4 lg:py-8">
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 lg:gap-6">
          {/* Configuration Panel */}
          <div className="xl:col-span-1 order-2 xl:order-1">
            <SettingsControl />
            {config && (
              <ConfigPanel
                config={config}
                onConfigChange={setConfig}
                onSave={handleConfigSave}
              />
            )}
          </div>

          {/* Controls and Status */}
          <div className="xl:col-span-3 order-1 xl:order-2">
            {/* Top Row: Sun Control and Visualization side by side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6 mb-4 lg:mb-6">
              {/* Sun Position Control with Cover State */}
              {sunPosition && (
                <SunPositionControl
                  sunPosition={sunPosition}
                  onSunPositionChange={handleSunPositionChange}
                  onTimeChange={handleTimeChange}
                  coverState={coverState}
                  isConnected={isConnected}
                />
              )}

              {/* Sun Position & Field of View Visualization */}
              {sunPosition && (
                <SunPathVisualization
                  sunPosition={sunPosition}
                  config={config}
                  coverPosition={coverState?.position || 0}
                />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;