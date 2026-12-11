/* Narrative, curriculum and authentic Python examples. All displayed code is read-only. */
window.ZC = {
  sectors:[
    {name:['情報中心','INTELLIGENCE HUB'],short:['情報','INTEL'],en:'SIGNAL TRACE',tone:'#48e9ff',icon:'⌖',story:['救援網絡失去定位訊號。Agent，找回失聯的資料標籤，重新接通城市情報通道。','The rescue network has lost its coordinates. Agent, trace the missing data tags and reconnect the city intelligence feed.'],tasks:['linear','binary']},
    {name:['能源基地','ENERGY REACTOR'],short:['能源','POWER'],en:'CORE CRISIS',tone:'#ffca7b',icon:'◈',story:['供電系統正處於臨界狀態。比較能源核心並校正平均負載，重啟反應爐。','Power is at critical levels. Compare energy cores and calibrate the average load to restart the reactor.'],tasks:['max','min','average']},
    {name:['物流港口','LOGISTICS PORT'],short:['物流','CARGO'],en:'CARGO PROTOCOL',tone:'#c5a2ff',icon:'⬡',story:['救援貨物次序混亂。控制維修機械人，以最有效率的方法恢復貨運通道。','Rescue cargo is out of order. Command the repair robots and find the most efficient way to restore freight operations.'],tasks:['swap','sort']},
    {name:['交通控制中心','TRAFFIC CONTROL'],short:['交通','TRAFFIC'],en:'TRANSIT LOCK',tone:'#7cf4b4',icon:'≡',story:['緊急通道堵塞。按正確的先後次序放行車輛，讓救援隊出發。','Emergency routes are blocked. Release vehicles in the correct order so rescue teams can move.'],tasks:['queue']},
    {name:['記憶實驗室','MEMORY LAB'],short:['記憶','MEMORY'],en:'MEMORY STACK',tone:'#b0a0ff',icon:'▱',story:['記憶備份受損。利用堆疊的存取規則，依次讀出最後寫入的晶片。','Memory backups are corrupted. Use stack access rules to retrieve the most recently written chips first.'],tasks:['stack']},
    {name:['ZERO 核心','ZERO CORE'],short:['核心','CORE'],en:'FINAL VERIFICATION',tone:'#ff789e',icon:'✧',story:['警告：我的決策模組不穩定。Agent，不能盲信我的建議。由你核實最後指令。','Warning: my decision module is unstable. Agent, do not trust my recommendations blindly. Verify the final instructions yourself.'],tasks:['ai']}
  ],
  robots:{bubble:{name:'BUBBLE',title:['相鄰交換','Adjacent swaps'],desc:['連續比較相鄰貨物，大的移向右邊。','Compare neighbours repeatedly; larger items move right.'],tone:'#ffab64',portrait:'bubble'},selection:{name:'SELECT',title:['選取最小值','Select the minimum'],desc:['掃描未排序區，找出最小貨物再交換。','Scan the unsorted part, then swap its minimum into place.'],tone:'#5bdcff',portrait:'selection'},insertion:{name:'INSERT',title:['移位插入','Shift & insert'],desc:['抽出一件貨物，移動較大的貨物並插入。','Hold one item, shift larger items, then insert it.'],tone:'#bd9cff',portrait:'insertion'}},
  titles:{linear:['線性搜尋','Linear search'],binary:['二分搜尋','Binary search'],max:['尋找最大值','Find maximum'],min:['尋找最小值','Find minimum'],average:['計算平均值','Find average'],swap:['交換變數','Swap'],sort:['排序機械人','Sorting robots'],bubble:['氣泡排序','Bubble sort'],selection:['選擇排序','Selection sort'],insertion:['插入排序','Insertion sort'],queue:['隊列 · FIFO','Queue · FIFO'],stack:['堆疊 · LIFO','Stack · LIFO'],ai:['AI 建議核實','AI verification']},
  instructions:{
    linear:['由左至右逐個掃描資料格，找出指定的標籤。','Scan cells from left to right until you find the target tag.'],
    binary:['資料已由小至大排列。每次檢查搜尋範圍中間的格，排除不可能的一半。','Data is sorted. Inspect the middle cell of the remaining range; eliminate the impossible half.'],
    max:['比較目前核心與新核心，保留數值較大的核心。','Compare the current and incoming core; keep the larger value.'],
    min:['比較目前核心與新核心，保留數值較小的核心。','Compare the current and incoming core; keep the smaller value.'],
    average:['逐個讀取核心，將數值累加，最後用總和除以數量。','Read the cores, add their values, then divide the total by the count.'],
    swap:['點選已載有貨物的位置，再選空置位置。利用 TEMP 暫存完成交換。','Select an occupied slot, then an empty slot. Use TEMP to swap the two values.'],
    sort:['選擇一名機械人，然後親自完成由小至大的排序。注意操作成本。','Choose a robot, then execute the ascending sort yourself. Consider operation costs.'],
    bubble:['比較發亮的相鄰貨物，需要時交換；一趟沒有交換即可停止。','Compare highlighted neighbours and swap when needed. Stop after a pass with no swaps.'],
    selection:['在未排序區逐個比較最小候選值，最後把最小值放到該區的第一格。','Find the minimum of the unsorted region, then place it in its first slot.'],
    insertion:['抽出 KEY，將比 KEY 大的前方貨物向右移，然後把 KEY 插進空格。','Lift the key, shift larger previous items right, then insert the key into the gap.'],
    queue:['先進先出：車輛從隊尾加入，從隊首離開。按照調度指令操作。','First in, first out: vehicles enter at the rear and leave at the front. Follow dispatch commands.'],
    stack:['後進先出：新晶片壓入頂端，亦只能從頂端彈出。按照讀寫指令操作。','Last in, first out: push to the top and pop only from the top. Follow read/write commands.'],
    ai:['檢查模擬 AI 建議，選擇正確的算法，不要被聽起來合理的錯誤建議欺騙。','Inspect simulated AI advice and choose the correct algorithm. Do not trust plausible-sounding mistakes.']
  },
  od:{
    sort:{label:['排序機械人競技場','ROBOT ARENA'],desc:['反向貨物，交換成本 7。先選最省能量的機械人，再親自完成排序。','Reverse cargo, swap cost 7. Choose the most efficient robot and execute the sort.']},
    linear:{label:['多目標追蹤','MULTI-TARGET TRACE'],desc:['單次遍歷，找出所有符合條件的標籤，再決定何時停止。','One pass: find all matching tags and decide when to stop.']},
    binary:{label:['策略分岔','STRATEGY SWITCH'],desc:['根據資料是否排序，選用正確搜尋策略並親自執行。','Choose a search strategy based on sortedness and execute it.']},
    max:{label:['雙極反應爐','DUAL CORE SCAN'],desc:['同一次遍歷同時追蹤最大值與最小值。','Track maximum and minimum during a single pass.']},
    min:{label:['雙極反應爐','DUAL CORE SCAN'],desc:['同一次遍歷同時追蹤最大值與最小值。','Track maximum and minimum during a single pass.']},
    average:{label:['即時平均值','LIVE AVERAGE'],desc:['有新數據時利用已儲存的總和及數量更新平均值。','Update the average from the saved sum and count as new data arrives.']},
    swap:{label:['暫存重排','TEMP MANEUVER'],desc:['使用一格暫存，以四次搬運完成三個貨物的循環重排。','Use one temporary slot to rotate three cargo items in four moves.']},
    bubble:{label:['提早終止','EARLY EXIT'],desc:['識別接近有序的貨物並於無交換的一趟後停止。','Recognize nearly sorted cargo and stop after a no-swap pass.']},
    selection:{label:['高交換成本','EXPENSIVE SWAPS'],desc:['使用最少交換完成排序；每次交換成本提高至 7。','Sort with minimal swaps; each swap now costs 7.']},
    insertion:{label:['持續到貨','STREAM INSERT'],desc:['貨物已排序但有新貨到達，利用移位插入。','New cargo arrives into a sorted sequence; shift and insert it.']},
    queue:{label:['雙隊列調度','TWIN QUEUES'],desc:['將車輛派往較短隊列，保持各隊 FIFO 並完成調度。','Route vehicles to the shorter queue, preserving FIFO in each.']},
    stack:{label:['雙堆疊封鎖','STACK TRANSFER'],desc:['只能從堆疊頂端搬移晶片，利用第二個堆疊取出指定晶片。','Move only top chips; use a second stack to retrieve the target.']},
    ai:{label:['策略鑑別','ALGORITHM ARENA'],desc:['比較多個方案及其成本，選擇最有效的正確策略。','Compare viable strategies and costs; choose the most efficient correct one.']}
  },
  python:{
    linear:'def linear_search(a, target):\n    for i, value in enumerate(a):\n        if value == target:\n            return i\n    return -1',
    binary:'def binary_search(a, target):\n    lo, hi = 0, len(a) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if a[mid] == target: return mid\n        if a[mid] < target: lo = mid + 1\n        else: hi = mid - 1\n    return -1',
    max:'best = a[0]\nfor value in a[1:]:\n    if value > best:\n        best = value',
    min:'best = a[0]\nfor value in a[1:]:\n    if value < best:\n        best = value',
    average:'total = 0\nfor value in a:\n    total += value\naverage = total / len(a)',
    swap:'temp = a\na = b\nb = temp  # retain both values',
    bubble:'for end in range(len(a)-1, 0, -1):\n    swapped = False\n    for j in range(end):\n        if a[j] > a[j+1]:\n            a[j], a[j+1] = a[j+1], a[j]\n            swapped = True\n    if not swapped: break',
    selection:'for i in range(len(a)-1):\n    m = i\n    for j in range(i+1, len(a)):\n        if a[j] < a[m]: m = j\n    if m != i:\n        a[i], a[m] = a[m], a[i]',
    insertion:'for i in range(1, len(a)):\n    key = a[i]\n    j = i - 1\n    while j >= 0 and a[j] > key:\n        a[j+1] = a[j]\n        j -= 1\n    a[j+1] = key',
    queue:'from collections import deque\nqueue = deque(["A", "B"])\nqueue.append("C")  # enqueue at rear\nitem = queue.popleft()  # dequeue front',
    stack:'stack = ["A", "B"]\nstack.append("C")  # push at top\nitem = stack.pop()  # pop from top',
    ai:'# Verify assumptions before choosing.\nif is_sorted and search_many:\n    strategy = "binary search"\nelse:\n    strategy = "linear search"\n# Check data and costs independently.',
    dual:'lo = hi = a[0]\nfor value in a[1:]:\n    if value < lo: lo = value\n    if value > hi: hi = value',
    live:'total, count = 36, 3\nfor new in readings:\n    total += new\n    count += 1\n    average = total / count',
    multi:'found = []\nfor i, value in enumerate(a):\n    if value >= threshold:\n        found.append(i)\n    if len(found) == expected_count: break',
    twostack:'while source and source[-1] != target:\n    buffer.append(source.pop())\nif source:\n    item = source.pop()',
    twinqueue:'# Choose the shorter queue.\nqueue = min((left, right), key=len)\nqueue.append(vehicle)\n# Each lane still dispatches with popleft().',
    rotation:'temp = a\na = b\nb = c\nc = temp'
  }
};
