# addTransitionType + ViewTransition (Lesson 59) — consolidated demo

A small React + Vite + TypeScript project demonstrating:

- `startTransition(() => { addTransitionType("..."); ... })`
- Forward/back navigation (`navigation-forward`, `navigation-back`)
- Multiple types in a single transition (`filters-changed` + `user-click`)
- Animation customization:
  1) Browser-native type scoping in CSS with `:root:active-view-transition-type(...)`
  2) Type → class mapping via `<ViewTransition default={...}>`
- Imperative control via `onUpdate(element, types)`

## Features

- Page stack navigation with forward/back semantics and distinct transition types
- Filter updates that add multiple transition labels in a single transition
- ViewTransition type to CSS class mapping for scoped animations
- Imperative animation hook via ViewTransition lifecycle callbacks

## Code snippets

Label navigation transitions:

```tsx
function push(next: Page) {
  startTransition(() => {
    addTransitionType("navigation-forward");
    setStack((prev) => [...prev, next]);
  });
}

function pop() {
  startTransition(() => {
    addTransitionType("navigation-back");
    setStack((prev) => prev.slice(0, -1));
  });
}
```

Label a single transition with multiple types:

```tsx
function applyFilter(next: "all" | "popular") {
  startTransition(() => {
    addTransitionType("filters-changed");
    addTransitionType("user-click");
    setFilter(next);
  });
}
```

Map types to CSS classes and hook updates:

```tsx
const mapping = {
  "navigation-forward": "vt-slide-left",
  "navigation-back": "vt-slide-right",
  "filters-changed": "vt-fade",
  default: "vt-crossfade",
} as const;

<ViewTransition
  default={mapping}
  onUpdate={(element, types) => {
    if (types.includes("filters-changed")) {
      element.animate(
        [{ transform: "translateY(0px)" }, { transform: "translateY(-2px)" }, { transform: "translateY(0px)" }],
        { duration: 180, easing: "ease-out" }
      );
    }
  }}
>
  ...
</ViewTransition>
```

## Run

```bash
npm install
npm run dev
```

## Files

- `src/App.tsx` — all transition typing + ViewTransition hooks
- `src/styles.css` — both CSS approaches (type scoping + class mapping)
