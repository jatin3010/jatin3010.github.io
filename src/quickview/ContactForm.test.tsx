import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ContactForm } from './ContactForm.tsx';
import { submitEnquiry } from '../contact/enquiry.ts';
import { track } from '../analytics/track.ts';

vi.mock('../contact/enquiry.ts', async () => ({
  ...(await vi.importActual<typeof import('../contact/enquiry.ts')>('../contact/enquiry.ts')),
  submitEnquiry: vi.fn(),
}));
vi.mock('../analytics/track.ts', () => ({ track: vi.fn() }));

const mocked = vi.mocked(submitEnquiry);
const EMAIL = 'me@example.com';
const setup = (kind: 'freelance' | 'job' = 'freelance') => {
  const view = render(<ContactForm kind={kind} accessKey="k" email={EMAIL} />);
  return { form: view.container.querySelector('form')!, button: screen.getByRole('button') as HTMLButtonElement };
};
const fill = () => {
  fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Ann' } });
  fireEvent.change(screen.getByLabelText('Your email'), { target: { value: 'ann@example.com' } });
  fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Hello, I have a project.' } });
};

beforeEach(() => { mocked.mockReset(); vi.mocked(track).mockReset(); });

test('shows field errors and does not send when invalid', () => {
  const { form } = setup();
  fireEvent.submit(form);
  const name = screen.getByLabelText('Your name');
  expect(name.getAttribute('aria-invalid')).toBe('true');
  expect(document.getElementById(name.getAttribute('aria-describedby')!)!.textContent).toBe('Please enter your name.');
  expect(mocked).not.toHaveBeenCalled();
});

test('sends once on double submit', async () => {
  mocked.mockReturnValue(new Promise(() => {}));
  const { form, button } = setup();
  fill();
  fireEvent.submit(form);
  fireEvent.submit(form);
  expect(mocked).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(button.disabled).toBe(true));
});

test('success shows the exact message and tracks form-sent-<kind>', async () => {
  mocked.mockResolvedValue('sent');
  const { form } = setup('job');
  fill();
  fireEvent.submit(form);
  expect(await screen.findByText("Message sent — I'll reply within 2 working days.")).toBeTruthy();
  expect(track).toHaveBeenCalledWith('form-sent-job');
});

test('keeps typed values when sending fails', async () => {
  mocked.mockResolvedValue('failed');
  const { form } = setup();
  fill();
  fireEvent.submit(form);
  expect(await screen.findByText(`Couldn't send. Email me directly at ${EMAIL}.`)).toBeTruthy();
  expect((screen.getByLabelText('Your name') as HTMLInputElement).value).toBe('Ann');
  expect((screen.getByLabelText('Message') as HTMLTextAreaElement).value).toBe('Hello, I have a project.');
  expect(track).not.toHaveBeenCalled();
});

test('status is announced', async () => {
  mocked.mockResolvedValue('sent');
  const { form } = setup();
  fill();
  fireEvent.submit(form);
  const msg = await screen.findByText(/Message sent/);
  expect(msg.closest('[aria-live="polite"]')).not.toBeNull();
});

test('invalid submit focuses the first invalid field', () => {
  const { form } = setup();
  fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Ann' } });
  fireEvent.submit(form);
  expect(document.activeElement).toBe(screen.getByLabelText('Your email'));
});

test('honeypot filled: no analytics event even though result is sent', async () => {
  mocked.mockResolvedValue('sent');
  const { form } = setup();
  fill();
  fireEvent.click(form.querySelector('input[name="botcheck"]')!);
  fireEvent.submit(form);
  await screen.findByText(/Message sent/);
  expect(track).not.toHaveBeenCalled();
});
