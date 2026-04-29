import { forceImmediateLogout } from './sessionMonitor';

/**
 * Global HTTP client utility that handles session expiration immediately
 */
class HttpClient {
  private baseURL: string;

  constructor(baseURL: string = '') {
    this.baseURL = baseURL;
  }

  /**
   * Make an HTTP request with automatic session handling
   */
  async request<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = localStorage.getItem('token');
    const deviceId = localStorage.getItem('deviceId');

    // Add default headers
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    // Add authentication headers if available
    if (token && deviceId) {
      headers['Authorization'] = `Bearer ${token}`;
      headers['X-Device-ID'] = deviceId;
    }

    try {
      const response = await fetch(`${this.baseURL}${url}`, {
        ...options,
        headers,
      });

      // Handle 401 responses immediately
      if (response.status === 401) {
        console.log('HTTP Client: 401 detected - triggering immediate logout');
        forceImmediateLogout('session_timeout');
        throw new Error('Session expired');
      }

      // Handle other error statuses
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      // If it's a session expiration error, re-throw it
      if (error instanceof Error && error.message === 'Session expired') {
        throw error;
      }

      // For other errors, log and re-throw
      console.error('HTTP request failed:', error);
      throw error;
    }
  }

  /**
   * GET request
   */
  async get<T>(url: string, options?: RequestInit): Promise<T> {
    return this.request<T>(url, { ...options, method: 'GET' });
  }

  /**
   * POST request
   */
  async post<T>(url: string, data?: unknown, options?: RequestInit): Promise<T> {
    return this.request<T>(url, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * PUT request
   */
  async put<T>(url: string, data?: unknown, options?: RequestInit): Promise<T> {
    return this.request<T>(url, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * DELETE request
   */
  async delete<T>(url: string, options?: RequestInit): Promise<T> {
    return this.request<T>(url, { ...options, method: 'DELETE' });
  }

  /**
   * PATCH request
   */
  async patch<T>(url: string, data?: unknown, options?: RequestInit): Promise<T> {
    return this.request<T>(url, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }
}

// Create and export default instance
const httpClient = new HttpClient();

export default httpClient;
export { HttpClient };
