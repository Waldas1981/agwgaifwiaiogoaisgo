// ==UserScript==
// @name         Unusual Suspects clue helper
// @namespace    arena.unusual-suspects-helper
// @version      2.0.0
// @description  Lightweight, throttled clue matching for Neal.fun Unusual Suspects.
// @match        https://neal.fun/unusual-suspects/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  'use strict';
  if (window.top !== window || document.querySelector('#us-helper')) return;

  // Traits are deliberately distinctive and conservative. Add terms here as you
  // encounter clues; no hidden game data or network requests are used.
  const profiles = [
    { name: 'Shrek', aliases: ['shrek'], traits: ['ogre', 'swamp', 'fairy tale', 'fairytale', 'green skin', 'green creature', 'onion'] },
    { name: 'Donkey', aliases: ['donkey'], traits: ['talking donkey', 'dragon', 'shrek'] },
    { name: 'Fiona', aliases: ['fiona'], traits: ['ogre', 'princess', 'shrek'] },
    { name: 'Puss in Boots', aliases: ['puss in boots'], traits: ['swashbuckling cat', 'sword', 'boots', 'shrek'] },
    { name: 'Po', aliases: ['kung fu panda', 'po'], traits: ['panda', 'kung fu', 'noodles'] },
    { name: 'Pikachu', aliases: ['pikachu'], traits: ['electric mouse', 'pokemon', 'lightning bolt', 'yellow mouse'] },
    { name: 'SpongeBob', aliases: ['spongebob', 'sponge bob'], traits: ['sponge', 'bikini bottom', 'pineapple', 'under the sea'] },
    { name: 'Patrick Star', aliases: ['patrick star'], traits: ['pink starfish', 'starfish', 'bikini bottom'] },
    { name: 'Mickey Mouse', aliases: ['mickey mouse'], traits: ['mouse ears', 'disney', 'mouse'] },
    { name: 'Elsa', aliases: ['elsa'], traits: ['ice powers', 'frozen', 'snow queen', 'let it go'] },
    { name: 'Buzz Lightyear', aliases: ['buzz lightyear'], traits: ['space ranger', 'to infinity', 'toy story'] },
    { name: 'Woody', aliases: ['woody'], traits: ['cowboy', 'toy story', 'pull string'] },
    { name: 'Mario', aliases: ['mario'], traits: ['plumber', 'mushroom kingdom', 'nintendo'] },
    { name: 'Luigi', aliases: ['luigi'], traits: ['green plumber', 'mansion', 'mario'] },
    { name: 'Sonic', aliases: ['sonic'], traits: ['blue hedgehog', 'supersonic', 'rings'] },
    { name: 'Peppa Pig', aliases: ['peppa pig'], traits: ['pig', 'muddy puddles', 'snorts'] },
    { name: 'Bluey', aliases: ['bluey'], traits: ['blue heeler', 'heeler', 'australian dog'] },
    { name: 'Dora', aliases: ['dora the explorer'], traits: ['backpack', 'map', 'explorer'] },
    { name: 'Scooby-Doo', aliases: ['scooby-doo', 'scooby doo'], traits: ['mystery machine', 'talking dog', 'scooby snack'] },
    { name: 'Bugs Bunny', aliases: ['bugs bunny'], traits: ['carrot', 'wascally wabbit', 'looney tunes'] },
    { name: 'Winnie the Pooh', aliases: ['winnie the pooh', 'pooh'], traits: ['honey', 'hundred acre wood', 'bear'] },
    { name: 'Minion', aliases: ['minion'], traits: ['yellow henchman', 'overalls', 'banana', 'goggles'] },
    { name: 'Gru', aliases: ['gru'], traits: ['despicable me', 'supervillain', 'minions'] },
    { name: 'Lightning McQueen', aliases: ['lightning mcqueen'], traits: ['race car', 'kaching', 'cars'] },
    { name: 'Ariel', aliases: ['ariel'], traits: ['mermaid', 'under the sea', 'little mermaid'] },
    { name: 'Cinderella', aliases: ['cinderella'], traits: ['glass slipper', 'pumpkin carriage', 'midnight'] },
    { name: 'Homer Simpson', aliases: ['homer simpson'], traits: ['springfield', 'donuts', 'the simpsons'] },
    { name: 'Bart Simpson', aliases: ['bart simpson'], traits: ['springfield', 'skateboard', 'the simpsons'] },
    { name: 'Yoda', aliases: ['yoda'], traits: ['jedi', 'force', 'dagobah', 'star wars'] },
    { name: 'Darth Vader', aliases: ['darth vader'], traits: ['sith', 'force', 'black helmet', 'star wars'] },
    { name: 'Harry Potter', aliases: ['harry potter'], traits: ['wizard', 'hogwarts', 'lightning scar'] },
    { name: 'The Grinch', aliases: ['grinch'], traits: ['who-ville', 'christmas', 'stole christmas'] },
    { name: 'Wall-E', aliases: ['wall-e', 'walle'], traits: ['robot', 'earth', 'eve'] },
    { name: 'Stitch', aliases: ['stitch'], traits: ['experiment 626', 'ohana', 'blue alien'] },
  ];
  const norm = s => (s || '').toLowerCase().replace(/[^a-z0-9 -]/g, ' ').replace(/\s+/g, ' ').trim();
  const esc = s => (window.CSS && CSS.escape ? CSS.escape(s) : s.replace(/[^a-zA-Z0-9_-]/g, ''));
  const css = `#us-helper{position:fixed;z-index:2147483647;right:14px;bottom:14px;width:min(330px,calc(100vw - 28px));max-height:42vh;overflow:auto;padding:12px;border-radius:12px;background:#171923;color:#f8fafc;box-shadow:0 8px 30px #0008;font:13px/1.4 system-ui,sans-serif}#us-helper *{box-sizing:border-box}#us-helper h3{font-size:15px;margin:0 0 4px}#us-helper p{margin:4px 0;color:#cbd5e1}#us-helper .us-row{padding:6px 8px;margin-top:5px;border:1px solid #475569;border-radius:8px}#us-helper button{color:white;background:#4f46e5;border:0;border-radius:6px;padding:5px 8px;cursor:pointer}#us-helper .us-close{float:right;background:#334155;padding:2px 7px}#us-helper label{display:flex;gap:7px;align-items:center;margin-top:8px}.us-helper-mark{outline:3px solid #facc15!important;outline-offset:2px!important}`;
  const st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).append(st);
  const panel = document.createElement('aside'); panel.id = 'us-helper';
  panel.innerHTML = '<button class="us-close" aria-label="Close">×</button><h3>Suspect clue helper</h3><p>Automatic matching is cautious and may not solve indirect clues. Nothing is submitted unless you enable auto-pick.</p><div class="us-results">Waiting for game content…</div><label><input type="checkbox" class="us-auto"> Auto-pick a clear match</label>';
  (document.body || document.documentElement).append(panel);
  panel.querySelector('.us-close').addEventListener('click', () => { panel.remove(); st.remove(); });

  let timer = 0, lastStamp = '', autoStamp = '';
  function findTarget(profile) {
    const nodes = document.querySelectorAll('button,[role="button"],img,[aria-label],[title]');
    for (const el of nodes) {
      if (panel.contains(el)) continue;
      const blob = norm([el.innerText, el.getAttribute('aria-label'), el.getAttribute('title'), el.getAttribute('alt')].join(' '));
      if (profile.aliases.some(a => blob.includes(norm(a)))) return el.closest('button,[role="button"]') || el;
    }
    return null;
  }
  function run() {
    timer = 0;
    if (!panel.isConnected || !document.body) return;
    // Read only rendered text; never clone the DOM or inspect framework internals.
    const text = norm([...document.body.querySelectorAll('h1,h2,h3,p,li,button,[role="button"],[aria-label],img')]
      .filter(el => !panel.contains(el) && el.getClientRects().length)
      .map(el => [el.innerText, el.getAttribute('aria-label'), el.getAttribute('alt'), el.getAttribute('title')].join(' ')).join(' '));
    if (!text || text === lastStamp) return;
    lastStamp = text;
    const ranked = profiles.map(p => ({ profile: p, score: p.traits.reduce((n, trait) => n + (text.includes(norm(trait)) ? 1 : 0), 0), named: p.aliases.some(a => text.includes(norm(a))) }))
      .filter(x => x.score > 0 || x.named)
      .sort((a, b) => Number(b.named) - Number(a.named) || b.score - a.score)
      .slice(0, 5);
    const results = panel.querySelector('.us-results'); results.replaceChildren();
    if (!ranked.length) { results.textContent = 'No distinctive known clue found. This character list is only a starter set.'; return; }
    for (const item of ranked) {
      const row = document.createElement('div'); row.className = 'us-row';
      const title = document.createElement('strong'); title.textContent = `${item.profile.name}${item.score ? ` · ${item.score} clue match${item.score === 1 ? '' : 'es'}` : ''}`;
      row.append(title);
      const target = findTarget(item.profile);
      if (target) {
        const button = document.createElement('button'); button.textContent = 'Highlight'; button.style.float = 'right';
        button.addEventListener('click', () => { document.querySelectorAll('.us-helper-mark').forEach(n => n.classList.remove('us-helper-mark')); target.classList.add('us-helper-mark'); });
        row.append(button);
      }
      results.append(row);
    }
    // Only click when one profile has at least two distinctive trait matches and
    // clearly leads. This stays opt-in because a wrong guess advances the game.
    const best = ranked[0], next = ranked[1];
    const key = `${text.slice(0, 800)}|${best.profile.name}`;
    if (panel.querySelector('.us-auto').checked && best.score >= 2 && (!next || best.score > next.score) && autoStamp !== key) {
      const target = findTarget(best.profile);
      if (target && target !== panel && typeof target.click === 'function') { autoStamp = key; target.click(); }
    }
  }
  function schedule() { if (!timer) timer = window.setTimeout(run, 350); }
  const observer = new MutationObserver(schedule);
  observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['alt', 'aria-label', 'title'] });
  panel.querySelector('.us-auto').addEventListener('change', schedule);
  schedule();
})();
