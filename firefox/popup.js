// Chromium and Firefox both support the WebExtensions chrome namespace.
const UI_TRANSLATIONS = {
  "Aucune suppression n'est possible dans cette version.": "Deletion is disabled in this version.",
  "Ouvrir ChatGPT": "Open ChatGPT",
  "Un titre identique ne prouve pas qu'il s'agit de la même conversation. Les discussions incertaines ne sont jamais supprimées.": "Matching titles do not establish identity. Uncertain conversations are never deleted.",
  "1. Mémoriser les conversations protégées": "1. Save protected conversations",
  "Affiche « Pinned » et le contenu de chaque projet, puis clique sur « Enregistrer les protections ». Une discussion absente de ces listes peut toujours appartenir à un projet.": "Open Pinned and each project’s conversations, then select “Save visible protections”. A chat missing from those lists may still belong to a project.",
  "Enregistrer les protections visibles": "Save visible protections",
  "Analyser les Recents": "Scan Recents",
  "2. Dernière activité": "2. Last activity",
  "Conversations inactives depuis au moins :": "Conversations inactive for at least:",
  "7 jours": "7 days",
  "14 jours": "14 days",
  "30 jours": "30 days",
  "60 jours": "60 days",
  "90 jours": "90 days",
  "180 jours": "180 days",
  "Autre durée…": "Custom period…",
  "Le tri est basé sur la": "Filtering uses the",
  "date de dernière activité confirmée": "manually confirmed last activity date",
  ", pas sur la date de création ni celle de découverte. Si ChatGPT ne fournit pas cette date, indique-la manuellement. Toute date inconnue reste protégée.": ", not creation or discovery time. If the interface does not expose a verified date, enter it manually. Unknown dates are excluded.",
  "Trier par :": "Sort by:",
  "Plus longtemps inactives d’abord": "Longest inactive first",
  "Nom": "Name",
  "Aucune analyse lancée.": "No scan started.",
  "3. Conversations relevées": "3. Observed conversations",
  "Exporter le rapport JSON": "Export JSON report",
  "Effacer l'inventaire local": "Clear local inventory",
  "Nombre personnalisé de jours": "Custom days"
};
function translateVisibleUI(language){
 document.documentElement.lang=language;
 const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 const nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);
 for(const node of nodes){
  if(node.parentElement?.closest('#results,#summary,#status'))continue;
  if(node._rgOriginal===undefined)node._rgOriginal=node.nodeValue;
  const original=node._rgOriginal;
  if(language==='fr'){node.nodeValue=original;continue;}
  const trimmed=original.trim();
  if(UI_TRANSLATIONS[trimmed])node.nodeValue=original.replace(trimmed,UI_TRANSLATIONS[trimmed]);
 }
 for(const el of document.querySelectorAll('[aria-label]')){
  if(!el.dataset.originalAria)el.dataset.originalAria=el.getAttribute('aria-label');
  el.setAttribute('aria-label',language==='en'?(UI_TRANSLATIONS[el.dataset.originalAria]||el.dataset.originalAria):el.dataset.originalAria);
 }
}
'use strict';
const $=id=>document.getElementById(id);
// Check the focused tab before each scan. Moving to a new page does not reset
// the saved inventory and should never be reported as "zero conversations".
function isChatGPTTab(tab){
 try {const u=new URL(tab?.url||''); return u.protocol==='https:' && u.hostname==='chatgpt.com'}
 catch {return false}
}
async function updatePageHint(){
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
 const valid=isChatGPTTab(tab);
 $('pageHint').textContent=($('language').value==='en')
  ? (valid ? 'Active tab: ChatGPT. Expand the sidebar before scanning.' : 'You switched to another page. Select a ChatGPT tab to scan. Saved records stay untouched.')
  : (valid ? 'Onglet actif : ChatGPT. Affiche la barre latérale, puis lance l’analyse.' : 'Tu as changé de page : reviens sur un onglet ChatGPT avant l’analyse. Aucun inventaire n’est effacé.');
 $('openChatGPT').style.display=valid?'none':'inline-block';
 $('scan').disabled=!valid; $('protect').disabled=!valid;
 return valid;
}
$('openChatGPT').addEventListener('click',()=>chrome.tabs.create({url:'https://chatgpt.com/'}));

const normalize=x=>String(x||'').normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,' ').trim();
const empty=()=>({protected:[],entries:{},lastScan:null});let store=empty();
const sections=e=>Array.isArray(e.sections)?e.sections:[e.section||'unknown'];
function protectedReason(e){
 const sec=sections(e);
 if(e.projectRoute || /^\/g\/[^/]+\/c\//i.test(e.id))return 'Projet : URL identifiée';
 if(sec.includes('projects'))return 'Projet : entrée observée';
 if(sec.includes('pinned'))return 'Épinglée : entrée observée';
 if(store.protected.some(x=>x.id===e.id))return 'Identifiant protégé';
 if(store.protected.some(x=>normalize(x.title)&&normalize(x.title)===normalize(e.title)))return 'Titre identique à une conversation protégée';
 return '';
}
function save(){return chrome.storage.local.set({recentsGuard:store})}
function message(s){$('status').textContent=s}
function selectedAge(){
 const days=$('age').value==='custom'?Number($('customDays').value):Number($('age').value);
 return Number.isInteger(days)&&days>=1&&days<=3650?days:30;
}
function inactivityDays(iso){
 if(!iso)return null;
 const stamp=Date.parse(iso);
 if(!Number.isFinite(stamp)||stamp>Date.now())return null;
 return Math.floor((Date.now()-stamp)/86400000);
}
function updateCustomVisibility(){
 $('customDays').style.display=$('age').value==='custom'?'inline-block':'none';
}

function cutoff(iso,days){if(!iso)return false;const t=Date.parse(iso);return Number.isFinite(t)&&t<=Date.now()-days*86400000}
function dateStatus(entry){
 const reason=protectedReason(entry);
 if(reason)return {key:'protected',label:'Protégée : '+reason};
 if(!sections(entry).includes('recents')||sections(entry).includes('unknown'))return {key:'notrecent',label:'Hors Recents ou section ambiguë : exclue'};
 const days=inactivityDays(entry.confirmedDate);
 if(days===null)return {key:'unknown',label:'Dernière activité inconnue : exclue'};
 const ageLabel=`Dernière activité vérifiée il y a ${days} jour${days>1?'s':''}`;
 if(cutoff(entry.confirmedDate,selectedAge()))return {key:'review',label:`${ageLabel} — à examiner : absence de lien avec un projet NON vérifiée`};
 return {key:'recent',label:`${ageLabel} — sous le seuil choisi`};
}
function render(){
 const entries=Object.values(store.entries).sort((a,b)=>{
  if($('sorting').value==='name')return a.title.localeCompare(b.title);
  const da=inactivityDays(a.confirmedDate),db=inactivityDays(b.confirmedDate);
  return (db??-1)-(da??-1) || a.title.localeCompare(b.title);
 });const counts={};
 const box=$('results');box.replaceChildren();
 for(const entry of entries){
  const status=dateStatus(entry);counts[status.key]=(counts[status.key]||0)+1;
  const div=document.createElement('div');div.className='item';
  const title=document.createElement('div');title.className='title';title.textContent=entry.title;
  const info=document.createElement('div');info.className='reason';info.textContent=`${sections(entry).join(" / ")} · ${status.label}`;
  const id=document.createElement('div');id.className='reason';id.textContent=entry.id;
  const label=document.createElement('label');label.textContent='Dernière activité vérifiée (saisie manuelle) : ';
  const date=document.createElement('input');date.type='date';date.max=new Date().toISOString().slice(0,10);date.value=entry.confirmedDate||'';
  date.addEventListener('change',async()=>{entry.confirmedDate=date.value||null;await save();render()});label.appendChild(date);
  const protect=document.createElement('button');protect.className='alt';protect.textContent='Toujours protéger';
  protect.addEventListener('click',async()=>{if(!store.protected.some(x=>x.id===entry.id))store.protected.push({id:entry.id,title:entry.title,source:'manual'});await save();render()});
  div.append(title,info,id,label,protect);box.appendChild(div);
 }
 $('summary').textContent=`Seuil : ${selectedAge()} jours sans activité. ${entries.length} conversations connues ; ${store.protected.length} protections. À examiner : ${counts.review||0}. Dernière activité inconnue : ${counts.unknown||0}. Aucune suppression.`;
}
async function getPage(){
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true});if(!tab?.id||!isChatGPTTab(tab))throw Error('Tu es sur une autre page. Sélectionne un onglet chatgpt.com puis relance l’analyse.');
 const result=await chrome.scripting.executeScript({target:{tabId:tab.id},files:['scanner.js']});return result?.[0]?.result||{entries:[],headingsSeen:[]};
}
function protectEntry(e,source){if(!store.protected.some(x=>x.id===e.id))store.protected.push({id:e.id,title:e.title,source})}
async function scan(protectOnly){
 try{
  if(!(await updatePageHint()))return;
  const result=await getPage();const entries=result.entries||[];const protectedNow=entries.filter(e=>e.projectRoute||sections(e).includes('projects')||sections(e).includes('pinned'));
  for(const e of protectedNow)protectEntry(e,e.projectRoute?'project-route':sections(e).includes('projects')?'projects':'pinned');
  if(!protectOnly){for(const e of entries){const previous=store.entries[e.id];store.entries[e.id]={...previous,...e,sections:[...new Set([...(previous?.sections||[]),...sections(e)])],projectRoute:!!(previous?.projectRoute||e.projectRoute),firstObserved:previous?.firstObserved||result.capturedAt,lastObserved:result.capturedAt,confirmedDate:previous?.confirmedDate||null}}store.lastScan=result.capturedAt;}
  await save();render();
  if(entries.length===0){
   message(`Aucune conversation détectée (liens visibles : ${result.detectedLinks||0}). Vérifie l’onglet ChatGPT, l’ouverture de la barre latérale et les sections affichées. Ce résultat ne signifie PAS que Recents est vide. Aucun élément supprimé.`);
  } else {
   message(`${entries.length} conversations relevées (${result.detectedLinks||0} liens); ${protectedNow.length} protections visibles. Sections : ${result.headingsSeen?.join(', ')||'non reconnues'}. Aucun élément supprimé.`);
  }
 }catch(error){message('Échec de lecture : '+error.message)}
}
$('scan').addEventListener('click',()=>scan(false));$('protect').addEventListener('click',()=>scan(true));$('age').addEventListener('change',async()=>{updateCustomVisibility();await chrome.storage.local.set({agePref:$('age').value});render()});
$('customDays').addEventListener('change',async()=>{await chrome.storage.local.set({customDaysPref:$('customDays').value});render()});
$('sorting').addEventListener('change',render);
$('export').addEventListener('click',()=>{
 const rows=Object.values(store.entries).map(e=>({...e,assessment:dateStatus(e)}));
 const report={generatedAt:new Date().toISOString(),inactivityDays:selectedAge(),mode:'inventory_only_no_deletion',protected:store.protected,entries:rows,warning:'Review candidate is not verified safe to delete. Project membership may be unknown. Never delete automatically.'};
 const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
 chrome.downloads.download({url,filename:'recents-guard-rapport.json',saveAs:true},()=>{setTimeout(()=>URL.revokeObjectURL(url),15000)});
});
$('clear').addEventListener('click',async()=>{if(!confirm('Effacer uniquement l’inventaire local de l’extension ? Aucun chat ChatGPT ne sera modifié.'))return;store=empty();await save();render();message('Inventaire local vidé.')});
chrome.storage.local.get(['recentsGuard','agePref','customDaysPref'],v=>{
 store=v.recentsGuard||empty();
 if(v.customDaysPref)$('customDays').value=v.customDaysPref;
 if(v.agePref && [...$('age').options].some(o=>o.value===v.agePref))$('age').value=v.agePref;
 updateCustomVisibility();render();
});

// UI translation is presentation-only; local chat snapshots remain unchanged.
$('language').addEventListener('change',async()=>{
 await chrome.storage.local.set({languagePref:$('language').value});
 translateVisibleUI($('language').value);render();updatePageHint().catch(()=>{});
});
chrome.storage.local.get(['languagePref'], data=>{
 $('language').value=data.languagePref==='en'?'en':'fr';
 translateVisibleUI($('language').value);
});

updatePageHint().catch(error=>message('Statut de l’onglet indisponible : '+error.message));
