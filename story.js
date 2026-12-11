'use strict';

const responses = {
  clinic: {
    place:['港灣診所','Harbor Clinic'], short:['診所','clinic'], speaker:['美娜・診所','Mina · Clinic'],
    img:'ember', code:'M', route:'east', closing:[
      '備援電池接上了，診所走廊終於亮起。剛才在等的人，都進來了。',
      'Backup power is connected. The clinic lights are on, and everyone waiting outside is in.'
    ]
  },
  shelter: {
    place:['海旁避難站','Waterfront Shelter'], short:['避難站','shelter'], speaker:['阿舟・避難站','Jo · Shelter'],
    img:'pulse', code:'J', route:'west', closing:[
      '門口的燈亮了。海旁的人看見入口，已經跟着指示進來了。',
      'The entrance lights are on. People on the waterfront can see where to go and are coming in.'
    ]
  }
};

const landmarks = [
  ['訊號塔','Signal tower'],
  ['電池站','Battery station'],
  ['物資庫','Supply depot'],
  ['撤離登記台','Dispatch desk'],
  ['維修車','Repair van'],
  ['重啟控制室','Control room'],
  ['夜港電網','City grid']
];

function destination(){
  return responses[r.destination];
}

function prologue(){
  sky('night-harbor-44','home');
  return '<div class="opening"><section class="panel opening-copy">'+tag(t('夜港時間 20:40','NIGHT HARBOR · 20:40'))+
    '<h2>'+t('整座城市突然停電','Night Harbor goes dark')+'</h2>'+
    '<div class="transmission opening-radio"><span class="signal-bars" aria-hidden="true">▂▄▆</span><div><b>ZERO</b><p>'+
    t('我收到診所和避難站的求助。街燈都熄了，維修車也失去路線。','The clinic and shelter are calling for help. The streetlights went out, and the repair van lost its route.')+
    '</p></div></div><p>'+t('你接手今晚的救援。先找回訊號，我會從控制室一步一步帶你。','You are on rescue duty. Recover the signal first, and I will guide you from the control room.')+
    '</p><nav>'+go('levels',t('接下任務','Take the call'))+btn('reset',t('返回首頁','Home'),'small')+'</nav></section></div>';
}

function dispatchChoice(){
  sky('night-harbor-44','rescue');
  const card = (id, line) => {
    const option=responses[id];
    return btn('aid-'+id,'<img src="assets/face-'+option.img+'.webp" alt=""><strong>'+
      L(option.place)+'</strong><span>'+line+'</span>','aid-card');
  };
  return '<section class="panel junction"><h2>'+t('維修車先去哪裏？','Where should the repair van go first?')+'</h2>'+
    '<p>'+t('電池找到了。兩邊都正用緊急電源，請選一處先送去備援電池。','The battery is ready. Both sites are on emergency power. Choose where to deliver it first.')+
    '</p><div class="aid-options">'+card('clinic',t('「有人在門外等候。請送電池來，讓走廊重新亮起。」','“People are waiting outside. Bring power back to the corridor.”'))+
    card('shelter',t('「海旁一片漆黑。請送電池來，讓大家看見避難站入口。」','“The waterfront is dark. Bring power back to the shelter entrance.”'))+
    '</div><p class="muted">'+t('兩條路線的任務數和分數相同。','Both routes offer the same missions and points.')+'</p></section>';
}

function relay(){
  if(r.preview || r.i>=chapter.overdrive)return '';
  const target=destination();
  const lines = [
    ['ZERO','zero',t('通訊斷了。逐格找出指定訊號，讓維修車重新收到指令。','Comms are down. Find the signal so the van can receive instructions.'),
      t('訊號接通。ZERO 已找到維修車的位置。','Signal restored. ZERO has located the van.')],
    [t('火種・電池站','Ember · Battery station'),'ember',t('維修車只能帶一枚主電池。挑出讀數最高的一枚。','The van can carry one main battery. Find the one with the highest reading.'),
      t('主電池已裝車。兩個地點正等我們回覆。','The main battery is loaded. Two sites are awaiting our reply.')],
    ['ZERO','zero',target?t('先為'+L(target.place)+'清點備援電池，達標才裝車。','Check spare batteries for '+L(target.place)+'. Load the ones that pass.'):'',
      t('物資清單已送到登記台。','The manifest is on its way to dispatch.')],
    [target?L(target.speaker):'ZERO',target?.img||'zero',t('停電令部分撤離記錄輸入有誤。先核對編號和人數。','The outage corrupted some evacuation entries. Check IDs and group sizes.'),
      t('撤離名單已確認。司機收到新的路線。','The evacuation list is verified. The driver has a route.')],
    [t('阿岑・維修車','Sam · Repair van'),'rivet',target?t('我要去'+L(target.place)+'。每次告訴我下一格，我就照指令行駛。','I’m heading to '+L(target.place)+'. Give me the next position at each step.'):'',
      target?t('維修車已到'+L(target.place)+'，備援電池已送達。','The van reached '+L(target.place)+' and delivered backup power.'):''],
    ['ZERO','zero',t('明明電量達標，程式卻叫我等待。幫我試三個讀數。','The power is high enough, but the program says to wait. Check three readings.'),
      t('故障已定位。剛好 20 的讀數被錯誤拒絕。','Fault found. The program rejected the reading at exactly 20.')],
    ['ZERO','zero',t('電池已接上。改好程式，測試通過後由你重啟。','The batteries are connected. Fix the program, verify it, then restart the city.'),
      t('重啟指令已送出。夜港電網重新接通。','Restart command sent. Night Harbor is back online.')]
  ];
  const [speaker,portrait,opening,closing]=lines[r.i];
  const finished=r.done&&r.j===r.steps.length-1;
  if(r.j!==0&&!finished)return '';
  return '<div class="transmission '+(finished?'relay-restored':'')+'"><img src="assets/face-'+portrait+'.webp" alt=""><div><b>'+
    (finished?t('✓ 通訊更新','✓ Status update'):speaker)+'</b><p>'+(finished?closing:opening)+'</p></div></div>';
}

function cityStatus(){
  if(r.preview)return '';
  const chaptersComplete=Math.min(landmarks.length,r.log.length);
  return '<details class="city-status"><summary>'+t('夜港救援進度','Night Harbor status')+' · '+chaptersComplete+' / '+landmarks.length+'</summary>'+
    '<ol>'+landmarks.map((node,index)=>{
      const state=index<chaptersComplete?'saved':index===r.i?'ongoing':'pending';
      const caption=index<chaptersComplete?t('已完成','Complete'):index===r.i?t('進行中','In progress'):t('待處理','Pending');
      return '<li class="'+state+'"><span>'+L(node)+'</span><small>'+caption+'</small></li>';
    }).join('')+'</ol></details>';
}

function cityEpilogue(){
  const route=destination();
  if(r.preview)return '';
  if(!r.won){
    const progress=Math.min(landmarks.length,r.log.length);
    const body=progress?t('已完成 '+progress+' 項任務。救援隊會接手餘下工作。','You cleared '+progress+' missions. The rescue teams will take it from here.'):
      t('ZERO 已把警報轉交救援隊，夜港仍在等待重啟。','ZERO forwarded the alert to the rescue teams. The city is still awaiting restart.');
    return '<p class="report-note">'+body+'</p>';
  }
  return '<section class="city-ending">'+tag(t('夜港・重啟後','NIGHT HARBOR · POWER RESTORED'))+
    '<h2>'+t('街燈逐盞亮起','The streetlights come back')+'</h2>'+
    (route?'<div class="transmission"><img src="assets/face-'+route.img+'.webp" alt=""><div><b>'+L(route.speaker)+
      '</b><p>'+L(route.closing)+'</p></div></div>':'')+
    '<p>'+t('ZERO：「你找出了故障，夜港的救援網絡又運作了。」','ZERO: “You found the fault. The city’s rescue network is back.”')+'</p></section>';
}


function runSummary(){
  const target=destination();
  if(!r.won)return cityEpilogue();
  if(!target)return '';
  return '<p class="report-note">'+t('救援報告：備援電池已送到','Rescue report: backup power delivered to ')+L(target.place)+(en?'.':'。')+'</p>';
}

