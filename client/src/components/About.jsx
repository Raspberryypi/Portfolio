export default function About({ skills }) {
  return (
    <section id="about">
      <h2>Skills</h2>
      <ul className="skills">
        {skills.map((skill) => <li key={skill}>{skill}</li>)}
      </ul>
    </section>
  );
}
