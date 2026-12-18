# Unusual Suspects clue helper

A lightweight userscript for Neal.fun’s Unusual Suspects page. It looks for a small starter set of animated and children’s-show character clues (including Shrek), shows candidate matches, and can highlight a matching suspect card. Matching is debounced to avoid rescanning on every page mutation. **Auto-pick is opt-in** via the checkbox, and only runs when one candidate has at least two clue matches and leads the next candidate. Because indirect clues can be ambiguous, verify the guess before enabling auto-pick.

## Install

1. Install a userscript manager such as Tampermonkey or Violentmonkey in your browser.
2. Create a new userscript and paste in [`unusual-suspects-helper.user.js`](./unusual-suspects-helper.user.js).
3. Save it, then reload the Neal.fun Unusual Suspects page.

The script is scoped to `https://neal.fun/*`. The candidate list is intentionally a small editable starter list in the `characters` array. It looks at text rendered in the page, not hidden game data or browser developer tools, and may need adjustments if Neal.fun changes the page structure.
