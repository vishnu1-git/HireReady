const BASE_URL = 'http://localhost:5000/api';

let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (cb) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

const getResponseError = async (response) => {
  try {
    const errorData = await response.json();
    return new Error(errorData.message || 'API request failed');
  } catch (e) {
    return new Error(`API request failed with status ${response.status}`);
  }
};

const request = async (url, options = {}) => {
  const headers = { ...options.headers };

  // Set Authorization header if token exists
  const token = localStorage.getItem('accessToken');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Set default Content-Type if not form data
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const config = {
    ...options,
    headers,
    credentials: 'include', // Important to send cookies
  };

  const response = await fetch(`${BASE_URL}${url}`, config);

  if (response.status === 401 && !options._retry) {
    if (url === '/auth/refresh' || url === '/auth/login' || url === '/auth/register') {
      // Don't retry refresh or login if they fail with 401
      throw await getResponseError(response);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        subscribeTokenRefresh((newToken) => {
          options._retry = true;
          options.headers = options.headers || {};
          options.headers['Authorization'] = `Bearer ${newToken}`;
          request(url, options).then(resolve).catch(reject);
        });
      });
    }

    isRefreshing = true;
    options._retry = true;

    try {
      const refreshResponse = await fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (!refreshResponse.ok) {
        throw new Error('Refresh token expired');
      }

      const resData = await refreshResponse.json();
      const newAccessToken = resData.data.accessToken;
      localStorage.setItem('accessToken', newAccessToken);

      onRefreshed(newAccessToken);
      isRefreshing = false;

      // Retry the original request
      config.headers['Authorization'] = `Bearer ${newAccessToken}`;
      return request(url, config);
    } catch (err) {
      isRefreshing = false;
      refreshSubscribers = [];
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      // Dispatch custom event to trigger logout / redirect in react context
      window.dispatchEvent(new Event('auth-expired'));
      throw err;
    }
  }

  if (!response.ok) {
    throw await getResponseError(response);
  }

  return response.json();
};

export const api = {
  get: (url, options = {}) => request(url, { ...options, method: 'GET' }),
  post: (url, body, options = {}) => request(url, { ...options, method: 'POST', body: JSON.stringify(body) }),
  put: (url, body, options = {}) => request(url, { ...options, method: 'PUT', body: JSON.stringify(body) }),
  delete: (url, options = {}) => request(url, { ...options, method: 'DELETE' }),
  upload: (url, formData, options = {}) => request(url, { ...options, method: 'POST', body: formData }),
};

// Named export for direct usage
export { request };

