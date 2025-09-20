import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { usePersistedSettings } from '../hooks/usePersistedSettings';
import { Trash2, Save, Download, Upload } from 'lucide-react';

export const SettingsControl: React.FC = () => {
  const persistedSettings = usePersistedSettings();
  const summary = persistedSettings.getSavedSettingsSummary();

  const handleClearSettings = () => {
    if (window.confirm('Are you sure you want to clear all saved settings? This cannot be undone.')) {
      persistedSettings.clearAllSettings();
      window.location.reload(); // Reload to reset to defaults
    }
  };

  const handleExportSettings = () => {
    const settings = {
      location: persistedSettings.locationSettings,
      window: persistedSettings.windowSettings,
      cover: persistedSettings.coverSettings,
      climate: persistedSettings.climateSettings,
      sunPosition: persistedSettings.lastSunPosition,
      exportedAt: new Date().toISOString(),
    };

    const dataStr = JSON.stringify(settings, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `adaptive-cover-settings-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const settings = JSON.parse(e.target?.result as string);

        if (settings.location) persistedSettings.setLocationSettings(settings.location);
        if (settings.window) persistedSettings.setWindowSettings(settings.window);
        if (settings.cover) persistedSettings.setCoverSettings(settings.cover);
        if (settings.climate) persistedSettings.setClimateSettings(settings.climate);
        if (settings.sunPosition) persistedSettings.setLastSunPosition(settings.sunPosition);

        alert('Settings imported successfully! Refreshing page...');
        window.location.reload();
      } catch (error) {
        alert('Error importing settings. Please check the file format.');
        console.error('Import error:', error);
      }
    };
    reader.readAsText(file);
  };

  if (!summary.hasSavedSettings) {
    return null; // Don't show if no settings are saved
  }

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-sm">
          Saved Settings
          <span className="text-xs text-muted-foreground">
            {summary.totalSaved} item{summary.totalSaved !== 1 ? 's' : ''} saved
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-xs text-muted-foreground">
          Your settings are automatically saved to your browser:
        </div>

        <div className="grid grid-cols-2 gap-1 text-xs">
          {summary.location && <span className="px-2 py-1 bg-green-100 text-green-700 rounded">📍 Location</span>}
          {summary.window && <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">🪟 Window</span>}
          {summary.cover && <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded">🎛️ Cover</span>}
          {summary.climate && <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded">🌡️ Climate</span>}
          {summary.sunPosition && <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded">☀️ Sun</span>}
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportSettings}
            className="flex-1 text-xs h-8"
          >
            <Download className="h-3 w-3 mr-1" />
            Export
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-xs h-8"
            onClick={() => document.getElementById('import-settings')?.click()}
          >
            <Upload className="h-3 w-3 mr-1" />
            Import
          </Button>

          <Button
            variant="destructive"
            size="sm"
            onClick={handleClearSettings}
            className="text-xs h-8"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>

        <input
          id="import-settings"
          type="file"
          accept=".json"
          onChange={handleImportSettings}
          className="hidden"
        />
      </CardContent>
    </Card>
  );
};