import { User } from '../types';
import { getUserByEmail, validateUserPassword, initializeDefaultUsers } from './userService';

const FAILED_ATTEMPTS_KEY = 'cms_auth_failed_attempts';
const LOCKOUTS_KEY = 'cms_auth_lockouts';
const CURRENT_USER_KEY = 'cms_auth_current_user';

const MAX_FAILED_ATTEMPTS = 3;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

type FailedAttemptsMap = Record<string, number>;
type LockoutMap = Record<string, number>;

function readFailedAttempts(): FailedAttemptsMap {
  try {
    const raw = localStorage.getItem(FAILED_ATTEMPTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeFailedAttempts(map: FailedAttemptsMap) {
  try {
    localStorage.setItem(FAILED_ATTEMPTS_KEY, JSON.stringify(map));
  } catch {}
}

function readLockouts(): LockoutMap {
  try {
    const raw = localStorage.getItem(LOCKOUTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLockouts(map: LockoutMap) {
  try {
    localStorage.setItem(LOCKOUTS_KEY, JSON.stringify(map));
  } catch {}
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isLocked(email: string): { locked: boolean; until?: number } {
  const e = normalizeEmail(email);
  const lockouts = readLockouts();
  const until = lockouts[e];
  if (!until) return { locked: false };
  const now = Date.now();
  if (now >= until) {
    delete lockouts[e];
    writeLockouts(lockouts);
    return { locked: false };
  }
  return { locked: true, until };
}

export function getRemainingAttempts(email: string): number {
  const e = normalizeEmail(email);
  const attempts = readFailedAttempts();
  const count = attempts[e] || 0;
  return Math.max(0, MAX_FAILED_ATTEMPTS - count);
}

function recordFailure(email: string) {
  const e = normalizeEmail(email);
  const attempts = readFailedAttempts();
  const next = (attempts[e] || 0) + 1;
  attempts[e] = next;
  writeFailedAttempts(attempts);
  if (next >= MAX_FAILED_ATTEMPTS) {
    const lockouts = readLockouts();
    lockouts[e] = Date.now() + LOCKOUT_DURATION_MS;
    writeLockouts(lockouts);
  }
}

function resetFailures(email: string) {
  const e = normalizeEmail(email);
  const attempts = readFailedAttempts();
  if (attempts[e]) {
    delete attempts[e];
    writeFailedAttempts(attempts);
  }
  const lockouts = readLockouts();
  if (lockouts[e]) {
    delete lockouts[e];
    writeLockouts(lockouts);
  }
}

function findUserByEmail(email: string): User | null {
  return getUserByEmail(email);
}

function verifyPassword(user: User, password: string): boolean {
  return validateUserPassword(user.id, password);
}

export async function login(email: string, password: string): Promise<User> {
  const lock = isLocked(email);
  if (lock.locked) {
    const remainingMs = (lock.until as number) - Date.now();
    const minutes = Math.ceil(remainingMs / 60000);
    const err: any = new Error(`Account locked. Try again in ${minutes} minute(s).`);
    err.code = 'LOCKED';
    throw err;
  }

  const user = findUserByEmail(email);
  if (!user || !verifyPassword(user, password)) {
    recordFailure(email);
    const remaining = getRemainingAttempts(email);
    const err: any = new Error(remaining === 0 ? 'Too many failed attempts. Account locked.' : `Invalid credentials. ${remaining} attempt(s) left.`);
    err.code = remaining === 0 ? 'LOCKED' : 'INVALID_CREDENTIALS';
    throw err;
  }

  resetFailures(email);
  try {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } catch {}
  return user;
}

export function getCurrentUser(): User | null {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function logout() {
  try {
    localStorage.removeItem(CURRENT_USER_KEY);
  } catch {}
}

// Clear all lockouts and failed attempts (for development/admin use)
export function clearAllLockouts(): void {
  try {
    localStorage.removeItem(FAILED_ATTEMPTS_KEY);
    localStorage.removeItem(LOCKOUTS_KEY);
    console.log('All lockouts and failed attempts cleared');
  } catch (error) {
    console.error('Error clearing lockouts:', error);
  }
}

export const AUTH_CONSTANTS = {
  MAX_FAILED_ATTEMPTS,
  LOCKOUT_DURATION_MS,
};
