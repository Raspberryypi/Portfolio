import { useState, useEffect } from 'react';

export default function Resume() {
  const [found, setFound] = useState(null); // null means still checking

  // Vite serves files in public/ from the site root
  useEffect(() => {
    fetch('/resume.pdf', { method: 'HEAD' }) // HEAD asks about a file without downloading it
      .then((res) => setFound(res.ok && (res.headers.get('content-type') || '').includes('pdf')))
      .catch(() => setFound(false));
  }, []);

  if (found === null) return <p>Loading...</p>;
  if (!found) return <p>The résumé isn’t available yet. Please ask through the Contact app.</p>;

  return (
    <div className="resume">
      <p>
        <a href="/resume.pdf" download>Download</a>{' · '}
        <a href="/resume.pdf" target="_blank" rel="noreferrer">Open in new tab</a>
      </p>
      <iframe src="/resume.pdf" title="Résumé" />
    </div>
  );
}
