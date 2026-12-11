'use strict';

const basicTests = [
  {power:19, expected:false},
  {power:20, expected:true},
  {power:21, expected:true}
];
const coolingTests = [
  {power:19, cooled:true, expected:false},
  {power:20, cooled:true, expected:true},
  {power:21, cooled:false, expected:false}
];

function beginDiagnostics() {
  r.lab = {operator:'>', connector:'or', observed:{}, prediction:null, message:null, busy:false};
  stage(chapter.test,[{}]);
}

function beginRepair() {
  r.lab.observed = {};
  r.lab.message = null;
  stage(chapter.repair,r.level===2 ? [{},{}] : [{}]);
}

function currentTests() {
  return r.i===chapter.repair && r.j===1 ? coolingTests : basicTests;
}

function restartSource() {
  const advanced = currentTests() === coolingTests;
  const params = advanced ? 'power, cooled' : 'power';
  const condition = 'power '+r.lab.operator+' 20'+(advanced ? ' '+r.lab.connector+' cooled' : '');
  return 'def can_restart('+params+'):\n    if '+condition+':\n        return True\n    return False';
}

function restartLabel(value) {
  return value ? t('允許重啟','Ready to restart') : t('等待','Wait');
}

function runRestartTests(index = null) {
  if (worker || r.lab.busy) return;
  const runState = r;
  const lab = r.lab;
  const tests = currentTests();
  const indices = index===null ? tests.map((_, i)=>i) : [index];
  const cases = indices.map(i=>{
    const test = tests[i];
    return tests===coolingTests ? [test.power,test.cooled,test.expected] : [test.power,test.expected];
  });
  const path = URL.createObjectURL(new Blob([window.ZeroPythonWorker],{type:'text/javascript'}));
  let testWorker;
  function unavailable(){
    lab.message = ['Python 暫時未能執行。請再試一次。','Python could not run. Try again.'];
    draw();
  }
  try {
    testWorker = new Worker(path);
  } catch {
    unavailable();
    return;
  } finally {
    URL.revokeObjectURL(path);
  }
  worker = testWorker;
  lab.busy = true;
  lab.message = null;
  const timeout = setTimeout(()=>complete(),4500);
  function complete(response) {
    clearTimeout(timeout);
    if (r!==runState || worker!==testWorker || expired()) return;
    stop();
    lab.busy = false;
    if (response?.cases?.length!==cases.length ||
        response.cases.some(item=>item.actual!=='True' && item.actual!=='False')) {
      unavailable();
      return;
    }
    response.cases.forEach((item,i)=>{lab.observed[indices[i]] = item.actual==='True'});
    if (r.i===chapter.repair && response.cases.some(item=>!item.ok)) {
      lab.message = ['還有一行或以上不符。找 ✕，改完再試。','At least one result differs. Look for ✕, make a change and retry.'];
    }
    S.effect('comms');
    draw();
    const nextIndex = indices.at(-1)+1;
    const target = r.i===chapter.repair ? (response.cases.every(item=>item.ok) ? 'restart' : 'op1') :
      nextIndex<tests.length ? 'check'+nextIndex : 'fault1';
    $('[data-a="'+target+'"]')?.focus({preventScroll:true});
  }
  testWorker.onmessage = event=>complete(event.data);
  testWorker.onerror = ()=>complete();
  testWorker.postMessage({program:restartSource(),fn:'can_restart',cases});
  draw();
}

function labView() {
  const testing = r.i===chapter.test;
  const tests = currentTests();
  const advanced = tests===coolingTests;
  const lab = r.lab;
  const allTested = tests.every((_,i)=>i in lab.observed);
  const allPass = allTested && tests.every((test,i)=>test.expected===lab.observed[i]);
  const predictFirst = testing && r.level===1 && lab.prediction===null;
  const rule = advanced ?
    t('電量至少 20，而且冷卻完成，才可以重啟。','Restart if power is at least 20 and cooling is complete.') :
    t('電量達到 20 或以上，就可以重啟。','Power of 20 or more allows a restart.');
  const instruction = testing ? (predictFirst ?
    t('先預測：按規則，電量剛好 20 時可以重啟嗎？','Predict first. Does the rule allow a restart at exactly 20?') :
    allTested ? t('點選結果不符的那一行。','Select the row with the wrong result.') :
      t('按三次「試跑」，看看結果是否符合規則。','Run each test and check the result against the rule.')) :
    r.done ? t('測試通過。','Tests passed.') :
    allPass ? (r.level===2&&!advanced ? t('這組測試全通過。繼續檢查冷卻條件。','All cases passed. Check the cooling condition next.') :
      t('三組都通過。按「重啟夜港」。','All three cases passed. Restart Night Harbor.')) :
      advanced ? t('換一個連接詞，然後再試跑。','Change the connector, then rerun the tests.') :
        t('換一個比較符號，然後再試跑。','Change the comparison sign, then rerun the tests.');
  const rows = tests.map((test,i)=>{
    const value = lab.observed[i];
    const match = value===test.expected;
    const expected = testing && r.level===1 && i===1 && lab.prediction!==null ?
      restartLabel(test.expected)+(lab.prediction===test.expected ? '' : ' · '+t('已更正預測','Prediction corrected')) :
      predictFirst && i===1 ? '？' : restartLabel(test.expected);
    return '<tr><th scope="row">'+test.power+(advanced ? '<small>'+ (test.cooled ? t('已冷卻','Cooled') : t('未冷卻','Not cooled'))+'</small>' : '')+
      '</th><td>'+expected+'</td><td class="'+(value===undefined?'':match?'good':'warn')+'">'+
      (value===undefined?'—':(match?'✓ ':'✕ ')+restartLabel(value))+'</td>'+
      (testing?'<td>'+btn(allTested?'fault'+i:'check'+i,allTested?t('選這行','Select'):(value===undefined?t('試跑','Run'):t('已測','Tested')),'small',r.done||lab.busy||predictFirst||!allTested&&value!==undefined)+'</td>':'')+'</tr>';
  }).join('');
  const controls = testing ? predictFirst ?
    '<nav>'+btn('expect1',restartLabel(true))+btn('expect0',restartLabel(false))+'</nav>' : '' :
    '<div class="controls">'+(advanced ? ['or','and'] : ['>','>=']).map((option,i)=>
      btn('op'+i,option+' <span>'+ (advanced ? (i?t('兩項都要','both required'):t('至少一項','at least one')) :
        (i?t('大於或等於','at least'):t('大於','greater than')))+'</span>',
        (advanced?lab.connector:lab.operator)===option?'lit':'',lab.busy||r.done)).join('')+'</div>';
  const action = r.done ? go('next',testing?t('修正程式','Fix the program'):r.level===2&&!advanced?t('檢查冷卻條件','Check cooling'):next()) : !testing ?
    '<nav>'+btn('retest',lab.busy?t('測試中…','Testing…'):t('再試跑','Rerun tests'),'primary',lab.busy)+
    (allPass ? go('restart',r.level===2&&!advanced?t('確認修正','Confirm fix'):t('重啟夜港','Restart Night Harbor')):'')+'</nav>' : '';
  const hint = testing ? t('找 ✕。只有電量 20 的結果不同。','Look for ✕. Only power 20 gives a different result.') :
    advanced ? t('兩項都要成立，用 and。','Use and when both conditions must be true.') :
      t('20 也合格，選 >=。','20 qualifies too. Choose >=.');
  const feedback = r.done ?
    '<p class="good" role="status">'+ (testing?t('找到了！電量剛好 20 時，程式卻叫我們等待。','Found it! At exactly 20 the program wrongly says to wait.') :
      r.safe?t('重啟成功。夜港重新亮起！','Restart successful. Night Harbor lights up!'):t('三組輸出都符合規則。','All outputs match the rule.'))+'</p>' :
    '<p class="warn" role="status">'+(lab.message?L(lab.message):'')+'</p>';
  sky(r.done&&r.safe?'victory':testing?'district-4':'district-5',r.done&&r.safe?'win':testing?'memory':'boss');
  return '<section class="lab panel"><div class="labhead"><span class="zero-avatar" aria-hidden="true"></span><div>'+
    tag((r.preview?'':(r.i+1)+' / '+mainPoints.length+'　')+(testing?t('測試程式','TEST THE PROGRAM'):t('修正程式','FIX THE PROGRAM')))+
    '<h2>'+ (testing?t('找出哪次試跑出錯','Find the failing test'):advanced?t('核對冷卻條件','Check the cooling condition'):t('讓電量 20 也能通過','Let power 20 pass'))+
    '</h2></div></div><p class="formula">'+rule+'</p>'+relay()+'<p>'+instruction+'</p><div class="bench"><div>'+controls+
    '<table class="samples"><thead><tr><th scope="col">'+t('輸入','Input')+'</th><th scope="col">'+t('預期結果','Expected')+'</th><th scope="col">'+t('實際結果','Actual')+'</th>'+
    (testing?'<th scope="col">'+t('操作','Action')+'</th>':'')+'</tr></thead><tbody>'+rows+'</tbody></table>'+feedback+action+'</div>'+
    '<aside><h3>Python</h3><pre class="restart-code"><code>'+esc(restartSource())+'</code></pre><p class="muted">'+
    t('power 是電量。True 表示可以重啟。','power is the battery level. True means restart is allowed.')+
    (advanced?' '+t('cooled 表示冷卻是否完成。','cooled tells whether cooling is complete.'):'')+'</p>'+
    (r.help?'<p class="good">'+hint+'</p>':!r.done&&(!testing||allTested)?btn('hint',t('提示','Hint'),'small'):'')+'</aside></div></section>';
}

function labAction(action) {
  const lab = r.lab;
  if (r.done || lab.busy) return;
  if (action.startsWith('check')) return runRestartTests(+action.at(-1));
  if (action==='retest') return runRestartTests();
  if (action.startsWith('expect')) {
    lab.prediction = action.endsWith('1');
    draw();
    $('[data-a=check0]')?.focus();
    return;
  }
  if (action.startsWith('fault')) {
    const index = +action.at(-1);
    if (lab.observed[index]!==basicTests[index].expected) return credit();
    r.wrong = true;
    r.combo = 0;
    lab.message = ['這行相符。找有 ✕ 的一行。','That row matches. Look for the row with ✕.'];
    S.effect('hurt');
    draw();
    return;
  }
  if (action.startsWith('op')) {
    if (currentTests()===coolingTests) lab.connector = action.endsWith('0') ? 'or' : 'and';
    else lab.operator = action.endsWith('0') ? '>' : '>=';
    lab.observed = {};
    lab.message = null;
    draw();
    $('[data-a=retest]')?.focus();
    return;
  }
  if (action==='restart' && currentTests().every((test,i)=>lab.observed[i]===test.expected)) {
    if (r.level!==2 || r.j===1) {
      r.safe = true;
      S.effect('victory');
      return credit();
    }
    credit();
  }
}

function preview(){
  sky('district-5','map');
  return panel('<h2>'+t('試玩重啟控制室','Try the restart control room')+'</h2><p>'+
    t('直接體驗最後兩關。這次練習不登記分數。','Play the final two stages directly. Practice scores are unrecorded.')+
    '</p><nav>'+names().map((name,i)=>btn('try'+i,name,i===0?'primary':'')).join('')+'</nav>'+
    '<nav>'+btn('reset',t('返回首頁','Home'),'small')+'</nav>');
}

function tryLab(level){
  r={preview:true,level,until:Date.now()+300000,scores:freshScores(),combo:0,best:0,od:0,py:0,log:[]};
  beginDiagnostics();
}

