// the four-blade symbol, defined once per page and reused with <use href="#alc">
export function Symbole() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs>
      <symbol id="alc" viewBox="4.8 4.8 90.4 90.4"><path fill="var(--lg, currentColor)" d="M16.00 16.00 L52.87 6.81 A38 38 0 0 1 25.20 52.87Z M84.00 16.00 L93.19 52.87 A38 38 0 0 1 47.13 25.20Z M84.00 84.00 L47.13 93.19 A38 38 0 0 1 74.80 47.13Z M16.00 84.00 L6.81 47.13 A38 38 0 0 1 52.87 74.80Z" /></symbol>
    </defs></svg>
  );
}
