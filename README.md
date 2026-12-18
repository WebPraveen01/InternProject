# Frontend assignment: "What do I do first?"

This repo is a working copy of one screen from a production studio's work tracker: **All work**, a list of 50 jobs across 5 clients. Every item has the same visual weight, so the late and blocked work hides among the rest.

![The starting screen](docs/starting-screen.png)

All names, clients and brands in this repo are made up.

## Your task

**1. Decide what matters (in your notes).** Write down the 3 questions a person opening this screen at 10 am most wants answered.

**2. Redesign the screen so each of those questions can be answered in under 5 seconds.** You may remove, group, hide behind a click, or reorder anything. You may not drop information the person needs.

**3. Build it here.** Change this page in place: HTML/CSS/JS, or move it to React or any framework you like. It must:

- work on a laptop screen and a phone screen, in light and dark themes
- read the real data from `data/` (filters must work on the data, not on a hard-coded mockup)
- show three states: normal, empty (no data), and overloaded (5x the normal data)

**Time:** about 5 hours in total. Take up to 5 days.

**AI tools are allowed.** Add a short note on how you used them.

## Run it

No install needed. From this folder:

```bash
python3 -m http.server 8000
# or: npx serve .
```

Then open http://localhost:8000. (Opening `index.html` directly won't load the data, because browsers block `fetch` from `file://`.)

## The data

- `data/work-items.json`: `today` (treat this as the current date) and the 50 `items`. Each has `id`, `title`, `client`, `brand`, `type`, `status` (`todo`, `in_progress`, `client_review`, `blocked`, `done`), `priority` (`low`, `normal`, `high`, `urgent`), `owners` (initials) and `due` (YYYY-MM-DD).
- `data/people-and-clients.json`: who the initials belong to, and each client's brands.

You may add fields if your design needs them; say which and why.

## How to submit

1. Click **Use this template** (or fork) to make your own copy, and work there. Please don't open pull requests against this repo.
2. Commit as you go: we read your commit history to see how the design changed.
3. Deploy it (Vercel, Netlify or GitHub Pages) and send us:
   - the link to your repo
   - the live link
   - a short note (max 1 page): your 3 questions, and what you removed, grouped and moved, and why.

## What we look at

- **Clarity and hierarchy:** the 3 questions are answerable at a glance; late work is obvious without reading.
- **What you cut or grouped, and why:** clear reasons tied to what the person needs.
- **Built page quality:** the live link works on phone and laptop, with real data and both themes.
- **States and real data:** empty and overloaded states handled well.
- **Consistency:** the same spacing, type sizes and colours throughout.


<!-- <-----My Work -->

# All Work Dashboard Redesign

## Overview

This project is a redesigned All Work dashboard for a production studio work tracker.

The goal was to help users quickly identify which jobs need attention, understand the current workload, and find specific jobs using search and filters.

## Three important questions

The redesigned dashboard focuses on answering these three questions within five seconds:

1. **Which jobs are overdue or due today?**  
   The summary cards display overdue and due-today counts, while the attention section highlights the relevant jobs.

2. **Which jobs are blocked?**  
   A dedicated blocked count is displayed in the summary section, and blocked jobs receive higher visibility in the attention section.

3. **Which jobs need immediate attention?**  
   The attention section highlights overdue, due-today, blocked, urgent, and high-priority jobs.

## What I removed, grouped, and moved

### 1. What I removed

- Removed the original flat table-based presentation.
- Removed the equal visual emphasis given to every job.
- Reduced the need to scan all job columns to identify urgent work.

**Why:** The original layout made important jobs difficult to identify quickly. The redesigned layout gives greater visibility to jobs that need attention while retaining the underlying job information.

### 2. What I grouped

- Grouped key workload metrics into summary cards: Total Jobs, Overdue, Due Today, and Blocked.
- Grouped overdue, due-today, blocked, urgent, and high-priority jobs into an Attention section.
- Grouped search and client, status, and priority filters together above the jobs list.

**Why:** Grouping related information makes the dashboard easier to scan and helps users understand the workload without searching through the entire list.

### 3. What I moved

- Moved client navigation into the sidebar.
- Moved important workload information to the top of the dashboard.
- Moved the complete jobs list below the attention section.
- Placed search and filters directly above the jobs list.

**Why:** This creates a clearer information hierarchy. Users see important information first and can then explore individual jobs when needed.

## Features

- Dynamic data loading from JSON files.
- Summary cards showing job counts.
- Attention section for important jobs.
- Search by job ID, title, client, brand, type, and owner.
- Client, status, and priority filters.
- Clear filters functionality.
- Light and dark themes.
- Responsive layout for desktop and mobile.
- Employee initials mapped to full names using people data.

## Technologies Used

- HTML
- CSS
- JavaScript
- JSON

## Data Sources

- `data/work-items.json`
- `data/people-and-clients.json`

The dashboard reads the job, client, and employee information from these JSON files rather than relying on hard-coded job cards.

## AI Usage

AI assistance was used to help some async function code and take help of AI writing for css Part

## Live Demo  https://internproject-henna.vercel.app/

[Add your deployed Netlify or Vercel URL here]

## GitHub Repository  https://github.com/WebPraveen01/InternProject

[Add your GitHub repository URL here]
