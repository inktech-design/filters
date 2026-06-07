# Friday filters prototype

A dependency-free static prototype for the filter redesign interaction.

## Run it

Open `index.html` directly in a browser, or serve the folder locally:

```bash
python3 -m http.server 4173
```

Then visit `http://localhost:4173`.

## Interaction notes

- Open the filter panel from the toolbar.
- Toggle quick filters, statuses, priorities, and assignees in a draft state.
- Review the live result count in the panel footer.
- Apply filters to update the active chips and conversation list.
- Remove individual active chips, clear the draft, or reset all filters.
- On narrow screens, the panel behaves like a bottom sheet.
