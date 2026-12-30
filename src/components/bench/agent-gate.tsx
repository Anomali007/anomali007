"use client";

import { useRef, useState } from "react";

const records = [
  ["calendar", "Calendar"],
  ["invoices", "Invoices"],
  ["payroll", "Payroll"],
] as const;
type Id = (typeof records)[number][0];
type Entry = { key: number; name: string; allowed: boolean };

/** Switches decide what an agent may read. Asking shows what comes back. */
export function AgentGate() {
  const [grant, setGrant] = useState<Record<Id, boolean>>({ calendar: true, invoices: false, payroll: false });
  const [log, setLog] = useState<Entry[]>([]);
  const count = useRef(0);
  const last = log[0];

  const ask = (id: Id, name: string) => {
    count.current += 1;
    const entry = { key: count.current, name, allowed: grant[id] };
    setLog((entries) => [entry, ...entries].slice(0, 3));
  };

  return (
    <>
      <div className="gate-scene" data-open={last?.allowed ?? false} aria-hidden="true">
        <div className="gate-art">
          {(["closed", "open"] as const).map((state) => (
            <picture key={state} className={state}>
              <source media="(max-width: 760px)" srcSet={`/images/room/gate-${state}-small.webp`} />
              { }
              <img src={`/images/room/gate-${state}.webp`} alt="" width={2200} height={1238} loading="lazy" draggable={false} />
            </picture>
          ))}
          {last && <i key={last.key} className="gate-light" data-through={last.allowed} />}
        </div>
      </div>
      <div className="gate">
      <ul className="gate-rows">
        {records.map(([id, name]) => (
          <li key={id}>
            <button
              type="button"
              role="switch"
              aria-checked={grant[id]}
              aria-label={`Let the agent read ${name.toLowerCase()}`}
              className="switch"
              onClick={() => setGrant((g) => ({ ...g, [id]: !g[id] }))}
            >
              <i />
            </button>
            <span>{name}</span>
            <button type="button" className="ask" onClick={() => ask(id, name)}>
              Ask for {name.toLowerCase()}
            </button>
          </li>
        ))}
      </ul>
      <div className="gate-log">
        <h3>Log</h3>
        <ol aria-live="polite">
          {log.length === 0 && <li>Nothing asked yet.</li>}
          {log.map((entry) => (
            <li key={entry.key}>
              Asked for {entry.name.toLowerCase()}. {entry.allowed ? "Got it." : "Got nothing back."}
            </li>
          ))}
        </ol>
      </div>
      </div>
    </>
  );
}
