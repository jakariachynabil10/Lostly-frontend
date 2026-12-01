import axios from "axios";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

let isAccountRestricted = false;
let restrictionGeneration = 0;
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: string | null) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

export function clearAccountRestriction(): void {
  isAccountRestricted = false;
  restrictionGeneration += 1;
}

export function isAccountRestrictedError(error: unknown): boolean {
  return (
    axios.isAxiosError<{ code?: string }>(error) &&
    error.response?.status === 403 &&
    error.response.data?.code === "ACCOUNT_RESTRICTED"
  );
}

function notifyAccountRestricted(): void {
  isAccountRestricted = true;
  restrictionGeneration += 1;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("lostly_account_restricted"));
  }
}

// Request interceptor to attach Bearer token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      if (isAccountRestricted && !config.url?.includes("/auth/logout")) {
        return Promise.reject(new axios.CanceledError("Account restricted"));
      }
      const token = localStorage.getItem("lostly_access_token");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isLoginRequest = originalRequest?.url?.includes("/auth/login");

    if (isAccountRestrictedError(error) && !isLoginRequest) {
      processQueue(error, null);
      isRefreshing = false;
      notifyAccountRestricted();
      return Promise.reject(error);
    }

    // Do not attempt refresh on auth login/register/refresh endpoints
    if (
      originalRequest?.url?.includes("/auth/login") ||
      originalRequest?.url?.includes("/auth/register") ||
      originalRequest?.url?.includes("/auth/refresh")
    ) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise<string | null>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken =
        typeof window !== "undefined"
          ? localStorage.getItem("lostly_refresh_token")
          : null;

      if (!refreshToken) {
        isRefreshing = false;
        return Promise.reject(error);
      }

      const currentRestrictionGeneration = restrictionGeneration;
      try {
        const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refreshToken,
        });
        if (
          isAccountRestricted ||
          currentRestrictionGeneration !== restrictionGeneration
        ) {
          throw new axios.CanceledError("Account access changed during refresh");
        }

        const newAccessToken = data.data.accessToken;
        const newRefreshToken = data.data.refreshToken;

        if (typeof window !== "undefined") {
          localStorage.setItem("lostly_access_token", newAccessToken);
          localStorage.setItem("lostly_refresh_token", newRefreshToken);
        }

        api.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        processQueue(null, newAccessToken);
        isRefreshing = false;

        return api(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        isRefreshing = false;
        if (isAccountRestrictedError(refreshErr)) {
          notifyAccountRestricted();
        } else if (
          currentRestrictionGeneration !== restrictionGeneration
        ) {
          return Promise.reject(refreshErr);
        } else if (typeof window !== "undefined") {
          localStorage.removeItem("lostly_access_token");
          localStorage.removeItem("lostly_refresh_token");
          localStorage.removeItem("lostly_user");
          window.dispatchEvent(new Event("lostly_logout"));
        }
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);
