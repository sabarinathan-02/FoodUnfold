export interface OAuthProfile {
  provider: 'google' | 'facebook';
  name: string;
  email: string;
  picture?: string;
}

export interface OAuthResult {
  ok: boolean;
  profile?: OAuthProfile;
  error?: string;
  needsSetup?: boolean;
}

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() ?? '';
const FACEBOOK_APP_ID = import.meta.env.VITE_FACEBOOK_APP_ID?.trim() ?? '';

let googleScriptPromise: Promise<void> | null = null;
let facebookScriptPromise: Promise<void> | null = null;
let fbInitialized = false;
let lastGoogleToken: string | null = null;

function loadScript(src: string, id: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.getElementById(id) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded === 'true') resolve();
      else {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)), { once: true });
      }
      return;
    }

    const script = document.createElement('script');
    script.id = id;
    script.src = src;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      script.dataset.loaded = 'true';
      resolve();
    };
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

export function getOAuthConfigStatus() {
  return {
    googleConfigured: Boolean(GOOGLE_CLIENT_ID),
    facebookConfigured: Boolean(FACEBOOK_APP_ID),
  };
}

export async function signInWithGoogle(): Promise<OAuthResult> {
  if (!GOOGLE_CLIENT_ID) {
    console.warn('Missing VITE_GOOGLE_CLIENT_ID in client/.env');
    return {
      ok: false,
      needsSetup: true,
      error: 'Something went wrong. Google sign-in is unavailable right now — please try email sign-in.',
    };
  }

  try {
    if (!googleScriptPromise) {
      googleScriptPromise = loadScript('https://accounts.google.com/gsi/client', 'google-gsi-sdk');
    }
    await googleScriptPromise;

    if (!window.google?.accounts?.oauth2) {
      return { ok: false, error: 'Something went wrong. Please try again in a moment.' };
    }

    return await new Promise<OAuthResult>((resolve) => {
      let settled = false;
      const done = (result: OAuthResult) => {
        if (settled) return;
        settled = true;
        resolve(result);
      };

      const client = window.google!.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'openid email profile',
        callback: async (tokenResponse) => {
          if (tokenResponse.error || !tokenResponse.access_token) {
            if (tokenResponse.error) console.error('Google OAuth error:', tokenResponse);
            done({
              ok: false,
              error: 'Sign-in was cancelled. Please try again.',
            });
            return;
          }

          lastGoogleToken = tokenResponse.access_token;
          try {
            const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
            });
            if (!res.ok) {
              console.error('Google userinfo HTTP error:', res.status);
              done({ ok: false, error: 'Something went wrong. Please try again.' });
              return;
            }
            const info = (await res.json()) as { name?: string; email?: string; picture?: string };
            if (!info.email) {
              done({ ok: false, error: 'Something went wrong. Please try email sign-in.' });
              return;
            }
            done({
              ok: true,
              profile: {
                provider: 'google',
                name: info.name || info.email.split('@')[0],
                email: info.email,
                picture: info.picture,
              },
            });
          } catch (err) {
            console.error('Google userinfo fetch error:', err);
            done({ ok: false, error: 'Something went wrong. Please try again.' });
          }
        },
        error_callback: (err) => {
          console.error('Google OAuth popup error:', err);
          done({
            ok: false,
            error:
              err.type === 'popup_closed'
                ? 'Sign-in was cancelled. Please try again.'
                : 'Something went wrong. Please try again.',
          });
        },
      });

      client.requestAccessToken({ prompt: 'select_account' });
    });
  } catch (err) {
    googleScriptPromise = null;
    console.error('Google SDK load error:', err);
    return {
      ok: false,
      error: 'Something went wrong. Please check your connection and try again.',
    };
  }
}

export async function signInWithFacebook(): Promise<OAuthResult> {
  if (!FACEBOOK_APP_ID) {
    console.warn('Missing VITE_FACEBOOK_APP_ID in client/.env');
    return {
      ok: false,
      needsSetup: true,
      error: 'Something went wrong. Facebook sign-in is unavailable right now — please try email sign-in.',
    };
  }

  try {
    if (!facebookScriptPromise) {
      facebookScriptPromise = loadScript('https://connect.facebook.net/en_US/sdk.js', 'facebook-jssdk');
    }
    await facebookScriptPromise;

    if (!window.FB) {
      return { ok: false, error: 'Something went wrong. Please try again in a moment.' };
    }

    if (!fbInitialized) {
      window.FB.init({
        appId: FACEBOOK_APP_ID,
        cookie: true,
        xfbml: false,
        version: 'v21.0',
      });
      fbInitialized = true;
    }

    return await new Promise<OAuthResult>((resolve) => {
      window.FB!.login(
        (response) => {
          if (response.status !== 'connected') {
            resolve({ ok: false, error: 'Sign-in was cancelled. Please try again.' });
            return;
          }

          window.FB!.api('/me?fields=name,email,picture.type(large)', (user) => {
            if (user.error || !user.email) {
              if (user.error) console.error('Facebook profile error:', user.error);
              resolve({
                ok: false,
                error: 'Something went wrong. Please try email sign-in.',
              });
              return;
            }
            resolve({
              ok: true,
              profile: {
                provider: 'facebook',
                name: user.name || user.email.split('@')[0],
                email: user.email,
                picture: user.picture?.data?.url,
              },
            });
          });
        },
        { scope: 'public_profile,email' }
      );
    });
  } catch (err) {
    facebookScriptPromise = null;
    console.error('Facebook SDK load error:', err);
    return {
      ok: false,
      error: 'Something went wrong. Please check your connection and try again.',
    };
  }
}

export function revokeOAuthSessions(): void {
  if (lastGoogleToken && window.google?.accounts?.oauth2) {
    window.google.accounts.oauth2.revoke(lastGoogleToken);
    lastGoogleToken = null;
  }
  if (fbInitialized && window.FB) {
    try {
      window.FB.logout();
    } catch {
      // Ignore if not connected to FB
    }
  }
}
