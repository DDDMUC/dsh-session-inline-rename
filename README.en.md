# dsh-session-inline-rename

Click the header session title and rename it in place: Enter saves, Escape cancels.

[简体中文](README.md) | English

## What it does

- A single click on the **header breadcrumb title** turns it into an input sized to the
  text it replaces.
- Enter or blur commits, Escape cancels; an unchanged or empty value is a no-op.
- The commit goes through DSH's own `sessionController.rename` - the same call the
  product's "rename" menu row makes - so the sidebar row, the header and the session
  record all update together.
- Hovering the title shows a pill, so the affordance is visible before you click.

## What it does not do

**Double-click renaming on a sidebar row is DSH's own**, not this plugin's.

The product attaches `onDoubleClick` to `_title` inside `_sessionRow` and opens its own
dialog. This plugin deliberately stays out of that layer: a single `click` opening the
session is the product's behaviour, and taking the gesture over would only make opening
a session slower.

> If double-click rename feels like it loses to single-click navigation, that is a
> different problem, handled by **`dsh-session-click-delay`**: it holds the first click
> on a row so the product's double click can land. The two plugins are independent;
> either can be installed without the other.

## Install

    dsh plugin --profile web add dsh-session-inline-rename

Restart DSH afterwards.

## Settings

**There are none.** The old "double-click wait" moved to `dsh-session-click-delay`
together with the click gate.

## Known limits

- Header title only. Sidebar rows use the product's own double-click rename.
- Relies on the host half's `POST /dsh-session-rename/rename`; without it the client
  reports "rename endpoint unavailable".
- With two conversations on screen (a subagent's side chat), header resolution refuses to
  guess and the click does nothing.

## License

MIT
