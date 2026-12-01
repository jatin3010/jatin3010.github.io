export type EnquiryKind = 'freelance' | 'job';
export interface EnquiryInput { name: string; email: string; company: string; message: string; botcheck: string }
export type Validation = { ok: true } | { ok: false; errors: Partial<Record<'name' | 'email' | 'company' | 'message', string>> };

export const WEB3FORMS_URL = 'https://api.web3forms.com/submit';

export function validateEnquiry(input: EnquiryInput): Validation {
  const name = input.name.trim();
  const email = input.email.trim();
  const company = input.company.trim();
  const message = input.message.trim();
  const errors: Partial<Record<'name' | 'email' | 'company' | 'message', string>> = {};
  if (!name) errors.name = 'Please enter your name.';
  else if (name.length > 100) errors.name = 'Name must be 100 characters or fewer.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Please enter a valid email address.';
  if (company.length > 100) errors.company = 'Company must be 100 characters or fewer.';
  if (message.length < 10) errors.message = 'Please write at least 10 characters.';
  else if (message.length > 5000) errors.message = 'Message must be 5000 characters or fewer.';
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true };
}

export function buildEnquiryPayload(input: EnquiryInput, kind: EnquiryKind, accessKey: string): Record<string, string> {
  const name = input.name.trim();
  return {
    access_key: accessKey,
    subject: kind === 'freelance' ? `[Freelance] Project enquiry from ${name}` : `[Job] Job offer from ${name}`,
    from_name: name,
    email: input.email.trim(),
    company: input.company.trim(),
    message: input.message.trim(),
    enquiry_type: kind,
  };
}

export async function submitEnquiry(
  input: EnquiryInput,
  kind: EnquiryKind,
  accessKey: string,
  fetchFn: typeof fetch = fetch,
): Promise<'sent' | 'failed'> {
  if (input.botcheck.trim()) return 'sent'; // honeypot: pretend success to bots
  if (!validateEnquiry(input).ok) return 'failed';
  try {
    const res = await fetchFn(WEB3FORMS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(buildEnquiryPayload(input, kind, accessKey)),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return 'failed';
    const body = await res.json();
    return body?.success === true ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}
