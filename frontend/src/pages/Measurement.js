import React, { useState, useRef } from 'react';
import { Upload, FileImage, Settings, Download, RotateCcw } from 'lucide-react';
import apiService from '../services/apiService';


const Measurement = () => {
  const [mainImage, setMainImage] = useState(null);
  const [referenceImage, setReferenceImage] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState(null);
  const [referenceImagePreview, setReferenceImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resultPoints, setResultPoints] = useState([]);
  const [referenceResult, setReferenceResult] = useState(null);
  const [error, setError] = useState(null);
 
  const [settings, setSettings] = useState({
    start_row: 500,
    end_row: 1200,
    start_col: 1000,
    end_col: 3100,
    increment: 1,
    reference_length: 24960,
    window_size: 50,
    points: [1100, 2100, 2700],
  });
 
  const [pointsInput, setPointsInput] = useState('1500,2000,2500');
 
  const mainFileInputRef = useRef(null);
  const referenceFileInputRef = useRef(null);
 
  const [roi, setRoi] = useState(null)
  const [roiSet, setRoiSet] = useState(false)
  const [isSelectingRoi, setIsSelectingRoi] = useState(false);
  const [roiDraft, setRoiDraft] = useState(null);
  const [dragStart, setDragStart] = useState(null);


  /* ===================== FILE SELECT ===================== */

  const handleMainFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setMainImage(file);
    setMainImagePreview(URL.createObjectURL(file));
    setError(null);
    setResultPoints([]);
  };

  const handleReferenceFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setReferenceImage(file);
    setReferenceImagePreview(URL.createObjectURL(file));
    setError(null);
    setReferenceResult(null);
  };

  /* ===================== ANALYZE ===================== */

  const handleAnalyze = async () => {
    if (!mainImage) {
      setError('Please select a main image first');
      return;
    }
    if (!referenceImage) {
      setError('Please select a reference image first');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const parsedPoints = pointsInput
        .split(',')
        .map((p) => parseInt(p.trim(), 10))
        .filter((p) => !Number.isNaN(p));

      const effectiveSettings = { ...settings, points: parsedPoints };

      const response = await apiService.analyzeMeasurementTwoImages(
        referenceImage,
        mainImage,
        effectiveSettings
      );

      const data = response.data;
      setReferenceResult(data.reference);
      setResultPoints(data.test?.points || []);
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  /* ===================== RESET ===================== */

  const handleReset = () => {
    setMainImage(null);
    setReferenceImage(null);
    setMainImagePreview(null);
    setReferenceImagePreview(null);
    setResultPoints([]);
    setReferenceResult(null);
    setError(null);
  };

  /* ===================== SAVE ===================== */

  const handleSaveResult = async () => {
    if (!window.electronAPI) return;

    try {
      await window.electronAPI.saveResultFile({
        reference: referenceResult,
        test: { points: resultPoints },
      });
    } catch {
      setError('Failed to save result file');
    }
  };
  const handleMouseDown = (e) => {
    if (!isSelectingRoi) return;
 
    const rect = e.target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
 
    setDragStart({ x, y });
    setRoiDraft({ x, y, width: 0, height: 0 });
  };
 
  const handleMouseMove = (e) => {
    if (!isSelectingRoi || !dragStart) return;
 
    const rect = e.target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
 
    setRoiDraft({
      x: Math.min(dragStart.x, x),
      y: Math.min(dragStart.y, y),
      width: Math.abs(x - dragStart.x),
      height: Math.abs(y - dragStart.y),
    });
  };
 
  const handleMouseUp = () => {
    if (!isSelectingRoi) return;
    setDragStart(null);
  };

  const saveRoi = async () => {
    if (!roiDraft) return;
 
    await apiService.setMeasurementRoi({
      roi_x: Math.round(roiDraft.x),
      roi_y: Math.round(roiDraft.y),
      roi_width: Math.round(roiDraft.width),
      roi_height: Math.round(roiDraft.height),
    });
 
    setRoi(roiDraft);
    setRoiSet(true);
    setIsSelectingRoi(false);
  };
 
  return (
    <div className="space-y-6">
      {/* Hidden file inputs */}
      <input
        ref={mainFileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleMainFileSelect}
      />
      <input
        ref={referenceFileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleReferenceFileSelect}
      />

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dimensional Measurement</h1>
        <button onClick={handleReset} className="btn-secondary flex items-center">
          <RotateCcw className="h-4 w-4 mr-2" /> Reset
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* MAIN IMAGE */}
        <div className="result-card">
          <h2 className="text-lg font-semibold mb-4">Main Image</h2>

          {!mainImagePreview ? (
            <div
              className="upload-area cursor-pointer"
              onClick={() => mainFileInputRef.current.click()}
            >
              <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p>Click to select main image</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative">
                <img
                  src={mainImagePreview}
                  alt="Main"
                  className="w-full h-64 object-contain border rounded-lg"
                />
                <button
                  onClick={() => mainFileInputRef.current.click()}
                  className="absolute top-2 right-2 bg-white p-2 rounded-full shadow"
                >
                  <FileImage className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm">{mainImage.name}</p>
            </div>
          )}
        </div>

        {/* REFERENCE IMAGE */}
        <div className="result-card">
          <h2 className="text-lg font-semibold mb-4">Reference Image</h2>

          {!referenceImagePreview ? (
            <div
              className="upload-area cursor-pointer"
              onClick={() => referenceFileInputRef.current.click()}
            >
              <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p>Click to select reference image</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative">
                <img
                  src={referenceImagePreview}
                  alt="Reference"
                  className="w-full h-64 object-contain border rounded-lg"
                />
                <button
                  onClick={() => referenceFileInputRef.current.click()}
                  className="absolute top-2 right-2 bg-white p-2 rounded-full shadow"
                >
                  <FileImage className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm">{referenceImage.name}</p>
            </div>
          )}
        </div>
      </div>

      {/* ANALYZE BUTTON */}
      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="btn-primary w-full mt-6"
      >
        {loading ? 'Analyzing…' : 'Analyze Image'}
      </button>

      {/* RESULTS */}
      {resultPoints.length > 0 && (
        <div className="result-card mt-6">
          <div className="flex justify-between mb-4">
            <h2 className="text-lg font-semibold">Results</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {resultPoints.map((pt, i) => (
              <div key={i} className="p-4 bg-blue-50 rounded">
                <p className="font-medium">Point: {pt.point}</p>
                <p className="text-2xl font-bold">
                  {pt.representative_value?.toFixed(2)} µm
                </p>
                <p className="text-sm text-gray-600">
                  Samples: {pt.sample_count}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded">
          {error}
        </div>
      )}
    </div>
  );
};

export default Measurement;
