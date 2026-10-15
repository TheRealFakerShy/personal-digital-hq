import { BrandMark } from "@/components/brand-mark";

export function SignalCore({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`signal-core${compact ? " signal-core--compact" : ""}`}
      aria-hidden="true"
    >
      <span className="core-orbit core-orbit--a" />
      <span className="core-orbit core-orbit--b" />
      <span className="core-orbit core-orbit--c" />
      <span className="core-axis" />
      <span className="core-center">
        <BrandMark /><small className="core-reading">04 / 01</small>
      </span>
      <i className="core-node node-work" />
      <i className="core-node node-f1" />
      <i className="core-node node-gaming" />
      <i className="core-node node-life" />
    </div>
  );
}

