import axios, { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";
import { BASE_URL } from "@/shared/config/constants";
import { useAuthStore } from "@/shared/stores/authStore";
import { toast } from "sonner";

interface ApiErrorResponse {
  message?: string;
  error?: string;
  data?: unknown;
}

interface RefreshTokenResponse {
  data: {
    accessToken: string;
  };
}

interface QueueItem {
  resolve: (value?: string) => void;
  reject: (error?: Error) => void;
}

const apiRequest = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

const refreshApiRequest = axios.create({
  baseURL: BASE_URL,
  timeout: 5000,
});

let isRefreshing = false;
let failedQueue: QueueItem[] = [];
let isHandlingAuthFailure = false; // Flag to prevent multiple auth failure handlers

// Only these refresh replies mean the server rejected the token.
const REJECTED_REFRESH_STATUSES = new Set([400, 401, 403]);
const CONNECTION_ERROR_TOAST_ID = 'refresh-connection-failed';

// Failures this client has already told the user about.
const announcedErrors = new WeakSet<object>();

const markAnnounced = (error: unknown): void => {
  if (typeof error === 'object' && error !== null) {
    announcedErrors.add(error);
  }
};

/** True when the user has been told that the session expired or the server is unreachable. */
export const isAnnouncedByRequestClient = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && announcedErrors.has(error);

const processQueue = (error: Error | null, token: string | null = null): void => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token || undefined);
    }
  });

  failedQueue = [];
};

apiRequest.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

apiRequest.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalRequest = error.config;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401) {
      // Skip handling if we're already handling auth failure to prevent loops
      if (isHandlingAuthFailure) {
        markAnnounced(error);
        return Promise.reject(error);
      }

      if (originalRequest._retry) {
        handleAuthenticationFailure('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', error);
        return Promise.reject(error);
      }

      const { refreshToken } = useAuthStore.getState();

      // If no refresh token, handle auth failure immediately
      if (!refreshToken) {
        handleAuthenticationFailure('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', error);
        return Promise.reject(error);
      }

      // If already refreshing, queue this request
      if (isRefreshing) {
        // Retried once, like the first request: a second 401 signs out.
        originalRequest._retry = true;
        return new Promise<AxiosResponse>((resolve, reject) => {
          failedQueue.push({
            resolve: (token?: string) => {
              if (token && originalRequest.headers) {
                originalRequest.headers["Authorization"] = `Bearer ${token}`;
                resolve(apiRequest(originalRequest));
              } else {
                reject(new Error('Token refresh failed'));
              }
            },
            reject: (err?: Error) => reject(err || new Error('Queue processing failed'))
          });
        });
      }

      // Thử refresh token
      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const userId = localStorage.getItem("user_id") || "";
        const newToken = await refreshAccessToken(refreshToken, userId);

        useAuthStore.getState().setAccessToken(newToken);
        processQueue(null, newToken);

        if (originalRequest.headers) {
          originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
        }
        return apiRequest(originalRequest);

      } catch (refreshError) {
        const status = axios.isAxiosError(refreshError) ? refreshError.response?.status : undefined;

        if (status !== undefined && REJECTED_REFRESH_STATUSES.has(status)) {
          const queueError = new Error('Token refresh failed');
          processQueue(queueError, null);
          handleAuthenticationFailure('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', refreshError, queueError);
        } else {
          // Temporary failure: keep the session so that a later request can refresh again.
          const queueError = refreshError instanceof Error ? refreshError : new Error('Token refresh failed');
          processQueue(queueError);
          showConnectionError();
          markAnnounced(refreshError);
          markAnnounced(queueError);
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);


const showConnectionError = (): void => {
  // The id keeps repeated failures to one toast.
  toast.error('Không thể kết nối đến máy chủ. Vui lòng thử lại.', { id: CONNECTION_ERROR_TOAST_ID });
};

/** The toaster drops a toast raised before it mounts, as during the first load. */
export const replayConnectionError = (): void => {
  if (toast.getHistory().some(({ id }) => id === CONNECTION_ERROR_TOAST_ID)) {
    showConnectionError();
  }
};

const handleAuthenticationFailure = (message: string, ...errors: unknown[]): void => {
  // Prevent multiple calls to this function
  if (isHandlingAuthFailure) {
    errors.forEach(markAnnounced);
    return;
  }

  isHandlingAuthFailure = true;
  useAuthStore.getState().logout();

  if (typeof window !== 'undefined') {
    // Only show toast if not already on sign-in page to prevent multiple toasts
    if (!window.location.pathname.includes('/sign-in')) {
      toast.error(message, {
        duration: 2000,
      });
      errors.forEach(markAnnounced);

      setTimeout(() => {
        // Use replace to avoid adding to history
        window.location.replace('/sign-in');
        isHandlingAuthFailure = false; // Reset flag after redirect
      }, 2000);
    } else {
      // Already on sign-in page, just reset flag
      isHandlingAuthFailure = false;
    }
  } else {
    isHandlingAuthFailure = false;
  }
};

async function refreshAccessToken(refreshToken: string, userId: string) {
  const { data } = await refreshApiRequest.post<RefreshTokenResponse>(
    "/api/v1/auth/refresh",
    {
      userId,
      refreshToken
    }
  );

  return data.data.accessToken;
}

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    _retry?: boolean;
  }
}

export default apiRequest;
