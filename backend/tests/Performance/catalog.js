import http from 'k6/http';
import { check, sleep } from 'k6';

const url = 'http://api:8000/api/jeb/startups';

export const options = {
  vus: 20,
  duration: '2m',
  thresholds: {
    'http_req_duration{phase:warm}': ['p(95)<=800'],
    http_req_failed: ['rate==0'],
    checks: ['rate==1'],
  },
};

function validCatalog(response) {
  return response.status === 200 && response.json('data')?.length === 10;
}

export function setup() {
  // One unmeasured request populates Laravel's persistent database cache.
  if (!validCatalog(http.get(url, { tags: { phase: 'setup' } }))) {
    throw new Error('Expected the ten startups from DemoDataSeeder.');
  }
}

export default function () {
  const response = http.get(url, { tags: { phase: 'warm' } });
  check(response, { 'HTTP 200 and ten startups': validCatalog });
  sleep(1);
}
