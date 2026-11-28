"use client";
/**
 * Graphique par jour du tableau du fondateur (D-074), en SVG simple, sans bibliothèque :
 * - « line » : une ou deux courbes de même unité (jamais deux échelles) ;
 * - « column » : une série en colonnes.
 * Règles du skill dataviz : traits fins (2 px), colonnes de 24 px au plus arrondies en haut,
 * quadrillage discret, légende dès deux séries, valeur au bout des courbes, survol avec ligne de
 * repère et bulle, navigation au clavier (flèches), et tableau des chiffres pour tous.
 * Une valeur « null » signifie « pas encore mesuré » : elle n'est ni dessinée ni comptée comme 0.
 */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export interface TrendSeries {
  key: string;
  label: string;
  values: (number | null)[];
  color: "viz-1" | "viz-2";
}

const H = 220;
const M = { top: 14, right: 48, bottom: 28, left: 40 };
const num = new Intl.NumberFormat("fr-FR");
const shortDay = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" });
const longDay = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" });
const asDate = (day: string) => new Date(`${day}T12:00:00Z`);

/** Échelle « ronde » : graduations entières (on compte des visites, des comptes, des appels). */
export function niceScale(max: number): { top: number; step: number } {
  if (max <= 4) return { top: 4, step: 1 };
  const rough = max / 4;
  const pow = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(1, [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= rough) ?? 10 * pow);
  return { top: step * Math.ceil(max / step), step };
}

function segments(values: (number | null)[], x: (i: number) => number, y: (v: number) => number): string {
  let d = "";
  let open = false;
  values.forEach((v, i) => {
    if (v === null) {
      open = false;
      return;
    }
    d += `${open ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
    open = true;
  });
  return d;
}

/** Colonne arrondie (4 px) en haut, carrée sur la ligne de base. */
function column(x: number, w: number, yTop: number, base: number): string {
  const h = base - yTop;
  if (h <= 0) return "";
  const r = Math.min(4, w / 2, h);
  return `M${x},${base}V${yTop + r}Q${x},${yTop} ${x + r},${yTop}H${x + w - r}Q${x + w},${yTop} ${x + w},${yTop + r}V${base}Z`;
}

export function TrendChart({
  kind,
  label,
  days,
  series,
}: {
  kind: "line" | "column";
  /** Nom du graphique (lu par les lecteurs d'écran, repris dans le tableau). */
  label: string;
  days: string[];
  series: TrendSeries[];
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  const [active, setActive] = useState<number | null>(null);
  const [announce, setAnnounce] = useState("");

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.max(280, Math.round(entry.contentRect.width)));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const n = days.length;
  const max = Math.max(0, ...series.flatMap((s) => s.values.filter((v): v is number => v !== null)));
  const { top, step } = niceScale(max);
  const plotW = width - M.left - M.right;
  const plotH = H - M.top - M.bottom;
  const base = M.top + plotH;
  const slot = plotW / Math.max(1, n);
  const x = (i: number) => (kind === "line" ? M.left + (n <= 1 ? plotW / 2 : (i * plotW) / (n - 1)) : M.left + slot * i + slot / 2);
  const y = (v: number) => M.top + plotH - (v / top) * plotH;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  // Dates régulièrement espacées (un jour sur « every »), la dernière toujours affichée.
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(plotW / 72))));
  const xLabels = days.map((_, i) => i).filter((i) => (n - 1 - i) % every === 0);
  const barW = Math.max(2, Math.min(24, slot - 2));

  // Valeur au bout de chaque courbe, sauf si elles se chevauchent (la légende et la bulle suffisent).
  const ends = series.map((s) => {
    const i = s.values.findLastIndex((v) => v !== null);
    return i < 0 ? null : { i, v: s.values[i]!, key: s.key };
  });
  const endYs = ends.filter((e) => e !== null).map((e) => y(e!.v));
  const endsCollide = endYs.some((a, i) => endYs.some((b, j) => i !== j && Math.abs(a - b) < 14));

  const describe = (i: number) =>
    `${longDay.format(asDate(days[i]!))} : ${series.map((s) => `${s.label} ${s.values[i] === null ? "pas encore mesuré" : num.format(s.values[i]!)}`).join(", ")}`;

  function fromPointer(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * width;
    const i = kind === "line" ? Math.round(((px - M.left) / plotW) * (n - 1)) : Math.floor((px - M.left) / slot);
    setActive(Math.min(n - 1, Math.max(0, i)));
  }

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    const current = active ?? n - 1;
    const next = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: n - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const i = Math.min(n - 1, Math.max(0, next));
    setActive(i);
    setAnnounce(describe(i));
  }

  // La bulle se place du côté opposé au jour survolé : elle ne cache jamais le point regardé.
  const tipOnLeft = active !== null && x(active) > width / 2;
  const tipLeft = active === null ? 0 : x(active) + (tipOnLeft ? -12 : 12);

  return (
    <figure className="m-0">
      {series.length > 1 ? (
        <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted" aria-label="Légende">
          {series.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span aria-hidden="true" className="inline-block h-0.5 w-4 rounded-full" style={{ background: `var(--${s.color})` }} />
              {s.label}
            </li>
          ))}
        </ul>
      ) : null}
      <div
        ref={wrap}
        className="relative rounded-[var(--radius-control)]"
        tabIndex={0}
        role="group"
        aria-label={`${label}. Flèches gauche et droite : parcourir les jours.`}
        onKeyDown={onKey}
        onFocus={() => setActive((a) => a ?? n - 1)}
        onBlur={() => setActive(null)}
      >
        <svg
          width={width}
          height={H}
          viewBox={`0 0 ${width} ${H}`}
          className="block max-w-full touch-pan-y select-none"
          role="img"
          aria-label={`${label}, du ${longDay.format(asDate(days[0]!))} au ${longDay.format(asDate(days[n - 1]!))}. Chiffres détaillés dans le tableau sous le graphique.`}
          onPointerMove={fromPointer}
          onPointerDown={fromPointer}
          onPointerLeave={() => setActive(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth={1} />
              <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="tabular fill-ink-muted text-[11px]">
                {num.format(t)}
              </text>
            </g>
          ))}
          {xLabels.map((i) => (
            <text key={i} x={x(i)} y={H - 8} textAnchor={i === 0 && kind === "line" ? "start" : i === n - 1 && kind === "line" ? "end" : "middle"} className="fill-ink-muted text-[11px]">
              {shortDay.format(asDate(days[i]!))}
            </text>
          ))}

          {kind === "column"
            ? series[0]!.values.map((v, i) =>
                v === null || v === 0 ? null : (
                  <path
                    key={days[i]}
                    d={column(x(i) - barW / 2, barW, y(v), base)}
                    style={{ fill: `var(--${series[0]!.color})`, opacity: active === null || active === i ? 1 : 0.55 }}
                  />
                ),
              )
            : series.map((s) => (
                <path key={s.key} d={segments(s.values, x, y)} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" style={{ stroke: `var(--${s.color})` }} />
              ))}

          {kind === "line" && active !== null ? (
            <line x1={x(active)} x2={x(active)} y1={M.top} y2={base} stroke="var(--line-strong)" strokeWidth={1} />
          ) : null}
          {kind === "line"
            ? series.map((s, k) => {
                const e = ends[k];
                const i = active ?? e?.i;
                const v = i === undefined ? null : s.values[i];
                if (i === undefined || v === null || v === undefined) return null;
                return (
                  <g key={s.key}>
                    <circle cx={x(i)} cy={y(v)} r={4} strokeWidth={2} style={{ fill: `var(--${s.color})`, stroke: "var(--surface)" }} />
                    {active === null && !endsCollide ? (
                      <text x={x(i) + 8} y={y(v)} dy="0.32em" className="tabular fill-ink text-[11px] font-medium">
                        {num.format(v)}
                      </text>
                    ) : null}
                  </g>
                );
              })
            : null}
        </svg>

        {active !== null ? (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-1 z-10 whitespace-nowrap rounded-[var(--radius-control)] border border-line bg-surface px-3 py-2 text-xs shadow-[var(--shadow-pop)] ${tipOnLeft ? "-translate-x-full" : ""}`}
            style={{ left: tipLeft }}
          >
            <p className="text-ink-muted">{longDay.format(asDate(days[active]!))}</p>
            <ul className="mt-1 space-y-0.5">
              {series.map((s) => (
                <li key={s.key} className="flex items-center gap-2">
                  <span className="inline-block h-0.5 w-3 rounded-full" style={{ background: `var(--${s.color})` }} />
                  <span className="tabular font-semibold text-ink">{s.values[active] === null ? "pas encore mesuré" : num.format(s.values[active]!)}</span>
                  <span className="text-ink-muted">{s.label}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
      </div>

      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-xs font-medium text-ink-muted hover:text-ink">Voir les chiffres jour par jour</summary>
        <div className="mt-2 max-h-72 overflow-y-auto" role="region" aria-label={`${label} : tableau`} tabIndex={0}>
          <table className="w-full text-sm">
            <caption className="sr-only">{label}</caption>
            <thead>
              <tr className="border-b border-line text-left text-xs text-ink-muted">
                <th scope="col" className="py-1.5 pr-3 font-medium">Jour</th>
                {series.map((s) => (
                  <th key={s.key} scope="col" className="py-1.5 pl-3 text-right font-medium">{s.label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {days.map((day, i) => (
                <tr key={day}>
                  <th scope="row" className="py-1 pr-3 text-left font-normal text-ink">{shortDay.format(asDate(day))}</th>
                  {series.map((s) => (
                    <td key={s.key} className="tabular py-1 pl-3 text-right text-ink">{s.values[i] === null ? "pas encore mesuré" : num.format(s.values[i]!)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
