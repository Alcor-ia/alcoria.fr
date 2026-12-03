// Sends one contact message to the team through the Resend API (https://resend.com/docs/api-reference/emails/send-email).
// The visitor's address goes in reply_to, so "Reply" in the mail app answers them directly.
export async function envoyerParResend({ nom, email, message }, { cle, de, a, fetch: f = fetch }) {
  const r = await f('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${cle}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: de, to: [a], reply_to: email, subject: `Message du site : ${nom}`, text: `${message}\n\n${nom}\n${email}` }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`);
}
