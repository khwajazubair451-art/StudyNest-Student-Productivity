# StudyNest – Student Productivity Hub

StudyNest is a responsive, single-page website that helps university students plan study sessions, manage coursework and deadlines, discover learning resources, and build productive study habits.

It was developed as a university front-end web development project using HTML5, CSS3, and vanilla JavaScript. No account, external framework, backend, database, or build process is required.

## Features

- **Study dashboard:** View upcoming sessions, active assignments, assignment completion progress, and the next study session.
- **Study planner:** Create, edit, complete, delete, and filter study sessions with subjects, dates, start times, and durations.
- **Assignment tracker:** Create, edit, complete, reopen, delete, and filter coursework with due dates, priorities, and notes.
- **Focus timer:** Choose a 25-minute or 50-minute study block or a 5-minute break. Start, pause, resume, and reset the timer.
- **Educational resources:** Browse six linked learning platforms with search and category filters.
- **Productivity tips:** Expand practical tips on focus, prioritization, active recall, and weekly planning.
- **Contact:** Prepare and download a feedback draft locally; this form does not send email.
- **Responsive navigation and layout:** Desktop, tablet, and mobile layouts, with keyboard-accessible controls.

## Technologies

| Technology | Purpose |
| --- | --- |
| HTML5 | Semantic page structure, forms, dialogs, navigation, and accessibility |
| CSS3 | Blue-and-white design, responsive Flexbox/Grid layouts, and visual styling |
| Vanilla JavaScript | Planner, assignment tracking, filtering, timer, navigation, and client-side storage |
| Web Storage API | Persists study sessions and assignments in the current browser |

## Project structure

```
StudyNest-Student-Productivity/
├── index.html   # Page structure and accessible forms
├── style.css    # Layout, visual design, and responsive styles
├── script.js    # Interactions and local data management
└── README.md    # Project documentation
```

## How to run

1. Download or clone the repository:

   ```bash
   git clone https://github.com/khwajazubair451-art/StudyNest-Student-Productivity.git
   cd StudyNest-Student-Productivity
   ```

2. Open `index.html` in a modern browser.

For a consistent local web origin (recommended for local storage), run a simple local server from the project folder:

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

No package installation or API keys are needed. The website can also be hosted on a static hosting service such as GitHub Pages.

## How to use

1. Open the dashboard and review the sample study sessions and assignments. These examples are included to demonstrate functionality and can be edited or deleted.
2. Select **Add session** or **Add assignment**, enter your details, and save.
3. Use the check, edit, and delete actions to manage entries; use the filters to show relevant items.
4. Use the focus timer and browse the educational resources as needed.
5. In the Contact section, download a feedback draft if you want to share it separately.

Study sessions and assignments are stored with `localStorage` on the current browser and origin. They are not synchronized across devices. Clearing browser site data removes saved records. If browser storage is unavailable, changes remain in memory during the current page session. The focus timer runs while the page is open and resets when the page is reloaded.

External resource links require internet access. The feedback form validates required fields and downloads a text file; no data is transmitted.

## Expected outcome

A functional, modern, and mobile-friendly student productivity hub that demonstrates semantic HTML, responsive CSS, DOM manipulation, client-side validation, and persistent local data management.

## Testing

Test the core interactions in a modern browser: navigation, planner and assignment creation/editing/completion/deletion, filters, persistence after reload, timer controls, resource search, and feedback draft download. Check the layout at desktop, tablet, and mobile viewport sizes.

### Validation performed

JavaScript syntax, HTML structure, local asset references, and internal navigation targets were checked. Automated logic smoke tests executed planner and assignment operations, browser-storage behavior (simulated), countdown controls, resource filtering, input escaping, feedback draft generation, and mobile-menu state. A rendered browser test could not be completed in the development environment; visually verify the responsive layout and external links in your browser.
