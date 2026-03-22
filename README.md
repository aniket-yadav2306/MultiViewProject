# Project Tracker — Multi-View Task Management UI

A fully functional frontend application for project management with three switchable views, custom drag-and-drop, virtual scrolling, and live collaboration indicators.

## Setup Instructions

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## State Management Decision

**Zustand** was chosen over React Context + `useReducer` for the following reasons:

1. **Minimal boilerplate** — Zustand eliminates the need for providers, action types, and reducers. State is defined in a single store with direct setter functions.
2. **Selective re-rendering** — Components subscribe only to the slices they use, preventing unnecessary re-renders across the 500+ task dataset. With Context, any state change re-renders all consumers.
3. **Derived state** — `getFilteredTasks()` and `getSortedTasks()` are co-located with the state, making the data flow predictable without external memoization libraries.
4. **No provider nesting** — The store is accessible from anywhere without wrapping the tree in providers, which simplifies the component hierarchy.

## Virtual Scrolling Implementation

The list view implements virtual scrolling from scratch using a **windowed rendering** approach:

- A `ResizeObserver` tracks the container height dynamically.
- On every scroll event, the visible row range is calculated: `startIdx = floor(scrollTop / ROW_HEIGHT) - BUFFER`.
- Only visible rows plus a 5-row buffer above and below are rendered in the DOM.
- A wrapper `div` is sized to `totalHeight = tasks.length * ROW_HEIGHT` to maintain correct scrollbar proportions.
- Visible rows are positioned using `transform: translateY(offsetY)` to avoid layout recalculations.
- Each row is wrapped in `React.memo` to prevent re-renders when the scroll position changes.

This approach keeps DOM node count under ~30 regardless of dataset size, ensuring smooth 60fps scrolling with 500+ tasks.

## Drag-and-Drop Approach

The Kanban board implements drag-and-drop using **Pointer Events** (no libraries):

1. **`onPointerDown`** — Captures the pointer, records the card's bounding rect and cursor offset, and marks the task as "dragging."
2. **`onPointerMove`** — Updates the floating ghost position. Uses `document.elementsFromPoint()` to detect which column the cursor is over via `data-column` attributes.
3. **`onPointerUp`** — If dropped on a valid column different from the original, updates the task status. If dropped outside any column, triggers a snap-back animation using CSS transitions.
4. **Placeholder** — When a card is dragged, a dashed-border placeholder of the same height replaces it in the column, preventing layout shift.
5. **Ghost card** — A fixed-position clone follows the cursor with reduced opacity (0.85), a slight rotation (2deg), and a drop shadow.
6. **Touch support** — `touch-action: none` is set on draggable elements, and `setPointerCapture` ensures the drag continues even if the pointer leaves the element.

I built a fully functional Multi-View Project Tracker UI using React and TypeScript, designed to handle complex state management and high-performance rendering. The application supports three synchronized views—Kanban, List, and Timeline—allowing seamless switching without re-fetching data.

The most challenging part was implementing a custom drag-and-drop system using Pointer Events without any external libraries. I handled cursor tracking, collision detection using elementsFromPoint(), and implemented a dynamic placeholder system to prevent layout shifts while maintaining smooth animations and snap-back behavior.

Another key challenge was building virtual scrolling from scratch for the List View. By rendering only visible rows with a buffer and positioning them using translateY, I ensured smooth 60fps scrolling even with datasets exceeding 500 tasks, while keeping DOM nodes minimal.

I also implemented state management using Zustand, enabling efficient updates with selective re-rendering and clean architecture. Additionally, features like URL-synced filters and simulated live collaboration indicators enhance usability and realism.

Given more time, I would focus on improving accessibility and further optimizing drag interactions for edge cases.

## Lighthouse

Performance score target: 85+ on desktop. Run Lighthouse in Chrome DevTools on the deployed URL to verify.
