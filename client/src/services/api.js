const API_BASE_URL = 'https://eco-track-89939430902.us-central1.run.app';

/**
 * Helper to build authorization headers with ID token.
 */
function getHeaders(token) {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Handle API responses and catch JSON formatted errors.
 */
async function handleResponse(response) {
  if (!response.ok) {
    let errMsg = `Request failed with status ${response.status}`;
    try {
      const data = await response.json();
      errMsg = data.error || errMsg;
    } catch (e) {
      // response might not be JSON
    }
    throw new Error(errMsg);
  }
  return response.json();
}

/**
 * API endpoints for frontend-backend communication.
 */
export const api = {
  /**
   * Fetches public Firebase configuration from the backend.
   */
  async getFirebaseConfig() {
    const response = await fetch(`${API_BASE_URL}/api/config/firebase`);
    return handleResponse(response);
  },

  /**
   * Fetches route mapping distance and emissions breakdown.
   */
  async getRouteSuggestions(origin, destination, token) {
    const response = await fetch(`${API_BASE_URL}/api/maps/route`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify({ origin, destination })
    });
    return handleResponse(response);
  },

  /**
   * Fetches AI Sustainability suggestions.
   */
  async getAIVectorAdvice(stats, goals, token, question) {
    const response = await fetch(`${API_BASE_URL}/api/ai/advice`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify({ stats, goals, question })
    });
    return handleResponse(response);
  },

  /**
   * Initiates file downloads for reports (PDF or CSV).
   */
  async downloadReport(type, stats, activities, dateRange, user, token) {
    const endpoint = type === 'pdf' ? 'pdf' : 'csv';
    const response = await fetch(`${API_BASE_URL}/api/reports/${endpoint}`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify({ stats, activities, dateRange, user })
    });

    if (!response.ok) {
      throw new Error(`Export failed with status ${response.status}`);
    }

    // Capture file blob
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `EcoTrack-Report-${dateRange || 'Summary'}.${endpoint}`);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
  },

  // --- Admin endpoints ---
  
  async getAdminUsers(token) {
    const response = await fetch(`${API_BASE_URL}/api/admin/users`, {
      method: 'GET',
      headers: getHeaders(token)
    });
    return handleResponse(response);
  },

  async getAdminAnalytics(token) {
    const response = await fetch(`${API_BASE_URL}/api/admin/analytics`, {
      method: 'GET',
      headers: getHeaders(token)
    });
    return handleResponse(response);
  },

  async getAdminSettings(token) {
    const response = await fetch(`${API_BASE_URL}/api/admin/settings`, {
      method: 'GET',
      headers: getHeaders(token)
    });
    return handleResponse(response);
  },

  async updateAdminSettings(settings, token) {
    const response = await fetch(`${API_BASE_URL}/api/admin/settings`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(settings)
    });
    return handleResponse(response);
  }
};
