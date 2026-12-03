import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api/';

export async function apiCall(endpoint, method = 'GET', data = null) {
  const config = {
    method,
    url: `${API_BASE}${endpoint}`,
    withCredentials: true,
  };

  if (data) {
    if (data instanceof FormData) {
      config.data = data;
    } else {
      config.headers = { 'Content-Type': 'application/json' };
      config.data = data;
    }
  }

  try {
    const res = await axios(config);
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) {
      return err.response.data;
    }
    return {
      success: false,
      error: 'Unable to reach MongoDB API server. Make sure the backend server is running on port 5000.',
    };
  }
}
