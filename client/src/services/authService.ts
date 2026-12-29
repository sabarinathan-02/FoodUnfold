import { DEFAULT_USER_PREFERENCES } from '@/data/community';
import { readStorage, STORAGE_KEYS, writeStorage } from './storageService';

export interface StoredAccount {
  name: string;
  email: string;
  passwordHash: string;
  provider: 'email' | 'google' | 'facebook';
  picture?: string;
  role: 'explorer' | 'admin';
  createdAt: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  user?: {
    name: string;
    email: string;
    picture?: string;
    role: 'explorer' | 'admin';
    provider?: 'email' | 'google' | 'facebook';
  };
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function formatNameFromEmail(email: string): string {
  const local = email.split('@')[0]?.split('+')[0] ?? 'Explorer';
  const words = local
    .replace(/[._-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'Explorer';
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

function simpleFallbackHash(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return `fb-${(h1 >>> 0).toString(16)}${(h2 >>> 0).toString(16)}`;
}

async function hashPassword(password: string, email: string): Promise<string> {
  const payload = `foodunfold:${normalizeEmail(email)}:${password}`;
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const data = new TextEncoder().encode(payload);
      const digest = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fall through to deterministic fallback
  }
  return simpleFallbackHash(payload);
}

function readAccounts(): StoredAccount[] {
  return readStorage<StoredAccount[]>(STORAGE_KEYS.ACCOUNTS, []);
}

function writeAccounts(accounts: StoredAccount[]): void {
  writeStorage(STORAGE_KEYS.ACCOUNTS, accounts);
}

async function ensureSeedAccount(): Promise<StoredAccount[]> {
  const existing = readAccounts();
  if (existing.length > 0) return existing;

  const seedHash = await hashPassword('foodunfold123', DEFAULT_USER_PREFERENCES.email);
  const seeded: StoredAccount[] = [
    {
      name: DEFAULT_USER_PREFERENCES.name,
      email: normalizeEmail(DEFAULT_USER_PREFERENCES.email),
      passwordHash: seedHash,
      provider: 'email',
      role: 'explorer',
      createdAt: new Date().toISOString(),
    },
  ];
  writeAccounts(seeded);
  return seeded;
}

export const authService = {
  async registerAccount(input: { name: string; email: string; password: string }): Promise<AuthResult> {
    const accounts = await ensureSeedAccount();
    const email = normalizeEmail(input.email);
    const name = input.name.trim();

    if (accounts.some((a) => normalizeEmail(a.email) === email)) {
      return { ok: false, error: 'An account with this email already exists. Try signing in instead.' };
    }

    const passwordHash = await hashPassword(input.password, email);
    const created: StoredAccount = {
      name,
      email,
      passwordHash,
      provider: 'email',
      role: 'explorer',
      createdAt: new Date().toISOString(),
    };

    writeAccounts([created, ...accounts]);
    return {
      ok: true,
      user: { name: created.name, email: created.email, role: created.role, provider: 'email' },
    };
  },

  async authenticateAccount(input: { email: string; password: string }): Promise<AuthResult> {
    const accounts = await ensureSeedAccount();
    const email = normalizeEmail(input.email);
    const found = accounts.find((a) => normalizeEmail(a.email) === email);

    if (!found) {
      return { ok: false, error: 'No account found for this email. Please create an account.' };
    }

    if (found.provider !== 'email' && !found.passwordHash) {
      return {
        ok: false,
        error: `This email uses ${found.provider === 'google' ? 'Google' : 'Facebook'} sign-in. Please continue with ${found.provider === 'google' ? 'Google' : 'Facebook'}.`,
      };
    }

    const candidateHash = await hashPassword(input.password, email);
    if (candidateHash !== found.passwordHash) {
      return { ok: false, error: 'Incorrect password. Please try again or reset your password.' };
    }

    return {
      ok: true,
      user: { name: found.name, email: found.email, role: found.role, provider: found.provider },
    };
  },

  async socialSignIn(input: {
    provider: 'google' | 'facebook';
    name: string;
    email: string;
    picture?: string;
  }): Promise<AuthResult> {
    const accounts = await ensureSeedAccount();
    const email = normalizeEmail(input.email);
    const name = input.name.trim() || formatNameFromEmail(email);
    const existingIdx = accounts.findIndex((a) => normalizeEmail(a.email) === email);

    if (existingIdx !== -1) {
      const updated = [...accounts];
      updated[existingIdx] = {
        ...updated[existingIdx],
        name: name || updated[existingIdx].name,
        picture: input.picture ?? updated[existingIdx].picture,
        provider: input.provider,
      };
      writeAccounts(updated);
      return {
        ok: true,
        user: {
          name: updated[existingIdx].name,
          email: updated[existingIdx].email,
          picture: updated[existingIdx].picture,
          role: updated[existingIdx].role,
          provider: input.provider,
        },
      };
    }

    const created: StoredAccount = {
      name,
      email,
      passwordHash: '',
      provider: input.provider,
      picture: input.picture,
      role: 'explorer',
      createdAt: new Date().toISOString(),
    };
    writeAccounts([created, ...accounts]);
    return {
      ok: true,
      user: {
        name: created.name,
        email: created.email,
        picture: created.picture,
        role: created.role,
        provider: input.provider,
      },
    };
  },

  async accountExists(email: string): Promise<boolean> {
    const accounts = await ensureSeedAccount();
    const norm = normalizeEmail(email);
    return accounts.some((a) => normalizeEmail(a.email) === norm);
  },

  async resetPassword(email: string, newPassword: string): Promise<AuthResult> {
    const accounts = await ensureSeedAccount();
    const norm = normalizeEmail(email);
    const idx = accounts.findIndex((a) => normalizeEmail(a.email) === norm);
    if (idx === -1) {
      return { ok: false, error: 'No account found for this email address.' };
    }
    const passwordHash = await hashPassword(newPassword, norm);
    const updated = [...accounts];
    updated[idx] = { ...updated[idx], passwordHash, provider: 'email' };
    writeAccounts(updated);
    return {
      ok: true,
      user: { name: updated[idx].name, email: updated[idx].email, role: updated[idx].role, provider: 'email' },
    };
  },
};
