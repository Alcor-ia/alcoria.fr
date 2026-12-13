// The login code, sent through the Resend API (https://resend.com/docs/api-reference/emails/send-email).
export async function envoyerCode({ email, code }, { cle, de, fetch: f = fetch }) {
  const r = await f('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${cle}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: de,
      to: [email],
      subject: `Votre code Alcoria : ${code}`,
      text: `Votre code de connexion : ${code}\n\nIl reste valable 10 minutes. Si vous n'avez rien demandé, ignorez ce message.`,
    }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`);
}
