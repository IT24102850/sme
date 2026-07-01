// The base URL for the API, configured via environment variables for flexibility.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * A helper function to handle API requests, centralizing error handling.
 * @param {string} endpoint - The API endpoint to call.
 * @param {object} options - The options for the fetch request.
 * @returns {Promise<any>} - The JSON response from the API.
 */
async function request(endpoint, options = {}) {
  const headers = {
    ...(options.headers || {}),
  };

  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const url = `${API_URL}${endpoint}`;
  console.log(`[API] ${options.method || 'GET'} ${url}`);

  let response;
  try {
    // Use 'include' for credentials to automatically send the HttpOnly session cookie
    response = await fetch(url, { ...options, headers, credentials: 'include' });
  } catch (networkError) {
    // Network errors: server not running, CORS blocked, DNS failed, etc.
    console.error('[API] Network error:', networkError);
    throw new Error(
      `Cannot connect to server at ${API_URL}. ` +
      'Please ensure the backend is running (npm run server).'
    );
  }

  // Handle empty responses (e.g., 204 No Content)
  const contentType = response.headers.get('content-type');
  let data;

  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = text ? { message: text } : {};
  }

  if (!response.ok) {
    const errorMessage = data.error || data.message || `HTTP ${response.status}: ${response.statusText}`;
    console.error('[API] Server error:', { status: response.status, data });

    // Attach response data to error for upstream handling (e.g., onboarding redirects)
    const error = new Error(errorMessage);
    error.data = data;
    throw error;
  }

  return data;
}

/**
 * Calls the backend to sign up a new user.
 * @param {object} payload - The user and business details.
 * @returns {Promise<any>}
 */
export const signup = (payload) => {
  return request('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};

/**
 * Calls the backend to log in an existing user.
 * @param {object} credentials - Object with email and password.
 * @returns {Promise<any>}
 */
export const login = (credentials) => {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
};

/**
 * Fetches the currently authenticated user's data.
 * @returns {Promise<any>}
 */
export const me = () => {
  return request('/api/me');
};

/**
 * Logs out the current user.
 * @returns {Promise<any>}
 */
export const logout = () => {
  // Clear local storage on logout
  localStorage.removeItem('kadey_user');
  localStorage.removeItem('kadey_business_type');

  return request('/api/auth/logout', {
    method: 'POST',
  });
};