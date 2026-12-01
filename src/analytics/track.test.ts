import { track } from './track.ts';

afterEach(() => { delete window.goatcounter; });

test('track is a no-op without window.goatcounter', () => {
  expect(() => track('file-opened')).not.toThrow();
});
test('track calls goatcounter.count({ path: event, title: event, event: true })', () => {
  const count = vi.fn();
  window.goatcounter = { count };
  track('form-sent-job');
  expect(count).toHaveBeenCalledWith({ path: 'form-sent-job', title: 'form-sent-job', event: true });
});
test('track never throws if goatcounter.count throws', () => {
  window.goatcounter = { count: () => { throw new Error('boom'); } };
  expect(() => track('compromised')).not.toThrow();
});
