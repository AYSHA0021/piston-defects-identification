import React, { useState, useEffect } from 'react';
import { Upload, FileImage, Activity, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';

const Home = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_analyses: 0,
    measurement_analyses: 0,
    detection_analyses: 0,
    recent_analyses: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await apiService.getHistoryStats();
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'Dimensional Measurement',
      description: 'Measure length and dimensions of metal rods',
      icon: Activity,
      color: 'bg-blue-500',
      onClick: () => navigate('/measurement')
    },
    {
      title: 'Defect Detection',
      description: 'Detect rust and defects using AI',
      icon: TrendingUp,
      color: 'bg-green-500',
      onClick: () => navigate('/detection')
    },
    {
      title: 'View History',
      description: 'Browse previous analysis results',
      icon: FileImage,
      color: 'bg-purple-500',
      onClick: () => navigate('/history')
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Welcome to Metal Rod Analyzer</h1>
        <p className="text-blue-100 text-lg">
          Advanced AI-powered analysis for dimensional measurement and defect detection
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="result-card">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100">
              <Activity className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Analyses</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total_analyses}</p>
            </div>
          </div>
        </div>

        <div className="result-card">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Measurements</p>
              <p className="text-2xl font-bold text-gray-900">{stats.measurement_analyses}</p>
            </div>
          </div>
        </div>

        <div className="result-card">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-red-100">
              <FileImage className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Defect Detections</p>
              <p className="text-2xl font-bold text-gray-900">{stats.detection_analyses}</p>
            </div>
          </div>
        </div>

        <div className="result-card">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100">
              <Upload className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Recent (7 days)</p>
              <p className="text-2xl font-bold text-gray-900">{stats.recent_analyses}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickActions.map((action, index) => (
            <div
              key={index}
              onClick={action.onClick}
              className="result-card cursor-pointer hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center mb-4">
                <div className={`p-3 rounded-full ${action.color}`}>
                  <action.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 ml-4">
                  {action.title}
                </h3>
              </div>
              <p className="text-gray-600">{action.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Getting Started</h2>
        <div className="result-card">
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-semibold text-sm">1</span>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Upload an Image</h4>
                <p className="text-gray-600">Select a metal rod image from your computer</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-semibold text-sm">2</span>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Choose Analysis Type</h4>
                <p className="text-gray-600">Select dimensional measurement or defect detection</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 font-semibold text-sm">3</span>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">View Results</h4>
                <p className="text-gray-600">Review detailed analysis results and save them</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;



