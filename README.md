# Friday filters flow prototype

A dependency-free static prototype for the Figma filter redesign flow.

## Run it

Open `index.html` directly in a browser, or serve the folder locally:

```bash
python3 -m http.server 4173
```

Then visit `http://localhost:4173`.

## Interaction notes

- Open the compact `Filters` dropdown at the top-left of the table.
- Select filter categories to add inline chips to the toolbar.
- Use each chip to open its value popover.
- Player and Event ID use searchable checkbox lists.
- Player also includes a collapsible `Selected players` block that mirrors selected player values.
- Period uses date fields plus preset shortcuts.
- Bet Type, Currency, Current Status, and Historical Status use compact lists.
- Reset/Apply actions are available inside each popover, matching the Figma flow.
