import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { WEB3FORMS_URL, submitEnquiry, validateEnquiry } from '../contact/enquiry.ts';
import type { EnquiryKind } from '../contact/enquiry.ts';
import { SITE_URL } from '../site.ts';
import { track } from '../analytics/track.ts';

export const SUCCESS_MESSAGE = "Message sent — I'll reply within 2 working days.";
type Field = 'name' | 'email' | 'company' | 'message';
type Errors = Partial<Record<Field, string>>;

export function ContactForm({ kind, accessKey, email, phone }: { kind: EnquiryKind; accessKey: string; email: string; phone: string }) {
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState('');
  const busy = useRef(false);
  const job = kind === 'job';

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? '');
    const input = { name: get('name'), email: get('email'), company: get('company'), message: get('message'), botcheck: data.get('botcheck') ? 'on' : '' };
    const v = validateEnquiry(input);
    if (!v.ok) {
      setErrors(v.errors);
      setStatus('');
      const first = (['name', 'email', 'company', 'message'] as const).find((k) => v.errors[k]);
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    busy.current = true;
    setSending(true);
    setStatus('Sending…');
    const result = await submitEnquiry(input, kind, accessKey);
    busy.current = false;
    setSending(false);
    if (result === 'sent') {
      form.reset();
      setStatus(SUCCESS_MESSAGE);
      if (!input.botcheck) track(job ? 'form-sent-job' : 'form-sent-freelance');
    } else {
      setStatus(`Couldn't send. Email me directly at ${email}.`);
    }
  }

  const field = (f: Field, label: string, control: 'input' | 'textarea', type?: string) => {
    const id = `${kind}-${f}`;
    const common = {
      id, name: f, 'aria-invalid': errors[f] ? true : undefined,
      'aria-describedby': errors[f] ? `${id}-error` : undefined,
      required: f !== 'company',
      ...(f === 'message' ? { minLength: 10, maxLength: 5000 } : { maxLength: 100 }), autoComplete: f === 'company' ? 'organization' : f === 'message' ? 'off' : f,
    };
    return (
      <div className="field">
        <label htmlFor={id}>{label}</label>
        {control === 'input' ? <input type={type} {...common} /> : <textarea rows={5} {...common} />}
        {errors[f] && <p className="field-error" id={`${id}-error`}>{errors[f]}</p>}
      </div>
    );
  };

  if (!accessKey) {
    // no form backend configured yet: offer direct contact instead of a form that cannot send
    const digits = phone.replace(/\D/g, '');
    const subject = job ? '[Job] Job offer' : '[Freelance] Project enquiry';
    const text = job ? "Hi Jatin, I'd like to talk about a job opportunity." : "Hi Jatin, I'd like to discuss a project.";
    return (
      <ul className="direct">
        <li><a href={`mailto:${email}?subject=${encodeURIComponent(subject)}`}>Email {email}</a></li>
        <li><a href={`https://wa.me/${digits}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">Message me on WhatsApp</a></li>
        <li><a href={`tel:+${digits}`}>Call {phone}</a></li>
      </ul>
    );
  }

  return (
    <form action={WEB3FORMS_URL} method="post" onSubmit={onSubmit}>
      <input type="hidden" name="access_key" value={accessKey} />
      <input type="hidden" name="subject" value={job ? '[Job] Job offer' : '[Freelance] Project enquiry'} />
      <input type="hidden" name="redirect" value={`${SITE_URL}#thanks`} />
      <div className="offscreen" aria-hidden="true">
        <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" />
      </div>
      {field('name', 'Your name', 'input', 'text')}
      {field('email', 'Your email', 'input', 'email')}
      {field('company', 'Company (optional)', 'input', 'text')}
      {field('message', 'Message', 'textarea')}
      <button type="submit" disabled={sending}>{job ? 'Offer me a job' : 'Hire me for a project'}</button>
      <div aria-live="polite" className="form-status">{status}</div>
    </form>
  );
}
