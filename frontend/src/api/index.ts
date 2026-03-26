import axios from 'axios';
import { ResumeUploadResponse, ResumeAnalysisResponse } from './types';

const API_BASE = 'http://localhost:8000/api';

export const uploadResume = async (file: File): Promise<ResumeUploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await axios.post(`${API_BASE}/resume/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

export const analyzeResume = async (resumeId: string): Promise<ResumeAnalysisResponse> => {
  const response = await axios.get(`${API_BASE}/resume/${resumeId}/analyze`);
  return response.data;
};

export const matchResume = async (resumeId: string, jobDescription: string): Promise<ResumeAnalysisResponse> => {
  const response = await axios.post(`${API_BASE}/resume/${resumeId}/match`, {
    description: jobDescription
  });
  return response.data;
};
