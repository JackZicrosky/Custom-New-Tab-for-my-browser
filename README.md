# Custom New Tab

My browser's new tab page: a looping video background, Google search, and website shortcuts.

It's a small browser extension, so it opens **instantly from my PC**: the video and icons are local files, nothing is downloaded when a new tab opens.

## Install (Brave / Chrome)
1. Download this repo (or `git clone` it) and keep the folder somewhere permanent.
2. Open `brave://extensions`, switch on **Developer mode** (top right).
3. Click **Load unpacked** and pick this folder.
4. If another extension changes the new tab (e.g. *New Tab Redirect*), switch it off — only one can own the new tab.

## Use
- **Search:** type and press Enter (Ctrl+K jumps to the search box).
- **Add a shortcut:** click **+**, type the address (name is optional).
- **Rename / change address / delete:** right-click a shortcut. Deleting shows an **Undo** for a few seconds.
- **Move shortcuts:** click, hold and drag a shortcut onto another one. A dashed outline shows where it will land; letting go swaps the two.

Shortcuts are saved in the browser and stay after restarts. Each browser keeps its own list. To start another computer with this one's list, put a `layout.json` (`{"stamp": "...", "shortcuts": [...]}`) in the folder: it is copied in once per new stamp, then that browser's own edits are kept. New shortcuts use the browser's own saved icon for that site (visit the site once if it shows a plain globe or letter).

The page also still works as a normal website (GitHub Pages); shortcuts are then saved in that browser's local storage.
