/* global use, db */
use('cybersecure');

// Shows everything in one result
const overview = {
  // ── COUNTS ──────────────────────────────────────────
  stats: {
    totalUsers:      db.getCollection('users').countDocuments({}),
    verifiedUsers:   db.getCollection('users').countDocuments({ emailVerified: true }),
    unverifiedUsers: db.getCollection('users').countDocuments({ emailVerified: false }),
    pinSetUsers:     db.getCollection('users').countDocuments({ pin: { $exists: true, $ne: null } }),
    googleUsers:     db.getCollection('users').countDocuments({ phone: { $regex: /^google_/ } }),
  },

  // ── ALL USERS ────────────────────────────────────────
  allUsers: db.getCollection('users').find({}, {
    projection: {
      username: 1,
      email: 1,
      phone: 1,
      emailVerified: 1,
      phoneVerified: 1,
      createdAt: 1,
      lastLogin: 1,
      pinSetAt: 1,
      passwordChangedAt: 1
    }
  }).toArray(),

  // ── VERIFIED USERS ───────────────────────────────────
  verifiedUsers: db.getCollection('users').find(
    { emailVerified: true },
    {
      projection: {
        username: 1,
        email: 1,
        emailVerified: 1,
        phoneVerified: 1,
        lastLogin: 1
      }
    }
  ).toArray(),

  // ── UNVERIFIED USERS ─────────────────────────────────
  unverifiedUsers: db.getCollection('users').find(
    { emailVerified: false },
    {
      projection: {
        username: 1,
        email: 1,
        createdAt: 1
      }
    }
  ).toArray(),

  // ── GOOGLE AUTH USERS ────────────────────────────────
  googleUsers: db.getCollection('users').find(
    { phone: { $regex: /^google_/ } },
    {
      projection: {
        username: 1,
        email: 1,
        createdAt: 1,
        lastLogin: 1
      }
    }
  ).toArray(),

  // ── USERS WITH PIN SET ───────────────────────────────
  usersWithPin: db.getCollection('users').find(
    { pin: { $exists: true, $ne: null } },
    {
      projection: {
        username: 1,
        email: 1,
        pinSetAt: 1
      }
    }
  ).toArray(),

  // ── USERS WITHOUT PIN ────────────────────────────────
  usersWithoutPin: db.getCollection('users').find(
    { pin: { $exists: false } },
    {
      projection: {
        username: 1,
        email: 1,
        createdAt: 1
      }
    }
  ).toArray(),

  // ── RECENTLY REGISTERED (LAST 7 DAYS) ───────────────
  recentlyRegistered: db.getCollection('users').find(
    { createdAt: { $gte: new Date(new Date().setDate(new Date().getDate() - 7)) } },
    {
      projection: {
        username: 1,
        email: 1,
        createdAt: 1,
        emailVerified: 1
      }
    }
  ).toArray(),

  // ── RECENTLY LOGGED IN (LAST 24 HOURS) ──────────────
  recentlyLoggedIn: db.getCollection('users').find(
    { lastLogin: { $gte: new Date(new Date().setDate(new Date().getDate() - 1)) } },
    {
      projection: {
        username: 1,
        email: 1,
        lastLogin: 1
      }
    }
  ).toArray(),

  // ── ALL COLLECTIONS ──────────────────────────────────
  collections: db.getCollectionNames()
};

// Return everything
overview;