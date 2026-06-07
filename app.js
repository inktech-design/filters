const categories = [
  {
    id: "player",
    label: "Player",
    type: "search-list",
    searchPlaceholder: "Search player",
    options: [
      "1-Player Doyle Brunson",
      "2-Player Kenny Rogers",
      "3-Player Amarillo Slim",
      "4-Player Doyle Brunson",
      "5-Player Kenny Rogers",
      "6-Player Amarillo Slim",
      "7-Player Doyle Brunson",
      "8-Player Kenny Rogers",
      "9-Player Amarillo Slim",
      "10-Player Doyle Brunson",
    ],
  },
  {
    id: "period",
    label: "Period",
    type: "date",
    presets: ["Today", "Yesterday", "Last 7 days", "This month"],
  },
  {
    id: "betType",
    label: "Bet Type",
    type: "list",
    options: ["Single", "Combo", "System", "Live"],
  },
  {
    id: "currency",
    label: "Currency",
    type: "list",
    options: ["USD", "EUR", "GBP", "CAD"],
  },
  {
    id: "currentStatus",
    label: "Current Status",
    type: "list",
    options: ["Pending", "Won", "Lost", "Cancelled"],
  },
  {
    id: "historicalStatus",
    label: "Historical Status",
    type: "list",
    options: ["Opened", "Settled", "Returned", "Archived"],
  },
  {
    id: "eventId",
    label: "Event ID",
    type: "search-list",
    searchPlaceholder: "Search event ID",
    options: ["EV-4482", "EV-4483", "EV-4484", "EV-4485", "EV-4486"],
  },
];

const tableRows = Array.from({ length: 20 }, (_, index) => {
  const players = categories[0].options;
  const betTypes = categories[2].options;
  const currencies = categories[3].options;
  const statuses = categories[4].options;
  const historicalStatuses = categories[5].options;
  const eventIds = categories[6].options;

  return {
    id: "13579246805",
    player: players[index % players.length],
    playerName: "Payer Name",
    url: `https://bettingbusinessmedia.com/15H4zQnR3wk8BSyHrOUEMD/Admin-?t=C-Draft?node-id=4428-45385&f=${index + 1}&n=NsReMDM9IaO5O-O`,
    status: statuses[index % statuses.length],
    date: "June 20, 2026",
    betType: betTypes[index % betTypes.length],
    currency: currencies[index % currencies.length],
    historicalStatus: historicalStatuses[index % historicalStatuses.length],
    eventId: eventIds[index % eventIds.length],
  };
});

const state = {
  categoryMenuOpen: false,
  selectedCategories: new Set(),
  selectedPlayersVisible: false,
  activePopover: null,
  values: Object.fromEntries(
    categories.map((category) => [
      category.id,
      category.type === "date"
        ? { preset: "", from: "", to: "" }
        : { selected: new Set(), query: "" },
    ]),
  ),
  tableQuery: "",
};

const elements = {
  categoryList: document.querySelector("[data-category-list]"),
  categoryMenu: document.querySelector("[data-category-menu]"),
  chipRow: document.querySelector("[data-chip-row]"),
  closeCategories: document.querySelector("[data-close-categories]"),
  filterBadge: document.querySelector("[data-filter-badge]"),
  filterButton: document.querySelector("[data-filter-button]"),
  resetCategories: document.querySelector("[data-reset-categories]"),
  searchInput: document.querySelector("[data-search-input]"),
  tableBody: document.querySelector("[data-table-body]"),
};

renderCategoryMenu();
renderChips();
renderTable();

elements.filterButton.addEventListener("click", (event) => {
  event.stopPropagation();
  setCategoryMenuOpen(!state.categoryMenuOpen);
  state.activePopover = null;
  renderChips();
});

elements.closeCategories.addEventListener("click", () => setCategoryMenuOpen(false));
elements.resetCategories.addEventListener("click", () => {
  state.selectedCategories.clear();
  state.activePopover = null;
  resetAllValues();
  setCategoryMenuOpen(false);
  renderChips();
  renderTable();
});

elements.searchInput.addEventListener("input", (event) => {
  state.tableQuery = event.target.value.trim().toLowerCase();
  renderTable();
});

document.addEventListener("click", (event) => {
  const isInsideMenu = event.target.closest("[data-category-menu]");
  const isFilterButton = event.target.closest("[data-filter-button]");
  const isInsideChip = event.target.closest("[data-chip-anchor]");

  if (!isInsideMenu && !isFilterButton) {
    setCategoryMenuOpen(false);
  }

  if (!isInsideChip) {
    state.activePopover = null;
    renderChips();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setCategoryMenuOpen(false);
    state.activePopover = null;
    renderChips();
  }
});

function renderCategoryMenu() {
  elements.categoryList.innerHTML = categories
    .map(
      (category) => `
        <label class="checkbox-row">
          <input type="checkbox" value="${category.id}" ${state.selectedCategories.has(category.id) ? "checked" : ""} />
          <span class="box" aria-hidden="true">&#10003;</span>
          <span>${category.label}</span>
        </label>
      `,
    )
    .join("");

  elements.categoryList.querySelectorAll("input").forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) {
        state.selectedCategories.add(input.value);
      } else {
        state.selectedCategories.delete(input.value);
        state.activePopover = state.activePopover === input.value ? null : state.activePopover;
        resetCategoryValue(input.value);
      }

      renderCategoryMenu();
      renderChips();
      renderTable();
    });
  });
}

function renderChips() {
  const selectedCategories = categories.filter((category) =>
    state.selectedCategories.has(category.id),
  );

  elements.chipRow.hidden = selectedCategories.length === 0;
  elements.filterBadge.hidden = selectedCategories.length === 0;
  elements.filterBadge.textContent = selectedCategories.length;

  if (!selectedCategories.length) {
    elements.chipRow.innerHTML = "";
    return;
  }

  elements.chipRow.innerHTML = selectedCategories
    .map((category) => {
      const active = state.activePopover === category.id;
      const hasValue = hasSelectedValue(category.id);
      return `
        <div class="chip-anchor" data-chip-anchor>
          <button
            class="filter-chip ${hasValue ? "is-active" : ""}"
            type="button"
            aria-haspopup="true"
            aria-expanded="${active}"
            data-chip="${category.id}"
          >
            ${getChipLabel(category)}
            <span class="${category.type === "date" ? "chip-icon" : "caret"}" aria-hidden="true"></span>
          </button>
          ${active ? getPopoverMarkup(category) : ""}
        </div>
      `;
    })
    .join("");

  elements.chipRow.querySelectorAll("[data-chip]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      const id = button.dataset.chip;
      state.activePopover = state.activePopover === id ? null : id;
      setCategoryMenuOpen(false);
      renderChips();
    });
  });

  wirePopoverEvents();
}

function getChipLabel(category) {
  const value = state.values[category.id];

  if (category.type === "date" && value.preset) {
    return `${category.label}: ${value.preset}`;
  }

  if (category.type !== "date" && value.selected.size > 0) {
    return `${category.label}: ${value.selected.size}`;
  }

  return category.label;
}

function getPopoverMarkup(category) {
  if (category.type === "date") {
    const value = state.values[category.id];
    return `
      <div class="value-popover wide" data-popover="${category.id}" role="dialog" aria-label="${category.label} values">
        <div class="date-panel">
          <div class="date-grid">
            <input class="date-field" type="text" value="${value.from}" placeholder="From" data-date-field="from" />
            <input class="date-field" type="text" value="${value.to}" placeholder="To" data-date-field="to" />
          </div>
          <div class="preset-list">
            ${category.presets
              .map(
                (preset) => `
                  <button class="preset-button ${value.preset === preset ? "is-selected" : ""}" type="button" data-preset="${preset}">
                    ${preset}
                  </button>
                `,
              )
              .join("")}
          </div>
        </div>
        ${getPopoverFooter(category.id)}
      </div>
    `;
  }

  const value = state.values[category.id];
  const query = value.query.toLowerCase();
  const options = category.options.filter((option) => option.toLowerCase().includes(query));

  return `
    <div class="value-popover ${category.id === "player" ? "with-selected-block" : ""}" data-popover="${category.id}" role="dialog" aria-label="${category.label} values">
      ${
        category.type === "search-list"
          ? `
            <div class="popover-toolbar">
              <label class="popover-search">
                <input type="search" value="${value.query}" placeholder="${category.searchPlaceholder}" data-value-search />
              </label>
              <div class="popover-tools" aria-hidden="true">
                <span class="tool-button">=</span>
                <span class="tool-button">#</span>
              </div>
            </div>
          `
          : ""
      }
      ${category.id === "player" ? getSelectedPlayersBlock(value) : ""}
      <div class="popover-title">Selected ${category.label.toLowerCase()}</div>
      <div class="value-list">
        ${
          options.length
            ? options
                .map(
                  (option) => `
                    <label class="checkbox-row">
                      <input type="checkbox" value="${option}" ${value.selected.has(option) ? "checked" : ""} data-value-option />
                      <span class="box" aria-hidden="true">&#10003;</span>
                      <span>${option}</span>
                    </label>
                  `,
                )
                .join("")
            : '<div class="empty-state">No options found</div>'
        }
      </div>
      ${getPopoverFooter(category.id)}
    </div>
  `;
}

function getSelectedPlayersBlock(value) {
  const selectedPlayers = [...value.selected];
  const isVisible = state.selectedPlayersVisible;

  return `
    <section class="selected-player-block" aria-label="Selected players">
      <div class="selected-player-header">
        <span>Selected players</span>
        <button
          class="selected-player-toggle"
          type="button"
          aria-expanded="${isVisible}"
          aria-controls="selected-player-list"
          data-selected-players-toggle
        >
          ${isVisible ? "Hide" : "Show"} (${selectedPlayers.length})
        </button>
      </div>
      <div class="selected-player-list" id="selected-player-list" ${isVisible ? "" : "hidden"}>
        ${
          selectedPlayers.length
            ? selectedPlayers
                .map(
                  (player) => `
                    <span class="selected-player-pill">
                      ${player}
                      <button type="button" aria-label="Remove ${player}" data-selected-player-remove="${player}">&times;</button>
                    </span>
                  `,
                )
                .join("")
            : '<span class="selected-player-empty">No players selected</span>'
        }
      </div>
    </section>
  `;
}

function getPopoverFooter(categoryId) {
  return `
    <div class="popover-footer">
      <button class="text-button danger" type="button" data-value-reset="${categoryId}">Reset</button>
      <span class="footer-divider" aria-hidden="true"></span>
      <button class="text-button primary" type="button" data-value-apply="${categoryId}">Apply</button>
    </div>
  `;
}

function wirePopoverEvents() {
  const popover = elements.chipRow.querySelector("[data-popover]");
  if (!popover) {
    return;
  }

  popover.addEventListener("click", (event) => event.stopPropagation());
  const category = categories.find((item) => item.id === popover.dataset.popover);
  const value = state.values[category.id];

  popover.querySelector("[data-selected-players-toggle]")?.addEventListener(
    "click",
    handleSelectedPlayersVisibilityToggle,
  );

  popover.querySelectorAll("[data-selected-player-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      value.selected.delete(button.dataset.selectedPlayerRemove);
      renderChips();
      renderTable();
    });
  });

  popover.querySelectorAll("[data-value-option]").forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) {
        value.selected.add(input.value);
      } else {
        value.selected.delete(input.value);
      }
      renderChips();
      renderTable();
    });
  });

  const search = popover.querySelector("[data-value-search]");
  if (search) {
    search.addEventListener("input", (event) => {
      value.query = event.target.value;
      renderChips();
      const nextSearch = elements.chipRow.querySelector("[data-value-search]");
      nextSearch.focus();
      nextSearch.setSelectionRange(nextSearch.value.length, nextSearch.value.length);
    });
  }

  popover.querySelectorAll("[data-preset]").forEach((button) => {
    button.addEventListener("click", () => {
      value.preset = button.dataset.preset;
      renderChips();
      renderTable();
    });
  });

  popover.querySelectorAll("[data-date-field]").forEach((input) => {
    input.addEventListener("input", () => {
      value[input.dataset.dateField] = input.value;
      value.preset = "";
      renderTable();
    });
  });

  popover.querySelector("[data-value-reset]").addEventListener("click", () => {
    resetCategoryValue(category.id);
    renderChips();
    renderTable();
  });

  popover.querySelector("[data-value-apply]").addEventListener("click", () => {
    state.activePopover = null;
    renderChips();
    renderTable();
  });
}

function handleSelectedPlayersVisibilityToggle() {
  state.selectedPlayersVisible = !state.selectedPlayersVisible;
  renderChips();
}

function renderTable() {
  const filteredRows = tableRows.filter((row) => {
    const matchesSearch =
      !state.tableQuery ||
      row.id.toLowerCase().includes(state.tableQuery) ||
      row.url.toLowerCase().includes(state.tableQuery);

    const matchesValues = categories.every((category) => {
      if (!state.selectedCategories.has(category.id)) {
        return true;
      }

      const value = state.values[category.id];
      if (category.type === "date") {
        return true;
      }

      if (value.selected.size === 0) {
        return true;
      }

      return value.selected.has(getRowValue(row, category.id));
    });

    return matchesSearch && matchesValues;
  });

  elements.tableBody.innerHTML = filteredRows.length
    ? filteredRows.map(getRowMarkup).join("")
    : '<tr><td colspan="5" class="empty-state">No matching bets found</td></tr>';
}

function getRowMarkup(row) {
  return `
    <tr>
      <td>${row.id}</td>
      <td>${row.playerName}</td>
      <td>${row.url}</td>
      <td>
        <span class="status-cell">
          <span class="status-spinner" aria-hidden="true"></span>
          <span>Status</span>
        </span>
      </td>
      <td>${row.date}</td>
    </tr>
  `;
}

function getRowValue(row, categoryId) {
  const keyByCategory = {
    player: "player",
    betType: "betType",
    currency: "currency",
    currentStatus: "status",
    historicalStatus: "historicalStatus",
    eventId: "eventId",
  };

  return row[keyByCategory[categoryId]];
}

function setCategoryMenuOpen(isOpen) {
  state.categoryMenuOpen = isOpen;
  elements.categoryMenu.hidden = !isOpen;
  elements.filterButton.setAttribute("aria-expanded", String(isOpen));
  renderCategoryMenu();
}

function hasSelectedValue(categoryId) {
  const category = categories.find((item) => item.id === categoryId);
  const value = state.values[categoryId];

  if (category.type === "date") {
    return Boolean(value.preset || value.from || value.to);
  }

  return value.selected.size > 0;
}

function resetCategoryValue(categoryId) {
  const category = categories.find((item) => item.id === categoryId);
  state.values[categoryId] =
    category.type === "date" ? { preset: "", from: "", to: "" } : { selected: new Set(), query: "" };
}

function resetAllValues() {
  categories.forEach((category) => resetCategoryValue(category.id));
}
