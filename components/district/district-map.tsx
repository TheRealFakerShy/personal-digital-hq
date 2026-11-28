"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { columns, districts, rows, tiles, type Condition, type Tile } from "@/lib/district";
import type { Locale } from "@/lib/site";
import styles from "./district.module.css";

type Study = (typeof districts)[number];
const directions = new Map([[-columns, "north"], [columns, "south"], [-1, "west"], [1, "east"]]);

export function DistrictMap({ study, grid, route, condition, locale, interactive, paint }: {
  study: Study; grid: string; route: number[]; condition: Condition; locale: Locale; interactive: boolean; paint: (index: number) => void;
}) {
  const cells = useRef<Array<HTMLButtonElement | null>>([]);
  const [focus, setFocus] = useState(() => study.grid.indexOf("a"));
  const zh = locale === "zh";
  const routeOrder = new Map(route.map((cell, index) => [cell, index]));

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const start = Math.floor(index / columns) * columns;
    const end = start + columns - 1;
    const moves: Record<string, number> = {
      ArrowUp: index < columns ? index : index - columns,
      ArrowDown: index + columns >= grid.length ? index : index + columns,
      ArrowLeft: Math.max(start, index - 1),
      ArrowRight: Math.min(end, index + 1),
      Home: event.ctrlKey ? 0 : start,
      End: event.ctrlKey ? grid.length - 1 : end,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setFocus(next);
    cells.current[next]?.focus();
  }

  return <div className={styles.map} role="grid" aria-label={zh ? "街区地图" : "District map"}>
    {Array.from({ length: rows }, (_, row) => <div role="row" key={row}>
      {Array.from({ length: columns }, (_, col) => {
        const index = row * columns + col;
        const tile = grid[index] as Tile;
        const order = routeOrder.get(index);
        const mark = tile === "a" ? "A" : tile === "b" ? "B" : tile === "c" ? "C" : "";
        const label = tile === "a" ? study.origin[locale] : tile === "b" || tile === "c" ? study.destinations[tile][locale] : tiles[tile].label[locale];
        const connections = order === undefined ? [] : [route[order - 1], route[order + 1]].flatMap(neighbor => {
          const direction = directions.get(neighbor - index);
          return direction ? [direction] : [];
        });
        const inRoute = order !== undefined;
        const closed = tile === "f" && condition === "rain";
        return <div role="gridcell" key={index}>
          <button type="button" ref={node => { cells.current[index] = node; }} tabIndex={focus === index ? 0 : -1}
            aria-label={zh ? `第 ${row + 1} 行第 ${col + 1} 列，${label}${closed ? "，积水关闭" : ""}${inRoute ? "，在当前路线内" : ""}` : `Row ${row + 1}, column ${col + 1}, ${label}${closed ? ", closed by flooding" : ""}${inRoute ? ", on current route" : ""}`}
            aria-disabled={!interactive || mark !== "" || tile === "x"}
            data-tile={tile} data-route={inRoute} data-closed={closed} data-mark={mark || undefined}
            onFocus={() => setFocus(index)} onKeyDown={event => navigate(event, index)} onClick={() => paint(index)}>
            {connections.map(direction => <i key={direction} data-segment={direction} aria-hidden="true"/>)}
            <span aria-hidden="true">{mark || (tile === "t" ? "≡" : "")}</span>
          </button>
        </div>;
      })}
    </div>)}
  </div>;
}
