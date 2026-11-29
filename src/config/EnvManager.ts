const EnvManager = Object.freeze({
  TURNSTILE_SITE_KEY: import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim(),
  BACKEND_URL: import.meta.env.VITE_BACKEND_URL,
});

export default EnvManager;
