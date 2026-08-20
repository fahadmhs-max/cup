import axios from 'axios';

export interface ApiErrorBody {
  statusCode?: number;
  message?: string | string[];
  error?: string;
}

export interface ParsedApiError {
  status: number | null;
  message: string;
  isNetworkError: boolean;
  fieldMessages?: string[];
}

const DEFAULT_MESSAGE = 'Something went wrong. Please try again.';

export const parseApiError = (error: unknown): ParsedApiError => {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      const isTimeout = error.code === 'ECONNABORTED';

      return {
        status: null,
        isNetworkError: true,
        message: isTimeout
          ? 'Request timed out. Please check your connection.'
          : 'No internet connection. Please try again.',
      };
    }

    const status = error.response.status;
    const body = error.response.data as ApiErrorBody | undefined;
    const rawMessage = body?.message;

    if (Array.isArray(rawMessage)) {
      return {
        status,
        isNetworkError: false,
        message: rawMessage[0] ?? DEFAULT_MESSAGE,
        fieldMessages: rawMessage,
      };
    }

    if (status === 429) {
      return {
        status,
        isNetworkError: false,
        message: rawMessage || 'Too many requests. Please try again shortly.',
      };
    }

    return {
      status,
      isNetworkError: false,
      message: rawMessage || body?.error || DEFAULT_MESSAGE,
    };
  }

  if (error instanceof Error) {
    return { status: null, isNetworkError: false, message: error.message };
  }

  return { status: null, isNetworkError: false, message: DEFAULT_MESSAGE };
};
