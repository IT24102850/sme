import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID, pbkdf2Sync, timingSafeEqual, randomBytes } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { getBusinessPreset } from '../src/lib/business.js';

// ── Supabase ──────────────────────────────────────────────
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const hasSupabase = Boolean(supabaseUrl && supabaseServiceKey);
export const supabase = hasSupabase 
  ? createClient(supabaseUrl, supabaseServiceKey, { auth: { persistSession: false } }) 
  : null;

// ── JSON file fallback ────────────────────────────────────
const dataDir = path.resolve(process.cwd(), 'data');
const dbPath = path.join(dataDir, 'kadey.json');

// ── Cache ─────────────────────────────────────────────────
let cachedDb = null;
let writeQueue = Promise.resolve();

// ── Empty DB template ─────────────────────────────────────
const emptyDb = () => ({
  accounts: [], users: [], sessions: [], passwordResets: [], onboardingTokens: [],
  customers: [], bookings: [], items: [], payments: [], subscriptions: [],
  paymentLinks: [], notifications: [], emailLog: [],
});

const tableNames = Object.keys(emptyDb());

const tableMap = {
  passwordResets: 'password_resets',
  onboardingTokens: 'onboarding_tokens',
  paymentLinks: 'payment_links',
  emailLog: 'email_log',
};

function tableNameFor(key) {
  return tableMap[key] || key;
}

// ── Helpers ───────────────────────────────────────────────
function normalizeDb(raw = {}) {
  const db = { ...emptyDb(), ...raw };
  Object.keys(db).forEach((key) => {
    if (Array.isArray(emptyDb()[key]) && !Array.isArray(db[key])) db[key] = [];
  });
  return db;
}

export function recordToRow(record) {
  const { id, accountId, ...rest } = record;
  return {
    id: record.id,
    account_id: record.accountId || null,
    payload: rest,
    created_at: record.createdAt || new Date().toISOString(),
    updated_at: record.updatedAt || record.createdAt || new Date().toISOString(),
  };
}

export function rowToRecord(row) {
  return {
    id: row.id,
    accountId: row.account_id || null,
    ...(row.payload || {}),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ── Supabase I/O ──────────────────────────────────────────
async function loadFromSupabase() {
  const db = emptyDb();
  for (const table of tableNames) {  // ✅ FIXED: was 'tables'
    const { data, error } = await supabase.from(tableNameFor(table)).select('*');
    if (error) {
      console.error(`[DB] Load error ${table}:`, error.message);
      continue;
    }
    db[table] = (data || []).map(rowToRecord);
  }
  return normalizeDb(db);
}

async function saveToSupabase(db) {
  for (const table of tableNames) {  // ✅ FIXED: was 'tables'
    const records = db[table] || [];
    
    for (const record of records) {
      const row = recordToRow(record);
      const { error } = await supabase
        .from(tableNameFor(table))
        .upsert(row, { onConflict: 'id' });
        
      if (error) {
        console.error(`[DB] Upsert error ${table}:`, error.message);
      }
    }
  }
  return normalizeDb(db);
}

// ── JSON file I/O ─────────────────────────────────────────
async function ensureDbFile() {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    await fs.access(dbPath);
  } catch {
    await fs.writeFile(dbPath, JSON.stringify(emptyDb(), null, 2), 'utf8');
  }
}

async function loadFromFile() {
  await ensureDbFile();
  const raw = await fs.readFile(dbPath, 'utf8');
  return normalizeDb(JSON.parse(raw));
}

async function saveToFile(db) {
  writeQueue = writeQueue.then(() => 
    fs.writeFile(dbPath, JSON.stringify(db, null, 2), 'utf8')
  );
  await writeQueue;
  return db;
}

// ── Public API ────────────────────────────────────────────
export async function loadDb() {
  if (cachedDb) return cachedDb;
  
  if (hasSupabase) {
    cachedDb = await loadFromSupabase();
    return cachedDb;
  }
  
  cachedDb = await loadFromFile();
  return cachedDb;
}

export async function saveDb(db) {
  cachedDb = null;
  
  if (hasSupabase) {
    cachedDb = await saveToSupabase(normalizeDb(db));
    return cachedDb;
  }
  
  cachedDb = await saveToFile(normalizeDb(db));
  return cachedDb;
}

export async function updateDb(mutator) {
  const db = await loadDb();
  await mutator(db);
  await saveDb(normalizeDb(db));
  return db;
}

// ── Utilities ─────────────────────────────────────────────
export function uid() { return randomUUID(); }
export function nowIso(date = new Date()) { return date.toISOString(); }
export function dateOnly(date = new Date()) { return nowIso(date).slice(0, 10); }
export function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}
export function passwordStrength(password) { return typeof password === 'string' && password.length >= 8; }
export function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const hash = pbkdf2Sync(password, salt, 120000, 64, 'sha512').toString('hex');
  return { salt, hash };
}
export function verifyPassword(password, salt, storedHash) {
  const { hash } = hashPassword(password, salt);
  const left = Buffer.from(hash, 'hex');
  const right = Buffer.from(storedHash, 'hex');
  return left.length === right.length && timingSafeEqual(left, right);
}
export function publicLabels(account) { return getBusinessPreset(account.businessType); }
export function getAccountState(account) {
  const now = new Date();
  const trialEndsAt = account.trialEndsAt ? new Date(account.trialEndsAt) : null;
  const subscriptionEndsAt = account.subscriptionEndsAt ? new Date(account.subscriptionEndsAt) : null;
  const activeSubscription = account.plan === 'starter' || account.plan === 'growth';
  const paidActive = activeSubscription && (!subscriptionEndsAt || subscriptionEndsAt > now) && account.subscriptionStatus !== 'canceled';
  const trialActive = account.plan === 'trial' && trialEndsAt && trialEndsAt > now;
  return { locked: !trialActive && !paidActive, trialActive, paidActive, trialEndsAt: trialEndsAt ? trialEndsAt.toISOString() : null };
}
export function accountCanMutate(account) { return !getAccountState(account).locked; }
export function planRules(plan) {
  if (plan === 'growth') return { customerLimit: null, exportEnabled: true, prioritySupport: true, features: { paymentLinks: true } };
  if (plan === 'starter') return { customerLimit: 50, exportEnabled: false, prioritySupport: false, features: { paymentLinks: true } };
  return { customerLimit: null, exportEnabled: true, prioritySupport: false, features: { paymentLinks: true } };
}
export function newAccount({ businessName, ownerName, businessType, currency }) {
  const createdAt = nowIso();
  return {
    id: uid(), businessName, ownerName, businessType, currency,
    inventoryEnabled: getBusinessPreset(businessType).inventoryEnabled,
    plan: 'setup', subscriptionStatus: 'pending_verification',
    onboardingComplete: false, trialStartedAt: null, trialEndsAt: null,
    subscriptionStartsAt: null, subscriptionEndsAt: null, nextBillingAt: null,
    createdAt, updatedAt: createdAt, deletedAt: null,
    emailVerifiedAt: null, marketingOptIn: false,
  };
}
export function createSessionRecord({ userId, accountId, rememberMe }) {
  const token = randomBytes(32).toString('hex');
  const createdAt = nowIso();
  const expiresAt = addDays(new Date(), rememberMe ? 30 : 7).toISOString();
  return { id: uid(), token, userId, accountId, createdAt, expiresAt };
}
export async function addNotification(db, accountId, type, subject, body) {
  db.notifications.push({ id: uid(), accountId, type, subject, body, createdAt: nowIso(), readAt: null });
}
export async function addEmailLog(db, accountId, to, subject, body, status = 'queued') {
  db.emailLog.push({ id: uid(), accountId, to, subject, body, status, createdAt: nowIso() });
}