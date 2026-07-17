import axios from 'axios';

const BACKEND_CANDIDATES = [
  window.location.origin + '/backend/api/',
  window.location.origin + '/Pet_Shelter/backend/api/',
  'http://localhost/Pet_Shelter/backend/api/',
  'http://localhost:8000/backend/api/',
];

let resolvedBaseUrl = null;

async function findBackendUrl() {
  if (resolvedBaseUrl) return resolvedBaseUrl;

  const unique = [...new Set(BACKEND_CANDIDATES)];

  const check = async (url) => {
    try {
      const res = await axios.get(url + 'test_connection.php', { timeout: 2000 });
      if (res.data && res.data.status === 'ok') return url;
      throw new Error('Invalid response');
    } catch {
      throw new Error(`Failed: ${url}`);
    }
  };

  try {
    const valid = await Promise.any(unique.map(check));
    resolvedBaseUrl = valid;
    return valid;
  } catch {
    return 'http://localhost/Pet_Shelter/backend/api/';
  }
}

export async function apiCall(endpoint, method = 'GET', data = null) {
  const baseUrl = await findBackendUrl();

  const config = {
    method,
    url: baseUrl + endpoint,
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
    if (err.response) {
      return { success: false, error: `Server Error (${err.response.status})` };
    }
    return { success: false, error: 'Network Connection Failed. Ensure the PHP server is running.' };
  }
}
