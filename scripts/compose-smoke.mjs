import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

const base = 'http://127.0.0.1:' + (process.env.APP_PORT || '8080');
const statuses = [502, 503];
for (let attempt = 0; ; attempt++) {
  const health = await fetch(base + '/health', {signal: AbortSignal.timeout(5000)}).catch(() => null);
  if (health?.ok) {
    assert.equal((await health.json()).status, 'healthy');
    break;
  }
  if (attempt === 59 || (health && !statuses.includes(health.status))) {
    throw new Error('Health check failed: ' + (health?.status ?? 'no response'));
  }
  await new Promise(resolve => setTimeout(resolve, 3000));
}

const spa = await fetch(base + '/smoke/deep-link');
assert.equal(spa.status, 200);
assert.match(await spa.text(), /<jan-app>/);
assert.equal((await fetch(base + '/swagger/v1/swagger.json')).status, 200);

async function api(path, {method = 'GET', body, token, expected = 200} = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;
  const response = await fetch(base + '/api/' + path, {
    method, headers, body: JSON.stringify(body), signal: AbortSignal.timeout(15000),
  });
  const payload = await response.text();
  assert.equal(response.status, expected, method + ' ' + path + ' ' + payload);
  return response.ok && payload ? JSON.parse(payload) : null;
}

const publicCatalogue = await api('schemes');
assert.equal(publicCatalogue.length, 3);
assert.ok(publicCatalogue.every(scheme => !scheme.isSample && scheme.sourceUrl.startsWith('https://') && scheme.applyUrl.startsWith('https://')));

const credentials = {email: 'citizen-' + randomUUID() + '@example.test', password: 'Citizen!smoke-test'};
await api('auth/register', {method: 'POST', body: credentials});
await api('auth/register', {method: 'POST', body: credentials, expected: 409});
const {token} = await api('auth/login', {method: 'POST', body: credentials});
await api('profile', {method: 'PUT', token, expected: 204, body: {
  age: 22, income: 120000,
  isUpResident: true, isFemale: false, isWidowed: false, childrenCount: 0, educationLevel: 1,
  hasOtherGovtPension: false, hasOtherLoanSubsidy: false,
}});
const matches = await api('matches?search=CM-YUVA&district=Lucknow', {token});
assert.equal(matches.length, 1);
assert.ok(!matches[0].scheme.isSample && matches[0].reasons.length && matches[0].scheme.documents && matches[0].scheme.nextSteps);
const grievance = await api('grievances', {method: 'POST', token, body: {subject: 'Smoke test', details: 'Test grievance'}});
await api('admin/schemes', {token, expected: 403});
const admin = await api('auth/login', {method: 'POST', body: {
  email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD,
}});
assert.equal(admin.isAdmin, true);
const catalogue = await api('admin/schemes', admin);
assert.equal(catalogue.length, 3);
assert.ok(catalogue.every(scheme => !scheme.isSample && scheme.sourceUrl.startsWith('https://')));
const created = await api('admin/schemes', {...admin, method: 'POST', body: {...catalogue[0], name: 'Smoke scheme'}});
const schemePath = 'admin/schemes/' + created.id;
await api(schemePath, {...admin, method: 'PUT', body: {...created, name: 'Renamed smoke scheme'}, expected: 204});
assert.ok((await api('admin/schemes', admin)).some(scheme => scheme.name === 'Renamed smoke scheme'));
await api(schemePath, {...admin, method: 'DELETE', expected: 204});
assert.ok(!(await api('admin/schemes', admin)).some(scheme => scheme.id === created.id));
await api('admin/grievances/' + grievance.id, {...admin, method: 'PUT', body: {status: 'Resolved'}, expected: 204});
assert.equal((await api('grievances', {token}))[0].status, 'Resolved');
console.log('Smoke test passed: SQL health, SPA fallback, public official catalogue, authentication, profile screening, admin CRUD and grievance tracking.');
