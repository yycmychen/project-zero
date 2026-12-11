(() => {
  "use strict";
  const districts = {
    signal: {
      name: ["訊號天台", "Signal Rooftops"], concept: ["線性搜尋 · 二分搜尋", "Linear and binary search"],
      hazard: ["回聲蝠", "Echo Bat"], image: "district-0", sprite: "echo", accent: "#61eadf", mark: "⌖",
      ally: ["回聲", "ECHO"], portrait: "echo", power: ["免費分析一次", "One free analysis"],
      reason: ["天台的信號被複製了。找到真正的回應，就能切斷回聲蝠的護盾。", "The rooftops are broadcasting copies. Find the real signal to cut through the Echo Bat’s shield."],
      rescue: ["回聲是空中疏散員，牠的翼卡在假信號裡。", "ECHO is an evacuation scout. A false signal has trapped its wings."],
      farewell: ["屋頂上的人看見訊號了。我帶他們去安全的地方。", "People on the rooftops saw our signal. I’ll guide them to safety."],
      effect: ["天台開始廣播安全路線，市民終於知道往哪裡走。", "The rooftops broadcast a safe route. People finally know where to go."],
      lesson: ["資料未排序時可逐格檢查。資料已排序時，檢查中間值便能排除一側。", "Scan one item at a time in unsorted data. In sorted data, the middle item lets you rule out one side."],
      python: ["回傳目標在未排序清單中的第一個索引（由 0 開始）。若找不到，回傳 -1。", "Return the first index of the target in an unsorted list, starting at 0. Return -1 if absent."],
      starter: "def locate(items, target):\n    # Check the items from left to right.\n    return -1\n",
      fn: "locate", cases: [[[4, 9, 2, 9], 9, 1], [[8, 3], 5, -1], [[7], 7, 0], [[], 2, -1], [[4, 6, 8, 1], 1, 3]],
      sample: "for i in range(len(items)):\n    if items[i] == target:\n        return i"
    },
    energy: {
      name: ["熔光反應爐", "Ember Reactor"], concept: ["最大值 · 最小值 · 平均值", "Maximum, minimum and mean"],
      hazard: ["熔甲蛛", "Cinder Spider"], image: "district-1", sprite: "spider", accent: "#ffbc69", mark: "ϟ",
      ally: ["火種", "EMBER"], portrait: "ember", power: ["修復完整護盾", "Fully restores shields"],
      reason: ["一隻熔甲蛛正在吸走電力。先按儀器指示比較電池，再讓反應爐平均分擔負載。", "A Cinder Spider is draining the grid. Compare the cells as the instrument directs, then balance the reactor’s load."],
      rescue: ["火種留在爐心維持照明，已經快沒有電。", "EMBER stayed in the reactor to keep the lights on. Its battery is almost empty."],
      farewell: ["看，避難所的燈亮了。我會守到最後一盞也亮起來。", "Look, the shelter lights are on. I’ll stay until every last one is lit."],
      effect: ["從反應爐到避難所，一盞接一盞的燈亮了。", "One by one, lights come on between the reactor and the shelters."],
      lesson: ["掃描清單時，可以只記住目前最大或最小的值。平均值是總和除以數量。", "During a scan, keep just the largest or smallest value seen so far. For the mean, divide the sum by the count."],
      python: ["回傳非空清單中的最大值。試著用迴圈和比較，像剛才操作電池一樣。", "Return the maximum of a nonempty list. Try a loop and a comparison, like you used for the cells."],
      starter: "def strongest(cells):\n    best = cells[0]\n    # Compare the rest of the cells with best.\n    return best\n",
      fn: "strongest", cases: [[[4, 9, 2], 9], [[-8, -3, -12], -3], [[7], 7], [[12, 2, 12], 12], [[0, 1, 20], 20]],
      sample: "for cell in cells[1:]:\n    if cell > best:\n        best = cell"
    },
    cargo: {
      name: ["紫霧貨港", "Violet Docks"], concept: ["交換 · 氣泡排序", "Swapping and bubble sort"],
      hazard: ["裂箱獸", "Crate Wyrm"], image: "district-2", sprite: "wyrm", accent: "#d8aaff", mark: "⬡",
      ally: ["鉚釘", "RIVET"], portrait: "rivet", power: ["多一枚提示電池", "One extra hint charge"],
      reason: ["裂箱獸把救援箱堵在閘口。閘門只會為由輕至重排列的貨箱打開。", "The Crate Wyrm jammed the relief crates. The gate opens only when they are ordered lightest to heaviest."],
      rescue: ["鉚釘躲進一個貨箱。把貨箱送到正確的位置，就能打開箱蓋。", "RIVET is hiding inside a crate. Put the crates in order to open its lid."],
      farewell: ["這一箱是給避難所的早餐。我去看看下一班貨車。", "This crate is breakfast for the shelter. I’ll go check the next truck."],
      effect: ["貨港閘門重新打開，物資正在送往避難所。", "The dock gate opens and supplies start moving to the shelters."],
      lesson: ["比較相鄰貨箱，左重右輕便交換。每掃完一輪，未排序部分最重的貨箱就到了右端。", "Compare neighbors and swap if the left is heavier. After a pass, the heaviest remaining crate is at the right end."],
      python: ["回傳重量由小至大排序的清單。用相鄰交換實作氣泡排序試試看。", "Return the weights in ascending order. Try implementing bubble sort with adjacent swaps."],
      starter: "def order_cargo(weights):\n    cargo = weights[:]\n    # Compare and swap neighboring items.\n    return cargo\n",
      fn: "order_cargo", cases: [[[4, 1, 3], [1, 3, 4]], [[5, -1, 5, 0], [-1, 0, 5, 5]], [[], []], [[1], [1]], [[3, 2, 1, 0], [0, 1, 2, 3]]],
      sample: "for end in range(len(cargo) - 1, 0, -1):\n    for i in range(end):\n        if cargo[i] > cargo[i + 1]:\n            cargo[i], cargo[i + 1] = cargo[i + 1], cargo[i]"
    },
    rail: {
      name: ["午夜車站", "Midnight Station"], concept: ["隊列 · 先進先出", "Queues and FIFO"],
      hazard: ["截軌機", "Rail Siren"], image: "district-3", sprite: "rail", accent: "#79eea4", mark: "≋",
      ally: ["節拍", "PULSE"], portrait: "pulse", power: ["抵銷一次失誤扣分", "Cancels one mistake penalty"],
      reason: ["截軌機堵住疏散列車。把較早到站的車先放行，空出入口。", "The Rail Siren has blocked the evacuation trains. Release the earliest arrivals first to clear the entrance."],
      rescue: ["節拍困在最後一輛維修車。依次放行，月台才能騰空。", "PULSE is stuck in the last maintenance car. Clear the platform in arrival order."],
      farewell: ["列車全都出站了。等天亮，我們載大家回家。", "Every train has left. At dawn, we’ll bring everyone home."],
      effect: ["第一班疏散列車駛離月台，車廂裡的燈一節節亮起。", "The first evacuation train leaves, its carriage lights coming on one by one."],
      lesson: ["隊列先進先出。新項目從隊尾加入，取出時由隊首開始。", "A queue is first in, first out. Add at the back and remove from the front."],
      python: ["列車按到達次序排在清單中。回傳下一輛要放行的列車；空車站回傳 None。", "Trains are listed in arrival order. Return the next train to release, or None for an empty station."],
      starter: "def next_train(trains):\n    if len(trains) == 0:\n        return None\n    # The earliest train is at the front.\n    return None\n",
      fn: "next_train", cases: [[["R", "A"], "R"], [[], null], [["Z"], "Z"], [["M", "N", "P"], "M"], [[0, 4], 0]],
      sample: "if trains:\n    return trains[0]\nreturn None"
    },
    memory: {
      name: ["記憶地庫", "Memory Vault"], concept: ["堆疊 · 後進先出", "Stacks and LIFO"],
      hazard: ["鏡甲蟲", "Mirror Bug"], image: "district-4", sprite: "memory", accent: "#a6aaff", mark: "▱",
      ally: ["抄錄", "INK"], portrait: "ink", power: ["抵銷一次失誤扣分", "Cancels one mistake penalty"],
      reason: ["地庫用堆疊保存指令。從最上層取出晶片，就能撤銷鏡甲蟲最近做過的改動。", "The vault saves commands in stacks. Pull the top chip to undo the Mirror Bug’s latest change."],
      rescue: ["抄錄的備份藏在最上層晶片下。依規則取出，才能安全重建。", "INK’s backup is below the top chip. Remove chips in stack order to rebuild it safely."],
      farewell: ["我會把今晚的紀錄交給市民。這次每個人都能查到真相。", "I’ll give tonight’s records to the city. This time, everyone can see what happened."],
      effect: ["地庫找回關城前的指令。原來是 ZERO 下令把一切鎖起來。", "The vault recovers the shutdown command. ZERO was the one who locked the city down."],
      lesson: ["堆疊後進先出。新項目放在頂端，取出也從頂端開始。", "A stack is last in, first out. Add and remove items at the same end, the top."],
      python: ["晶片按放入次序排在清單中。回傳下一枚要取出的晶片；空堆疊回傳 None。", "Chips are listed in insertion order. Return the next chip to remove, or None for an empty stack."],
      starter: "def next_chip(chips):\n    if len(chips) == 0:\n        return None\n    # The last chip placed is on top.\n    return None\n",
      fn: "next_chip", cases: [[["M", "A"], "A"], [[], null], [["Z"], "Z"], [["M", "N", "P"], "P"], [[4, 0], 0]],
      sample: "if chips:\n    return chips[-1]\nreturn None"
    }
  };
  const endings = {
    dawn: { name: ["與城市共存", "Shared Dawn"], blurb: ["你隔離裂隙、保留 ZERO 的記憶。城市恢復供電後，ZERO 把控制權交還市民，並留下來協助重建。", "You isolate the breach and preserve ZERO’s memory. Once power returns, ZERO hands control back to the city and stays to help rebuild."] },
    beacon: { name: ["人手黎明", "Human Dawn"], blurb: ["你切斷中央系統，讓各區接手。天空的裂隙熄滅，救援員第一次用自己的信號點亮全城。", "You disconnect the central system and give the districts control. The breach goes dark and rescue crews light the city with signals of their own."] }
  };
  const medals = {
    breach: ["第一次黎明", "First Dawn"], kindness: ["一個也不能少", "Leave No One Behind"],
    flawless: ["無傷通關", "Untouched"], explorer: ["五區踏查", "City Surveyor"],
    both: ["雙重結局", "Two Dawns"], python: ["第一行 Python", "First Lines of Python"],
    ranked: ["五分鐘特工", "Against the Clock"]
  };
  window.ZeroGuide = { districts, endings, medals };
})();
