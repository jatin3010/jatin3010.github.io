import { buildEnquiryPayload, submitEnquiry, validateEnquiry, WEB3FORMS_URL } from './enquiry.ts';
import type { EnquiryInput } from './enquiry.ts';

const valid: EnquiryInput = { name: 'Asha', email: 'asha@x.in', company: '', message: 'Hello there, a project.', botcheck: '' };
const errs = (i: EnquiryInput) => {
  const v = validateEnquiry(i);
  return v.ok ? {} : v.errors;
};
const res = (ok: boolean, body: unknown) => ({ ok, json: async () => body }) as Response;

test('valid input passes', () => expect(validateEnquiry(valid)).toEqual({ ok: true }));
test('name required, trimmed, ≤ 100', () => {
  expect(errs({ ...valid, name: '  ' }).name).toBeTruthy();
  expect(errs({ ...valid, name: 'x'.repeat(101) }).name).toBeTruthy();
});
test('email must look like an email', () => {
  expect(errs({ ...valid, email: 'asha@' }).email).toBeTruthy();
  expect(errs({ ...valid, email: ' asha@x.in ' }).email).toBeUndefined();
});
test('message 10–5000 chars', () => {
  expect(errs({ ...valid, message: 'hi' }).message).toBeTruthy();
  expect(errs({ ...valid, message: 'x'.repeat(5001) }).message).toBeTruthy();
});
test('company optional, ≤ 100', () => {
  expect(validateEnquiry({ ...valid, company: '' }).ok).toBe(true);
  expect(errs({ ...valid, company: 'x'.repeat(101) }).company).toBeTruthy();
});
test('payload subject by kind', () => {
  expect(buildEnquiryPayload(valid, 'freelance', 'k').subject).toBe('[Freelance] Project enquiry from Asha');
  expect(buildEnquiryPayload(valid, 'job', 'k').subject).toBe('[Job] Job offer from Asha');
});
test('payload carries access_key, from_name, email, company, message, enquiry_type', () => {
  const p = buildEnquiryPayload({ ...valid, name: ' Asha ', company: 'Acme' }, 'job', 'k');
  expect(p).toMatchObject({ access_key: 'k', from_name: 'Asha', email: 'asha@x.in', company: 'Acme', message: valid.message, enquiry_type: 'job' });
  expect(p).not.toHaveProperty('botcheck');
});
test('honeypot filled → reports sent, never calls fetch', async () => {
  const f = vi.fn();
  expect(await submitEnquiry({ ...valid, botcheck: 'x' }, 'job', 'k', f)).toBe('sent');
  expect(f).not.toHaveBeenCalled();
});
test('posts JSON to WEB3FORMS_URL; {success:true} → sent', async () => {
  const f = vi.fn().mockResolvedValue(res(true, { success: true }));
  expect(await submitEnquiry(valid, 'freelance', 'k', f)).toBe('sent');
  const [url, init] = f.mock.calls[0];
  expect(url).toBe(WEB3FORMS_URL);
  expect(init.method).toBe('POST');
  expect(init.headers).toEqual({ 'Content-Type': 'application/json', Accept: 'application/json' });
  expect(JSON.parse(init.body)).toEqual(buildEnquiryPayload(valid, 'freelance', 'k'));
});
test('network error, non-2xx, bad JSON, or success:false → failed', async () => {
  expect(await submitEnquiry(valid, 'job', 'k', vi.fn().mockRejectedValue(new Error('x')))).toBe('failed');
  expect(await submitEnquiry(valid, 'job', 'k', vi.fn().mockResolvedValue(res(false, { success: true })))).toBe('failed');
  expect(await submitEnquiry(valid, 'job', 'k', vi.fn().mockResolvedValue(res(true, { success: false })))).toBe('failed');
  const bad = { ok: true, json: async () => { throw new Error('bad'); } } as unknown as Response;
  expect(await submitEnquiry(valid, 'job', 'k', vi.fn().mockResolvedValue(bad))).toBe('failed');
});
test('invalid input → failed without fetch', async () => {
  const f = vi.fn();
  expect(await submitEnquiry({ ...valid, name: '' }, 'job', 'k', f)).toBe('failed');
  expect(f).not.toHaveBeenCalled();
});

test('a stalled request is aborted by the timeout signal → failed', async () => {
  const timeout = new AbortController();
  const spy = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(timeout.signal);
  const stalled = vi.fn((_url: unknown, init?: RequestInit) =>
    new Promise<Response>((_, reject) => init!.signal!.addEventListener('abort', () => reject(new Error('aborted')))));
  const pending = submitEnquiry(valid, 'job', 'k', stalled as unknown as typeof fetch);
  timeout.abort();
  expect(await pending).toBe('failed');
  expect(spy).toHaveBeenCalledWith(15_000);
  spy.mockRestore();
});
