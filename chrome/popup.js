"use strict";
// All operations are local. No deletion, archival, chat-content reads or outbound requests.
const $ = id => document.getElementById(id);
const api = globalThis.browser || globalThis.chrome;
let store = { protected: [], entries: {}, lastScan: null };
let language = 'fr';
let ready = false;
let scanning = false;
let scanComplete = false;
function bounded(p, ms=12000){let timer;return Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(language==='fr'?'Délai dépassé. Relancez l’analyse.':'Scan timed out. Please retry.')),ms);})]).finally(()=>clearTimeout(timer));}

const messages = {
  fr: {
    readonly:"Mode lecture seule : aucune conversation n'est supprimée. La présence dans Recents ne prouve pas qu'une discussion est hors projet.",
    scanTitle:'1. Analyser les conversations',
    scanHelp:'Ouvre les sections « Épinglés », « Projets » et « Recents » de ChatGPT, puis analyse les liens visibles. Les éléments absents restent inconnus.',
    scan:'Analyser les conversations visibles',protect:'Enregistrer les protections',
    ageTitle:'2. Filtrer par dernière activité vérifiée',age:'Inactivité minimale :',
    dateHelp:'ChatGPT ne fournit pas nécessairement la date de dernière activité dans la barre latérale. Seules les dates confirmées manuellement sont utilisées.',
    sort:'Trier par :',results:'3. Inventaire',export:'Exporter JSON',clear:"Effacer l'inventaire local",
    open:'Ouvrir ChatGPT', custom:'Autre…', inactivity:'Inactivité', name:'Nom', day:'jours',
    pageOk:'Onglet ChatGPT détecté. Analyse automatique au démarrage ; bouton disponible pour relancer.',
    pageWrong:'Ce navigateur affiche une autre page. Reviens sur ChatGPT ou clique sur « Ouvrir ChatGPT ».',
    ready:'Prêt. Analyse automatique de la barre latérale…',
    scanning:'Analyse des conversations visibles en cours…',
    notScanned:'Aucune analyse effectuée pour le moment.',
    noVisibleLinks:n=>`Aucun lien de conversation reconnu. Liens de navigation inspectés : ${n}. Ouvre davantage les rubriques et réessaie.`,
    scanDetail:(seen,detected)=>`Sections vues : ${seen.length ? seen.join(', ') : 'aucune'} ; liens reconnus : ${detected}. L’analyse peut être partielle.`,
    empty:'Aucun lien de conversation détecté. Ouvre la barre latérale et vérifie qu’elle contient des discussions visibles. L’inventaire enregistré n’a pas été effacé.',
    scanDone:n=>`${n} conversation(s) détectée(s) dans la barre latérale. Aucune suppression.`,
    protectDone:n=>`${n} conversation(s) protégée(s) identifiée(s) pendant ce scan.`,
    error:'Analyse impossible : ',
    unknown:'Date de dernière activité inconnue — exclue',
    protected:'Protégée — ',
    project:'projet',pinned:'épinglée',saved:'protection enregistrée',sameTitle:'titre identique à une protégée',
    other:'Hors Recents ou section non reconnue — exclue',
    review:'À examiner manuellement : appartenance aux projets non vérifiée',
    recent:'Sous le seuil choisi',
    last:'Dernière activité vérifiée :',
    protectThis:'Toujours protéger',
    summary:(count,protect,review,unknown,days)=>`${count} conversation(s) connue(s) · ${protect} protection(s) · ${review} à examiner · ${unknown} sans date · seuil : ${days} jours.`,
    cleared:'Inventaire local effacé. Les conversations ChatGPT sont intactes.',
    confirm:'Effacer uniquement les données enregistrées par cette extension ? Aucune conversation ChatGPT ne sera supprimée.',
    exportEmpty:'Aucun inventaire à exporter.',
    exportDone:'Rapport JSON enregistré.',
    exportError:'Échec de l’export : ',
    tabError:'Impossible de déterminer l’onglet actif : ',
    dateInvalid:'Date incorrecte : indique une date passée ou actuelle.',
    section:'Section(s)',
    noResults:'Aucune conversation enregistrée pour le moment.'
  },
  en: {
    readonly:'Read-only mode: no conversations are deleted. A chat in Recents may also belong to a project.',
    scanTitle:'1. Scan conversations',
    scanHelp:'Open Pinned, Projects and Recents on ChatGPT, then scan visible links. Items that are not visible remain unknown.',
    scan:'Scan visible conversations',protect:'Save protected conversations',
    ageTitle:'2. Filter by verified last activity',age:'Minimum inactivity:',
    dateHelp:'ChatGPT does not necessarily expose last-activity dates in the sidebar. Only manually verified dates are used.',
    sort:'Sort by:',results:'3. Inventory',export:'Export JSON',clear:'Clear local inventory',
    open:'Open ChatGPT',custom:'Custom…',inactivity:'Inactivity',name:'Name',day:'days',
    pageOk:'ChatGPT tab detected. Sidebar scan starts automatically; button available to scan again.',
    pageWrong:'A different page is active. Return to ChatGPT or choose “Open ChatGPT”.',
    ready:'Ready. Starting automatic sidebar scan…',
    scanning:'Scanning visible conversations…',
    notScanned:'No scan has run yet.',
    noVisibleLinks:n=>`No chat links recognized. Navigation links inspected: ${n}. Expand the sections and try again.`,
    scanDetail:(seen,detected)=>`Sections found: ${seen.length ? seen.join(', ') : 'none'}; links recognized: ${detected}. Inventory may be incomplete.`,
    empty:'No conversation links detected. Expand the sidebar and check that chats are visible. Saved records are unchanged.',
    scanDone:n=>`${n} conversation(s) found in the sidebar. No deletion.`,
    protectDone:n=>`${n} protected conversation(s) identified in this scan.`,
    error:'Scan failed: ',
    unknown:'Unknown last activity — excluded',
    protected:'Protected — ',
    project:'project',pinned:'pinned',saved:'saved protection',sameTitle:'same title as protected chat',
    other:'Outside Recents or unrecognized section — excluded',
    review:'Manual review only: project membership unverified',
    recent:'Below selected inactivity threshold',
    last:'Verified last activity:',
    protectThis:'Always protect',
    summary:(count,protect,review,unknown,days)=>`${count} known chat(s) · ${protect} protection(s) · ${review} to review · ${unknown} without date · threshold: ${days} days.`,
    cleared:'Local extension inventory cleared. ChatGPT conversations were not changed.',
    confirm:'Clear only the information stored by this extension? No ChatGPT conversations will be deleted.',
    exportEmpty:'There is no inventory to export.',
    exportDone:'JSON report saved.',
    exportError:'Export failed: ',
    tabError:'Could not determine the current tab: ',
    dateInvalid:'Invalid date: enter today or a previous date.',
    section:'Section(s)',
    noResults:'No conversations saved yet.'
  }
};
const t = key => messages[language][key];
const norm = x => String(x || '').normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,' ').trim();
const isChatGPT = tab => {
  try { const url = new URL(tab?.url || ''); return url.protocol === 'https:' && url.hostname === 'chatgpt.com'; }
  catch { return false; }
};
// Normalize old project paths and ordinary chat paths to the same identifier.
const canonicalId = id => {
  const match=String(id || '').match(/^\/(?:g\/[^/]+\/)?c\/([a-zA-Z0-9_-]+)\/?$/);
  return match ? '/c/' + match[1] : String(id || '');
};
function migrate(raw){
  const next={protected:[],entries:{},lastScan:raw?.lastScan || null};
  if (!raw || typeof raw !== 'object') return next;
  for (const p of Array.isArray(raw.protected) ? raw.protected : []) {
    if (!p?.id) continue;
    const id=canonicalId(p.id);
    if(!next.protected.some(item=>item.id===id)) next.protected.push({...p,id});
  }
  for (const e of Object.values(raw.entries || {})) {
    if (!e?.id || typeof e !== 'object') continue;
    const id=canonicalId(e.id);
    const prior=next.entries[id];
    next.entries[id]={...prior,...e,id,
      projectRoute:Boolean(prior?.projectRoute||e.projectRoute||String(e.id).startsWith('/g/')),
      sections:[...new Set([...(prior?.sections||[]),...(e.sections||[e.section||'unknown'])])],
      confirmedDate:prior?.confirmedDate || e.confirmedDate || null,
      firstObserved:prior?.firstObserved || e.firstObserved || null};
  }
  return next;
}
function persist(){ return bounded(api.storage.local.set({recentsGuard:store})); }
function setStatus(value){$('status').textContent=value;}
function sections(e){return Array.isArray(e.sections)?e.sections:[e.section||'unknown'];}
function protectedReason(e){
  if(e.projectRoute) return t('project');
  if(sections(e).includes('projects'))return t('project');
  if(sections(e).includes('pinned'))return t('pinned');
  if(store.protected.some(p=>canonicalId(p.id)===canonicalId(e.id)))return t('saved');
  if(store.protected.some(p=>p.title && norm(p.title) === norm(e.title)))return t('sameTitle');
  return '';
}
function daysOf(iso){
  if(!iso) return null;
  const time=Date.parse(iso);
  if(!Number.isFinite(time) || time>Date.now())return null;
  return Math.floor((Date.now()-time)/86400000);
}
function selectedDays(){
  const age=$('age').value==='custom' ? Number($('customDays').value) : Number($('age').value);
  return Number.isInteger(age) && age>=1 && age<=3650 ? age : 7;
}
function assessment(e){
  const reason=protectedReason(e);
  if(reason)return {key:'protected',label:t('protected')+reason};
  if(!sections(e).includes('recents') || sections(e).includes('unknown'))return {key:'other',label:t('other')};
  const days=daysOf(e.updatedAt);
  if(days===null)return {key:'unknown',label:t('unknown')};
  return days>=selectedDays()?{key:'review',label:t('review')}:{key:'recent',label:t('recent')};
}
function render(){
  if(!scanComplete){$('summary').textContent='';$('results').replaceChildren();return;}
  const list=Object.values(store.entries||{}).filter(e=>! /^(skip to (main )?content|aller au contenu|passer au contenu)$/i.test(e.title||''));
  const candidates=list.filter(e=>e.lastObserved===store.lastScan && assessment(e).key==='review');
  const results=$('results');results.replaceChildren();
  $('summary').textContent=!store.lastScan ? '' : (language==='fr' ? candidates.length+' conversation(s) à vérifier' : candidates.length+' conversation(s) to review');
  const unknown=list.filter(e=>e.lastObserved===store.lastScan && !protectedReason(e) && daysOf(e.updatedAt)===null).length;
  if(store.lastScan && unknown) $('summary').textContent += language==='fr'?' · '+unknown+' sans date disponible':' · '+unknown+' missing activity date';
  for(const e of candidates){
    const row=document.createElement('div');row.className='item';
    const link=document.createElement('a');link.textContent=e.title||e.id;link.href='https://chatgpt.com'+e.id;link.target='_blank';link.rel='noopener noreferrer';row.appendChild(link);results.appendChild(row);
  }
}
function translate(){
  document.documentElement.lang=language;
  const fields={readOnlyNotice:'readonly',headingScan:'scanTitle',scanHelp:'scanHelp',scan:'scan',
    protect:'protect',headingAge:'ageTitle',ageLabel:'age',dateHelp:'dateHelp',sortLabel:'sort',
    headingResults:'results',export:'export',clear:'clear',openChatGPT:'open'};
  for(const [element,key] of Object.entries(fields))if($(element))$(element).textContent=t(key);
  $('age').querySelector('option[value="custom"]').textContent=t('custom');
  $('sorting').querySelector('option[value="inactivity"]').textContent=t('inactivity');
  $('sorting').querySelector('option[value="name"]').textContent=t('name');
  $('customDays').setAttribute('aria-label',language==='fr'?'Nombre personnalisé de jours':'Custom number of days');
  for(const opt of $('age').options)if(opt.value!=='custom')opt.textContent=opt.value+' '+t('day');
  $('advancedLabel').textContent=language==='fr'?'Options avancées':'Advanced options';
  $('scan').textContent=language==='fr'?'Analyser':'Scan';
  $('projectRule').textContent=language==='fr'?'Tous les projets et leur contenu : conservation obligatoire':'All projects and their contents: always keep';
  $('pinnedRule').textContent=language==='fr'?'Toutes les conversations épinglées : conservation obligatoire':'All pinned chats: always keep';
  $('readOnlyNotice').textContent=language==='fr'?'Bêta : couverture des projets partielle. Aucune suppression automatique.':'Beta: partial project coverage. No automatic deletion.';
  $('dateHelp').textContent=language==='fr'?'Les dates indisponibles sont ignorées. Aucune saisie nécessaire.':'Unavailable dates are skipped. No manual input needed.';
  $('headingResults').textContent=language==='fr'?'Conversations':'Conversations';
  render();
}
async function activeChatGPTTab(){
  const tabs=await bounded(api.tabs.query({active:true,currentWindow:true}));
  return tabs[0] && isChatGPT(tabs[0]) ? tabs[0] : null;
}
async function updateActiveTab(){
  const tab=await activeChatGPTTab();
  $('pageHint').textContent=tab?t('pageOk'):t('pageWrong');
  $('openChatGPT').hidden=Boolean(tab);
  $('scan').disabled=!tab;$('protect').disabled=!tab;
  return tab;
}
function saveProtection(e,source){
  const id=canonicalId(e.id);
  if(!store.protected.some(x=>x.id===id))store.protected.push({id,title:e.title||'',source});
}
async function scan(onlyProtections){
  if(!ready || scanning)return;
  scanning=true;scanComplete=false;$('summary').textContent='';$('results').replaceChildren();
  $('scan').disabled=true;$('protect').disabled=true;
  setStatus(t('scanning'));
  try {
    const tab=await updateActiveTab();$('scan').disabled=true;if(!tab){setStatus(t('pageWrong'));return;}
    const runSidebarScan=async()=>{
      const res=await bounded(api.scripting.executeScript({target:{tabId:tab.id},files:['scanner.js']}));
      const response=res?.[0]?.result;
      if(!response || !Array.isArray(response.entries))throw new Error('No scan response.');
      return response;
    };
    let data=await runSidebarScan();
    // A mounted ChatGPT sidebar may still be rendering when the popup opens.
    // One bounded, read-only retry avoids reporting a misleading empty inventory.
    if(!onlyProtections && data.entries.length===0){
      await new Promise(resolve=>setTimeout(resolve,400));
      const current=await activeChatGPTTab();
      if(current?.id === tab.id) data=await runSidebarScan();
    }
    for(const e of data.projectProtection||[])saveProtection(e,'project-child');
    let numProtected=0;
    for(const e of data.entries){
      if(e.projectRoute || sections(e).includes('projects') || sections(e).includes('pinned')){
        saveProtection(e,'visible');numProtected++;
      }
      if(!onlyProtections){
        const id=canonicalId(e.id),previous=store.entries[id];
        store.entries[id]={...previous,...e,id,
          sections:[...new Set([...(previous?.sections||[]),...sections(e)])],
          projectRoute:Boolean(previous?.projectRoute||e.projectRoute),
          firstObserved:previous?.firstObserved||data.capturedAt,
          lastObserved:data.capturedAt,
          confirmedDate:previous?.confirmedDate||null, updatedAt:e.updatedAt||null};
      }
    }
    if(!onlyProtections)store.lastScan=data.capturedAt;
    await persist();scanComplete=true;render();
    const details=t('scanDetail')(data.headingsSeen||[],data.detectedLinks||0);
    const outcome=onlyProtections?t('protectDone')(numProtected):data.entries.length?t('scanDone')(data.entries.length):t('noVisibleLinks')(data.candidateAnchors||0);
    setStatus(data.entries.length ? (language==='fr'?data.entries.length+' conversations détectées.':'Found '+data.entries.length+' conversations.') : outcome); $('status').title=details;
  }catch(e){setStatus(t('error')+String(e?.message||e));}
  finally {
    scanning=false;
    // Re-enable only when the active tab is a supported ChatGPT page.
    try{await updateActiveTab();}catch{}
  }
}

$('openChatGPT').addEventListener('click',async()=>{
  const tabs=await api.tabs.query({url:'https://chatgpt.com/*'});
  if(tabs.length){
    const tab=tabs[0];
    if(tab.windowId!==undefined)await api.windows.update(tab.windowId,{focused:true});
    await api.tabs.update(tab.id,{active:true});
  }else await api.tabs.create({url:'https://chatgpt.com/'});
});
$('scan').addEventListener('click',()=>scan(false));
$('protect').addEventListener('click',()=>scan(true));
$('age').addEventListener('change',async()=>{
  $('customDays').hidden=$('age').value!=='custom';
  await api.storage.local.set({agePref:$('age').value});render();
});
$('customDays').addEventListener('change',async()=>{await api.storage.local.set({customDaysPref:$('customDays').value});render();});
$('sorting').addEventListener('change',render);

$('export').addEventListener('click',async()=>{
  try {
    if(!Object.keys(store.entries).length){setStatus(t('exportEmpty'));return;}
    const report={generatedAt:new Date().toISOString(),inactivityDays:selectedDays(),mode:'inventory_only_no_deletion',
      protected:store.protected,entries:Object.values(store.entries).map(e=>({...e,assessment:assessment(e)})),
      warning:'Project membership and dates may be unknown. This report does not identify chats safe to delete.'};
    const blob=new Blob([JSON.stringify(report,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    try{await api.downloads.download({url,filename:'chatgpt-recents-guard-report.json',saveAs:true});setStatus(t('exportDone'));}
    finally{setTimeout(()=>URL.revokeObjectURL(url),60000);}
  }catch(e){setStatus(t('exportError')+String(e?.message||e));}
});
$('clear').addEventListener('click',async()=>{
  if(!confirm(t('confirm')))return;
  store=migrate(null);await persist();render();setStatus(t('cleared'));
});
(async()=>{
  try {
    const data=await bounded(api.storage.local.get(['recentsGuard','agePref','customDaysPref','languagePref']));
    store=migrate(data.recentsGuard);language=(api.i18n?.getUILanguage?.()||navigator.language||'en').toLowerCase().startsWith('fr')?'fr':'en';
    
    if(data.agePref && [...$('age').options].some(x=>x.value===data.agePref))$('age').value=data.agePref;
    if(data.customDaysPref)$('customDays').value=data.customDaysPref;
    $('customDays').hidden=$('age').value!=='custom';
    ready=true;translate();setStatus(t('ready'));
    const active=await updateActiveTab();
    if(active)await scan(false);
  }catch(e){setStatus(t('tabError')+String(e?.message||e));}
})();
