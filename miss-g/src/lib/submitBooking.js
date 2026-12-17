/**
 * Sends a booking request to whichever form service is configured.
 *
 *   VITE_WEB3FORMS_ACCESS_KEY  → Web3Forms (preferred). The key is safe to be public.
 *   VITE_FORM_ENDPOINT         → Formspree, or any endpoint that accepts multipart posts.
 *
 * If both are set, Web3Forms wins. Photo attachments are a paid feature on
 * both services, so when a request with a photo is rejected we resend it
 * without the photo rather than lose the booking.
 */

const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
const FORM_ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT;
const WEB3FORMS_URL = 'https://api.web3forms.com/submit';

export const provider = WEB3FORMS_KEY ? 'web3forms' : FORM_ENDPOINT ? 'formspree' : null;

/**
 * @param {Record<string,string>} fields  plain text fields, already trimmed
 * @param {{ subject: string, fromName: string }} meta
 * @param {File|null} photo  already compressed
 * @returns {Promise<{ ok: true, photoDropped: boolean } | { ok: false, message: string }>}
 */
export async function submitBooking(fields, meta, photo) {
  if (!provider) return { ok: false, message: 'not-configured' };

  const first = await send(fields, meta, photo);
  if (first.ok) return { ok: true, photoDropped: false };

  // A photo is the usual reason a free plan rejects a request. Try once more without it.
  if (photo && first.status !== 429 && first.status < 500) {
    const retry = await send(fields, meta, null);
    if (retry.ok) return { ok: true, photoDropped: true };
    return { ok: false, message: retry.message };
  }
  return { ok: false, message: first.message };
}

async function send(fields, meta, photo) {
  const data = new FormData();
  let url;

  if (provider === 'web3forms') {
    url = WEB3FORMS_URL;
    data.append('access_key', WEB3FORMS_KEY);
    data.append('subject', meta.subject);
    data.append('from_name', meta.fromName);
  } else {
    url = FORM_ENDPOINT;
    data.append('_subject', meta.subject);
  }

  for (const [key, value] of Object.entries(fields)) {
    if (value) data.append(key, value);
  }

  if (photo) {
    // Web3Forms only accepts a file under the name "attachment".
    data.append(provider === 'web3forms' ? 'attachment' : 'photo', photo, photo.name);
  }

  const res = await fetch(url, { method: 'POST', body: data, headers: { Accept: 'application/json' } });

  let body = null;
  try {
    body = await res.json();
  } catch {
    /* non-JSON response */
  }

  // Web3Forms reports failure with success:false; Formspree with a non-2xx status.
  const ok = res.ok && body?.success !== false;
  return { ok, status: res.status, message: ok ? '' : errorText(body) };
}

function errorText(body) {
  if (!body) return "Something went wrong and your request didn't send.";
  if (body.errors?.length) return body.errors.map((e) => e.message).join(' ');
  return body.message || body.body?.message || body.error || "Something went wrong and your request didn't send.";
}
