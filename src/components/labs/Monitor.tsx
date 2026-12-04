import type { CSSProperties, ReactNode } from "react";

export type ScreenState = "up" | "down" | "off";

/** One monitor on the desk: bezel, screen, power light, stand. */
export default function Monitor({
  label,
  tag,
  brand,
  state,
  wide,
  delay = 0,
  off,
  children,
}: {
  label: string;
  tag?: ReactNode;
  brand: string;
  state: ScreenState;
  wide?: boolean;
  delay?: number;
  /** what the screen says when it has no signal */
  off?: string;
  children: ReactNode;
}) {
  const power = state === "up" ? "on, all good" : state === "down" ? "on, something is down" : "no signal";
  return (
    <figure
      className={`mon mon-${state}${wide ? " mon-wide" : ""}`}
      style={{ "--d": `${delay}s` } as CSSProperties}
      aria-label={`${label} monitor`}
    >
      <div className="mon-bezel">
        <div className="mon-screen">
          <div className="mon-bar">
            <span>{label}</span>
            {tag && <span>{tag}</span>}
          </div>
          <div className="mon-body">{children}</div>
          {state === "off" && off && <div className="mon-nosignal">{off}</div>}
        </div>
        <div className="mon-chin">
          <span className="mon-brand">{brand}</span>
          <i className="mon-led" title={`power light: ${power}`} />
        </div>
      </div>
      <div className="mon-neck" aria-hidden />
      <div className="mon-foot" aria-hidden />
    </figure>
  );
}
