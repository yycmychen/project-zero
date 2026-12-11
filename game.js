'use strict';
const $=s=>document.querySelector(s), D=ZeroGuide.districts,S=ZeroSound,E=ZeroEncounters;
let en=false,mute=true,r=null,page='home',last=Date.now(),worker,notice='',demo=0;
try{en=localStorage.pz4lang==='en';mute=localStorage.pz4sound!=='on'}catch{}
const t=(a,b)=>en?b:a,L=x=>Array.isArray(x)?x[+en]:x,esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),pick=a=>a[Math.floor(Math.random()*a.length)],shuffle=a=>{for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const btn=(id,txt,c='',off=false)=>'<button data-a="'+id+'" class="'+c+'" '+(off?'disabled':'')+'>'+txt+'</button>',go=(id,txt)=>btn(id,txt+'　→','primary'),tag=x=>'<div class="tag">'+x+'</div>',guide=(x,img='zero')=>'<div class="guide"><img alt="" src="assets/face-'+img+'.webp"><div>'+x+'</div></div>',tile=(x,n='',c='')=>'<div class="tile '+c+'"><small>'+n+'</small>'+x+'</div>',row=x=>'<div class="row board">'+x+'</div>',art=(img,name)=>'<aside class="art"><img alt="" src="assets/'+img+'.webp"><b>'+name+'</b></aside>',split=(body,img,name)=>'<div class="split"><section class="panel">'+body+'</section>'+art(img,name)+'</div>',panel=x=>'<section class="panel">'+x+'</section>';
const names=()=>[t('新手','Rookie'),t('普通','Standard'),t('挑戰','Challenge')],next=()=>t('繼續','Continue'),end=()=>t('查看成績','Show result'),clear=()=>t('下一位玩家','Next player');
function wipe(all=false){let ok=true;for(const k of ['localStorage','sessionStorage'])try{let s=window[k];for(let key of Object.keys(s))if(/^(pz20:|zero-rift:|zero-academy:|zero-booth-|pz4run)/.test(key)||all&&/^pz4/.test(key))s.removeItem(key)}catch{ok=false}return ok}
function stop(){worker?.terminate();worker=null}
function reset(all=false){stop();r=null;demo=0;notice='';$('dialog').close();$('dialog').innerHTML='';let ok=!all||wipe(true);if(all){en=false;mute=true;notice=ok?'已清除本網站的 ZERO 遊戲資料。 / Game data cleared.':''}if(!ok)notice=t('瀏覽器限制儲存存取，無法確認舊資料已清除。','Storage blocked. Old data removal could not be verified.');last=Date.now();show('home')}
function show(p){page=p;draw();scrollTo(0,0);$('main').focus({preventScroll:true})}
function sky(img,music){$('#sky').style.backgroundImage='url(assets/'+img+'.webp)';S.scene(music)}
function burst(){for(let i=0;i<24;i++){let a=document.createElement('i');a.className='spark';a.style.setProperty('--x',(Math.random()-.5)*500+'px');a.style.setProperty('--y',(Math.random()-.5)*400+'px');document.body.append(a);setTimeout(()=>a.remove(),700)}}
function home(){sky('night-harbor-44','home');return '<div class="hero crisis-hero">'+tag(t('夜港・緊急通訊','NIGHT HARBOR · EMERGENCY CALL'))+'<h1>PROJECT<br><span>ZERO</span></h1><h2>'+t('AI 城市危機','AI City Crisis')+'</h2><p>'+t('找回訊號、清點救援物資、引導維修車，修好程式，讓夜港重新亮起！','Find the signal, count emergency supplies, guide the repair van and bring the city back online.')+'</p><nav>'+go('prologue',t('開始冒險','Play'))+btn('info',t('玩法與計分','How to play'))+'</nav><nav><a href="#lab" data-shortcut>'+t('直達重啟控制室','Restart control room')+'</a>　<a href="academy.html">'+t('算法道場 · 自由練習（不計分）','Algorithm academy · Unscored practice')+'</a></nav><footer>'+t('10 分鐘　／　7 關主線　／　可選 Python 挑戰','10 minutes　 /　 7 missions　 /　 Optional Python')+'</footer><p class="warn">'+notice+'</p></div>'+btn('erase',t('工作人員 · 清除遊戲資料','Staff · Clear game data'),'small')+'　<a class="muted" href="rules.html" target="_blank" rel="noopener">'+t('列印攤位指引','Booth guide · Chinese')+'</a>'}
function levels(){sky('night-harbor-44','map');return panel(tag(t('ZERO 已連線','ZERO CONNECTED'))+'<h2>'+t('你想怎樣開始？','Choose your starting point')+'</h2>'+t('第一次接觸 ICT？選新手。三種起點的最高分都是 1,000。','New to ICT? Try Rookie. All routes can earn 1,000 points. ')+'<div class="cards">'+names().map((n,i)=>btn('level'+i,tag(['ROOKIE','SKILLED','EXPERT'][i])+'<h2>'+n+'</h2><span>'+[t('零基礎。先跟着亮格操作，逐步學習搜尋。','No experience needed. Follow highlighted steps.'),t('懂基本邏輯。自行預測測試結果。','Predict a test result yourself.'),t('有 ICT 基礎。使用對分檢索，再修正雙條件的 Python。','Use binary search and repair a two-condition program.')][i]+'</span>')).join('')+'</div>'+t('示範後才開始計時。答錯可以再試，已取得的分數會保留。','The clock starts after the demo. Retry mistakes and keep earned points.'))}
function tutorial(){return split(tag('ZERO　 /　 '+t('不計時示範','Untimed demo'))+'<h2>'+t('找出訊號 12','Find signal 12')+'</h2>'+guide([t('從最左邊開始。按亮起的 6。','Start on the left. Tap the highlighted 6.'),t('6 不是 12。現在按下一格。','6 is not 12. Tap the next card.'),t('找到了！你剛才由左至右逐格搜尋。','Found it! You searched one card at a time from the left.')][demo])+row([6,12,18].map((n,i)=>btn('demo'+i,n,'tile '+(i===demo?'lit':''),demo===2||i<demo)).join(''))+'<p class="warn">'+notice+'</p>'+go('start',demo===2?t('開始十分鐘任務','Start ten-minute mission'):t('略過示範，開始計時','Skip demo and start timer')),'face-zero','ZERO　 /　 '+t('你的 AI 拍檔','Your AI partner'))}
function info(){return panel(tag('FIELD MANUAL')+'<h2>'+t('十分鐘拯救夜港','Save Night Harbor in ten minutes')+'</h2><p>'+t('找訊號、選電池、清點物資、核對撤離記錄、引導維修車，最後測試程式並重啟。','Find the signal, choose a battery, count supplies, check dispatch records, guide the rover and repair the restart program.')+'</p><p>'+t('七項主線任務合共 800 分。用提示或答錯後完成該步，可得七成。試跑可重複，不扣分。連續三步獨立完成可解鎖 OVERDRIVE。','Seven story missions are worth 800 points in total. A completed step earns 70% after help or an incorrect answer. Test runs are free. Clear three steps unaided to unlock OVERDRIVE.')+'</p><p>'+t('主線後可選 OVERDRIVE 和 Python，各加 100 分，共用十分鐘。時間到自動結算。請讓工作人員登記，再按下一位玩家。','After the story, optional OVERDRIVE and Python each add 100 within the same ten minutes. Show the final score to staff before changing players.')+'</p>'+guide(t('ZERO 會陪你完成任務。重啟控制台會執行畫面上的 Python。','ZERO guides the mission. The restart console runs the Python you see.'))+go('levels',t('選擇起點','Choose a level')))}
function start(){
  Object.assign(r,{until:Date.now()+roundMs, seed:Math.random(), scores:freshScores(), combo:0, best:0, od:0, py:0, log:[]});
  stage(chapter.signal,signalMission());
}
function stage(i,steps){Object.assign(r,{i,steps,j:0,help:false,wrong:false,done:false,units:0});notice='';show('play')}
const q=(stage,title,rule,board,opts,answer,hint,why)=>({stage,title,rule,board,options:opts.map(([key,text])=>({key:String(key),text})),answer:String(answer),hint,why});
function od(){let n=pick([15,31,63,127]),k=Math.log2(n+1);let a=q(['二分搜尋 · 最壞情況','Binary search · Worst case'],['已排序的 '+n+' 格，目標不存在。最多檢查幾格？','Target absent in '+n+' sorted slots. At most how many probes?'],['每次檢查中間一格，排除該格及其中一半。','Probe the middle once. Discard it and one side.'],[],[k-1,k,k+1,n].map(x=>[x,x]),k,['逐次把剩餘格數減一再除二，直到零。','Subtract one, halve, repeat until zero.'],[Array.from({length:k+1},(_,i)=>(n+1)/2**i-1).join(' → '),Array.from({length:k+1},(_,i)=>(n+1)/2**i-1).join(' → ')]);let b=q(['Python 追蹤','Trace Python'],['函數回傳甚麼？','What is returned?'],['索引由 0 開始。留意迴圈何時停止。','Indices start at zero. Watch when the loop stops.'],[],[0,1,2,3].map(x=>[x,x]),2,['range(1, 4) 依次產生 1、2、3。','range(1, 4) yields 1, 2, 3.'],['索引 1 和 3 的值都大於 4，共兩次。','Values at indices 1 and 3 exceed 4. The count is two.']);b.code='def scan(a):\n    n = 0\n    for i in range(1, len(a)):\n        if a[i] > 4:\n            n += 1\n    return n\n\nscan([9, 6, 4, 8])';stage(chapter.overdrive,r.level===2?[a,b]:[b])}
function play(){
  if (r.i===chapter.test || r.i===chapter.repair) return labView();
  const {i,j,steps,done}=r, s=steps[j];
  const [labelZh,labelEn,background,img,scene]=narrative[i];
  const label=t(labelZh,labelEn), d=i===chapter.battery?D.energy:D.signal;
  sky(background,scene);
  let board=(s.board||[]).map(x=>tile(L(x.value),L(x.note)||'',x.state||'')).join(''),easy=r.level===0&&i===chapter.signal&&j===0;
return split(tag((i===chapter.overdrive?'OVERDRIVE':(i+1)+' / '+mainPoints.length)+'　 ·　 '+L(s.stage)+'　 '+(j+1)+' / '+steps.length)+'<h2>'+L(s.title)+'</h2><p>'+L(s.rule)+'</p>'+relay()+(s.arriving?guide(L(s.arriving)):'')+(board?row(board):'')+roverTrack(s.rover,done)+(s.code?'<details class="mission-code"><summary>'+t('查看 Python','View Python')+'</summary><pre>'+esc(s.code)+'</pre></details>':'')+(s.rover?'':row(s.options.map((o,k)=>btn('ans'+k,(o.note?'<small>'+L(o.note)+'</small>':'')+(done&&o.key===s.answer&&o.text==='?'?(steps[j+1]?.options[k]?.note===o.note&&steps[j+1].options[k].state==='scanned'?steps[j+1].options[k].text:s.revealed??s.title[0].match(/\d+/)?.[0]):L(o.text)),(s.inline?'tile ':'')+(o.state||'')+(o.key===s.answer?(done?' correct':easy?' lit':''):''),done||['discarded','scanned'].includes(o.state))).join('')))+(done&&r.unlocked?'<div class="unlock">⚡ OVERDRIVE　 /　 '+t('連續三步獨立完成！主線後可挑戰額外 100 分。','Three unaided steps! A 100-point challenge awaits after the story.')+'</div>':'')+(done?guide('<b class="good">✓ +'+r.gain+'　 '+(r.combo>1?'COMBO × '+r.combo:'')+'</b><br>'+L(s.why) ,i===chapter.battery?d.portrait:'zero')+go('next',s.rover&&r.j===steps.length-1?t('交收電池','Deliver the battery'):next()):((r.help||r.wrong)?guide((r.wrong?t('再試一次。','Try again. '):'')+L(s.retry||s.hint)):'')+btn('hint',t('提示 · 本步最多七成分','Hint · 70% credit this step'),'small',r.help||r.wrong)),img,label)}
function answer(k){if(r.done)return;let s=r.steps[r.j];if(s.options[k].key!==s.answer){r.wrong=true;r.combo=0;S.effect('hurt');draw();return}
credit()}
function credit(){
  const clean=!r.help&&!r.wrong, bonusStage=r.i===chapter.overdrive;
  r.combo=clean?r.combo+1:0;
  r.unlocked=r.best<3&&r.combo===3;
  r.best=Math.max(r.best,r.combo);
  const previous=bonusStage?r.od:r.scores[r.i];
  r.units+=clean?10:7;
  const max=bonusStage?100:mainPoints[r.i];
  const scored=Math.round(max*r.units/(10*r.steps.length));
  if(bonusStage)r.od=scored;
  else r.scores[r.i]=scored;
  r.gain=scored-previous;
  r.done=true;
  if(r.unlocked&&!r.preview)S.scene('rescue');
  if(r.j===r.steps.length-1){
    r.log.push(missionConcept(r.i));
    if(r.i===chapter.repair)r.won=true;
    if(bonusStage)r.odDone=true;
  }
  S.effect(r.unlocked?'unlock':'hit');
  burst();
  draw();
  $('[data-a=next]').focus();
}
function advance(){
  if(++r.j<r.steps.length){
    r.help=r.done=r.wrong=false;
    if(r.i===chapter.repair){r.lab.observed={};r.lab.message=null}
    show('play');
    return;
  }
  const nextMission={
    [chapter.signal]:batteryMission,
    [chapter.battery]:()=>show('dispatchChoice'),
    [chapter.inventory]:dispatchMission,
    [chapter.dispatch]:routeMission,
    [chapter.route]:beginDiagnostics,
    [chapter.test]:beginRepair
  }[r.i];
  if(nextMission)nextMission();
  else if(r.preview)finish(['','']);
  else show('bonus');
}
function ending(){return r.won?t('夜港重啟成功','Night Harbor restored'):t('任務未完成','Partial mission')}
function bonus(){sky('victory','win');return panel(cityEpilogue()+'<h3>'+t('救援完成','Rescue complete')+'</h3><p>'+t('主線完成！剩餘時間可以挑戰兩項加分，或立即結算。','Story complete! Use the remaining time for either or both bonuses, or finish now.')+'</p><div class="cards">'+btn('od',tag('OVERDRIVE　 +100')+(r.odDone?'✓ '+r.od:r.best>=3?t('已解鎖！程式追蹤','Unlocked! Code tracing'):t('未解鎖 · 需連續三步獨立答對','Locked · Need three unaided steps in a row')), '',r.best<3||r.odDone)+btn('python',tag('PYTHON　 +100')+(r.py?'✓ 100':t('修復搜尋程式 · 可選輔助','Repair a search function · Optional scaffolding')),'',!!r.py)+'</div>'+go('finish',end()))}

const templates=['def locate(items, target):\n    for i in range(len(items)):\n        if items[i] == target:\n            return ___\n    return ___','def locate(items, target):\n    for i in range(len(items)):\n        if items[i] != target:\n            return i\n    return 0',D.signal.starter];
function python(){sky('district-4','memory');return panel(tag('PYTHON　 /　 +100')+'<h2>'+t('找回第一個訊號','Locate the first signal')+'</h2><p>'+L(D.signal.python)+'　 locate([4, 9, 9], 9) → 1</p>'+(!r.codeMode?'<div class="cards">'+[t('填空 · 補上兩個回傳值','Fill two return values'),t('除錯 · 修正兩個錯誤','Debug two mistakes'),t('自行編寫函數','Write the function')].map((x,i)=>btn('code'+i,x)).join('')+'</div>':(r.codeMode===1?guide(t('把兩個 ___ 換成合適的值。i 是目前位置，找不到時用負一。','Replace both blanks. i is the current position. Use minus one if missing.')):'')+'<textarea aria-label="Python" autocomplete="off" spellcheck="false">'+esc(r.code)+'</textarea><div role="status">'+esc(L(r.report||''))+'</div><nav>'+btn('run',worker?'…':t('執行 5 項測試','Run 5 tests'),'primary',!!worker)+btn('template',t('重選範本（清除程式）','Change template (clears code)'))+'</nav>')+'<nav>'+btn('back',t('返回加分選單','Back to bonuses'))+btn('finish',end())+'</nav>')}
function run(){if(worker)return;let url=URL.createObjectURL(new Blob([window.ZeroPythonWorker],{type:'text/javascript'})),w;try{w=worker=new Worker(url)}catch{r.report=['無法啟動 Python，請檢查瀏覽器設定。','Python blocked by browser settings.'];draw();return}finally{URL.revokeObjectURL(url)}
let finish=data=>{if(worker!==w)return;stop();if(expired())return;let cases=data.cases||[],n=cases.filter(x=>x.ok).length,idx=cases.findIndex(x=>!x.ok);if(n===5){r.py=100;S.effect('victory');burst();show('bonus');return}
let msg=data.error||'';if(idx>=0){let c=D.signal.cases[idx];msg='locate('+JSON.stringify(c[0])+', '+c[1]+') → '+(cases[idx].actual||cases[idx].error)+'　≠　'+c[2]}r.report=[0,1].map(i=>n+' / 5　'+(Array.isArray(msg)?msg[i]:msg));draw()};
w.onmessage=e=>finish(e.data);w.onerror=()=>finish({error:['執行失敗','Execution failed']});setTimeout(()=>finish({error:['執行過久，請檢查迴圈。','Timeout. Check loops.']}),4200);w.postMessage({program:r.code,fn:'locate',cases:D.signal.cases});draw()}
const total=()=>r.scores.reduce((a,b)=>a+b,0)+r.od+r.py;
function finish(reason){stop();$('dialog').close();r.reason=reason;r.time=new Date().toLocaleTimeString('en-GB');r.until=0;r.code='';r.report='';last=Date.now();S.effect('victory');show('result')}
function result(){if(r.preview)return panel(tag("PLAYTEST　 /　 "+t("練習，不登記","Practice only"))+"<h2>"+ending()+"</h2><p>"+t("用 19、20、21 檢查輸出。20 也要通過，所以要用 >=。","Test with 19, 20 and 21. Power 20 also qualifies, so use >=.")+"</p><nav>"+go("preview",t("再試一次","Try again"))+btn("reset",t("返回首頁","Home"))+"</nav>");sky(r.won?'victory':'night-harbor-44',r.won?'win':'map');return panel(tag('MISSION REPORT　 /　 '+r.time+'　 /　 '+names()[r.level])+'<h2>'+ending()+'　'+L(r.reason)+'</h2>'+runSummary()+'<div class="row"><strong class="score">'+total()+'</strong> / 1,000　 '+t('百分制參考','Equivalent')+' '+(total()/10).toFixed(1)+' / 100</div>'+row([...r.scores,r.od,r.py].map((x,i)=>tile(x,[t('搜尋','Search'),t('電池','Battery'),t('物資','Supplies'),t('驗證','Validation'),t('追蹤','Trace'),t('測試','Tests'),t('除錯','Debug'),'OD','Python'][i])).join(''))+'<p>'+t('最高連擊','Best combo')+' × '+r.best+'　 ·　 '+t('已完成','Completed')+' '+r.log.map(L).join(' / ')+'</p>'+guide(t('請先讓工作人員登記。分數不會自動上傳。換人後無法復原。','Show staff your score first. No automatic upload. Changing players clears this run.'))+go('reset',clear())+(r.won?'<p class="muted">'+t('逐格搜尋時每次比較一個項目。找最大值時，每次保留較大的數。','Check one item at a time. To find the maximum, retain the higher value after each comparison.')+' '+t('用剛好等於界線的輸入，可找出 > 與 >= 的分別。','A boundary input can expose the difference between > and >=.')+'</p>':'')+'<footer>'+t('閒置兩分鐘後自動清除。','Clears after two minutes of inactivity.')+'</footer>')}
function expired(){if(r?.until&&Date.now()>=r.until){finish(['時間到','Time up']);return true}return false}
function tick(){if(expired())return;let clock=$('time');if(clock&&r?.until){let n=Math.max(0,Math.ceil((r.until-Date.now())/1000));clock.textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');clock.className=n<=30?'warn':''}
let left=120-Math.floor((Date.now()-last)/1000);$('#idle').textContent='';if(page!=='home'||$('dialog').open){if(left<=0){if(r?.until)finish(['閒置結算','Idle timeout']);else reset();return}if(left<=20)$('#idle').textContent=t('閒置倒數，按鍵或點擊以繼續。','Tap or press a key to stay. Idle timeout in ')+left+' s'}}
function draw(){document.documentElement.lang=en?'en':'zh-Hant';S.prefs({mute});$('header').innerHTML='<strong>◈　ZERO　 /　4.4</strong>'+(r?.until?'<time></time>':'')+btn('lang',en?'繁中':'EN')+btn('sound',mute?t('音效關','Sound off'):t('音效開','Sound on'))+(page==='home'||page==='result'?'':btn('exit',r?.until?t('提早結算','End run'):t('首頁','Home')));
let body=({home,prologue,preview,levels,info,tutorial,dispatchChoice,play,bonus,python,result})[page]();$('main').innerHTML=(r?.until?'<div class="bar">'+tag(r.preview?t('練習 · 不登記','PRACTICE ONLY'):'COMBO × '+r.combo)+'<b>'+total()+' PTS</b><progress aria-label="Story" value="'+Math.min(mainPoints.length,r.log.length)+'" max="'+mainPoints.length+'"></progress>'+cityStatus()+'</div>':'')+body;tick()}
function ask(erase){$('dialog').innerHTML='<h3>'+(erase?t('清除此瀏覽器內的 ZERO 遊戲資料和設定？','Clear ZERO data and settings in this browser?'):t('現在結算？未完成的步驟不計分。','Finish now? Unfinished steps earn no points.'))+'</h3><nav>'+btn('cancel',t('取消','Cancel'))+btn(erase?'wipe':'finish',t('確認','Confirm'),'primary')+'</nav>';$('dialog').showModal()}
document.addEventListener('input',e=>{if(e.target.matches('textarea'))r.code=e.target.value});
for(let ev of ['pointerdown','keydown','input','wheel'])document.addEventListener(ev,()=>{last=Date.now()},{passive:true});
document.addEventListener('keydown',e=>{if(e.target.matches('textarea')&&e.key==='Tab'&&!e.shiftKey&&!e.ctrlKey){e.preventDefault();let a=e.target;a.setRangeText('    ',a.selectionStart,a.selectionEnd,'end');r.code=a.value}});
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b||expired())return;let a=b.dataset.a;S.init();
if(a==='lang'||a==='sound'){if(a==='lang')en=!en;else mute=!mute;try{localStorage.pz4lang=en?'en':'zh';localStorage.pz4sound=mute?'off':'on'}catch{}draw();return}
if(a.startsWith('level')&&a!=='levels'){r={level:+a.at(-1)};demo=0;notice='';show('tutorial');return}
if(a.startsWith('demo')){if(+a.at(-1)===demo){demo++;notice='';S.effect('hit')}else notice=t('跟着亮格試一次。','Try the highlighted tile.');draw();return}
if(a.startsWith('ans'))return answer(+a.slice(3));
if(page==='dispatchChoice'&&a.startsWith('aid-')&&responses[a.slice(4)]){
  r.destination=a.slice(4);
  S.effect('comms');
  return inventoryMission();
}
if(a.startsWith('drive')&&page==='play'&&r.i===chapter.route){
  const position=Number(a.slice(5));
  const index=r.steps[r.j].options.findIndex(option=>Number(option.key)===position);
  if(index>=0)return answer(index);
  r.wrong=true;
  r.combo=0;
  S.effect('hurt');
  draw();
  $('[data-a="'+a+'"]')?.focus({preventScroll:true});
  return;
}
if(a.startsWith('code')){r.codeMode=+a.at(-1)+1;r.code=templates[r.codeMode-1];r.report='';draw();return}
if(a==="preview"){r=null;show("preview");return}if(a.startsWith("try"))return tryLab(+a.at(-1));if(/^(check[0-2]|fault[0-2]|expect[01]|op[01]|retest|restart)$/.test(a))return labAction(a);switch(a){case 'prologue':case 'levels':case 'info':case 'python':show(a);break;case 'start':start();break;case 'hint':r.help=true;r.combo=0;draw();break;case 'next':advance();break;case 'od':S.effect('boss');od();break;case 'template':stop();r.codeMode=0;r.code=r.report='';draw();break;case 'run':run();break;case 'back':stop();show('bonus');break;case 'finish':finish(['','']);break;case 'exit':r?.until?ask(false):reset();break;case 'erase':ask(true);break;case 'cancel':$('dialog').close();break;case 'wipe':reset(true);break;case 'reset':reset()}})
document.addEventListener('click',e=>{if(e.target.closest('[data-shortcut]')){e.preventDefault();show('preview')}});window.addEventListener('pageshow',e=>{if(e.persisted)reset()});document.addEventListener('visibilitychange',tick);setInterval(tick,300);reset();if(location.hash==="#lab")show("preview");window.addEventListener("hashchange",()=>{if(location.hash==="#lab"&&!r?.until)show("preview")});


