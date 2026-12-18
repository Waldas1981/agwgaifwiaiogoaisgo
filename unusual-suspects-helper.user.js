// ==UserScript==
// @name         Unusual Suspects clue helper
// @namespace    arena.unusual-suspects-helper
// @version      1.0.0
// @description  Highlights likely animated and children's-show characters from visible clues on Neal.fun's Unusual Suspects.
// @match        https://neal.fun/*
// @grant        GM_addStyle
// ==/UserScript==

(() => {
  'use strict';

  // Character aliases are deliberately explicit: clues are often broad, so the helper
  // offers candidates rather than silently submitting an answer.
  const characters = [
    ['Shrek', ['shrek']], ['Donkey', ['donkey']], ['Fiona', ['fiona']],
    ['Puss in Boots', ['puss in boots']], ['Po', ['kung fu panda', 'po']],
    ['Pikachu', ['pikachu']], ['SpongeBob', ['spongebob', 'sponge bob']],
    ['Patrick Star', ['patrick star']], ['Mickey Mouse', ['mickey mouse']],
    ['Minnie Mouse', ['minnie mouse']], ['Elsa', ['elsa', 'frozen']],
    ['Buzz Lightyear', ['buzz lightyear']], ['Woody', ['woody', 'toy story']],
    ['Mario', ['mario']], ['Luigi', ['luigi']], ['Sonic', ['sonic']],
    ['Peppa Pig', ['peppa pig']], ['Bluey', ['bluey']], ['Dora', ['dora the explorer']],
    ['Scooby-Doo', ['scooby-doo', 'scooby doo']], ['Tom', ['tom and jerry']],
    ['Jerry', ['tom and jerry']], ['Bugs Bunny', ['bugs bunny']],
    ['Winnie the Pooh', ['winnie the pooh', 'pooh']], ['Minion', ['minion']],
    ['Gru', ['gru', 'despicable me']], ['Lightning McQueen', ['lightning mcqueen', 'cars']],
    ['Ariel', ['ariel', 'little mermaid']], ['Cinderella', ['cinderella']],
    ['Homer Simpson', ['homer simpson', 'the simpsons']], ['Bart Simpson', ['bart simpson']],
    ['Yoda', ['yoda', 'star wars']], ['Darth Vader', ['darth vader']],
    ['Harry Potter', ['harry potter']], ['Wednesday Addams', ['wednesday addams']],
    ['The Grinch', ['grinch']], ['Wall-E', ['wall-e', 'walle']], ['Stitch', ['stitch', ' lilo']],
  ];

  const style = `
    #us-helper { position: fixed; z-index: 2147483647; right: 18px; bottom: 18px; width: 300px;
      max-height: 55vh; overflow: auto; padding: 14px; border-radius: 14px; color: #f8fafc;
      background: #171923; box-shadow: 0 10px 35px #0008; font: 14px/1.45 system-ui, sans-serif; }
    #us-helper * { box-sizing: border-box; }
    #us-helper h3 { margin: 0 0 5px; font-size: 16px; }
    #us-helper p { margin: 4px 0 10px; color: #cbd5e1; }
    #us-helper .us-result { padding: 8px 9px; margin: 6px 0; border: 1px solid #475569; border-radius: 9px; }
    #us-helper .us-empty { color: #cbd5e1; }
    #us-helper button { cursor: pointer; color: white; background: #4f46e5; border: 0; border-radius: 8px; padding: 7px 10px; }
    #us-helper .us-close { float: right; background: #334155; padding: 3px 8px; }
    .us-match-outline { outline: 4px solid #facc15 !important; outline-offset: 3px !important; }
  `;
  if (typeof GM_addStyle === 'function') GM_addStyle(style);
  else { const s = document.createElement('style'); s.textContent = style; document.head.append(s); }

  const panel = document.createElement('aside');
  panel.id = 'us-helper';
  panel.innerHTML = '<button class="us-close" aria-label="Close helper">×</button><h3>Animated-character clue helper</h3><p>Scans visible page text and highlights matching names. Check the clues yourself before choosing.</p><div class="us-results"></div>';
  document.body.append(panel);
  panel.querySelector('.us-close').addEventListener('click', () => panel.remove());

  function scan() {
    if (!panel.isConnected) return;
    const pageCopy = document.body.cloneNode(true);
    pageCopy.querySelector('#us-helper')?.remove();
    const text = (pageCopy.innerText || pageCopy.textContent || '').toLowerCase();
    const hits = characters.filter(([, aliases]) => aliases.some(alias => text.includes(alias)));
    const results = panel.querySelector('.us-results');
    results.replaceChildren();
    if (!hits.length) {
      const empty = document.createElement('div'); empty.className = 'us-empty';
      empty.textContent = 'No known character names found in the visible text yet. This is a small starter list; clues may be indirect.';
      results.append(empty); return;
    }
    for (const [name, aliases] of hits) {
      const row = document.createElement('div'); row.className = 'us-result';
      const label = document.createElement('strong'); label.textContent = name;
      const button = document.createElement('button'); button.textContent = 'Find on page';
      button.style.float = 'right';
      button.addEventListener('click', () => {
        document.querySelectorAll('.us-match-outline').forEach(el => el.classList.remove('us-match-outline'));
        const candidates = [...document.querySelectorAll('button,[role="button"],img,[aria-label],*[title]')];
        const target = candidates.find(el => aliases.some(a => `${el.innerText || ''} ${el.getAttribute('aria-label') || ''} ${el.getAttribute('title') || ''} ${el.getAttribute('alt') || ''}`.toLowerCase().includes(a)));
        if (target) { target.classList.add('us-match-outline'); target.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        else label.textContent = `${name} — matching page card not detected`;
      });
      row.append(label, button); results.append(row);
    }
  }

  scan();
  new MutationObserver(() => scan()).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
