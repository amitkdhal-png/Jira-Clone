# Jira Clone

A fully-featured project management app built with React and Vite. Create projects, plan sprints, track tickets on a Kanban board, and review sprint reports — all persisted locally in the browser.

## Features

**Projects**
- Create multiple projects with a custom name, key, and color
- Project data is isolated — each project has its own sprints, tickets, and backlog
- Last opened project is remembered across page reloads

**Kanban Board**
- 4-lane board: To Do → In Progress → In Review → Done
- Drag and drop tickets between adjacent lanes
- Move tickets with arrow buttons on hover
- Filter by type (Story / Task / Bug), priority (High / Medium / Low), and assignee
- Full-text search across ticket titles

**Tickets**
- Create tickets with title, type, priority, tag, assignee, story points, and description
- Click any ticket to open a detail panel — view and edit all fields inline
- Story points use Fibonacci values: 1, 2, 3, 5, 8, 13
- Full activity timeline — every field change and status move is tracked with actor and timestamp
- Comment thread on each ticket

**Sprints**
- Create multiple sprints manually with custom names
- Switch between sprints — each has its own independent board
- Complete a sprint — incomplete tickets move to the backlog automatically
- Sprint report is generated on completion with committed vs completed points, rollover count, and ticket type breakdown

**Backlog**
- All incomplete tickets from completed sprints land here
- Select tickets and move them into any active sprint
- Delete tickets from the backlog

**Reports**
- Per-sprint report cards showing completion %, story points committed vs completed, rolled-over points, and type breakdown

**Settings**
- Edit project name, key, lead, and color
- Rename or delete sprints
- Delete project (requires typing the project name to confirm)

**Toast Notifications**
- Non-intrusive slide-up toasts for all key actions: ticket created/updated/deleted, sprint created/completed/renamed, backlog changes, and settings saved

## Tech Stack

- [React 19](https://react.dev)
- [Vite](https://vitejs.dev)
- [Tailwind CSS v4](https://tailwindcss.com)
- [@dnd-kit/core](https://dndkit.com) — drag and drop
- `localStorage` — all data is persisted client-side, no backend required

## Getting Started

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

```bash
npm run build    # production build
npm run preview  # preview production build
npm run lint     # run ESLint
```

## Project Structure

```
src/
├── components/
│   ├── BacklogView.jsx       # Backlog list with sprint assignment
│   ├── CreateTicketModal.jsx # New ticket form
│   ├── KanbanBoard.jsx       # Board with drag-and-drop lanes
│   ├── ReportsView.jsx       # Sprint report cards
│   ├── SettingsPage.jsx      # Project & sprint settings
│   ├── TicketCard.jsx        # Individual ticket card
│   └── ToastContainer.jsx    # Toast notification renderer
├── hooks/
│   └── useToast.js           # Toast state management hook
├── pages/
│   ├── DashboardPage.jsx     # Main app shell with sidebar and board
│   ├── OnboardingPage.jsx    # Welcome / landing page
│   ├── ProjectSelectPage.jsx # Project list and creation
│   └── TicketDetailPage.jsx  # Ticket detail slide-over panel
├── App.jsx                   # Root routing and project state
└── main.jsx                  # Entry point
```
