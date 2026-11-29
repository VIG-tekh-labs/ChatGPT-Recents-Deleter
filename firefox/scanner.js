"use strict";
/* Read-only inventory of visible navigation chat links. Never reads message bodies. */
(() => {
  const normalize = text => String(text || '').normalize('NFKC')
    .toLocaleLowerCase().replace(/\s+/g, ' ').replace(/:$/, '').trim();
  const labels = {
    pinned: new Set(['pinned', 'épinglés', 'epingles']),
    projects: new Set(['projects', 'projets']),
    recents: new Set(['recents', 'récents', 'recents chats', 'conversations récentes'])
  };
  const sectionOf = text => Object.keys(labels).find(k => labels[k].has(normalize(text))) || null;
  const matchesChat = path => /^\/c\/[a-z\d-]+\/?$/i.test(path) ||
     /^\/g\/[^/]+\/c\/[a-z\d-]+\/?$/i.test(path);
  const all = [...document.querySelectorAll('a[href]')];
  const matches = [];
  const urlFor = anchor => {
    try {
      const url = new URL(anchor.getAttribute('href'), location.href);
      return (url.origin === location.origin && matchesChat(url.pathname)) ? url : null;
    } catch { return null; }
  };
  const isDisplayed = el => {
    if (el.closest('[hidden],[aria-hidden="true"],template')) return false;
    let current = el;
    while (current && current.nodeType === 1) {
      const style = getComputedStyle(current);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      current = current.parentElement;
    }
    return true;
  };
  for (const anchor of all) {
    const url = urlFor(anchor);
    if (!url || !isDisplayed(anchor)) continue;
    const inNav = !!anchor.closest('aside,nav,[role="navigation"],#sidebar,[data-testid*="sidebar"],[class*="sidebar"],[class*="Sidebar"]');
    const rect = anchor.getBoundingClientRect();
    const leftColumn = rect.width && rect.height && rect.left < Math.max(500, innerWidth * 0.40);
    if (!inNav && (!leftColumn || anchor.closest('main,article,[role="main"]'))) continue;
    matches.push({anchor,url});
  }
  // Do not infer a conversation's absence from a project. This is a display-only classification.
  const groups = new Map();
  const targetRoots = new Map();
  for (const item of matches) {
    let root = item.anchor.closest('#sidebar,[data-testid*="sidebar"],aside,nav,[role="navigation"]');
    if (!root) {
      // Fall back to a nearby wrapper. Ensures that newer ChatGPT layouts are inventoried
      // even without <aside> or <nav> while not traversing the chat message region.
      root = item.anchor.parentElement;
      for (let depth=0; depth<6 && root?.parentElement && root.parentElement !== document.body; depth++) {
        const parent = root.parentElement;
        if (parent.matches('main,article,[role="main"]')) break;
        root = parent;
        if (parent.querySelectorAll('a[href*="/c/"]').length >= 3) break;
      }
    }
    if (!root) continue;
    if (!targetRoots.has(root)) targetRoots.set(root,[]);
    targetRoots.get(root).push(item);
  }
  const visibleSections = new Set();
  for (const [root,items] of targetRoots) {
    let section = 'unknown';
    const urls = new Map(items.map(item=>[item.anchor,item.url]));
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    // Node traversal starts at children; root itself can be an anchor in fallback cases.
    const scan = element => {
      if (!isDisplayed(element)) return;
      const url = urls.get(element);
      if (url) {
        const id = url.pathname.replace(/\/$/, '');
        const title = (element.innerText || element.getAttribute('aria-label') || element.textContent || '')
          .trim().replace(/\s+/g, ' ').slice(0, 240);
        if (!title) return;
        const found = groups.get(id) || {id, url:url.origin+id, title, sections:[],projectRoute:false};
        if (!found.sections.includes(section)) found.sections.push(section);
        found.projectRoute ||= /^\/g\/[^/]+\/c\//i.test(id);
        groups.set(id,found);
      } else if (element.childElementCount === 0 && !element.closest('a,button,main,article')) {
        const value = (element.textContent || '').trim();
        if (value.length < 55) {
          const heading = sectionOf(value);
          if (heading) {section = heading; visibleSections.add(heading);}
        }
      }
    };
    scan(root);
    while (walker.nextNode()) scan(walker.currentNode);
  }
  // Unknown-section conversations must remain review-only even if links were found.
  const entries = [...groups.values()];
  return {entries, headingsSeen:[...visibleSections], capturedAt:new Date().toISOString(),
    detectedLinks:matches.length,
    note:'Visible links only. Project membership and last activity remain unverified. No deletion.'};
})();
