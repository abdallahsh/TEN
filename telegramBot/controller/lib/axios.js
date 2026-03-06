import axios from "axios";

const MY_TOKEN = process.env.telegram_token;
if (!MY_TOKEN) {
  throw new Error("telegram_token is not set in environment variables");
}
const BASE_URL = `https://api.telegram.org/bot${MY_TOKEN}`;

// Add request deduplication cache
const requestCache = new Map();
const CACHE_TTL = 5000; // 5 seconds

const axiosInstance = {
  async get(method, params) {
    try {
      const response = await axios({
        method: 'get',
        url: `${BASE_URL}/${method}`,
        params,
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json',
        },
        validateStatus: status => status >= 200 && status < 300
      });
      return response;
    } catch (error) {
      throw this.formatError(error);
    }
  },

  async post(method, data) {
    const cacheKey = JSON.stringify({ method, data });
    const cached = requestCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return cached.response;
    }

    try {
      const response = await this.retryRequest(async () => {
        return await axios({
          method: 'post',
          url: `${BASE_URL}/${method}`,
          data,
          timeout: 10000,
          
          headers: {
            'Content-Type': 'application/json',
          },
          validateStatus: status => status >= 200 && status < 300
        });
      });

      // Cache successful response
      requestCache.set(cacheKey, {
        response,
        timestamp: Date.now()
      });

      return response;
    } catch (error) {
      if (error.response?.data?.parameters?.retry_after) {
        const retryAfter = error.response.data.parameters.retry_after;
        await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
        return this.post(method, data);
      }
      throw this.formatError(error);
    }
  },

  async retryRequest(fn, retries = 3, delay = 1000) {
    try {
      return await fn();
    } catch (error) {
      if (retries > 0 && this.shouldRetry(error)) {
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.retryRequest(fn, retries - 1, delay * 2);
      }
      throw error;
    }
  },

  shouldRetry(error) {
    return error.code === 'ECONNABORTED' || 
           error.code === 'ETIMEDOUT' ||
           error.response?.status === 429 ||
           error.message.includes('network');
  },

  formatError(error) {
    if (error.response) {
      return new Error(`Telegram API Error: ${error.response.data.description || error.message}`);
    }
    return new Error(`Network Error: ${error.message}`);
  }
};

// Clean cache periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of requestCache.entries()) {
    if (now - value.timestamp > CACHE_TTL) {
      requestCache.delete(key);
    }
  }
}, CACHE_TTL);

export default axiosInstance;
