import { useState, useEffect, useRef } from 'react';

const PROMPT = 'visitor@portfolio:~$';
const commands = ['help', 'ls', 'cat', 'open', 'whoami', 'pwd', 'date', 'skills', 'projects', 'project', 'contact', 'neofetch', 'theme', 'history', 'clear'];

const help = `help                 show this list
ls                   list files
cat <file>           read a file, e.g. cat about.txt
open <app>           about, projects or contact
project <number>     project details
skills, projects, contact
whoami, pwd, date, neofetch, history
theme                switch light or dark
clear                clear the screen`;

export default function Terminal({ data, toggleTheme, openApp }) {
  const [input, setInput] = useState('');
  const [lines, setLines] = useState([{ text: "Type 'help' to see available commands." }]);
  const [past, setPast] = useState([]);
  const [pos, setPos] = useState(0);
  const output = useRef(null);
  const field = useRef(null);

  useEffect(() => {
    output.current.scrollTop = output.current.scrollHeight;
  }, [lines]);

  function answer(cmd) {
    const [name, arg] = cmd.split(/\s+/); // split on any number of spaces
    const about = `${data.name}, ${data.role}. ${data.about}`;
    const contact = `Email: ${data.contact.email}\nGitHub: ${data.contact.github}`;
    const projects = data.projects.map((p) => `${p.id}. ${p.title}`).join('\n');
    const files = { 'about.txt': about, 'skills.txt': data.skills.join('\n'), 'contact.txt': contact };

    switch (name) {
      case 'help': return help;
      case 'ls': return Object.keys(files).join('  ');
      case 'cat': return files[arg] || `cat: ${arg || 'missing file name'}: No such file`;
      case 'whoami': return 'visitor';
      case 'pwd': return '/home/visitor';
      case 'date': return new Date().toString();
      case 'skills': return data.skills.join(', ');
      case 'projects': return projects;
      case 'contact': return contact;
      case 'history': return [...past, cmd].map((c, i) => `${i + 1}  ${c}`).join('\n');
      case 'neofetch': return `${data.name}\n---------\nRole: ${data.role}\nStack: ${data.skills.join(', ')}`;
      case 'project': {
        const p = data.projects.find((x) => x.id === Number(arg));
        return p ? `${p.title} (${p.tag})\n${p.description}` : 'usage: project <number>';
      }
      case 'open':
        if (!['about', 'projects', 'contact'].includes(arg)) return 'usage: open <about|projects|contact>';
        openApp(arg);
        return '';
      case 'theme': toggleTheme(); return '';
      case 'sudo': return 'visitor is not in the sudoers file.';
      default: return `${name}: command not found`;
    }
  }

  function run() {
    const cmd = input.trim();
    setInput('');
    if (!cmd) return setLines((old) => [...old, { text: PROMPT }]);
    setPast([...past, cmd]);
    setPos(past.length + 1);
    if (cmd === 'clear') return setLines([]);
    const reply = answer(cmd);
    setLines((old) => [...old, { text: `${PROMPT} ${cmd}`, isCommand: true }, ...(reply ? [{ text: reply }] : [])]);
  }

  function handleKey(e) {
    if (e.key === 'Enter') run();
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = Math.min(past.length, Math.max(0, pos + (e.key === 'ArrowUp' ? -1 : 1)));
      setPos(next);
      setInput(past[next] || '');
    }
    if (e.key === 'Tab' && input) {
      const match = commands.find((c) => c.startsWith(input));
      if (match && match !== input) {
        e.preventDefault();
        setInput(match);
      }
    }
  }

  return (
    // Clicking anywhere in the terminal puts the cursor in the input
    <div className="terminal" onClick={() => field.current.focus()}>
      <div className="output" ref={output} aria-live="polite">
        {lines.map((l, i) => <p key={i} className={l.isCommand ? 'cmd' : ''}>{l.text}</p>)}
        <label className="prompt">
          <span className="cmd">{PROMPT}</span>
          <input ref={field} autoFocus value={input} onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey} aria-label="Terminal command" autoComplete="off"
            autoCapitalize="none" spellCheck="false" />
        </label>
      </div>
    </div>
  );
}
