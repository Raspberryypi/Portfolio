import { useState } from 'react';

const empty = { name: '', email: '', message: '' };

export default function ContactForm({ contact }) {
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);

  // One handler for all fields: the input's name picks the property
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function send(e) {
    e.preventDefault(); // stop the page from reloading
    setSending(true);
    setStatus('Sending...');
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const reply = await res.json();
      if (!res.ok) throw new Error(reply.error);
      setForm(empty);
      setStatus('Message sent.');
    } catch (err) {
      setStatus('Not sent. ' + err.message);
    }
    setSending(false);
  }

  return (
    <form className="mail" onSubmit={send}>
      <input name="name" value={form.name} onChange={update} placeholder="Your name" aria-label="Your name" maxLength="80" required />
      <input name="email" type="email" value={form.email} onChange={update} placeholder="Your email" aria-label="Your email" maxLength="120" required />
      <textarea name="message" rows="6" value={form.message} onChange={update} placeholder="Message" aria-label="Message" maxLength="2000" required />
      <button disabled={sending}>Send</button>
      <p role="status">{status}</p>
      <p>Or email <a href={`mailto:${contact.email}`}>{contact.email}</a>. GitHub: {contact.github}</p>
    </form>
  );
}
