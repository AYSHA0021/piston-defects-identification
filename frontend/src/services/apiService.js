import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const apiService = {
  // Measurement API - two-image flow
  analyzeMeasurementTwoImages: async (referenceFile, testFile, settings) => {
    const formData = new FormData();
    formData.append('reference_image', referenceFile);
    formData.append('test_image', testFile);

    // Send ROI/settings as JSON fields
    formData.append('start_row', settings.start_row);
    formData.append('end_row', settings.end_row);
    formData.append('start_col', settings.start_col);
    formData.append('end_col', settings.end_col);
    formData.append('increment', settings.increment);
    formData.append('reference_length', settings.reference_length);
    if (settings.points) {
      settings.points.forEach((p) => formData.append('points', p));
    }
    if (settings.window_size !== undefined) {
      formData.append('window_size', settings.window_size);
    }

    return axios.post(`${API_BASE_URL}/api/measurement/measure`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Detection API
  analyzeDetection: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axios.post(`${API_BASE_URL}/api/detection/analyze`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  /*analyzeDetection: async (filePath) => {
    return axios.post(`${API_BASE_URL}/api/detection/analyze`, {
      file_path: filePath
    });
  },*/
  
  

  // History API
  getHistory: async (page = 1, pageSize = 10, analysisType = null, daysBack = null) => {
    const params = new URLSearchParams({
      page: page.toString(),
      page_size: pageSize.toString()
    });
    
    if (analysisType) params.append('analysis_type', analysisType);
    if (daysBack) params.append('days_back', daysBack.toString());
    
    return axios.get(`${API_BASE_URL}/api/history/?${params}`);
  },

  getHistoryStats: async () => {
    return axios.get(`${API_BASE_URL}/api/history/stats`);
  },

  deleteAnalysis: async (analysisId) => {
    return axios.delete(`${API_BASE_URL}/api/history/${analysisId}`);
  },

  // Model info
  getModelInfo: async () => {
    return axios.get(`${API_BASE_URL}/api/detection/model-info`);
  },

  // Health check
  healthCheck: async () => {
    return axios.get(`${API_BASE_URL}/health`);
  },

  // Measurement ROI API
  setMeasurementRoi: async (roi) => {
    return axios.post(`${API_BASE_URL}/api/measurement/set-roi`, roi);
  },


};

export default apiService;



