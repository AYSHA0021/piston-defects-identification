"use client"
import React, { useState, useEffect } from 'react';
import { History, Download, Trash2, Filter, Calendar } from 'lucide-react';
import apiService from '../services/apiService';

const history = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    analysis_type: '',
    days_back: null,
    page: 1,
    page_size: 10
  });
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchHistory();
    fetchStats();
  }, [filters]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await apiService.getHistory(
        filters.page,
        filters.page_size,
        filters.analysis_type || null,
        filters.days_back || null
      );
      setHistory(response.data.items);
    } catch (error) {
      setError('Failed to fetch history');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await apiService.getHistoryStats();
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleDelete = async (analysisId) => {
    if (window.confirm('Are you sure you want to delete this analysis?')) {
      try {
        await apiService.deleteAnalysis(analysisId);
        fetchHistory();
        fetchStats();
      } catch (error) {
        setError('Failed to delete analysis');
      }
    }
  };

  const handleSaveResult = async (result) => {
    try {
      await window.electronAPI.saveResultFile(result);
    } catch (error) {
      setError('Failed to save result');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getAnalysisIcon = (type) => {
    return type === 'measurement' ? '📏' : '🔍';
  };

  const getAnalysisColor = (type) => {
    return type === 'measurement' ? 'blue' : 'green';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Analysis History</h1>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">
            Total: {stats?.total_analyses || 0} analyses
          </span>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="result-card">
            <div className="flex items-center">
              <div className="p-2 rounded-full bg-blue-100">
                <History className="h-5 w-5 text-blue-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-gray-600">Total Analyses</p>
                <p className="text-xl font-bold text-gray-900">{stats.total_analyses}</p>
              </div>
            </div>
          </div>
          
          <div className="result-card">
            <div className="flex items-center">
              <div className="p-2 rounded-full bg-green-100">
                <span className="text-green-600 text-lg">📏</span>
              </div>
              <div className="ml-3">
                <p className="text-sm text-gray-600">Measurements</p>
                <p className="text-xl font-bold text-gray-900">{stats.measurement_analyses}</p>
              </div>
            </div>
          </div>
          
          <div className="result-card">
            <div className="flex items-center">
              <div className="p-2 rounded-full bg-red-100">
                <span className="text-red-600 text-lg">🔍</span>
              </div>
              <div className="ml-3">
                <p className="text-sm text-gray-600">Detections</p>
                <p className="text-xl font-bold text-gray-900">{stats.detection_analyses}</p>
              </div>
            </div>
          </div>
          
          <div className="result-card">
            <div className="flex items-center">
              <div className="p-2 rounded-full bg-purple-100">
                <Calendar className="h-5 w-5 text-purple-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-gray-600">Recent (7d)</p>
                <p className="text-xl font-bold text-gray-900">{stats.recent_analyses}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="result-card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Filter className="h-5 w-5 mr-2" />
          Filters
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Analysis Type
            </label>
            <select
              value={filters.analysis_type}
              onChange={(e) => setFilters({...filters, analysis_type: e.target.value, page: 1})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Types</option>
              <option value="measurement">Measurement</option>
              <option value="detection">Detection</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Time Range
            </label>
            <select
              value={filters.days_back || ''}
              onChange={(e) => setFilters({...filters, days_back: e.target.value ? parseInt(e.target.value) : null, page: 1})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Time</option>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Items per page
            </label>
            <select
              value={filters.page_size}
              onChange={(e) => setFilters({...filters, page_size: parseInt(e.target.value), page: 1})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
            </select>
          </div>
        </div>
      </div>

      {/* History List */}
      <div className="result-card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Analysis Results</h2>
        
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="loading-spinner"></div>
          </div>
        ) : error ? (
          <div className="text-center p-8 text-red-600">
            <p>{error}</p>
          </div>
        ) : history.length === 0 ? (
          <div className="text-center p-8 text-gray-500">
            <History className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p>No analysis results found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((item) => (
              <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{getAnalysisIcon(item.analysis_type)}</span>
                    <div>
                      <h3 className="font-medium text-gray-900">
                        {item.analysis_type === 'measurement' ? 'Dimensional Measurement' : 'Defect Detection'}
                      </h3>
                      <p className="text-sm text-gray-600">{formatDate(item.timestamp)}</p>
                    </div>
                  </div>
                  
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {item.analysis_type === 'measurement' ? (
                    <>
                      <div>
                        <p className="text-sm text-gray-600">Estimated Length</p>
                        <p className="font-medium">{item.estimated_length?.toFixed(2)} µm</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Error Value</p>
                        <p className="font-medium">{item.error_value?.toFixed(2)} µm</p>
                      </div>
                      
                    </>
                  ) : (
                    <>
                      <div>
                        <p className="text-sm text-gray-600">Defects Detected</p>
                        <p className="font-medium">{item.defects_detected}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Processing Time</p>
                        <p className="font-medium">{item.processing_time?.toFixed(2)}s</p>
                      </div>
                      
                    </>
                  )}
                </div>
                
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Image:</span> {item.image_path.split('/').pop()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default history;

