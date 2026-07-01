import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID, pbkdf2Sync, timingSafeEqual, randomBytes } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { getBusinessPreset } from '../src/lib/business.js';

const dataDir = path.resolve(process.cwd(), 'data');
const dbPath = path.join(dataDir, 'kadey.json');
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const hasSupabase = Boolean(supabaseUrl && supabaseServiceKey);
const supabase = hasSupabase ? createClient(supabaseUrl, supabaseServiceKey, { auth: { persistSession: false } }) : null;

const emptyDb = () => ({
  accounts: [],
  users: [],
  sessions: [],
  passwordResets: [],
  onboardingTokens: [],
  customers: [],
  bookings: [],
  items: [],
  payments: [],
  subscriptions: [],
  paymentLinks: [],
  notifications: [],
  emailLog: [],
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

let cachedDb = null;
let writeQueue = Promise.resolve();

function normalizeDb(raw = {}) {
  const db = { ...emptyDb(), ...raw };

  if (!Array.isArray(db.accounts) && db.account) db.accounts = [db.account];
  if (!Array.isArray(db.users) && db.user) db.users = [db.user];
  if (!Array.isArray(db.sessions) && db.session) db.sessions = [db.session];

  Object.keys(db).forEach((key) => {
    if (Array.isArray(emptyDb()[key]) && !Array.isArray(db[key])) db[key] = [];
  });

  return db;
}

function recordToRow(record) {
  return {
    id: record.id,
    account_id: record.accountId || null,
    payload: record,
  };
}

function rowToRecord(row) {
  return {
    id: row.id,
    accountId: row.account_id || row.accountId || null,
    ...(row.payload || {}),
  };
}

async function loadFromSupabase() {
  const db = emptyDb();
  for (const table of tableNames) {
    const { data, error } = await supabase.from(tableNameFor(table)).select('*');
    if (error) throw error;
    db[table] = (data || []).map(rowToRecord);
  }
  return normalizeDb(db);
}

async function saveToSupabase(db) {
  for (const table of tableNames) {
    const { error: deleteError } = await supabase.from(tableNameFor(table)).delete().neq('id', '__delete_all__');
    if (deleteError) throw deleteError;
    const rows = (db[table] || []).map(recordToRow);
    if (rows.length > 0) {
      const { error: insertError } = await supabase.from(tableNameFor(table)).insert(rows);
      if (insertError) throw insertError;
    }
  }
  cachedDb = normalizeDb(db);
  return cachedDb;
}

export function uid() {
  return randomUUID();
}

export function nowIso(date = new Date()) {
  return date.toISOString();
}

export function dateOnly(date = new Date()) {
  return nowIso(date).slice(0, 10);
}

export function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function passwordStrength(password) {
  return typeof password === 'string' && password.length >= 8;
}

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

async function ensureDbFile() {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    await fs.access(dbPath);
  } catch {
    await fs.writeFile(dbPath, JSON.stringify(emptyDb(), null, 2), 'utf8');
  }
}

export async function loadDb() {
  if (cachedDb) return cachedDb;
  if (hasSupabase) {
    cachedDb = await loadFromSupabase();
    return cachedDb;
  }

  await ensureDbFile();
  const raw = await fs.readFile(dbPath, 'utf8');
  cachedDb = normalizeDb(JSON.parse(raw));
  await saveDb(cachedDb);
  return cachedDb;
}

export async function saveDb(db) {
  cachedDb = db;
  if (hasSupabase) {
    return saveToSupabase(normalizeDb(db));
  }
  writeQueue = writeQueue.then(() => fs.writeFile(dbPath, JSON.stringify(db, null, 2), 'utf8'));
  await writeQueue;
  return db;
}

export async function updateDb(mutator) {
  const db = await loadDb();
  await mutator(db);
  await saveDb(normalizeDb(db));
  return db;
}

export function publicLabels(account) {
  return getBusinessPreset(account.businessType);
}

export function getAccountState(account) {
  const now = new Date();
  const trialEndsAt = account.trialEndsAt ? new Date(account.trialEndsAt) : null;
  const subscriptionEndsAt = account.subscriptionEndsAt ? new Date(account.subscriptionEndsAt) : null;

  const activeSubscription = account.plan === 'starter' || account.plan === 'growth';
  const paidActive = activeSubscription && (!subscriptionEndsAt || subscriptionEndsAt > now) && account.subscriptionStatus !== 'canceled';
  const trialActive = account.plan === 'trial' && trialEndsAt && trialEndsAt > now;
  const locked = !trialActive && !paidActive;

  return {
    locked,
    trialActive,
    paidActive,
    trialEndsAt: trialEndsAt ? trialEndsAt.toISOString() : null,
  };
}

export function accountCanMutate(account) {
  return !getAccountState(account).locked;
}

export function planRules(plan) {
  if (plan === 'growth') return { customerLimit: null, exportEnabled: true, prioritySupport: true, features: { paymentLinks: true } };
  if (plan === 'starter') return { customerLimit: 50, exportEnabled: false, prioritySupport: false, features: { paymentLinks: true } };
  return { customerLimit: null, exportEnabled: true, prioritySupport: false, features: { paymentLinks: true } };
}

export function newAccount({ businessName, ownerName, businessType, currency }) {
  const createdAt = nowIso();
  return {
    id: uid(),
    businessName,
    ownerName,
    businessType,
    currency,
    inventoryEnabled: getBusinessPreset(businessType).inventoryEnabled,
    plan: 'setup',
    subscriptionStatus: 'pending_verification',
    onboardingComplete: false,
    trialStartedAt: null,
    trialEndsAt: null,
    subscriptionStartsAt: null,
    subscriptionEndsAt: null,
    nextBillingAt: null,
    createdAt,
    updatedAt: createdAt,
    deletedAt: null,
    emailVerifiedAt: null,
    marketingOptIn: false,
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
