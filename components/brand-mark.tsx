import { brandPaths } from "@/lib/brand";

export function BrandMark({ className = "" }: { className?: string }) {
  return <svg className={`brand-mark ${className}`} viewBox="0 0 72 64" fill="currentColor" aria-hidden="true"><g>{brandPaths.map(d => <path key={d} d={d} />)}</g><path className="brand-mark__signal" d="M61 12H65V16H61Z" /></svg>;
}
