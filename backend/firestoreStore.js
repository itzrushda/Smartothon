const crypto = require('crypto');
const initializeFirestore = require('./config');

const db = initializeFirestore();

const accountCollections = {
  admin: 'admins',
  cl: 'cls',
};

function usernameIndexRef(role, username) {
  const key = crypto
    .createHash('sha256')
    .update(`${role}:${username.trim()}`)
    .digest('hex');
  return db.collection('usernameIndex').doc(key);
}

function serializeValue(value) {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (value && typeof value.toDate === 'function') {
    return value.toDate().toISOString();
  }
  if (Array.isArray(value)) {
    return value.map(serializeValue);
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, nestedValue]) => [key, serializeValue(nestedValue)])
    );
  }
  return value;
}

function serializeDocument(snapshot) {
  if (!snapshot || !snapshot.exists) {
    return null;
  }
  return { _id: snapshot.id, ...serializeValue(snapshot.data()) };
}

function publicAccount(snapshot) {
  const account = serializeDocument(snapshot);
  if (!account) {
    return null;
  }
  const { password, ...publicData } = account;
  return publicData;
}

module.exports = {
  accountCollections,
  db,
  publicAccount,
  serializeDocument,
  usernameIndexRef,
};
