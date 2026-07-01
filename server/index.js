import 'dotenv/config.js';

console.log('🔧 ENV CHECK:', {
  url: process.env.SUPABASE_URL,
  keyExists: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
});

import express from 'express';
import cors from 'cors';
import { randomBytes } from 'node:crypto';import { supabase, loadDb, saveDb, updateDb, uid, nowIso, dateOnly, hashPassword, verifyPassword, passwordStrength, newAccount, createSessionRecord, getAccountState, planRules, accountCanMutate, addNotification, addEmailLog, publicLabels, addDays, recordToRow, rowToRecord } from './db.js';
import { getBusinessPreset } from '../src/lib/business.js';

process.on('unhandledRejection', (reason) => {
  console.error('UNHANDLED REJECTION:', reason);
});

const app = express();
const PORT = process.env.PORT || 3001;
const COOKIE_NAME = 'kadey_session';

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '1mb' }));

function parseCookies(cookieHeader = '') {
  return cookieHeader.split(';').reduce((acc, item) => {
    const [rawKey, ...rawValue] = item.trim().split('=');
    if (!rawKey) return acc;
    acc[decodeURIComponent(rawKey)] = decodeURIComponent(rawValue.join('='));
    return acc;
  }, {});
}

function setSessionCookie(res, token, expiresAt) {
  const expires = new Date(expiresAt).toUTCString();
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Expires=${expires}`);
}

function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Expires=Thu, 01 Jan 1970 00:00:00 GMT`);
}

async function currentSession(req) {
  const token = parseCookies(req.headers.cookie || '')[COOKIE_NAME];
  if (!token) return null;
  const db = await loadDb();
  const session = db.sessions.find((entry) => entry.token === token);
  if (!session) return null;
  if (new Date(session.expiresAt) < new Date()) return null;
  const user = db.users.find((entry) => entry.id === session.userId);
  const account = db.accounts.find((entry) => entry.id === session.accountId && !entry.deletedAt);
  if (!user || !account) return null;
  return { token, session, user, account };
}

async function requireAuth(req, res) {
  const session = await currentSession(req);
  if (!session) {
    res.status(401).json({ error: 'Not signed in' });
    return null;
  }
  return session;
}

function isLocked(account) {
  return getAccountState(account).locked;
}

function entityByName(db, entity) {
  if (!db[entity]) throw new Error(`Unknown entity: ${entity}`);
  return db[entity];
}

function limitError(entity, account) {
  const labels = publicLabels(account);
  if (entity === 'customers') {
    return `Your ${labels.label.toLowerCase()} plan limit has been reached. Upgrade to add more customers.`;
  }
  return 'This account is read-only right now.';
}

function createOnboardingToken(db, accountId, userId, reason = 'verify-email') {
  const token = randomBytes(24).toString('hex');
  db.onboardingTokens.push({
    id: uid(),
    accountId,
    userId,
    token,
    reason,
    createdAt: nowIso(),
    expiresAt: addDays(new Date(), 2).toISOString(),
    consumedAt: null,
  });
  return token;
}

function filterByAccount(entity, accountId) {
  return (record) => record.accountId === accountId;
}

async function writeNotification(db, accountId, type, subject, body) {
  await addNotification(db, accountId, type, subject, body);
  await addEmailLog(db, accountId, db.accounts.find((a) => a.id === accountId)?.ownerName || 'owner', subject, body, 'queued');
}

async function maybeSendTrialReminders(db) {
  const now = new Date();
  for (const account of db.accounts.filter((entry) => !entry.deletedAt)) {
    if (account.plan !== 'trial' || !account.onboardingComplete) continue;
    const trialEndsAt = new Date(account.trialEndsAt);
    const daysLeft = Math.ceil((trialEndsAt - now) / (1000 * 60 * 60 * 24));
    if (daysLeft <= 3 && daysLeft > 0 && !account.trialReminder3SentAt) {
      account.trialReminder3SentAt = nowIso();
      await writeNotification(db, account.id, 'trial-reminder', 'Trial ends soon', `Your Kadey trial ends in ${daysLeft} day${daysLeft === 1 ? '' : 's'}.`);
    }
    if (daysLeft <= 0 && !account.trialReminder0SentAt) {
      account.trialReminder0SentAt = nowIso();
      await writeNotification(db, account.id, 'trial-expired', 'Trial ended', 'Your trial has ended. Open Billing to choose a paid plan.');
    }
  }
}

async function refreshAutomations() {
  await updateDb(async (db) => {
    await maybeSendTrialReminders(db);
    return db;
  });
}

setInterval(() => {
  refreshAutomations().catch(() => {});
}, 1000 * 60 * 60);

app.get('/', (req, res) => {
  res.json({ message: 'Kadey API is running', status: 'ok' });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.post('/api/auth/signup', async (req, res) => {
  console.log('📥 SIGNUP REQUEST:', req.body);
  const { email, password, ownerName, businessName, contactNumber, businessType = 'generic' } = req.body || {};
  if (!email || !password || !ownerName || !businessName) {
    console.log('❌ Missing fields:', { email: !!email, password: !!password, ownerName: !!ownerName, businessName: !!businessName });
    return res.status(400).json({ error: 'Missing required fields' });
  }
  if (!passwordStrength(password)) return res.status(400).json({ error: 'Password must be at least 8 characters' });

  const normalizedEmail = String(email).trim().toLowerCase();

  try {
    // 1. Check if user already exists
    const { data: existingUser, error: userError } = await supabase
      .from('users')
      .select('id, payload->>email as email')
      .eq('payload->>email', normalizedEmail)
      .single();

    if (userError && userError.code !== 'PGRST116') { // PGRST116 = no rows found
      throw userError;
    }

    if (existingUser) {
      return res.status(409).json({ error: 'A user with this email already exists' });
    }

    // 2. Create the account record
    const accountRecord = newAccount({ businessName, ownerName, businessType, currency: 'LKR' });
    accountRecord.onboardingComplete = true;
    accountRecord.plan = 'trial';
    accountRecord.subscriptionStatus = 'trial';
    accountRecord.trialStartedAt = nowIso();
    accountRecord.trialEndsAt = addDays(new Date(), 14).toISOString();
    accountRecord.contactNumber = contactNumber;
    accountRecord.emailVerifiedAt = nowIso(); // Mark email as verified immediately

    const { data: newAccountData, error: accountError } = await supabase
      .from('accounts')
      .insert(recordToRow(accountRecord))
      .select()
      .single();

    if (accountError) throw accountError;

    // 3. Create the user record
    const { salt, hash } = hashPassword(password);
    const userRecord = { id: uid(), accountId: newAccountData.id, email: normalizedEmail, passwordSalt: salt, passwordHash: hash, emailVerifiedAt: nowIso(), createdAt: nowIso() };
    
    const { error: newUserError } = await supabase.from('users').insert(recordToRow(userRecord));
    if (newUserError) throw newUserError;

    // 4. Create a session to log the user in immediately
    const session = createSessionRecord({ userId: userRecord.id, accountId: newAccountData.id, rememberMe: true });
    const { error: sessionError } = await supabase.from('sessions').insert(recordToRow(session));
    if (sessionError) throw sessionError;

    // 5. Set the session cookie and send the response
    setSessionCookie(res, session.token, session.expiresAt);
    res.json({
      user: { id: userRecord.id, email: userRecord.email, emailVerified: true },
      account: rowToRecord(newAccountData),
      labels: publicLabels(rowToRecord(newAccountData)),
      planState: getAccountState(rowToRecord(newAccountData)),
    });

  } catch (error) {
    console.error('💥 SIGNUP DATABASE ERROR:', error);
    res.status(500).json({ error: 'Could not create account. Please try again later.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, rememberMe = true } = req.body || {};
    const normalizedEmail = String(email || '').trim().toLowerCase();
    console.log('🔍 LOGIN ATTEMPT:', normalizedEmail);

    // 1. Find the user by email directly in Supabase
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, account_id, payload')
      .eq('payload->>email', normalizedEmail)
      .single();

    if (userError || !userData) {
      console.log('👤 User not found in database.');
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = rowToRecord(userData);
    console.log('👤 User found:', !!user);

    // 2. Verify the password
    const passwordValid = verifyPassword(String(password || ''), user.passwordSalt, user.passwordHash);
    console.log('🔑 Password valid:', passwordValid);
    if (!passwordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // 3. Fetch the associated account
    const { data: accountData, error: accountError } = await supabase.from('accounts').select('*').eq('id', user.accountId).single();
    if (accountError || !accountData) return res.status(401).json({ error: 'Account not found' });
    const account = rowToRecord(accountData);
    if (!account) return res.status(401).json({ error: 'Account not found' });

    // 4. Create a session and save it to the database
    const session = createSessionRecord({ userId: user.id, accountId: account.id, rememberMe });
    const { error: sessionError } = await supabase.from('sessions').insert(recordToRow(session));
    if (sessionError) throw sessionError;

    // 5. Set the cookie and send the response
    setSessionCookie(res, session.token, session.expiresAt);
    res.json({ 
      user: { id: user.id, email: user.email, emailVerified: Boolean(user.emailVerifiedAt) },
      account,
      labels: publicLabels(account),
      planState: getAccountState(account)
    });
    
  } catch (err) {
    console.error('💥 LOGIN ERROR:', err.message);
    console.error(err.stack);
    res.status(500).json({ error: 'Server error during login' });
  }
});

app.post('/api/auth/logout', async (req, res) => {
  const session = await currentSession(req);
  if (session) {
    await updateDb(async (db) => {
      db.sessions = db.sessions.filter((entry) => entry.token !== session.token);
      return db;
    });
  }
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/me', async (req, res) => {
  const session = await requireAuth(req, res);
  if (!session) return;
  res.json({
    user: { id: session.user.id, email: session.user.email, emailVerified: Boolean(session.user.emailVerifiedAt) },
    account: session.account,
    labels: publicLabels(session.account),
    planState: getAccountState(session.account),
  });
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const { email } = req.body || {};
  const normalizedEmail = String(email || '').trim().toLowerCase();
  await updateDb(async (db) => {
    const user = db.users.find((entry) => entry.email === normalizedEmail);
    if (!user) return db;
    const token = randomBytes(24).toString('hex');
    db.passwordResets.push({ id: uid(), accountId: user.accountId, userId: user.id, token, type: 'reset-password', createdAt: nowIso(), expiresAt: addDays(new Date(), 1).toISOString(), consumedAt: null });
    await writeNotification(db, user.accountId, 'reset-password', 'Reset your password', `Open /api/auth/reset-password?token=${token} to reset ${normalizedEmail}.`);
    return db;
  });
  res.json({ ok: true });
});

app.post('/api/auth/reset-password', async (req, res) => {
  const { token, password } = req.body || {};
  if (!passwordStrength(String(password || ''))) return res.status(400).json({ error: 'Password must be at least 8 characters' });
  const db = await loadDb();
  const reset = db.passwordResets.find((entry) => entry.token === token && entry.type === 'reset-password' && !entry.consumedAt && new Date(entry.expiresAt) > new Date());
  if (!reset) return res.status(400).json({ error: 'Invalid reset token' });
  const user = db.users.find((entry) => entry.id === reset.userId);
  const { salt, hash } = hashPassword(String(password));
  user.passwordSalt = salt;
  user.passwordHash = hash;
  reset.consumedAt = nowIso();
  await saveDb(db);
  res.json({ ok: true });
});

app.get('/api/auth/verify-email', async (req, res) => {
  const { token } = req.query;
  const db = await loadDb();
  const verification = db.passwordResets.find((entry) => entry.token === token && entry.type === 'verify-email' && !entry.consumedAt);
  if (!verification) return res.status(400).json({ error: 'Invalid verification token' });
  const user = db.users.find((entry) => entry.id === verification.userId);
  const account = db.accounts.find((entry) => entry.id === verification.accountId);
  user.emailVerifiedAt = nowIso();
  account.emailVerifiedAt = nowIso();
  verification.consumedAt = nowIso();
  const onboardingToken = createOnboardingToken(db, account.id, user.id, 'verify-email');
  await saveDb(db);
  res.json({ ok: true, onboardingToken, user: { id: user.id, email: user.email, emailVerified: true }, account, labels: publicLabels(account), planState: getAccountState(account) });
});

app.post('/api/auth/complete-onboarding', async (req, res) => {
  const { token, businessName, ownerName, businessType = 'generic', currency = 'LKR', inventoryEnabled } = req.body || {};
  if (!token) return res.status(400).json({ error: 'Missing onboarding token' });
  if (!businessName || !ownerName) return res.status(400).json({ error: 'Missing required fields' });
  const db = await loadDb();
  const onboarding = db.onboardingTokens.find((entry) => entry.token === token && !entry.consumedAt && new Date(entry.expiresAt) > new Date());
  if (!onboarding) return res.status(400).json({ error: 'Invalid onboarding token' });
  const account = db.accounts.find((entry) => entry.id === onboarding.accountId && !entry.deletedAt);
  const user = db.users.find((entry) => entry.id === onboarding.userId && entry.accountId === account?.id);
  if (!account || !user) return res.status(404).json({ error: 'Account not found' });

  account.businessName = businessName;
  account.ownerName = ownerName;
  account.businessType = businessType;
  account.currency = currency;
  account.inventoryEnabled = typeof inventoryEnabled === 'boolean' ? inventoryEnabled : getBusinessPreset(businessType).inventoryEnabled;
  account.onboardingComplete = true;
  account.plan = 'trial';
  account.subscriptionStatus = 'trial';
  account.trialStartedAt = nowIso();
  account.trialEndsAt = addDays(new Date(), 14).toISOString();
  account.subscriptionStartsAt = account.trialStartedAt;
  account.subscriptionEndsAt = null;
  account.nextBillingAt = null;
  account.updatedAt = nowIso();

  onboarding.consumedAt = nowIso();
  const session = createSessionRecord({ userId: user.id, accountId: account.id, rememberMe: true });
  db.sessions.push(session);
  await saveDb(db);
  setSessionCookie(res, session.token, session.expiresAt);
  res.json({ user: { id: user.id, email: user.email, emailVerified: Boolean(user.emailVerifiedAt) }, account, labels: publicLabels(account), planState: getAccountState(account) });
});

app.get('/api/dashboard', async (req, res) => {
  const session = await requireAuth(req, res);
  if (!session) return;
  const db = await loadDb();
  const accountId = session.account.id;
  const customers = db.customers.filter(filterByAccount(null, accountId));
  const bookings = db.bookings.filter(filterByAccount(null, accountId));
  const items = db.items.filter(filterByAccount(null, accountId));
  const payments = db.payments.filter(filterByAccount(null, accountId));
  const today = dateOnly();
  const month = today.slice(0, 7);
  const upcoming = bookings.filter((booking) => booking.status === 'booked' && booking.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 5);
  const lowStock = items.filter((item) => Number(item.stock) <= Number(item.lowStockThreshold));
  const collected = payments.filter((payment) => payment.status === 'paid' && String(payment.date).startsWith(month)).reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const outstanding = payments.filter((payment) => payment.status === 'due').reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  res.json({ customers, bookings, items, payments, upcoming, lowStock, collected, outstanding, counts: { customers: customers.length, bookings: bookings.length, items: items.length, payments: payments.length } });
});

function scopedList(db, entity, accountId) {
  return db[entity].filter((record) => record.accountId === accountId);
}

function createCrudRoutes(entity, defaults = {}) {
  app.get(`/api/${entity}`, async (req, res) => {
    const session = await requireAuth(req, res);
    if (!session) return;
    const db = await loadDb();
    res.json(scopedList(db, entity, session.account.id));
  });

  app.post(`/api/${entity}`, async (req, res) => {
    const session = await requireAuth(req, res);
    if (!session) return;
    const account = session.account;
    if (isLocked(account)) return res.status(423).json({ error: 'Account is read-only until you choose a paid plan' });
    const rules = planRules(account.plan);
    if (entity === 'customers' && rules.customerLimit != null) {
      const db = await loadDb();
      const count = db.customers.filter((record) => record.accountId === account.id).length;
      if (count >= rules.customerLimit) return res.status(403).json({ error: limitError(entity, account), upgradeRequired: true });
    }
    const data = req.body || {};
    if (defaults.validate && !defaults.validate(data)) return res.status(400).json({ error: 'Invalid payload' });
    const db = await loadDb();
    const record = { id: uid(), accountId: account.id, createdAt: nowIso(), updatedAt: nowIso(), ...defaults.schema, ...data };
    db[entity].unshift(record);
    await saveDb(db);
    res.status(201).json(record);
  });

  app.put(`/api/${entity}/:id`, async (req, res) => {
    const session = await requireAuth(req, res);
    if (!session) return;
    const db = await loadDb();
    const idx = db[entity].findIndex((record) => record.id === req.params.id && record.accountId === session.account.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    if (isLocked(session.account)) return res.status(423).json({ error: 'Account is read-only until you choose a paid plan' });
    db[entity][idx] = { ...db[entity][idx], ...req.body, updatedAt: nowIso() };
    await saveDb(db);
    res.json(db[entity][idx]);
  });

  app.delete(`/api/${entity}/:id`, async (req, res) => {
    const session = await requireAuth(req, res);
    if (!session) return;
    if (isLocked(session.account)) return res.status(423).json({ error: 'Account is read-only until you choose a paid plan' });
    const db = await loadDb();
    db[entity] = db[entity].filter((record) => !(record.id === req.params.id && record.accountId === session.account.id));
    await saveDb(db);
    res.json({ ok: true });
  });
}

createCrudRoutes('customers', { schema: { name: '', phone: '', email: '', notes: '', tags: [], joinedAt: dateOnly() }, validate: (data) => Boolean(String(data.name || '').trim()) });
createCrudRoutes('bookings', { schema: { customerId: '', title: '', date: dateOnly(), time: '', duration: 60, price: 0, status: 'booked', notes: '' }, validate: (data) => Boolean(data.customerId && data.date) });
createCrudRoutes('items', { schema: { name: '', sku: '', stock: 0, lowStockThreshold: 5, price: 0, unit: 'pcs' }, validate: (data) => Boolean(String(data.name || '').trim()) });
createCrudRoutes('payments', { schema: { customerId: '', amount: 0, status: 'due', method: '', date: dateOnly(), note: '', source: 'manual' }, validate: (data) => Boolean(data.customerId && data.amount !== undefined) });

app.post('/api/bookings/:id/status', async (req, res) => {
  const session = await requireAuth(req, res);
  if (!session) return;
  const { status } = req.body || {};
  if (!['booked', 'completed', 'cancelled'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
  const db = await loadDb();
  const booking = db.bookings.find((record) => record.id === req.params.id && record.accountId === session.account.id);
  if (!booking) return res.status(404).json({ error: 'Not found' });
  if (isLocked(session.account)) return res.status(423).json({ error: 'Account is read-only until you choose a paid plan' });
  booking.status = status;
  booking.updatedAt = nowIso();
  await saveDb(db);
  res.json(booking);
});

app.post('/api/items/:id/adjust', async (req, res) => {
  const session = await requireAuth(req, res);
  if (!session) return;
  const delta = Number(req.body?.delta || 0);
  const db = await loadDb();
  const item = db.items.find((record) => record.id === req.params.id && record.accountId === session.account.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  if (isLocked(session.account)) return res.status(423).json({ error: 'Account is read-only until you choose a paid plan' });
  item.stock = Math.max(0, Number(item.stock) + delta);
  item.updatedAt = nowIso();
  await saveDb(db);
  res.json(item);
});

app.post('/api/payments/:id/mark-paid', async (req, res) => {
  const session = await requireAuth(req, res);
  if (!session) return;
  const db = await loadDb();
  const payment = db.payments.find((record) => record.id === req.params.id && record.accountId === session.account.id);
  if (!payment) return res.status(404).json({ error: 'Not found' });
  if (isLocked(session.account)) return res.status(423).json({ error: 'Account is read-only until you choose a paid plan' });
  payment.status = 'paid';
  payment.source = 'manual';
  payment.updatedAt = nowIso();
  await saveDb(db);
  res.json(payment);
});

app.get('/api/customers/:id/history', async (req, res) => {
  const session = await requireAuth(req, res);
  if (!session) return;
  const db = await loadDb();
  const customerId = req.params.id;
  res.json({
    bookings: db.bookings.filter((record) => record.accountId === session.account.id && record.customerId === customerId),
    payments: db.payments.filter((record) => record.accountId === session.account.id && record.customerId === customerId),
  });
});

app.get('/api/settings', async (req, res) => {
  const session = await requireAuth(req, res);
  if (!session) return;
  res.json({ account: session.account, labels: publicLabels(session.account), planState: getAccountState(session.account), rules: planRules(session.account.plan) });
});

app.put('/api/settings', async (req, res) => {
  const session = await requireAuth(req, res);
  if (!session) return;
  const db = await loadDb();
  const account = db.accounts.find((entry) => entry.id === session.account.id);
  if (!account) return res.status(404).json({ error: 'Account not found' });
  const { businessName, ownerName, businessType, currency, inventoryEnabled, marketingOptIn } = req.body || {};
  account.businessName = businessName ?? account.businessName;
  account.ownerName = ownerName ?? account.ownerName;
  account.businessType = businessType ?? account.businessType;
  account.currency = currency ?? account.currency;
  account.inventoryEnabled = typeof inventoryEnabled === 'boolean' ? inventoryEnabled : account.inventoryEnabled;
  if (typeof marketingOptIn === 'boolean') account.marketingOptIn = marketingOptIn;
  account.updatedAt = nowIso();
  await saveDb(db);
  res.json({ account, labels: publicLabels(account) });
});

app.get('/api/billing', async (req, res) => {
  const session = await requireAuth(req, res);
  if (!session) return;
  const db = await loadDb();
  const subscriptions = db.subscriptions.filter((record) => record.accountId === session.account.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({
    account: session.account,
    currentPlan: session.account.plan,
    trialEndsAt: session.account.trialEndsAt,
    nextBillingAt: session.account.nextBillingAt,
    subscriptions,
    history: db.notifications.filter((record) => record.accountId === session.account.id && record.type.startsWith('billing')),
    planState: getAccountState(session.account),
  });
});

app.post('/api/billing/subscribe', async (req, res) => {
  const session = await requireAuth(req, res);
  if (!session) return;
  const { plan } = req.body || {};
  if (!['starter', 'growth'].includes(plan)) return res.status(400).json({ error: 'Invalid plan' });
  const db = await loadDb();
  const account = db.accounts.find((entry) => entry.id === session.account.id);
  account.plan = plan;
  account.subscriptionStatus = 'active';
  account.nextBillingAt = addDays(new Date(), 30).toISOString();
  account.subscriptionStartsAt = nowIso();
  account.subscriptionEndsAt = addDays(new Date(), 30).toISOString();
  account.updatedAt = nowIso();
  const subscription = { id: uid(), accountId: account.id, plan, provider: 'payhere', status: 'active', createdAt: nowIso(), nextBillingAt: account.nextBillingAt, history: [{ type: 'charge', status: 'success', createdAt: nowIso(), amount: plan === 'starter' ? 1000 : 2500, currency: 'LKR' }] };
  db.subscriptions.unshift(subscription);
  await writeNotification(db, account.id, 'billing-receipt', 'Subscription payment received', `Your ${plan} plan payment was successful.`);
  await saveDb(db);
  res.json({ account, subscription, planState: getAccountState(account) });
});

app.post('/api/billing/cancel', async (req, res) => {
  const session = await requireAuth(req, res);
  if (!session) return;
  const db = await loadDb();
  const account = db.accounts.find((entry) => entry.id === session.account.id);
  account.subscriptionStatus = 'canceled';
  account.canceledAt = nowIso();
  account.updatedAt = nowIso();
  await saveDb(db);
  res.json({ account, planState: getAccountState(account) });
});

app.post('/api/payment-links/:id', async (req, res) => {
  const session = await requireAuth(req, res);
  if (!session) return;
  const db = await loadDb();
  const payment = db.payments.find((record) => record.id === req.params.id && record.accountId === session.account.id);
  if (!payment) return res.status(404).json({ error: 'Not found' });
  const token = randomBytes(20).toString('hex');
  const link = { id: uid(), accountId: session.account.id, paymentId: payment.id, token, amount: payment.amount, status: 'open', createdAt: nowIso(), source: 'payhere', reference: `KDY-${payment.id.slice(0, 6)}` };
  db.paymentLinks.unshift(link);
  payment.paymentLinkReference = link.reference;
  await saveDb(db);
  res.json({ linkUrl: `${req.protocol}://${req.get('host')}/pay/${token}`, link });
});

app.get('/pay/:token', async (req, res) => {
  const db = await loadDb();
  const link = db.paymentLinks.find((entry) => entry.token === req.params.token && entry.status === 'open');
  if (!link) return res.status(404).send('Payment link not found');
  const payment = db.payments.find((entry) => entry.id === link.paymentId);
  const customer = db.customers.find((entry) => entry.id === payment.customerId);
  res.type('html').send(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kadey payment</title><style>body{font-family:system-ui;background:#f6f1e8;color:#14231f;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px}.card{max-width:420px;background:#fff;border:1px solid #ddd3c3;border-radius:18px;padding:24px;box-shadow:0 20px 50px rgba(20,35,31,.08)}button{background:#2d6e63;color:#fff;border:none;border-radius:10px;padding:12px 16px;font-weight:700;width:100%}</style></head><body><div class="card"><h1>Kadey payment</h1><p><strong>${customer?.name || 'Customer'}</strong></p><p>Amount: LKR ${Number(payment.amount || 0).toLocaleString('en-LK')}</p><form method="post" action="/api/paylinks/${link.token}/confirm"><button type="submit">Mark as paid</button></form></div></body></html>`);
});

app.post('/api/paylinks/:token/confirm', async (req, res) => {
  const db = await loadDb();
  const link = db.paymentLinks.find((entry) => entry.token === req.params.token && entry.status === 'open');
  if (!link) return res.status(404).json({ error: 'Payment link not found' });
  const payment = db.payments.find((entry) => entry.id === link.paymentId);
  payment.status = 'paid';
  payment.source = 'payment-link';
  link.status = 'paid';
  await writeNotification(db, link.accountId, 'payment-link', 'Payment received', `Payment link ${link.reference} was marked paid.`);
  await saveDb(db);
  res.json({ ok: true, payment });
});

app.post('/api/webhooks/payhere', async (req, res) => {
  const { type, paymentLinkToken, plan, success = true } = req.body || {};
  const db = await loadDb();
  if (type === 'payment-link') {
    const link = db.paymentLinks.find((entry) => entry.token === paymentLinkToken);
    if (!link) return res.status(404).json({ error: 'Payment link not found' });
    const payment = db.payments.find((entry) => entry.id === link.paymentId);
    payment.status = success ? 'paid' : 'due';
    payment.source = success ? 'payment-link' : payment.source;
    link.status = success ? 'paid' : 'failed';
    await saveDb(db);
    return res.json({ ok: true });
  }
  if (type === 'subscription') {
    const account = db.accounts.find((entry) => entry.plan === plan);
    if (!account) return res.status(404).json({ error: 'Account not found' });
    account.subscriptionStatus = success ? 'active' : 'payment_failed';
    account.updatedAt = nowIso();
    if (success) {
      await writeNotification(db, account.id, 'billing-receipt', 'Subscription renewed', 'Your recurring payment was successful.');
    } else {
      await writeNotification(db, account.id, 'billing-failed', 'Payment failed', 'Your recurring charge failed. Update your payment details.');
    }
    await saveDb(db);
    return res.json({ ok: true });
  }
  res.status(400).json({ error: 'Unsupported webhook type' });
});

app.get('/api/export/:entity', async (req, res) => {
  const session = await requireAuth(req, res);
  if (!session) return;
  const rules = planRules(session.account.plan);
  if (!rules.exportEnabled) return res.status(403).json({ error: 'CSV export is available on the Growth plan' });
  const db = await loadDb();
  const entity = req.params.entity;
  if (!['customers', 'bookings', 'items', 'payments'].includes(entity)) return res.status(400).json({ error: 'Invalid export type' });
  const rows = db[entity].filter((record) => record.accountId === session.account.id);
  res.json({ rows });
});

app.post('/api/account/delete', async (req, res) => {
  const session = await requireAuth(req, res);
  if (!session) return;
  const { confirmDelete, exportAcknowledged } = req.body || {};
  if (!confirmDelete || !exportAcknowledged) return res.status(400).json({ error: 'Confirmation required' });
  const db = await loadDb();
  const accountId = session.account.id;
  db.accounts = db.accounts.filter((entry) => entry.id !== accountId);
  db.users = db.users.filter((entry) => entry.accountId !== accountId);
  db.sessions = db.sessions.filter((entry) => entry.accountId !== accountId);
  db.customers = db.customers.filter((entry) => entry.accountId !== accountId);
  db.bookings = db.bookings.filter((entry) => entry.accountId !== accountId);
  db.items = db.items.filter((entry) => entry.accountId !== accountId);
  db.payments = db.payments.filter((entry) => entry.accountId !== accountId);
  db.subscriptions = db.subscriptions.filter((entry) => entry.accountId !== accountId);
  db.paymentLinks = db.paymentLinks.filter((entry) => entry.accountId !== accountId);
  db.notifications = db.notifications.filter((entry) => entry.accountId !== accountId);
  db.emailLog = db.emailLog.filter((entry) => entry.accountId !== accountId);
  await saveDb(db);
  clearSessionCookie(res);
  res.json({ ok: true });
});

// Catch-all 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    path: req.path,
    method: req.method,
    hint: 'Check if the endpoint and method are correct. Available endpoints include GET /api/health, POST /api/auth/signup, etc.',
  });
});

app.listen(PORT, () => {
  console.log(`✅ Kadey API server running at http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/api/health`);
});
