# Desk Notes: Kanban Board

A sticky-note style Kanban board built with HTML, CSS and vanilla JavaScript.

**Live demo:** https://amankumarprajapati9.github.io/kanban-board/

![Screenshot of the board](screenshot.png)

## Features
- Add tasks with a priority and an optional due date
- Edit (button or double-click) and delete tasks
- Move tasks by drag and drop or with arrow buttons
- Tasks are saved in localStorage and survive a refresh
- Import 5 sample tasks from the JSONPlaceholder API
- Live search and priority filter
- Overdue warnings and a progress bar
- Responsive layout for phones

## Tech used
- Semantic HTML
- CSS Grid and Flexbox
- Vanilla JavaScript
- HTML Drag and Drop API, Fetch API, Web Storage API

## Run it locally
```bash
git clone https://github.com/amankumarprajapati9/kanban-board.git
cd kanban-board
```
Then open `index.html` in a browser. No installation is needed.

## How to use
1. Type a task, pick a priority and due date, then click **Add task**.
2. Drag a card to another column, or use the arrow buttons.
3. Use the search box or priority filter to find tasks.
4. Click **Clear board** to remove everything.

## Project structure
| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `style.css` | Layout, colours and responsive rules |
| `script.js` | Task data, rendering and events |
| `screenshot.png` | Preview image |

## How it works
All tasks live in one array. Every change updates the array, saves it to localStorage and calls `render()`, which redraws the board.

## Limitations
- Tasks are stored only in the browser you use
- Drag and drop may not work on touch screens, so use the arrow buttons

## What I learned
DOM events, event delegation, localStorage, API requests with `async`/`await`, drag and drop, and responsive design.

## Author
Aman Kumar Prajapati ([GitHub](https://github.com/amankumarprajapati9))
