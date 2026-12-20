import React, { useState, useRef } from 'react';
import { Upload, FileImage, Search, Download, RotateCcw } from 'lucide-react';
import apiService from '../services/apiService';

const Detection = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const fileInputRef = useRef(null);

  React.useEffect(() => {
    fetchModelInfo();
  }, []);

  const fetchModelInfo = async () => {
    try {
      const response = await apiService.getModelInfo();
      setModelInfo(response.data);
    } catch (error) {
      console.error('Failed to fetch model info:', error);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setError(null);
    setResult(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError('Please select an image first');
      return;
    }
  
    setLoading(true);
    setError(null);
  
    try {
      const formData = new FormData();
      formData.append('file', selectedFile); // <-- matches FastAPI UploadFile
  
      const response = await apiService.analyzeDetection(selectedFile);
      setResult(response.data);
    } catch (error) {
      setError(error.response?.data?.detail || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };
  

  const handleReset = () => {
    setSelectedFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
  };

  const handleSaveResult = async () => {
    if (result) {
      try {
        await window.electronAPI.saveResultFile(result);
      } catch (error) {
        setError('Failed to save result');
      }
    }
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleFileSelect}
      />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Defect Detection</h1>
        <div className="flex space-x-2">
          <button
            onClick={handleReset}
            className="btn-secondary flex items-center space-x-2"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Model Info */}
      {modelInfo && (
        <div className="result-card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Model Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Model Type</p>
              <p className="font-medium">{modelInfo.model_type}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Model Loaded</p>
              <p className="font-medium">{modelInfo.model_loaded ? 'Yes' : 'No'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Classes</p>
              <p className="font-medium">{modelInfo.classes?.length || 0}</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Image Upload Section */}
        <div className="result-card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Image Upload</h2>
          
          {!preview ? (
            <div
              className="upload-area cursor-pointer"
              onClick={() => fileInputRef.current.click()}
            >
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">Click to select an image</p>
              <p className="text-sm text-gray-500">Supports JPG, PNG, BMP, TIFF</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-64 object-contain border border-gray-200 rounded-lg"
                />
                <button
                  onClick={() => fileInputRef.current.click()}
                  className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-md hover:shadow-lg transition-shadow"
                >
                  <FileImage className="h-4 w-4 text-gray-600" />
                </button>
              </div>
              <p className="text-sm text-gray-600">Selected: {selectedFile.name}</p>
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-800">{error}</p>
            </div>
          )}
        </div>

        {/* Analysis Controls */}
        <div className="result-card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Search className="h-5 w-5 mr-2" />
            Analysis Controls
          </h2>
          
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-medium text-blue-900 mb-2">Detection Capabilities</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Rust and corrosion detection</li>
                <li>• Surface defects identification</li>
                <li>• Crack and damage detection</li>
                <li>• Quality assessment scoring</li>
              </ul>
            </div>

            <div className="p-4 bg-green-50 rounded-lg">
              <h3 className="font-medium text-green-900 mb-2">Analysis Features</h3>
              <ul className="text-sm text-green-800 space-y-1">
                <li>• Real-time defect detection</li>
                <li>• Confidence scoring</li>
                <li>• Defect location mapping</li>
                <li>• Batch processing support</li>
              </ul>
            </div>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={!selectedFile || loading}
            className="w-full mt-6 btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {loading ? (
              <div className="loading-spinner"></div>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span>Detect Defects</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <div className="result-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Detection Results</h2>
            
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <p className="text-sm text-red-600 font-medium">Defects Detected</p>
              <p className="text-3xl font-bold text-red-900">{result.defects_detected}</p>
            </div>
            
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-600 font-medium">Processing Time</p>
              <p className="text-2xl font-bold text-blue-900">
                {result.processing_time?.toFixed(2)}s
              </p>
            </div>
          </div>

          {/* Defect Details */}
          {result.defects_detected > 0 && (
            <div className="space-y-4">
              {/*<h3 className="text-lg font-semibold text-gray-900">Defect Details</h3>*/}
              <h3 className="text-lg font-semibold text-gray-900"></h3>
              {result.defect_locations?.map((defect, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">
                      Defect #{index + 1} - {result.defect_types?.[index] || 'Unknown'}
                    </h4>
                    <span className="text-sm text-gray-600">
                      Confidence: {(result.confidence_scores?.[index] * 100)?.toFixed(1)}%
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Position</p>
                      <p className="font-medium">({defect.x1?.toFixed(0)}, {defect.y1?.toFixed(0)})</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Size</p>
                      <p className="font-medium">{defect.width?.toFixed(0)} x {defect.height?.toFixed(0)}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Area</p>
                      <p className="font-medium">{(defect.width * defect.height)?.toFixed(0)} px²</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Type</p>
                      <p className="font-medium">{result.defect_types?.[index] || 'Unknown'}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {result.defects_detected === 0 && (
            <div className="text-center p-8 bg-green-50 rounded-lg">
              <div className="text-green-600 text-6xl mb-4">✓</div>
              <h3 className="text-lg font-semibold text-green-900 mb-2">No Defects Detected</h3>
              <p className="text-green-700">The metal rod appears to be in good condition with no visible defects.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Detection;



