import {makeCredential, verify} from './crypto.js';
const LOCK = chrome.runtime.getURL('lock.html');
const HOME = 'chrome://newtab/';
const ALLOW = {id:2, priority:2, action:{type:'allow'}, condition:{regexFilter:'^https?://',resourceTypes:['main_frame']}};
let queue = Promise.resolve();
function serial(fn) { const job = queue.then(fn); queue = job.catch(console.error); return job; }
const locked = async () => !(await chrome.declarativeNetRequest.getSessionRules()).some(r => r.id === ALLOW.id);
const getCred = async () => (await chrome.storage.local.get('credential')).credential;
// Browser administration remains available; this is a voluntary privacy lock.
function exempt(url) {return url === LOCK || url?.startsWith(LOCK+'?') || /^chrome:\/\/(extensions|settings|policy)(\/|$)/.test(url || '');}
function restorable(url) {return /^(https?:\/\/|file:\/\/)/i.test(url || '');}
async function guard(tab) {
  if (!tab || tab.id == null || tab.incognito || exempt(tab.pendingUrl || tab.url)) return;
  const url = tab.pendingUrl || tab.url || '';
  if (restorable(url)) await chrome.storage.session.set({['tab:'+tab.id]:url});
  try { await chrome.tabs.update(tab.id,{url:LOCK}); } catch(e) { console.debug(e); }
}
async function guardAll() { for(const t of await chrome.tabs.query({})) await guard(t); }
async function badge(isLocked) {
  await chrome.action.setBadgeBackgroundColor({color:isLocked?'#b45309':'#15803d'});
  await chrome.action.setBadgeText({text:isLocked?'ON':''});
  await chrome.action.setTitle({title:isLocked?'Profile Lock — bloqueado':'Profile Lock — clique para bloquear'});
}
async function lockNow() {
  await chrome.declarativeNetRequest.updateSessionRules({removeRuleIds:[ALLOW.id]});
  await badge(true); await guardAll();
  const tabs = await chrome.tabs.query({});
  if (!tabs.some(t => t.url === LOCK || t.pendingUrl === LOCK)) await chrome.tabs.create({url:LOCK});
}
async function unlock() {
  await chrome.declarativeNetRequest.updateSessionRules({removeRuleIds:[ALLOW.id],addRules:[ALLOW]});
  await chrome.storage.local.remove('attempts');
  await badge(false);
  const saved = await chrome.storage.session.get(null);
  for(const t of await chrome.tabs.query({})) {
    if(t.url !== LOCK && t.pendingUrl !== LOCK) continue;
    try {await chrome.tabs.update(t.id,{url:restorable(saved['tab:'+t.id])?saved['tab:'+t.id]:HOME});} catch(e){console.debug(e);}
  }
  await chrome.storage.session.remove(Object.keys(saved).filter(k=>k.startsWith('tab:')));
}
chrome.runtime.onInstalled.addListener(()=>void serial(lockNow));
chrome.runtime.onStartup.addListener(()=>void serial(lockNow));
chrome.tabs.onCreated.addListener(t=>void serial(async()=>{if(await locked()) await guard(await chrome.tabs.get(t.id).catch(()=>null));}));
chrome.tabs.onUpdated.addListener((id,change)=>{if(change.url || change.status==='loading') void serial(async()=>{if(await locked()) await guard(await chrome.tabs.get(id).catch(()=>null));});});
chrome.tabs.onActivated.addListener(({tabId})=>void serial(async()=>{if(await locked()) await guard(await chrome.tabs.get(tabId).catch(()=>null));}));
chrome.tabs.onRemoved.addListener(id=>void serial(()=>chrome.storage.session.remove('tab:'+id)));
chrome.action.onClicked.addListener(t=>void serial(async()=>{if(await locked()) {await guard(t); if(exempt(t.url)&&t.url!==LOCK) await chrome.tabs.create({url:LOCK});} else await lockNow();}));
chrome.runtime.onMessage.addListener((msg,sender,sendResponse)=>{
  if(sender.id!==chrome.runtime.id || sender.url!==LOCK) return false;
  serial(async()=>{
    if(msg.type==='status') {const a=(await chrome.storage.local.get('attempts')).attempts; return {ok:true,setup:!(await getCred()),locked:await locked(),retryAt:a?.until||0};}
    if(msg.type==='enter') {if(await locked()) return {ok:false,error:'O perfil está bloqueado.'}; if(sender.tab?.id!=null) await chrome.tabs.update(sender.tab.id,{url:HOME}); return {ok:true};}
    if(msg.type!=='setup' && msg.type!=='unlock') return {ok:false,error:'Solicitação inválida.'};
    const password = msg.password;
    if(typeof password!=='string'||password.length>256) return {ok:false,error:'Senha inválida.'};
    const credential = await getCred();
    if(msg.type==='setup') {
      if(credential) return {ok:false,error:'A senha já foi cadastrada. Reabra esta tela.'};
      if(password.length<8) return {ok:false,error:'Use pelo menos 8 caracteres.'};
      await chrome.storage.local.set({credential:await makeCredential(password)});
      await unlock(); return {ok:true};
    }
    if(!credential) return {ok:false,error:'Cadastre uma senha primeiro.'};
    const a=(await chrome.storage.local.get('attempts')).attempts || {count:0,until:0};
    if(a.until>Date.now()) return {ok:false,error:'Aguarde antes de tentar novamente.',retryAt:a.until};
    if(await verify(password,credential)) {await unlock();return {ok:true};}
    const count=a.count+1;
    const until=count>=5 ? Date.now()+Math.min(300,30*2**Math.min(4,count-5))*1000:0;
    await chrome.storage.local.set({attempts:{count,until}});
    return {ok:false,error:'Senha incorreta.',retryAt:until};
  }).then(sendResponse,e=>{console.error(e);sendResponse({ok:false,error:'Erro local. Tente novamente.'});});
  return true;
});
