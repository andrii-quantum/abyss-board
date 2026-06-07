# Abyss Board — a Trello‑style Kanban app

A polished, responsive Kanban board application built with **React + TypeScript + Tailwind CSS + Vite**. It supports multiple boards, drag‑and‑drop lists and cards, a detailed card modal, labels, filtering, dark mode, and full local persistence — no backend required.

![Abyss Board](public/favicon.svg)

## Features

### Boards & dashboard
- Dashboard with all boards, a **Recently viewed** section, and **Starred** boards in the sidebar
- Create, edit, delete boards
- 12 board cover colors & gradients
- Live search across boards
- Thoughtful empty states everywhere

### Kanban board
- Multiple lists/columns: create, rename (inline), reorder, delete
- Cards: create, edit, reorder, move between lists, archive, delete
- **Drag & drop** cards between lists and lists horizontally (powered by `@dnd-kit`)
- Smooth animations, a lift‑and‑rotate drag overlay, and drop indicators

### Card details modal
Each card supports:
- Title & rich description
- Labels & members (assignees)
- Checklist with a progress bar
- Due date with overdue/today highlighting
- Priority (low → urgent)
- Comments + an activity feed
- Attachments (UI placeholder — links stored locally, no uploads)
- Archive / restore / delete actions

### Labels & filtering
- Create, recolor, rename and delete colored labels per board
- Filter cards by **label, member, priority, due date, or free‑text search**
- A combined filter count badge and a one‑click **Clear filters** button

### Experience
- Fully responsive (desktop, tablet, mobile) — the board scrolls horizontally on small screens
- Collapsible sidebar with a mobile drawer
- Toast notifications and promise‑based confirmation dialogs for destructive actions
- Accessible modals (focus trap, `Esc` to close, focus restoration), keyboard‑navigable buttons and forms
- **Dark mode** toggle with no flash on load
- Loading skeletons available for async‑style UIs

## Tech stack

| Concern            | Choice                                   |
| ------------------ | ---------------------------------------- |
| Framework          | React 18 + TypeScript (strict)           |
| Build tool         | Vite 5                                   |
| Styling            | Tailwind CSS 3 (custom design tokens)    |
| Routing            | React Router 6                           |
| State              | Context API + `useReducer` (typed store) |
| Drag & drop        | `@dnd-kit/core` + `@dnd-kit/sortable`    |
| Icons              | `lucide-react`                           |
| Persistence        | `localStorage` (debounced writes)        |

> State management uses the Context API with a typed reducer rather than Redux Toolkit to keep the dependency surface small while still providing a single, predictable, normalized store.

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
# open http://localhost:5173

# 3. Production build / preview
npm run build
npm run preview
```

Other scripts:

```bash
npm run typecheck   # strict type checking, no emit
```

## How persistence works

- All application data lives in a single normalized object persisted to `localStorage` under `abyss-board.state.v1`.
- On first load the app seeds realistic demo data (two boards, lists, cards, labels, members and activity).
- Writes are **debounced** and also flushed when the tab is hidden/closed, so a refresh never erases your boards or cards.
- The persisted blob carries a schema `version`; incompatible older data is safely discarded.
- To reset to demo data, clear the `abyss-board.state.v1` key from your browser's localStorage and refresh.

## Architecture

Feature‑based structure that keeps domain logic out of UI components:

```
src/
  app/              # App shell, router, store (reducer + provider), selectors
  features/
    boards/         # Board card, board header, board view (DnD), board form
    lists/          # List column, add-list composer
    cards/          # Card item, sortable card, card detail modal, archived modal
    labels/         # Label manager modal
    filters/        # Filter controls
  components/
    ui/             # Reusable primitives: Button, Modal, Input, Popover, Avatar…
    layout/         # Sidebar
  hooks/            # useTheme, useToast, useConfirm
  lib/              # storage, seed data, constants, utilities
  pages/            # Dashboard, Board
  types/            # Domain model (User, Board, List, Card, Label, …)
  styles/           # Tailwind entry + base styles
```

Key principles:
- **Single source of truth** — every mutation flows through a pure reducer via typed, bound action helpers (`useActions()`).
- **Reusable UI** lives in `components/ui`; **domain logic** lives in `features`.
- **Strict TypeScript** with explicit public interfaces and no `any`.

## Data model

`User`, `Workspace`, `Board`, `List`, `Card`, `Label`, `ChecklistItem`, `Comment`, `Attachment`, `ActivityLog` — see [`src/types/index.ts`](src/types/index.ts). Ordering is expressed with explicit id arrays (`board.listIds`, `list.cardIds`) which makes drag‑and‑drop reordering and persistence straightforward.

## Accessibility notes

- Modals trap focus, close on `Esc`, restore focus to the trigger, and lock background scroll.
- Interactive cards are operable with `Enter`/`Space`; drag handles use `@dnd-kit`'s keyboard sensor.
- Visible focus rings, `aria-label`s on icon buttons, and `prefers-reduced-motion` support.

## Possible future improvements

- Real backend & multi‑user sync (WebSockets / Supabase / Firebase)
- Authentication and multiple workspaces
- Real file uploads for attachments
- Card cover images and a richer text editor for descriptions
- Board templates and CSV/JSON import‑export
- A global command palette (⌘K) and undo/redo
- Virtualized lists for very large boards
- Automated tests (Vitest + React Testing Library) and e2e (Playwright)

## License

MIT — free to use and adapt.
