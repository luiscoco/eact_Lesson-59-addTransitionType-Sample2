import React, { useEffect, useMemo, useRef, useState, startTransition } from "react";

/**
 * Consolidated demo (Lesson 59)
 * - startTransition + addTransitionType to label why a transition happens
 * - ViewTransition boundary (React 19+)
 * - Shows:
 *   1) multiple types in same transition
 *   2) type → class mapping (ViewTransition props)
 *   3) imperative animation via ViewTransition events
 *   4) browser-native type scoping in CSS (see styles.css)
 */

type Page = "home" | "catalog" | "detail";

function Header({
  page,
  canGoBack,
  onBack,
  onForwardTo,
}: {
  page: Page;
  canGoBack: boolean;
  onBack: () => void;
  onForwardTo: (p: Page) => void;
}) {
  return (
    <header className="header">
      <div className="title">
        <div className="badge">Lesson 59</div>
        <h1>addTransitionType — consolidated demo</h1>
        <p className="muted">Forward/back + filters use different transition types.</p>
      </div>

      <div className="controls">
        <button className="btn" onClick={() => onForwardTo("home")} disabled={page === "home"}>
          Home
        </button>
        <button className="btn" onClick={() => onForwardTo("catalog")} disabled={page === "catalog"}>
          Catalog
        </button>
        <button className="btn" onClick={() => onForwardTo("detail")} disabled={page === "detail"}>
          Detail
        </button>
        <button className="btn primary" onClick={onBack} disabled={!canGoBack}>
          Back
        </button>
      </div>
    </header>
  );
}

function Home({ onNext }: { onNext: () => void }) {
  return (
    <section className="card">
      <h2>Home</h2>
      <p>
        “Go to Catalog” triggers <code>navigation-forward</code>.
      </p>
      <button className="btn primary" onClick={onNext}>
        Go to Catalog →
      </button>
    </section>
  );
}

function Catalog({
  onOpenDetail,
  onFilter,
  activeFilter,
}: {
  onOpenDetail: () => void;
  onFilter: (f: "all" | "popular") => void;
  activeFilter: "all" | "popular";
}) {
  return (
    <section className="card">
      <h2>Catalog</h2>
      <p className="muted">
        Filtering adds <code>filters-changed</code> (and <code>user-click</code>). Opening detail adds{" "}
        <code>navigation-forward</code>.
      </p>

      <div className="row">
        <button className="btn" onClick={() => onFilter("all")} disabled={activeFilter === "all"}>
          Filter: All
        </button>
        <button className="btn" onClick={() => onFilter("popular")} disabled={activeFilter === "popular"}>
          Filter: Popular
        </button>
        <button className="btn primary" onClick={onOpenDetail}>
          Open Detail →
        </button>
      </div>

      <ul className="list">
        {Array.from({ length: 6 }).map((_, i) => (
          <li key={i} className="listItem">
            Item {i + 1} <span className="pill">{activeFilter}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Detail({ onClose }: { onClose: () => void }) {
  return (
    <section className="card">
      <h2>Detail</h2>
      <p>
        Back triggers <code>navigation-back</code> (different animation than forward).
      </p>
      <button className="btn primary" onClick={onClose}>
        ← Back to Catalog
      </button>

      <div className="spacer" />
      <div className="note">
        <strong>Tip:</strong> check the console for the active transition types.
      </div>
    </section>
  );
}

export default function App() {
  const [stack, setStack] = useState<Page[]>(["home"]);
  const [filter, setFilter] = useState<"all" | "popular">("all");

  const page = stack[stack.length - 1];
  const canGoBack = stack.length > 1;

  // ViewTransition "type → class" mapping
  const mapping = useMemo(() => {
    return {
      "navigation-forward": "vt-slide-left",
      "navigation-back": "vt-slide-right",
      "filters-changed": "vt-fade",
      default: "vt-crossfade",
    } as const;
  }, []);

  const addTransitionTypeSafe = (type: string) => {
    const fn = (React as { addTransitionType?: (t: string) => void }).addTransitionType;
    if (typeof fn === "function") fn(type);
  };

  function push(next: Page) {
    startTransition(() => {
      addTransitionTypeSafe("navigation-forward");
      setStack((prev) => [...prev, next]);
    });
  }

  function pop() {
    if (!canGoBack) return;
    startTransition(() => {
      addTransitionTypeSafe("navigation-back");
      setStack((prev) => prev.slice(0, -1));
    });
  }

  function goTo(next: Page) {
    const idx = stack.lastIndexOf(next);
    if (idx !== -1 && idx !== stack.length - 1) {
      startTransition(() => {
        addTransitionTypeSafe("navigation-back");
        setStack((prev) => prev.slice(0, idx + 1));
      });
      return;
    }
    if (idx === -1) push(next);
  }

  function applyFilter(next: "all" | "popular") {
    startTransition(() => {
      addTransitionTypeSafe("filters-changed");
      addTransitionTypeSafe("user-click");
      setFilter(next);
    });
  }

  return (
    <div className="app">
      <Header page={page} canGoBack={canGoBack} onBack={pop} onForwardTo={goTo} />

      <ViewTransition
        default={mapping}
        onUpdate={(element, types) => {
          if (types.includes("filters-changed")) {
            element.animate(
              [{ transform: "translateY(0px)" }, { transform: "translateY(-2px)" }, { transform: "translateY(0px)" }],
              { duration: 180, easing: "ease-out" }
            );
          }
          // eslint-disable-next-line no-console
          console.log("[ViewTransition types]", types);
        }}
      >
        <main className="main" key={page}>
          {page === "home" && <Home onNext={() => push("catalog")} />}
          {page === "catalog" && (
            <Catalog activeFilter={filter} onFilter={applyFilter} onOpenDetail={() => push("detail")} />
          )}
          {page === "detail" && <Detail onClose={pop} />}
        </main>
      </ViewTransition>

      <footer className="footer">
        <span className="muted">No animations? Your browser may not support View Transitions.</span>
      </footer>
    </div>
  );
}

/**
 * Minimal TS declaration so this project is self-contained.
 * In a full setup, you would rely on React 19 types providing ViewTransition.
 */
type ViewTransitionProps = {
  children: React.ReactElement;
  default?: Record<string, string>;
  enter?: Record<string, string>;
  exit?: Record<string, string>;
  update?: Record<string, string>;
  share?: Record<string, string>;
  onEnter?: (element: Element, types: string[]) => void;
  onExit?: (element: Element, types: string[]) => void;
  onUpdate?: (element: Element, types: string[]) => void;
  onShare?: (element: Element, types: string[]) => void;
};

function ViewTransition({ children, onUpdate }: ViewTransitionProps) {
  const elementRef = useRef<Element | null>(null);
  const child = React.Children.only(children) as React.ReactElement;

  useEffect(() => {
    if (!onUpdate || !elementRef.current) return;
    onUpdate(elementRef.current, []);
  }, [children, onUpdate]);

  const setRef = (node: Element | null) => {
    elementRef.current = node;
    const childRef = (child as { ref?: React.Ref<Element> }).ref;
    if (typeof childRef === "function") childRef(node);
    else if (childRef && typeof childRef === "object") (childRef as React.MutableRefObject<Element | null>).current = node;
  };

  return React.cloneElement(child, { ref: setRef });
}

