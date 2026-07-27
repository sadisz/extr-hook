import { createSignal, onMount, onCleanup, type Accessor } from "solid-js";

export const BREAKPOINTS = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;

type BreakpointKey = keyof typeof BREAKPOINTS;

const orderedEntries = Object.entries(BREAKPOINTS) as [BreakpointKey, number][];

function makeMqls() {
  if (typeof window === "undefined" || !window.matchMedia) return null;
  return orderedEntries.map(
    ([k, min]) => [k, window.matchMedia(`(min-width:${min}px)`)] as const
  );
}

export function useScreen<T>(
  map: Partial<Record<BreakpointKey, T>>,
  fallback: T
): Accessor<T> {
  const getValue = (pairs: ReturnType<typeof makeMqls>): T => {
    if (!pairs) return fallback;

    let current = fallback;
    for (const [key, mql] of pairs) {
      if (mql.matches && key in map) current = map[key] as T;
    }
    return current;
  };

  const initialPairs = makeMqls();
  const [value, setValue] = createSignal<T>(getValue(initialPairs));

  onMount(() => {
    const pairs = makeMqls();
    if (!pairs) return;

    const recompute = () => setValue(() => getValue(pairs));
    
    pairs.forEach(([, mql]) => mql.addEventListener("change", recompute));
    
    recompute();

    onCleanup(() => {
      pairs.forEach(([, mql]) => mql.removeEventListener("change", recompute));
    });
  });

  return value;
}

export function useScreenKey(): Accessor<BreakpointKey> {
  return useScreen<BreakpointKey>(
    { xs: "xs", sm: "sm", md: "md", lg: "lg", xl: "xl", "2xl": "2xl" },
    "xs"
  );
}