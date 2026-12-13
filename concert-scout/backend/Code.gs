/**
 * Concert Scout Google Apps Script bridge.
 * Paste into Extensions > Apps Script in the Concert Scout master spreadsheet.
 * Set Script Properties SCOUT_ACCESS_TOKEN (24+ characters) and, later, TICKETMASTER_KEY.
 * Deploy as web app: Execute as Me; Who has access Anyone. All data actions require token.
 */
const SCOUT_SHEET_ID = '1ikQJwImfP0YO2scYijW86q-u3j-DCpEU6lv1Dog1idI';
const SCOUT_ORIGIN = 'https://enotswhat.github.io';

function doGet(e) {
  const html = "<!doctype html><meta charset=\"utf-8\"><title>Concert Scout Gateway</title><script>" +
    "window.addEventListener('message',function(e){" +
    "if(e.origin!=='https://enotswhat.github.io'||!e.data||e.data.kind!=='scout-request')return;" +
    "var source=e.source,id=e.data.id,origin=e.origin;" +
    "google.script.run.withSuccessHandler(function(result){source.postMessage({kind:'scout-response',id:id,result:result},origin)})" +
    ".withFailureHandler(function(err){source.postMessage({kind:'scout-response',id:id,result:{ok:false,error:String(err.message||err)}},origin)})" +
    ".apiProxy({secret:e.data.secret,action:e.data.action,payload:e.data.payload||{}});" +
    "});window.top.postMessage({kind:'scout-ready'},'https://enotswhat.github.io');" +
    "</script>";
  return HtmlService.createHtmlOutput(html).setTitle('Concert Scout Gateway')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function apiProxy(req) {
  try {
    if(!req || typeof req!=='object')throw Error('Invalid request.');
    const key=PropertiesService.getScriptProperties().getProperty('SCOUT_ACCESS_TOKEN');
    if(!key || key.length<24)throw Error('Set a 24+ character SCOUT_ACCESS_TOKEN in Script Properties.');
    if(req.secret!==key)throw Error('Incorrect access token.');
    const p=req.payload||{};
    let data;
    switch(req.action){
      case 'library':data=scoutLibrary_();break;
      case 'setFan':data=scoutSetFan_(p);break;
      case 'addArtists':data=scoutAddArtists_(p);break;
      case 'addPerson':data=scoutAddPerson_(p);break;
      case 'saveStatus':data=scoutSaved_(p);break;
      case 'store':data=scoutStore_(p.events||[]);break;
      case 'search':data=scoutSearch_(p.artist);break;
      case 'refresh':data=scoutRefresh_(p.artist);break;
      default:throw Error('Unknown action: '+req.action);
    }
    return {ok:true,data:data};
  }catch(e){return {ok:false,error:String(e.message||e)}}
}
function scoutSheet_(n){
  const s=SpreadsheetApp.openById(SCOUT_SHEET_ID).getSheetByName(n);
  if(!s)throw Error('Missing tab '+n);
  return s;
}
function scoutRows_(n){return scoutSheet_(n).getDataRange().getDisplayValues()}
function scoutText_(s){return String(s==null?'':s).trim()}
function scoutLow_(s){return scoutText_(s).toLocaleLowerCase('en-US')}
function scoutKey_(e){return [e.artist,e.date,e.city,e.venue].map(scoutLow_).join('|')}
function scoutLibrary_(){
  const rows=scoutRows_('Artists'),names=(rows[0]||[]).slice(1).filter(Boolean);
  const artists=rows.slice(1).filter(r=>r[0]).map(r=>({
    name:r[0],fans:names.filter((n,i)=>r[i+1]==='✓'||scoutLow_(r[i+1])==='yes')
  }));
  const shows=scoutRows_('Concerts').slice(1).filter(r=>r[1]).map(r=>({
    eventKey:r[0],artist:r[1],date:r[2],city:r[3],state:r[4],venue:r[5],
    country:r[6]||'US',url:r[7],price:r[8],eventStatus:r[9],source:r[10],
    checkedOn:r[11],savedStatus:r[12]||'Not saved',changeFlag:r[13],
    driveHours:r[14],people:r[15],notes:r[16]
  }));
  return {artists:artists,people:names,shows:shows,source:'Google Sheets'};
}
function scoutSetFan_(p){
  const sh=scoutSheet_('Artists'),rows=sh.getDataRange().getDisplayValues();
  const col=rows[0].findIndex(x=>scoutLow_(x)===scoutLow_(p.person));
  const row=rows.findIndex((x,i)=>i>0&&scoutLow_(x[0])===scoutLow_(p.artist));
  if(row<1||col<1)throw Error('Artist or profile not found.');
  sh.getRange(row+1,col+1).setValue(p.checked?'✓':'');
  return scoutLibrary_();
}
function scoutAddArtists_(p){
  const list=Array.isArray(p.artists)?p.artists:[];
  if(list.length>500)throw Error('Maximum 500 artists per batch.');
  const sh=scoutSheet_('Artists'),rows=sh.getDataRange().getDisplayValues();
  const col=rows[0].findIndex(x=>scoutLow_(x)===scoutLow_(p.person));
  if(col<1)throw Error('Unknown person.');
  const index={};rows.forEach((r,i)=>{if(i&&r[0])index[scoutLow_(r[0])]=i+1});
  list.forEach(name=>{
    const artist=scoutText_(name).slice(0,180);if(!artist)return;
    let row=index[scoutLow_(artist)];
    if(!row){row=sh.getLastRow()+1;sh.getRange(row,1).setValue(artist);index[scoutLow_(artist)]=row}
    sh.getRange(row,col+1).setValue('✓');
  });
  scoutLog_('Import artists',scoutText_(p.person),list.length,0,'');
  return scoutLibrary_();
}
function scoutAddPerson_(p){
  const name=scoutText_(p.name).slice(0,65);
  if(!name)throw Error('Name required.');
  const sh=scoutSheet_('Artists'),hdr=sh.getRange(1,1,1,sh.getLastColumn()).getDisplayValues()[0];
  if(hdr.some(x=>scoutLow_(x)===scoutLow_(name)))throw Error('That person already exists.');
  sh.getRange(1,sh.getLastColumn()+1).setValue(name);
  scoutSheet_('People').appendRow([scoutLow_(name).replace(/\W+/g,'-'),name,'Yes','']);
  return scoutLibrary_();
}
function scoutSaved_(p){
  const allowed=['Not saved','Interested','Ask','Planning','Tickets purchased'];
  if(!allowed.includes(p.status))throw Error('Invalid saved status.');
  const sh=scoutSheet_('Concerts'),rows=sh.getDataRange().getDisplayValues();
  const i=rows.findIndex((r,index)=>index>0&&r[0]===p.eventKey);
  if(i<1)throw Error('Concert not found.');
  sh.getRange(i+1,13).setValue(p.status);
  return {savedStatus:p.status};
}
function scoutStore_(items){
  if(!Array.isArray(items)||items.length>100)throw Error('Max 100 events at a time.');
  const lock=LockService.getScriptLock();lock.waitLock(15000);
  try {
    const sh=scoutSheet_('Concerts'),rows=sh.getDataRange().getDisplayValues(),index={};
    rows.forEach((r,i)=>{if(i&&r[0])index[r[0]]=i+1});
    let added=0,changed=0,unchanged=0;
    items.forEach(e=>{
      const name=scoutText_(e.artist),date=scoutText_(e.date),city=scoutText_(e.city),
        state=scoutText_(e.state).toUpperCase(),venue=scoutText_(e.venue),url=scoutText_(e.url);
      if(!name||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!city||!/^[A-Z]{2}$/.test(state)||!venue||!/^https:\/\//.test(url))
        throw Error('Event needs artist, YYYY-MM-DD date, city, state, venue and HTTPS source URL.');
      const key=scoutKey_({artist:name,date:date,city:city,venue:venue}),i=index[key],
        old=i?(rows[i-1]||[]):[];
      const next=[key,name,date,city,state,venue,'US',url,scoutText_(e.price),
        scoutText_(e.eventStatus)||'Scheduled',scoutText_(e.source)||'Public listing',
        scoutText_(e.checkedOn)||Utilities.formatDate(new Date(),'America/Los_Angeles','yyyy-MM-dd'),
        old[12]||e.savedStatus||'Not saved','',
        scoutText_(e.driveHours),scoutText_(e.people),scoutText_(e.notes)];
      if(!i){next[13]='New';sh.appendRow(next);index[key]=sh.getLastRow();added++}
      else{
        const diff=[4,5,7,8,9,10,14].some(k=>scoutText_(old[k])!==scoutText_(next[k]));
        next[13]=diff?'Changed':'Unchanged';
        sh.getRange(i,1,1,next.length).setValues([next]);
        diff?changed++:unchanged++;
      }
    });
    scoutLog_('Store concerts','',added,changed,unchanged+' unchanged');
    return {summary:{new:added,changed:changed,unchanged:unchanged},shows:scoutLibrary_().shows};
  }finally{lock.releaseLock()}
}
function scoutSearch_(artist){
  const name=scoutText_(artist),key=PropertiesService.getScriptProperties().getProperty('TICKETMASTER_KEY');
  if(!name)throw Error('Choose an artist.');
  if(!key)throw Error('No provider API key yet. Open public search and store manually verified dates.');
  const now=new Date(),end=new Date(now);end.setMonth(end.getMonth()+12);
  const day=x=>Utilities.formatDate(x,'UTC','yyyy-MM-dd');
  const events=[];
  for(let page=0;page<4;page++){
    const params={apikey:key,keyword:name,countryCode:'US',classificationName:'music',
      startDateTime:day(now)+'T00:00:00Z',endDateTime:day(end)+'T23:59:59Z',
      size:100,page:page,sort:'date,asc'};
    const query=Object.keys(params).map(k=>encodeURIComponent(k)+'='+encodeURIComponent(params[k])).join('&');
    const res=UrlFetchApp.fetch('https://app.ticketmaster.com/discovery/v2/events.json?'+query,{muteHttpExceptions:true});
    if(res.getResponseCode()!==200)throw Error('Concert provider error '+res.getResponseCode()+'. Stored records unchanged.');
    const body=JSON.parse(res.getContentText()),found=(body._embedded&&body._embedded.events)||[];
    found.forEach(e=>{
      const attractions=(e._embedded&&e._embedded.attractions)||[];
      const isMatch=attractions.some(a=>scoutLow_(a.name)===scoutLow_(name))||
        scoutLow_(e.name).split(/[—–:-]/).some(part=>scoutLow_(part)===scoutLow_(name));
      if(!isMatch)return;
      const v=((e._embedded&&e._embedded.venues)||[])[0]||{};
      const city=v.city&&v.city.name||'',state=v.state&&v.state.stateCode||'',
        date=e.dates&&e.dates.start&&e.dates.start.localDate||'';
      if(!city||!/^[A-Z]{2}$/.test(state)||!date||!e.url)return;
      const price=e.priceRanges&&e.priceRanges[0]&&e.priceRanges[0].min;
      events.push({artist:name,date:date,city:city,state:state,venue:v.name||'Venue TBA',
        country:'US',url:e.url,price:price==null?'':'$'+price,
        eventStatus:e.dates&&e.dates.status&&e.dates.status.code||'Scheduled',
        source:'Ticketmaster',checkedOn:day(now),savedStatus:'Not saved'});
    });
    if(found.length<100)break;
  }
  scoutLog_('Live search',name,events.length,0,'Candidates; not automatically stored');
  return {events:events,message:'Found '+events.length+' candidate shows for '+name+'. Review before storing.'};
}
function scoutRefresh_(artist){
  const result=scoutSearch_(artist),saved=scoutStore_(result.events);
  return {shows:saved.shows,summary:saved.summary,
    message:'Refresh complete: '+saved.summary.new+' new; '+saved.summary.changed+
      ' changed. Unreturned concerts were not deleted or marked canceled.'};
}
function scoutLog_(action,artist,n,changed,notes){
  scoutSheet_('SyncLog').appendRow([
    Utilities.formatDate(new Date(),'America/Los_Angeles','yyyy-MM-dd HH:mm:ss'),
    action,artist||'',n||0,changed||0,notes||'']);
}
function weeklyRefresh(){
  if(!PropertiesService.getScriptProperties().getProperty('TICKETMASTER_KEY'))
    throw Error('Provider key required for weekly automatic scanning.');
  const artists=scoutLibrary_().artists.map(a=>a.name).slice(0,100);
  artists.forEach(name=>{
    try{scoutRefresh_(name);Utilities.sleep(1200)}
    catch(e){scoutLog_('Refresh error',name,0,0,String(e.message||e))}
  });
}
function installWeeklyTrigger(){
  if(!PropertiesService.getScriptProperties().getProperty('TICKETMASTER_KEY'))
    throw Error('Add provider key before scheduling weekly scans.');
  ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='weeklyRefresh')
    .forEach(t=>ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('weeklyRefresh').timeBased().everyWeeks(1)
    .onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(8).create();
  return 'Weekly Sunday refresh installed. Set script timezone to America/Los_Angeles.';
}