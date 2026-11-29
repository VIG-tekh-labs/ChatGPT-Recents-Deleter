"use strict";
// Inventory visible sidebar links only. No conversation changes or network calls.
(async () => {
  const normalize = value => String(value || "").normalize("NFKC").toLocaleLowerCase()
    .replace(/\s+/g, " ").trim().replace(/:$/, "");
  const headings = {
    pinned: ["pinned", "épinglés", "epingles", "pinned chats"],
    projects: ["projects", "projets"],
    recents: ["recents", "récents", "recent chats", "conversations récentes", "recent"]
  };
  const sectionName = label => Object.keys(headings).find(key => headings[key].includes(normalize(label))) || null;
  const chatRoute = path => {
    const match = path.match(/^\/(?:g\/([^/]+)\/)?c\/([a-zA-Z0-9_-]+)\/?$/);
    if (!match || match[2].length < 8) return null;
    return { id: "/c/" + match[2], projectRoute: Boolean(match[1]) };
  };
  const protectionEntries=new Map();
  const protectionTitles=new Set();
  const projectPattern=/^\/g\/(g-p-[a-zA-Z0-9_-]+)(?:\/project)?\/?$/;
  const sidebarRoots=()=>Array.from(document.querySelectorAll('#sidebar,aside,nav,[role="navigation"],[data-testid*="sidebar"]'));
  const routeOf=a=>{try{const u=new URL(a.getAttribute('href'),location.href);return u.origin===location.origin?u:null;}catch{return null;}};
  const projectLinks=()=>Array.from(new Set(sidebarRoots().flatMap(root=>Array.from(root.querySelectorAll('a[href]'))))).filter(a=>projectPattern.test(routeOf(a)?.pathname||''));
  const protect=(a)=>{const u=routeOf(a);if(!u||u.hash)return;const route=chatRoute(u.pathname);const title=String(a.textContent||a.getAttribute('aria-label')||'').trim();if(!route||!title||/^(skip to (main )?content|aller au contenu|passer au contenu)$/i.test(title))return;protectionEntries.set(route.id,{id:route.id,title});protectionTitles.add(normalize(title));};
  const collectProjectChildren=()=>{for(const root of sidebarRoots())for(const a of root.querySelectorAll('a[href]')){const u=routeOf(a);if(u&&/^\/g\/g-p-[^/]+\/c\//.test(u.pathname))protect(a);}};
  const expanded=[];
  collectProjectChildren();
  // Expand only explicit disclosure controls associated with a project or protected section.
  const projectControls=new Set();
  for(const root of sidebarRoots())for(const e of root.querySelectorAll('button[aria-expanded="false"],[role="button"][aria-expanded="false"]')){
    const label=String(e.textContent||e.getAttribute('aria-label')||'').trim();
    if(['projects','pinned'].includes(sectionName(label)))projectControls.add(e);
  }
  for(const a of projectLinks()){
    for(const e of [a,a.parentElement,...Array.from(a.parentElement?.querySelectorAll('button[aria-expanded="false"],[role="button"][aria-expanded="false"]')||[])]){
      if(e?.getAttribute('aria-expanded')==='false' && (e===a || e.matches('button,[role="button"]')) && !e.matches('a[href]'))projectControls.add(e);
    }
  }
  for(const e of Array.from(projectControls).slice(0,50)){
    if(!e.isConnected||e.getAttribute('aria-expanded')!=='false')continue;
    e.click();expanded.push(e);
  }
  if(expanded.length)await new Promise(resolve=>setTimeout(resolve,700));
  collectProjectChildren();
  const projectCount=projectLinks().length;
  const visibilityCache=new WeakMap();
  const visibleStyle = element => {
    if(!element || element.nodeType!==1)return true;
    if(visibilityCache.has(element))return visibilityCache.get(element);
    const s=getComputedStyle(element);
    const ok=!element.hidden && element.getAttribute('aria-hidden')!=='true' && s.display!=='none' && s.visibility!=='hidden' && s.visibility!=='collapse' && visibleStyle(element.parentElement);
    visibilityCache.set(element,ok);return ok;
  };
  const isVisible = element => {
    if (!element?.isConnected || element.closest('template,[hidden],[aria-hidden="true"]')) return false;
    if(!visibleStyle(element))return false;
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };
  const sidebarSelector = '#sidebar,aside,nav,[role="navigation"],[data-testid*="sidebar"], [class*="sidebar"], [class*="Sidebar"]';
  const links = [];
  let candidateAnchors = 0;
  for (const a of document.querySelectorAll('a[href]')) {
    if (!isVisible(a) || a.closest('main,article,[role="main"]')) continue;
    candidateAnchors++;
    let url;
    try { url = new URL(a.getAttribute('href'), location.href); } catch { continue; }
    if (url.origin !== location.origin) continue;
    const route = chatRoute(url.pathname);
    if (!route) continue;
    const inSidebar = Boolean(a.closest(sidebarSelector));
    if (!inSidebar) {
      const r = a.getBoundingClientRect();
      if (r.left > Math.min(520, innerWidth * 0.45)) continue;
      if (!a.closest('header,div,section')) continue;
    }
    const title = String(a.innerText || a.getAttribute('aria-label') || a.textContent || '').replace(/\s+/g,' ').trim().slice(0,240);
    if (!title || /^(skip to (main )?content|aller au contenu|passer au contenu)$/i.test(title) || a.hash) continue;
    const row=a.closest('[data-conversation-id],li')||a;
    const raw=row.getAttribute('data-updated-at')||row.getAttribute('data-update-time')||a.getAttribute('data-updated-at');
    const ms=raw && (/^\d{10,13}$/.test(raw)?Number(raw)*(raw.length===10?1000:1):Date.parse(raw));
    const updatedAt=Number.isFinite(ms)&&ms>0&&ms<=Date.now()?new Date(ms).toISOString():null;
    links.push({a,route,url:url.origin + url.pathname,title,updatedAt});
  }

  // Evaluate headings in DOM order. Nested "Recents" buttons also count as
  // section headings, while conversation titles inside links cannot become headings.
  const roots = [];
  for (const link of links) {
    let root = link.a.closest(sidebarSelector);
    if (root) {
      // Prefer a higher-level sidebar wrapper so headings outside an inner nav
      // remain visible. Stop before document.body or the chat content region.
      for (let node = root.parentElement, depth = 0; node && node !== document.body && depth < 6; node = node.parentElement, depth++) {
        if (node.matches('main,article,[role="main"]')) break;
        if (node.matches(sidebarSelector)) root = node;
      }
    } else {
      root = link.a.parentElement;
      for (let depth=0; root?.parentElement && root.parentElement!==document.body && depth<7;depth++) {
        if (root.parentElement.matches('main,article,[role="main"]')) break;
        root=root.parentElement;
        if (root.querySelectorAll('a[href*="/c/"]').length>=3)break;
      }
    }
    if (!root) continue;
    // Keep outermost roots only.
    if (roots.some(parent=>parent.contains(root))) continue;
    for (let i=roots.length-1;i>=0;i--) if (root.contains(roots[i])) roots.splice(i,1);
    roots.push(root);
  }

  const records = new Map();
  const headingsSeen = new Set();
  for (const root of roots) {
    const linkByAnchor = new Map(links.filter(x=>root.contains(x.a)).map(x=>[x.a,x]));
    let currentSection = 'unknown';
    const visit = element => {
      const link = linkByAnchor.get(element);
      if (link) {
        const {id,projectRoute} = link.route;
        const section = projectRoute ? 'projects' : currentSection;
        const existing = records.get(id) || {
          id, title:link.title, url:link.url, sections:[], projectRoute:false, updatedAt:null
        };
        if (!existing.sections.includes(section)) existing.sections.push(section);
        existing.projectRoute ||= projectRoute;
        if(link.updatedAt && (!existing.updatedAt || link.updatedAt>existing.updatedAt))existing.updatedAt=link.updatedAt;
        // Prefer a non-project route when both project and Recents link to same chat.
        if (!projectRoute && existing.url.includes('/g/')) existing.url = link.url;
        records.set(id, existing);
        return;
      }
      if (element.closest('a[href]')) return;
      if (!element.matches('h1,h2,h3,h4,h5,h6,button,[role="heading"],[role="button"],[data-testid*="heading"],[data-testid*="section-header"]')) return;
      const label = String(element.textContent || '').replace(/\s+/g,' ').trim();
      if (label.length > 45 || !isVisible(element)) return;
      const section = sectionName(label);
      if (section) { currentSection=section; headingsSeen.add(section); }
    };
    visit(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    while (walker.nextNode()) visit(walker.currentNode);
  }
  for(const e of records.values())if(e.projectRoute||e.sections.includes('projects')||e.sections.includes('pinned')){protectionEntries.set(e.id,{id:e.id,title:e.title});}
  return {
    entries: [...records.values()],
    projectProtection: [...protectionEntries.values()],
    projectCount,
    expandedControls: expanded.length,
    protectionCoverage: 'partial',
    headingsSeen: [...headingsSeen],
    detectedLinks: links.length,
    candidateAnchors,
    capturedAt: new Date().toISOString(),
    note: 'Visible sidebar inventory only. Project independence and last activity are not verified. No deletion.'
  };
})();
