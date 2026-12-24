export default function Hero({ name, role }) {
  return (
    <header className="hero">
      <h1>{name}</h1>
      <p>{role}. Ask the terminal about me, or scroll.</p>
    </header>
  );
}
