export const canUseCloud = Boolean(
  import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_AUTH_DOMAIN
  && import.meta.env.VITE_FIREBASE_PROJECT_ID && import.meta.env.VITE_FIREBASE_APP_ID,
);

export const canUseGoogleSignIn = import.meta.env.VITE_FIREBASE_GOOGLE_SIGN_IN === 'true';
