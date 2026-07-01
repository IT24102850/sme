// The base URL for the API, configured via environment variables for flexibility.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * A helper function to handle API requests, centralizing error handling.
 * @param {string} endpoint - The API endpoint to call.
 * @param {object} options - The options for the fetch request.
 * @returns {Promise<any>} - The JSON response from the API.
 */
async function request(endpoint, options) {
  const url = `${API_URL}${endpoint}`;
  
  // Debug: log the exact URL being called
  console.log(`[API] ${options.method || 'GET'} ${url}`);

  let response;
  try {
    response = await fetch(url, options);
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
    throw new Error(errorMessage);
  }

  return data;
}

/**
 * Calls the backend to sign up a new user.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<any>}
 */
export const signup = (email, password) => {
  return request('/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
};

/**
 * Calls the backend to log in an existing user.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<any>}
 */
export const login = (email, password) => {
  return request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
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
  return request('/api/auth/logout', {
    method: 'POST',
  });
};