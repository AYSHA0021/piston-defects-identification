import React, { useState, useEffect } from 'react';
import { Settings, Save, RotateCcw, Info, Database, Folder } from 'lucide-react';
import apiService from '../services/apiService';

const settings = () => {
  const [settings, setSettings] = useState({
    measurement: {
      start_row: 500,
      end_row: 1200,
      start_col: 1000,
      end_col: 3100,
      increment: 1,
      reference_length: 24960
    },
    detection: {
      confidence_threshold: 0.5,
      nms_threshold: 0.4
    },
    general: {
      auto_save_results: true,
      show_preview: true,
      theme: 'light'
    }
  });
  const [modelInfo, setModelInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadSettings();
    fetchModelInfo();
  }, []);

  const loadSettings = () => {
    // Load settings from localStorage or API
    const savedSettings = localStorage.getItem('appSettings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  };

  const saveSettings = () => {
    localStorage.setItem('appSettings', JSON.stringify(settings));
    setMessage('Settings saved successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  const resetSettings = () => {
    if (window.confirm('Are you sure you want to reset all settings to default?')) {
      setSettings({
        measurement: {
          start_row: 500,
          end_row: 1200,
          start_col: 1000,
          end_col: 3100,
          increment: 1,
          reference_length: 24960
        },
        detection: {
          confidence_threshold: 0.5,
          nms_threshold: 0.4
        },
        general: {
          auto_save_results: true,
          show_preview: true,
          theme: 'light'
        }
      });
      setMessage('Settings reset to default!');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const fetchModelInfo = async () => {
    try {
      const response = await apiService.getModelInfo();
      setModelInfo(response.data);
    } catch (error) {
      console.error('Failed to fetch model info:', error);
    }
  };

  const updateSetting = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <div className="flex space-x-2">
          <button
            onClick={resetSettings}
            className="btn-secondary flex items-center space-x-2"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
          <button
            onClick={saveSettings}
            className="btn-primary flex items-center space-x-2"
          >
            <Save className="h-4 w-4" />
            <span>Save Settings</span>
          </button>
        </div>
      </div>

      {message && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-md">
          <p className="text-green-800">{message}</p>
        </div>
      )}

      {/* Measurement Settings */}
      <div className="result-card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Settings className="h-5 w-5 mr-2" />
          Measurement Settings
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900">Region of Interest</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Row
                </label>
                <input
                  type="number"
                  value={settings.measurement.start_row}
                  onChange={(e) => updateSetting('measurement', 'start_row', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Row
                </label>
                <input
                  type="number"
                  value={settings.measurement.end_row}
                  onChange={(e) => updateSetting('measurement', 'end_row', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Column
                </label>
                <input
                  type="number"
                  value={settings.measurement.start_col}
                  onChange={(e) => updateSetting('measurement', 'start_col', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Column
                </label>
                <input
                  type="number"
                  value={settings.measurement.end_col}
                  onChange={(e) => updateSetting('measurement', 'end_col', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900">Processing Parameters</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Increment
              </label>
              <input
                type="number"
                value={settings.measurement.increment}
                onChange={(e) => updateSetting('measurement', 'increment', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reference Length (µm)
              </label>
              <input
                type="number"
                step="0.1"
                value={settings.measurement.reference_length}
                onChange={(e) => updateSetting('measurement', 'reference_length', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Detection Settings */}
      <div className="result-card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Settings className="h-5 w-5 mr-2" />
          Detection Settings
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900">Model Parameters</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confidence Threshold
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={settings.detection.confidence_threshold}
                onChange={(e) => updateSetting('detection', 'confidence_threshold', parseFloat(e.target.value))}
                className="w-full"
              />
              <p className="text-sm text-gray-600 mt-1">
                {settings.detection.confidence_threshold}
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                NMS Threshold
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={settings.detection.nms_threshold}
                onChange={(e) => updateSetting('detection', 'nms_threshold', parseFloat(e.target.value))}
                className="w-full"
              />
              <p className="text-sm text-gray-600 mt-1">
                {settings.detection.nms_threshold}
              </p>
            </div>
          </div>
          
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900">Model Information</h3>
            {modelInfo ? (
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Model Type:</span>
                  <span className="font-medium">{modelInfo.model_type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Model Loaded:</span>
                  <span className="font-medium">{modelInfo.model_loaded ? 'Yes' : 'No'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Classes:</span>
                  <span className="font-medium">{modelInfo.classes?.length || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Model Size:</span>
                  <span className="font-medium">
                    {modelInfo.model_size ? `${(modelInfo.model_size / 1024 / 1024).toFixed(1)} MB` : 'Unknown'}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-gray-500">Loading model information...</p>
            )}
          </div>
        </div>
      </div>

      {/* General Settings */}
      <div className="result-card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Settings className="h-5 w-5 mr-2" />
          General Settings
        </h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900">Auto-save Results</h3>
              <p className="text-sm text-gray-600">Automatically save analysis results</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.general.auto_save_results}
                onChange={(e) => updateSetting('general', 'auto_save_results', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900">Show Preview</h3>
              <p className="text-sm text-gray-600">Show image preview before analysis</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.general.show_preview}
                onChange={(e) => updateSetting('general', 'show_preview', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Theme
            </label>
            <select
              value={settings.general.theme}
              onChange={(e) => updateSetting('general', 'theme', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="auto">Auto</option>
            </select>
          </div>
        </div>
      </div>

      {/* System Information */}
      <div className="result-card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Info className="h-5 w-5 mr-2" />
          System Information
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Platform:</span>
              <span className="font-medium">{window.electronAPI?.platform || 'Unknown'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">App Version:</span>
              <span className="font-medium">{window.electronAPI?.appVersion || '1.0.0'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Electron:</span>
              <span className="font-medium">Enabled</span>
            </div>
          </div>
          
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Backend API:</span>
              <span className="font-medium">http://localhost:8000</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Database:</span>
              <span className="font-medium">SQLite</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Storage:</span>
              <span className="font-medium">Local</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default settings;

