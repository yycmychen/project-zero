'use strict';

function signalMission() {
  const expert = r.level===2;
  const values = shuffle([6,14,25,31,44]);
  const targetIndex = pick([2,3]);
  const target = values[targetIndex];
  if (expert) return E.encounter('signal','boss',r.seed);
  return values.slice(0,targetIndex+1).map((value,index)=>{
    const done = index===targetIndex;
    const step = q(
      [`逐格搜尋 · 已比較 ${index} 次`,`Linear search · ${index} checks`],
      [`找出訊號 ${target}`,`Find signal ${target}`],
      ['由左至右，每次打開一格。','Open one card at a time from the left.'],
      [],values.map((n,i)=>[i,i<index?n:'?']),index,
      [`請按第 ${index+1} 格。`,`Open card ${index+1}.`],
      done ? [`第 ${index+1} 格找到了。共比較 ${index+1} 次。`,`Found in card ${index+1}. ${index+1} checks in total.`] :
        [`${value} 不是目標。下一次向右一格。`,`${value} is not the target. Move one card right.`]
    );
    step.inline = true;
    step.revealed = value;
    step.options.forEach((option,i)=>{
      option.note = [`第 ${i+1} 格`,`Card ${i+1}`];
      if(i<index) option.state='scanned';
    });
    return step;
  });
}

function batteryMission() {
  r.id = 'energy';
  const values = shuffle([24,36,48,62]);
  let best = values[0];
  const steps = values.slice(1).map((value,index)=>{
    const previous = best;
    best = Math.max(best,value);
    return q(['尋找最大值','Find the maximum'],
      ['哪枚電池的讀數較大？','Which battery has the higher reading?'],
      ['比較兩個數字，保留較大的。','Compare the two readings. Keep the larger one.'],
      [{value:previous,note:['目前最大','Best so far']},{value,note:['新讀數','New reading']}],
      [[previous,[`保留 ${previous}`,`Keep ${previous}`]],[value,[`改為 ${value}`,`Switch to ${value}`]]],best,
      [`兩個數字之中，${best} 較大。`,`${best} is the larger reading.`],
      index===2 ? [`已比較全部電池。最高讀數是 ${best}，送往控制室。`,`All batteries checked. Send the strongest one (${best}) to the control room.`] :
      [`目前最大值是 ${best}。下一步讀取另一枚電池。`,`The highest so far is ${best}. Read another battery next.`]);
  });
  stage(chapter.battery,steps);
}

function searchConcept(){
  return r.level===2 ? ['對分檢索（選修 C）','Binary search (Elective C)'] : ['列表搜尋','List search'];
}


// Each step carries the state produced by the preceding successful action.
const chapter = Object.freeze({signal:0,battery:1,inventory:2,dispatch:3,route:4,test:5,repair:6,overdrive:7});
const mainPoints = [100,100,125,125,100,125,125];
const roundMs = 10 * 60 * 1000;
const narrative = {
  0:['情報中心','Signal tower','district-0','enemy-echo','signal'],
  1:['能源基地','Energy station','district-1','enemy-spider','energy'],
  2:['救援物資庫','Supply depot','district-2','enemy-wyrm','cargo'],
  3:['撤離登記台','Dispatch desk','district-3','face-pulse','rail'],
  4:['維修車控制站','Repair rover control','district-4','face-ink','memory'],
  7:['OVERDRIVE','OVERDRIVE','overdrive','overdrive','boss']
};
const freshScores = ()=>mainPoints.map(()=>0);

function missionConcept(index) {
  return index===chapter.signal ? searchConcept() : [
    null,['找最大值','Find maximum'],['循環與計數','Loops and counting'],
    ['資料驗證','Data validation'],['空運行與追蹤表','Dry run and trace table'],
    ['測試數據','Test data'],['條件除錯','Debug conditions'],['程式追蹤','Code tracing']
  ][index];
}

const actionText = (yes, no) => [[1,yes],[0,no]];

function inventoryMission() {
  const limit = pick([20,25,30]);
  const readings = shuffle([limit-4,limit,limit+5,limit-2,limit+1]);
  const steps = [];
  let count = 0;
  readings.forEach((reading,index)=>{
    const before = count;
    const valid = reading>=limit;
    count+=Number(valid);
    steps.push(q(['列表與計數','Lists and counting'],
      [`電池 ${index+1} 可以出庫嗎？`,`Can battery ${index+1} ship?`],
      [`讀數達到 ${limit} 或以上才出庫。每出庫一枚，總數加 1。`,`Ship readings of ${limit} or above. Add one per battery shipped.`],
      [{note:['目前讀數','Current reading'],value:reading,state:'active'},{note:['已出庫','Shipped so far'],value:before}],
      actionText(['出庫 · +1','Ship · +1'],['留在庫內','Keep in storage']),Number(valid),
      [`將 ${reading} 和 ${limit} 比較。剛好相等也可以出庫。`,`Compare ${reading} with ${limit}. Equality qualifies.`],
      [`${valid?'已出庫':'留在庫內'}。出庫總數現在是 ${count}。`,`${valid?'Shipped':'Held'}. The running count is ${count}.`]));
    steps.at(-1).board.unshift(...readings.map((value,i)=>({
      note:[`第 ${i+1} 枚`,`Battery ${i+1}`],value:i<=index?value:'—',state:i===index?'active':i<index?'scanned':''
    })));
  });
  const summary = q(['輸出總數','Output the total'],
    ['在清單上登記出庫總數','Record the number shipped'],
    [`數一數達 ${limit} 或以上的電池。`,`Count the readings at least ${limit}.`],
    readings.map((value,i)=>({value,note:[`電池 ${i+1}`,`Battery ${i+1}`],state:value>=limit?'active':''})),
    [1,2,3,4].map(n=>[n,n]),count,
    ['亮着的是已出庫的電池。','The lit batteries were shipped.'],
    [`共有 ${count} 枚達標。出庫清單已送出。`,`${count} qualified. The dispatch list is ready.`]);
  summary.code = `count = 0\nfor reading in readings:\n    if reading >= ${limit}:\n        count = count + 1\nprint(count)`;
  stage(chapter.inventory,[...steps,summary]);
}

function dispatchMission() {
  const min = 1, max = pick([4,5,6]), prefix = destination()?.code || 'R';
  const records = shuffle([[prefix+'1',min],[prefix+'2',max+1],['X3',2],[prefix+'4',max],[prefix+'5',0]]);
  const steps = records.map(([code,people],index)=>{
    const codeOK = code[0]===prefix;
    const rangeOK = people>=min&&people<=max;
    const pass = codeOK&&rangeOK;
    const step = q(['資料驗證','Data validation'],
      [`救援記錄 ${index+1} 可以放行嗎？`,`Can rescue record ${index+1} pass?`],
      [`編號要以 ${prefix} 開頭，人數要在 ${min} 至 ${max}。兩項都要符合。`,`ID must start with ${prefix} and party size must be ${min} to ${max}. Both are required.`],
      [{note:['救援編號','Rescue ID'],value:code},{note:['人數','People'],value:people}],
      actionText(['放行','Accept'],['退回修改','Send back']),Number(pass),
      [`先看第一個字母，再檢查人數是否在 ${min} 至 ${max}。`,`Check the first letter, then check the range ${min} to ${max}.`],
      pass ? ['兩項都合格。隊伍獲准撤離。','Both checks pass. The team can evacuate.'] :
      !codeOK ? [`編號 ${code} 須以 ${prefix} 開頭。記錄已退回。`,`${code} must begin with ${prefix}. The record is returned.`] :
      [`${people} 不在允許範圍。記錄已退回。`,`${people} is outside the permitted range. The record is returned.`]);
    if(r.level!==0)step.code = `code_ok = code[0] == "${prefix}"\nsize_ok = ${min} <= people <= ${max}\nif code_ok and size_ok:\n    print("ACCEPT")\nelse:\n    print("RETURN")`;
    return step;
  });
  stage(chapter.dispatch,steps);
}

function routeMission() {
  const direction=destination()?.route==='west'?-1:1;
  const moves=shuffle([1,2,-1,2,-2]).map(move=>move*direction);
  let position=5;
  const steps=moves.map((move,index)=>{
    const before=position;
    position+=move;
    const after=position;
    const possibilities=[after,after-1,after+1].sort((a,b)=>a-b);
    const step=q(['空運行 · 追蹤變量','Dry run · Trace a variable'],
      [`執行指令 ${index+1} 後，維修車在哪一格？`,`Where is the rover after command ${index+1}?`],
      ['正數向右，負數向左。每次把指令加到目前位置。','Positive goes right and negative goes left. Add each command to the position.'],
      [{note:['目前位置','Current position'],value:before},{note:['這次指令','This command'],value:move>0?'+'+move:move,state:'active'}],
      possibilities.map(n=>[n,n]),after,[`從 ${before} 出發，移動 ${move} 格。`,`Start at ${before} and move by ${move}.`],
      [`位置更新為 ${after}。`,`The position becomes ${after}.`]);
    step.rover={before,after,finish:5+moves.reduce((sum,n)=>sum+n,0),history:moves.slice(0,index+1).map((_,i)=>5+moves.slice(0,i+1).reduce((sum,n)=>sum+n,0))};
    step.code = `moves = [${moves.join(', ')}]\nposition = 5\nfor move in moves:\n    position = position + move\nprint(position)`;
    return step;
  });
  stage(chapter.route,steps);
}

function roverTrack(rover,done){
  if(!rover)return '';
  const position=done?rover.after:rover.before;
  const lanes=Array.from({length:11},(_,index)=>{
    const isTarget=index===rover.finish;
    return btn('drive'+index,'<span>'+ (isTarget?'⚑':'·')+'</span><b>'+index+'</b>',
      'track-tile '+(position===index?'current':'')+(isTarget?' destination':'') ,done);
  }).join('');
  const delta=done?rover.before-position:0;
  const marker='<span class="van" aria-hidden="true" style="--position:'+position+';--from:'+delta+'">🚐</span>';
  const trace=[5,...rover.history.slice(0,done?rover.history.length:rover.history.length-1)];
  return '<p class="van-caption"><strong>'+t('目的地','Destination')+'</strong> '+(destination()?L(destination().place):'')+' · '+t('第','')+rover.finish+t(' 格','')+'</p>'+
    '<div class="rover-drive"><div class="rover-track" aria-label="'+t('選一格駕駛維修車','Choose a grid position for the van')+'">'+lanes+marker+'</div></div>'+
    '<p class="muted">'+t('位置追蹤','Position trace')+'　'+trace.join(' → ')+'</p>';
}
