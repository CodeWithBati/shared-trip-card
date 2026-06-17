import { http, HttpResponse } from 'msw';
import { getScenario } from './scenarios';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const handlers = [
  http.get('/api/trip/:id', async () => {
    await delay(600);
    return HttpResponse.json(getScenario());
  }),

  http.post('/api/interest', async () => {
    await delay(800);
    const shouldFail =
      new URLSearchParams(window.location.search).get('fail') === '1';
    if (shouldFail) {
      return HttpResponse.json({ ok: false }, { status: 500 });
    }
    return HttpResponse.json({ ok: true });
  }),
];
