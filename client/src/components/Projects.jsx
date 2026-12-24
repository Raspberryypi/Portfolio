import { useState } from 'react';

// The selected skill filters the projects
export default function Projects({ projects }) {
  const [filter, setFilter] = useState('All');
  const tags = ['All', ...new Set(projects.map((p) => p.tag))];
  const shown = filter === 'All' ? projects : projects.filter((p) => p.tag === filter);

  return (
    <section id="projects">
      <h2>Projects</h2>
      <div className="chips">
        {tags.map((t) => (
          <button key={t} aria-pressed={t === filter} onClick={() => setFilter(t)}>{t}</button>
        ))}
      </div>
      <div className="grid">
        {shown.map((p) => (
          <article key={p.id}>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            {/* && shows a link only when the project has one */}
            <p>
              {p.repo && <a href={p.repo} target="_blank" rel="noreferrer">Code</a>}{' '}
              {p.live && <a href={p.live} target="_blank" rel="noreferrer">Live site</a>}
            </p>
            <small>Terminal: project {p.id}</small>
          </article>
        ))}
      </div>
    </section>
  );
}
