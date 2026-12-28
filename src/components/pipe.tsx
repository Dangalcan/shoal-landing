const PIPE = 'M-60 210 H330 C520 210 500 90 690 90 S880 210 1070 210 H1660';

/** Fish that swim from a service in the cluster to a port of this computer. */
export function Pipe() {
  return (
    <div className="pipe" aria-hidden="true">
      <svg viewBox="0 0 1600 300">
        <path className="outside" d={PIPE} />
        <path className="inside" d={PIPE} />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i} className={i === 4 ? 'through gold' : 'through'} style={{ '--i': i } as React.CSSProperties}>
            <use href="#fish" x="-42" y="-18" width="84" height="36" />
          </g>
        ))}
        <path className="shine" d={PIPE} transform="translate(0 -24)" />
        {[150, 1450].map((x) => (
          <rect key={x} className="collar" x={x - 16} y="146" width="32" height="128" rx="7" />
        ))}
      </svg>
      <p className="from">
        <b>service/web</b> port 80, in the cluster
      </p>
      <p className="to">
        <b>localhost:8080</b> in your browser
      </p>
    </div>
  );
}
