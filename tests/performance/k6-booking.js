import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '10s', target: 10 }, // ramp up to 10 VUs
    { duration: '20s', target: 25 }, // stress load: 25 concurrent VUs
    { duration: '10s', target: 0 },  // ramp down
  ],
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<1500'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:4000';
const USER_EMAIL = __ENV.USER_EMAIL || '';
const USER_PASSWORD = __ENV.USER_PASSWORD || '';
const EVENT_ID = __ENV.EVENT_ID || '';

export function setup() {
  if (!USER_EMAIL || !USER_PASSWORD) {
    return { token: null };
  }
  const loginRes = http.post(
    `${BASE_URL}/api/auth/login`,
    JSON.stringify({ email: USER_EMAIL, password: USER_PASSWORD }),
    { headers: { 'Content-Type': 'application/json' } }
  );
  if (loginRes.status === 200) {
    return { token: loginRes.json('token') };
  }
  return { token: null };
}

export default function (data) {
  // 1. Browse & search events
  const eventsRes = http.get(`${BASE_URL}/api/events`);
  check(eventsRes, {
    'GET /api/events status 200': (r) => r.status === 200,
  });

  const searchRes = http.get(`${BASE_URL}/api/events/search?q=Concert`);
  check(searchRes, {
    'GET /api/events/search status 200': (r) => r.status === 200,
  });

  // 2. Concurrent booking stress check (when token & EVENT_ID are provided)
  if (data.token && EVENT_ID) {
    const bookRes = http.post(
      `${BASE_URL}/api/events/${EVENT_ID}/book`,
      JSON.stringify({ quantity: 1, useWallet: true }),
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${data.token}`,
        },
      }
    );
    check(bookRes, {
      'booking handled cleanly (201, 400, or 429)': (r) =>
        r.status === 201 || r.status === 400 || r.status === 429,
    });
  }

  sleep(0.5);
}
