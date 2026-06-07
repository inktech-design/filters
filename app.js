const filterGroups = {
  quick: [
    {
      id: "needs-reply",
      label: "Needs reply",
      description: "Unread or waiting on you",
      predicate: (item) => item.status === "Unread" || item.status === "Waiting",
    },
    {
      id: "due-today",
      label: "Due today",
      description: "Time-sensitive work",
      predicate: (item) => item.due === "Today",
    },
    {
      id: "vip",
      label: "VIP",
      description: "High priority senders",
      predicate: (item) => item.priority === "High",
    },
    {
      id: "follow-up",
      label: "Follow up",
      description: "Open threads to close",
      predicate: (item) => item.status === "Open" || item.status === "Waiting",
    },
  ],
  status: [
    { id: "unread", label: "Unread", value: "Unread" },
    { id: "open", label: "Open", value: "Open" },
    { id: "waiting", label: "Waiting", value: "Waiting" },
    { id: "done", label: "Done", value: "Done" },
  ],
  priority: [
    { id: "high", label: "High", value: "High" },
    { id: "medium", label: "Medium", value: "Medium" },
    { id: "low", label: "Low", value: "Low" },
  ],
  assignee: [
    { id: "maya", label: "Maya", role: "Design", initials: "MR" },
    { id: "noah", label: "Noah", role: "Product", initials: "NP" },
    { id: "ava", label: "Ava", role: "Support", initials: "AS" },
  ],
};

const conversations = [
  {
    id: 1,
    title: "Approve updated onboarding flow",
    preview: "Maya shared a second pass with compact filter states.",
    status: "Unread",
    priority: "High",
    assignee: "maya",
    due: "Today",
  },
  {
    id: 2,
    title: "Vendor contract follow-up",
    preview: "Legal needs the final redlines before the weekly review.",
    status: "Waiting",
    priority: "High",
    assignee: "noah",
    due: "Tomorrow",
  },
  {
    id: 3,
    title: "Customer import edge cases",
    preview: "Ava tagged several records that need product confirmation.",
    status: "Open",
    priority: "Medium",
    assignee: "ava",
    due: "Today",
  },
  {
    id: 4,
    title: "Launch checklist cleanup",
    preview: "Archive old checklist items and close the completed launch thread.",
    status: "Done",
    priority: "Low",
    assignee: "maya",
    due: "Next week",
  },
  {
    id: 5,
    title: "Enterprise renewal prep",
    preview: "Noah asked for a filtered view of blockers by owner.",
    status: "Unread",
    priority: "High",
    assignee: "noah",
    due: "Today",
  },
  {
    id: 6,
    title: "Bug bash triage",
    preview: "Support notes are ready for review after the morning sweep.",
    status: "Open",
    priority: "Medium",
    assignee: "ava",
    due: "Friday",
  },
  {
    id: 7,
    title: "Research synthesis",
    preview: "Maya added clips from the filter usability study.",
    status: "Waiting",
    priority: "Medium",
    assignee: "maya",
    due: "Tomorrow",
  },
  {
    id: 8,
    title: "Data export question",
    preview: "A customer asked whether filters are included in saved exports.",
    status: "Unread",
    priority: "Low",
    assignee: "ava",
    due: "Next week",
  },
];

const state = {
  applied: createEmptySelection(),
  draft: createEmptySelection(),
  isPanelOpen: false,
};

const elements = {
  activeFilters: document.querySelector("[data-active-filters]"),
  applyButton: document.querySelector("[data-apply-filters]"),
  clearDraftButton: document.querySelector("[data-clear-draft]"),
  closePanelButton: document.querySelector("[data-close-panel]"),
  conversationList: document.querySelector("[data-conversation-list]"),
  draftSummary: document.querySelector("[data-draft-summary]"),
  filterCount: document.querySelector("[data-filter-count]"),
  groups: document.querySelectorAll("[data-filter-group]"),
  panel: document.querySelector("[data-filter-panel]"),
  previewCount: document.querySelector("[data-preview-count]"),
  resetAllButton: document.querySelector("[data-reset-all]"),
  resultCount: document.querySelector("[data-result-count]"),
  resultSummary: document.querySelector("[data-result-summary]"),
  scrim: document.querySelector("[data-scrim]"),
  trigger: document.querySelector("[data-filter-trigger]"),
};

renderFilterControls();
renderAppliedState();
renderResults();

elements.trigger.addEventListener("click", openPanel);
elements.closePanelButton.addEventListener("click", closePanel);
elements.scrim.addEventListener("click", closePanel);
elements.clearDraftButton.addEventListener("click", () => {
  state.draft = createEmptySelection();
  renderDraftState();
});
elements.applyButton.addEventListener("click", () => {
  state.applied = cloneSelection(state.draft);
  renderAppliedState();
  renderResults();
  closePanel();
});
elements.resetAllButton.addEventListener("click", () => {
  state.applied = createEmptySelection();
  state.draft = createEmptySelection();
  renderAppliedState();
  renderDraftState();
  renderResults();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.isPanelOpen) {
    closePanel();
  }
});

function createEmptySelection() {
  return {
    quick: new Set(),
    status: new Set(),
    priority: new Set(),
    assignee: new Set(),
  };
}

function cloneSelection(selection) {
  return Object.fromEntries(
    Object.entries(selection).map(([group, selected]) => [group, new Set(selected)]),
  );
}

function renderFilterControls() {
  elements.groups.forEach((groupElement) => {
    const group = groupElement.dataset.filterGroup;
    groupElement.innerHTML = filterGroups[group]
      .map((option) => getOptionMarkup(group, option))
      .join("");

    groupElement.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => {
        toggleDraftOption(button.dataset.group, button.dataset.option);
      });
    });
  });
}

function getOptionMarkup(group, option) {
  if (group === "quick") {
    return `
      <button class="quick-option" type="button" aria-pressed="false" data-group="${group}" data-option="${option.id}">
        <strong>${option.label}</strong>
        <span>${option.description}</span>
      </button>
    `;
  }

  if (group === "assignee") {
    return `
      <button class="person-option" type="button" aria-pressed="false" data-group="${group}" data-option="${option.id}">
        <span class="avatar" aria-hidden="true">${option.initials}</span>
        <span class="person-copy">
          <strong>${option.label}</strong>
          <span>${option.role}</span>
        </span>
        <span class="checkmark" aria-hidden="true">&#10003;</span>
      </button>
    `;
  }

  return `
    <button class="option-chip" type="button" aria-pressed="false" data-group="${group}" data-option="${option.id}">
      <strong>${option.label}</strong>
      <span class="checkmark" aria-hidden="true">&#10003;</span>
    </button>
  `;
}

function toggleDraftOption(group, optionId) {
  const selected = state.draft[group];

  if (selected.has(optionId)) {
    selected.delete(optionId);
  } else {
    selected.add(optionId);
  }

  renderDraftState();
}

function openPanel() {
  state.draft = cloneSelection(state.applied);
  state.isPanelOpen = true;

  elements.panel.hidden = false;
  elements.scrim.hidden = false;

  requestAnimationFrame(() => {
    elements.panel.classList.add("is-open");
    elements.scrim.classList.add("is-visible");
    elements.trigger.setAttribute("aria-expanded", "true");
    renderDraftState();
    focusFirstSelectedOrPanel();
  });
}

function closePanel() {
  state.isPanelOpen = false;
  elements.panel.classList.remove("is-open");
  elements.scrim.classList.remove("is-visible");
  elements.trigger.setAttribute("aria-expanded", "false");

  window.setTimeout(() => {
    if (!state.isPanelOpen) {
      elements.panel.hidden = true;
      elements.scrim.hidden = true;
      elements.trigger.focus();
    }
  }, 240);
}

function focusFirstSelectedOrPanel() {
  const selectedButton = elements.panel.querySelector('[aria-pressed="true"]');
  const fallbackButton = elements.panel.querySelector("button");
  (selectedButton || fallbackButton).focus();
}

function renderDraftState() {
  const selectedCount = countSelected(state.draft);
  elements.draftSummary.textContent = `${selectedCount} selected`;
  elements.previewCount.textContent = filterItems(state.draft).length;

  elements.groups.forEach((groupElement) => {
    const group = groupElement.dataset.filterGroup;

    groupElement.querySelectorAll("button").forEach((button) => {
      const isSelected = state.draft[group].has(button.dataset.option);
      button.setAttribute("aria-pressed", String(isSelected));
    });
  });
}

function renderAppliedState() {
  const selectedOptions = getSelectedOptions(state.applied);
  const activeCount = selectedOptions.length;
  elements.filterCount.hidden = activeCount === 0;
  elements.filterCount.textContent = activeCount;

  if (!selectedOptions.length) {
    elements.activeFilters.innerHTML = '<span class="empty-state">No filters applied</span>';
    return;
  }

  elements.activeFilters.innerHTML = selectedOptions
    .map(
      ({ group, option }) => `
        <span class="active-chip">
          ${option.label}
          <button type="button" aria-label="Remove ${option.label}" data-remove-group="${group}" data-remove-option="${option.id}">&times;</button>
        </span>
      `,
    )
    .join("");

  elements.activeFilters.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.applied[button.dataset.removeGroup].delete(button.dataset.removeOption);
      renderAppliedState();
      renderResults();
    });
  });
}

function renderResults() {
  const filteredItems = filterItems(state.applied);
  const activeCount = countSelected(state.applied);
  elements.resultCount.textContent = filteredItems.length;
  elements.resultSummary.textContent = activeCount
    ? `Showing ${filteredItems.length} filtered conversation${filteredItems.length === 1 ? "" : "s"}`
    : "Showing all conversations";

  if (!filteredItems.length) {
    elements.conversationList.innerHTML =
      '<div class="empty-results">No conversations match this combination. Remove a filter or clear all to widen the results.</div>';
    return;
  }

  elements.conversationList.innerHTML = filteredItems.map(getConversationMarkup).join("");
}

function getConversationMarkup(item) {
  const assignee = filterGroups.assignee.find((person) => person.id === item.assignee);
  const priorityClass =
    item.priority === "High" ? "" : item.priority === "Medium" ? "yellow" : "green";

  return `
    <article class="conversation-card">
      <div>
        <h3>${item.title}</h3>
        <p>${item.preview}</p>
      </div>
      <div class="meta-stack" aria-label="Conversation metadata">
        <span class="pill ${priorityClass}">${item.priority}</span>
        <span class="pill green">${item.status}</span>
        <span>${assignee.label} &middot; ${item.due}</span>
      </div>
    </article>
  `;
}

function filterItems(selection) {
  const quickPredicates = [...selection.quick].map(
    (id) => filterGroups.quick.find((option) => option.id === id).predicate,
  );
  const selectedStatuses = getSelectedValues(selection.status, filterGroups.status);
  const selectedPriorities = getSelectedValues(selection.priority, filterGroups.priority);

  return conversations.filter((item) => {
    const matchesQuick =
      quickPredicates.length === 0 || quickPredicates.some((predicate) => predicate(item));
    const matchesStatus =
      selectedStatuses.length === 0 || selectedStatuses.includes(item.status);
    const matchesPriority =
      selectedPriorities.length === 0 || selectedPriorities.includes(item.priority);
    const matchesAssignee =
      selection.assignee.size === 0 || selection.assignee.has(item.assignee);

    return matchesQuick && matchesStatus && matchesPriority && matchesAssignee;
  });
}

function getSelectedValues(selectedIds, options) {
  return [...selectedIds].map((id) => options.find((option) => option.id === id).value);
}

function getSelectedOptions(selection) {
  return Object.entries(selection).flatMap(([group, selected]) =>
    [...selected].map((id) => ({
      group,
      option: filterGroups[group].find((option) => option.id === id),
    })),
  );
}

function countSelected(selection) {
  return Object.values(selection).reduce((count, selected) => count + selected.size, 0);
}
