# Unusual Suspects clue helper

A small userscript for Neal.fun that scans the visible page text for a starter set of animated and children's-show character names (including Shrek), then offers a panel with candidates and a **Find on page** highlight. It does not click an answer or submit the game for you; clues can be indirect, so treat matches as hints.

## Install

1. Install a userscript manager such as Tampermonkey or Violentmonkey in your browser.
2. Create a new userscript and paste in [`unusual-suspects-helper.user.js`](./unusual-suspects-helper.user.js).
3. Save it, then reload the Neal.fun Unusual Suspects page.

The script is scoped to `https://neal.fun/*`. The candidate list is intentionally a small editable starter list in the `characters` array. It looks at text rendered in the page, not hidden game data or browser developer tools, and may need adjustments if Neal.fun changes the page structure.
