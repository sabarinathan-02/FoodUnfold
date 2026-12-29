/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_CLIENT_ID?: string;
  readonly VITE_FACEBOOK_APP_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface GoogleTokenClient {
  requestAccessToken: (options?: { prompt?: string }) => void;
}

interface FacebookLoginResponse {
  status: 'connected' | 'not_authorized' | 'unknown';
  authResponse?: { accessToken: string };
}

interface FacebookUserResponse {
  name?: string;
  email?: string;
  picture?: { data?: { url?: string } };
  error?: { message?: string };
}

interface Window {
  google?: {
    accounts: {
      oauth2: {
        initTokenClient: (config: {
          client_id: string;
          scope: string;
          callback: (response: GoogleTokenResponse) => void;
          error_callback?: (error: { type?: string; message?: string }) => void;
        }) => GoogleTokenClient;
        revoke: (token: string, done?: () => void) => void;
      };
    };
  };
  FB?: {
    init: (config: { appId: string; cookie: boolean; xfbml: boolean; version: string }) => void;
    login: (callback: (response: FacebookLoginResponse) => void, options?: { scope: string }) => void;
    api: (path: string, callback: (response: FacebookUserResponse) => void) => void;
    logout: (callback?: () => void) => void;
  };
  fbAsyncInit?: () => void;
}
