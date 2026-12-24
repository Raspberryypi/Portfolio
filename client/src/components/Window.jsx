import { useState } from 'react';

export default function Window({ title, state, start, onFocus, onMinimize, onMaximize, onClose, children }) {
  const [pos, setPos] = useState(start);   // top-left corner of the window
  const [grab, setGrab] = useState(null);  // where the mouse grabbed the title bar

  function startDrag(e) {
    if (state.max || e.target.closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId); // keep receiving moves
    setGrab({ x: e.clientX - pos.x, y: e.clientY - pos.y });
  }

  function drag(e) {
    if (!grab) return;
    const desk = e.currentTarget.closest('.screen');
    const clamp = (v, max) => Math.min(Math.max(v, 0), max); // stay on screen
    setPos({
      x: clamp(e.clientX - grab.x, desk.clientWidth - 100),
      y: clamp(e.clientY - grab.y, desk.clientHeight - 40),
    });
  }

  return (
    <section
      className={state.max ? 'window max' : 'window'}
      style={state.max ? { zIndex: state.z } : { left: pos.x, top: pos.y, zIndex: state.z }}
      hidden={state.min}
      onPointerDown={onFocus}
    >
      <div className="titlebar" onPointerDown={startDrag} onPointerMove={drag}
        onPointerUp={() => setGrab(null)} onDoubleClick={onMaximize}>
        <span>{title}</span>
        <button aria-label="Minimize" onClick={onMinimize}>–</button>
        <button aria-label="Maximize or restore" onClick={onMaximize}>▢</button>
        <button aria-label="Close" onClick={onClose}>×</button>
      </div>
      <div className="content">{children}</div>
    </section>
  );
}
