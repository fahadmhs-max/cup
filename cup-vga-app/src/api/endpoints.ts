export const ENDPOINTS = {
  auth: {
    signup: '/auth/signup',
    verifyOtp: '/auth/verify-otp',
    setPassword: '/auth/set-password',
    resendOtp: '/auth/resend-otp',
    signin: '/auth/signin',
    google: '/auth/google',
    apple: '/auth/apple',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
  },
  users: {
    me: '/users/me',
    settings: '/users/me/settings',
  },
  restaurants: {
    list: '/restaurants/list',
    byId: (id: string) => `/restaurants/${id}`,
    root: '/restaurants',
    status: '/restaurants/status',
  },
  categories: {
    root: '/categories',
    byId: (id: string) => `/categories/${id}`,
  },
  favorites: {
    root: '/favorites',
    byRestaurantId: (restaurantId: string) => `/favorites/${restaurantId}`,
  },
  offers: {
    root: '/offers',
    discover: '/offers/discover',
    byId: (id: string) => `/offers/${id}`,
    statusById: (id: string) => `/offers/${id}/status`,
  },
  banners: {
    root: '/banners',
    clickById: (id: string) => `/banners/${id}/click`,
  },
  notifications: {
    root: '/notifications',
    readAll: '/notifications/read-all',
    readById: (id: string) => `/notifications/${id}/read`,
    deviceToken: '/notifications/device-token',
  },
  uploads: {
    image: '/uploads/image',
    document: '/uploads/document',
  },
  contactUs: {
    root: '/contact-us',
  },
  geo: {
    autocomplete: '/geo/autocomplete',
    place: (placeId: string) => `/geo/place/${placeId}`,
    reverse: '/geo/reverse',
    resolveUrl: '/geo/resolve-url',
  },
} as const;
