
const STATUS_LABELS = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done",
};

const PRIORITY_ORDER = {
  urgent: 1,
  high: 2,
  normal: 3,
  low: 4,
};

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

let allItems = [];
let peopleMap = {};
let clients = [];
let today = "";

// Format date: 2026-11-20 -> Nov 20
function formatDue(iso) {
  const [, month, day] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

// Format full date for page header
function formatFullDate(iso) {
  const [year, month, day] = iso.split("-").map(Number);

  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

// Prevent HTML injection
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

// Get readable owner information
function getOwnerNames(owners) {
  return owners.map((initials) => {
    const person = peopleMap[initials];

    return person
      ? person.name
      : initials;
  });
}

// Check whether a job is overdue
function isOverdue(item) {
  return item.status !== "done" && item.due < today;
}

// Check whether a job is due today
function isDueToday(item) {
  return item.status !== "done" && item.due === today;
}

// Check whether a job is still active
function isActive(item) {
  return item.status !== "done";
}


// STEP 1: Load both JSON files
async function loadData() {
  try {
    const [workResponse, peopleResponse] = await Promise.all([
      fetch("data/work-items.json"),
      fetch("data/people-and-clients.json")
    ]);

    if (!workResponse.ok || !peopleResponse.ok) {
      throw new Error("Unable to load JSON files");
    }

    const workData = await workResponse.json();
    const peopleData = await peopleResponse.json();

    today = workData.today;
    allItems = workData.items;
    clients = peopleData.clients;

    // Create people lookup
    peopleData.people.forEach((person) => {
      peopleMap[person.initials] = person;
    });

    renderDashboard();

  } catch (error) {
    console.error("Error loading data:", error);

    document.getElementById("subtitle").textContent =
      "Unable to load workspace data. Please refresh the page.";
  }
}


// STEP 2: Render the complete dashboard
function renderDashboard() {
  renderHeader();
  renderSummary();
  renderClientNavigation();
  renderClientFilter();
  renderAttention();
  renderJobs();
}


// STEP 3: Header
function renderHeader() {
  document.getElementById("subtitle").textContent =
    `${allItems.length} jobs across ${clients.length} clients`;

  document.getElementById("today-date").textContent =
    formatFullDate(today);
}


// STEP 4: Summary cards
function renderSummary() {
  const total = allItems.length;

  const overdue = allItems.filter(isOverdue).length;

  const dueToday = allItems.filter(isDueToday).length;

  const blocked = allItems.filter(
    (item) => item.status === "blocked"
  ).length;

  document.getElementById("total-count").textContent = total;

  document.getElementById("overdue-count").textContent = overdue;

  document.getElementById("due-today-count").textContent = dueToday;

  document.getElementById("blocked-count").textContent = blocked;
}


// STEP 5: Client navigation
function renderClientNavigation() {
  const clientLinks = document.getElementById("client-links");

  clientLinks.innerHTML = clients.map((client) => `
    <a
      href="#"
      class="nav-link client-nav-link"
      data-client="${escapeHtml(client.name)}"
    >
      ${escapeHtml(client.name)}
    </a>
  `).join("");
}


// STEP 6: Client dropdown
function renderClientFilter() {
  const clientFilter = document.getElementById("client-filter");

  clientFilter.innerHTML = `
    <option value="">All clients</option>
    ${clients.map((client) => `
      <option value="${escapeHtml(client.name)}">
        ${escapeHtml(client.name)}
      </option>
    `).join("")}
  `;
}


// STEP 7: Attention-required jobs
function renderAttention() {
  const attentionList = document.getElementById("attention-list");

  // Find jobs that need attention
  const attentionItems = allItems
    .filter((item) => {
      if (!isActive(item)) return false;

      return (
        isOverdue(item) ||
        isDueToday(item) ||
        item.status === "blocked" ||
        item.priority === "urgent" ||
        item.priority === "high"
      );
    })
    .sort((a, b) => {
      // Blocked jobs first
      if (a.status === "blocked" && b.status !== "blocked") return -1;
      if (b.status === "blocked" && a.status !== "blocked") return 1;

      // Then overdue jobs
      if (isOverdue(a) && !isOverdue(b)) return -1;
      if (isOverdue(b) && !isOverdue(a)) return 1;

      // Then priority
      return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    });

  document.getElementById("attention-total").textContent =
    `${attentionItems.length} jobs`;

  // Show up to six most important jobs
  const visibleItems = attentionItems.slice(0, 6);

  attentionList.innerHTML = visibleItems.map((item) => {
    let reason = "";

    if (item.status === "blocked") {
      reason = "Blocked";
    } else if (isOverdue(item)) {
      reason = "Overdue";
    } else if (isDueToday(item)) {
      reason = "Due today";
    } else {
      reason = `${item.priority} priority`;
    }

    const owners = getOwnerNames(item.owners);

    return `
      <article class="attention-card ${
        item.status === "blocked" ? "is-blocked" : ""
      }">

        <h3>${escapeHtml(item.title)}</h3>

        <p>
          ${escapeHtml(item.client)}
          · ${escapeHtml(item.brand)}
        </p>

        <div class="attention-meta">

          <span class="attention-reason">
            ${escapeHtml(reason)}
          </span>

          <span class="job-id">
            ${escapeHtml(item.id)}
          </span>

        </div>

        <p>
          Owners: ${escapeHtml(owners.join(", "))}
        </p>

      </article>
    `;
  }).join("");

  if (visibleItems.length === 0) {
    attentionList.innerHTML = `
      <article class="attention-card">
        <h3>All clear!</h3>
        <p>No jobs currently need attention.</p>
      </article>
    `;
  }

  if (attentionItems.length > visibleItems.length) {
    attentionList.innerHTML += `
      <p class="section-description">
        Showing ${visibleItems.length} of ${attentionItems.length}
        jobs needing attention. See All jobs below for the full list.
      </p>
    `;
  }
}


// STEP 8: Render one job row
function renderJob(item) {
  const owners = getOwnerNames(item.owners);

  const overdue = isOverdue(item);

  const brand = item.brand || "";

  return `
    <article class="job-row ${item.status === "done" ? "is-done" : ""}">

      <div class="job-details">
        <span class="job-title">
          ${escapeHtml(item.title)}
        </span>

        <span class="job-id">
          ${escapeHtml(item.id)}
          · ${escapeHtml(item.type)}
        </span>
      </div>


      <div class="job-client">
        ${escapeHtml(item.client)}

        <span class="job-brand">
          ${escapeHtml(brand)}
        </span>
      </div>


      <span class="status ${escapeHtml(item.status)}">
        ${STATUS_LABELS[item.status] || escapeHtml(item.status)}
      </span>


      <span class="priority ${escapeHtml(item.priority)}">
        ${escapeHtml(item.priority)}
      </span>


      <span class="job-owners" title="${escapeHtml(
        item.owners.map((initials) => {
          const person = peopleMap[initials];

          return person
            ? `${person.name} - ${person.role}`
            : initials;
        }).join(", ")
      )}">
        ${escapeHtml(owners.join(", "))}
      </span>


      <span class="job-due ${overdue ? "is-overdue" : ""}">
        ${formatDue(item.due)}
        ${overdue ? " · Late" : ""}
      </span>

    </article>
  `;
}


// STEP 9: Search and filters
function renderJobs() {
  const searchValue = document
    .getElementById("search-input")
    .value
    .trim()
    .toLowerCase();

  const clientValue =
    document.getElementById("client-filter").value;

  const statusValue =
    document.getElementById("status-filter").value;

  const priorityValue =
    document.getElementById("priority-filter").value;


  // Filter actual JSON data
  const filteredItems = allItems.filter((item) => {

    const ownerNames = getOwnerNames(item.owners);

    const searchableText = [
      item.id,
      item.title,
      item.client,
      item.brand,
      item.type,
      ...item.owners,
      ...ownerNames
    ].join(" ").toLowerCase();


    const matchesSearch =
      searchableText.includes(searchValue);

    const matchesClient =
      !clientValue || item.client === clientValue;

    const matchesStatus =
      !statusValue || item.status === statusValue;

    const matchesPriority =
      !priorityValue || item.priority === priorityValue;


    return (
      matchesSearch &&
      matchesClient &&
      matchesStatus &&
      matchesPriority
    );
  });


  // Display matching jobs
  document.getElementById("jobs-list").innerHTML =
    filteredItems.map(renderJob).join("");


  // Update count
  document.getElementById("jobs-count").textContent =
    `Showing ${filteredItems.length} of ${allItems.length} jobs`;


  // Display empty state
  const emptyState = document.getElementById("empty-state");

  const jobsList = document.getElementById("jobs-list");

  emptyState.hidden = filteredItems.length !== 0;

  jobsList.hidden = filteredItems.length === 0;
}


// STEP 10: Clear all filters
function clearFilters() {
  document.getElementById("search-input").value = "";

  document.getElementById("client-filter").value = "";

  document.getElementById("status-filter").value = "";

  document.getElementById("priority-filter").value = "";

  renderJobs();
}


// STEP 11: Theme toggle
function setupTheme() {
  const themeToggle = document.getElementById("theme-toggle");

  // Restore saved theme
  const savedTheme = localStorage.getItem("workspace-theme");

  if (savedTheme === "dark") {
    document.body.classList.add("dark-theme");
  }

  updateThemeIcon();

  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");

    const isDark =
      document.body.classList.contains("dark-theme");

    localStorage.setItem(
      "workspace-theme",
      isDark ? "dark" : "light"
    );

    updateThemeIcon();
  });
}


// Update theme button icon
function updateThemeIcon() {
  const isDark =
    document.body.classList.contains("dark-theme");

  document.getElementById("theme-toggle").textContent =
    isDark ? "☀" : "☾";
}


// STEP 12: Event listeners
function setupEventListeners() {

  // Search
  document.getElementById("search-input")
    .addEventListener("input", renderJobs);


  // Filters
  document.getElementById("client-filter")
    .addEventListener("change", renderJobs);

  document.getElementById("status-filter")
    .addEventListener("change", renderJobs);

  document.getElementById("priority-filter")
    .addEventListener("change", renderJobs);


  // Clear filters button
  document.getElementById("clear-filters")
    .addEventListener("click", clearFilters);

  document.getElementById("empty-clear-filters")
    .addEventListener("click", clearFilters);


  // Client sidebar links
  document.getElementById("client-links")
    .addEventListener("click", (event) => {

      const link = event.target.closest(".client-nav-link");

      if (!link) return;

      event.preventDefault();

      document.getElementById("client-filter").value =
        link.dataset.client;

      renderJobs();
    });
}


// STEP 13: Start application
async function main() {
  setupTheme();
  setupEventListeners();

  await loadData();
}

main();
