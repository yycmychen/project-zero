(() => {
  "use strict";
  const tr = (zh, en) => [zh, en];
  const pick = (options, answer, hint, why) => ({ options, answer, hint, why });
  const option = (key, text) => ({ key: String(key), text });
  const win = (step, data = {}) => ({ ...step, ...data });
  const letters = ["A", "B", "C", "D", "E", "F", "G"];
  function rng(seed) {
    let state = 2166136261;
    for (const char of String(seed)) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
    return (min, max) => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return min + Math.floor(state / 4294967296 * (max - min + 1));
    };
  }
  function mix(items, random) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = random(0, i);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function numeric(answer, distractors, random) {
    return mix([...new Set([answer, ...distractors])], random).map(n => option(n, String(n)));
  }
  const select = (value, note = "") => ({ value, note });
  const coreInfo = {
    signal: tr("找出真的訊號", "Trace the real signal"),
    energy: tr("平衡核心負載", "Balance the core load"),
    cargo: tr("重排安全電池", "Reorder the fuse cells"),
    rail: tr("疏導撤離艙", "Release escape pods"),
    memory: tr("撤銷最新改動", "Undo the latest change")
  };
  const readingNames = {
    signal: tr("情報中心", "Signal Tower"),
    energy: tr("能源基地", "Energy Reactor"),
    cargo: tr("物流港口", "Cargo Port"),
    rail: tr("交通控制中心", "Transit Control"),
    memory: tr("記憶實驗室", "Memory Lab")
  };

  function signal(random, variant) {
    const base = random(3, 17), unsorted = mix(Array.from({ length: 5 }, (_, i) => base + i * 3), random);
    const end = variant === "rescue" ? 1 : random(1, 3);
    const sorted = Array.from({ length: 7 }, (_, i) => base + random(0, 1) + i * 3);
    const targetIndex = [0, 2, 4, 6][random(0, 3)], target = sorted[targetIndex];
    const steps = [];
    if (variant !== "boss") {
      for (let i = 0; i <= end; i++) {
        const values = unsorted.map((n, j) => select(j < i ? n : "?", letters[j]));
        steps.push(win(pick(
          values.map((v, j) => ({ ...option(j, v.value), note: v.note, state: j < i ? "scanned" : "" })),
          String(i), tr(`由左至右找。掃描 ${letters[i]} 格。`, `Go left to right. Scan slot ${letters[i]}.`),
          i === end ? tr(`找到了，${letters[i]} 格是 ${unsorted[i]}！`, `Found it. Slot ${letters[i]} holds ${unsorted[i]}!`) :
            tr(`${unsorted[i]} 不是目標。向右檢查下一格。`, `${unsorted[i]} is not the target. Check the next slot to the right.`)
        ), { title: tr(`掃描未排序訊號，目標 ${unsorted[end]}`, `Scan unsorted signals for ${unsorted[end]}`),
          rule: tr("由左至右逐格掃描。問號代表未讀取的數值。", "Scan one slot at a time from the left. A question mark means the value is still hidden."),
          stage: tr("線性搜尋", "Linear search"), inline: true }));
      }
    }
    if (variant === "rescue") return steps;
    let lo = 0, hi = sorted.length - 1;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2), value = sorted[mid];
      steps.push(win(pick(sorted.map((n, j) => ({ ...option(j, n), note: letters[j], state: j < lo || j > hi ? "discarded" : "" })),
        String(mid), tr(`在仍有效的 ${letters[lo]}–${letters[hi]} 格中，選 ${letters[mid]}。`, `In the active range ${letters[lo]}–${letters[hi]}, pick ${letters[mid]}.`),
        value === target ? tr(`中間值是 ${target}，命中目標！`, `The middle value is ${target}. Target found!`) :
          value < target ? tr(`${value} 比目標小。只需搜尋右半。`, `${value} is below the target. Search only the right half.`) :
            tr(`${value} 比目標大。只需搜尋左半。`, `${value} is above the target. Search only the left half.`)),
        { title: tr(`在已排序訊號中找出 ${target}`, `Find ${target} in the sorted signals`),
          rule: tr("選仍有效範圍的中間格。目標較大就保留右半，較小就保留左半。", "Scan the middle of the active range. If the target is higher, keep the right half. If lower, keep the left."),
          stage: tr("二分搜尋", "Binary search"), inline: true }));
      if (value === target) break;
      if (value < target) lo = mid + 1;
      else hi = mid - 1;
    }
    return steps;
  }

  function energy(random, variant) {
    const max = variant !== "rescue" && random(0, 1) === 1;
    const a = random(10, 22), cells = [a, a + random(1, 6), a - random(2, 5), a + random(7, 10)];
    const readings = mix(cells, random), steps = [];
    let best = readings[0];
    if (variant !== "boss") {
      const comparisons = variant === "rescue" ? 2 : 3;
      for (const n of readings.slice(1, comparisons + 1)) {
        const next = max ? Math.max(best, n) : Math.min(best, n);
        const sought = max ? tr("最大值", "Maximum") : tr("最小值", "Minimum");
        steps.push(win(pick([option(best, tr(`保留 ${best}`, `Keep ${best}`)), option(n, tr(`改為 ${n}`, `Switch to ${n}`))],
          String(next), tr(`比較兩個數值，選較${max ? "大" : "小"}的 ${next}。`, `Compare the two values and choose ${next}, the ${max ? "larger" : "smaller"} one.`),
          tr(`掃到這裡，${next} 是目前的${sought[0]}。`, `${next} is the ${sought[1].toLowerCase()} seen so far.`)),
          { title: max ? tr("記住目前最強的電池", "Keep the strongest cell seen so far") : tr("記住目前最弱的電池", "Keep the weakest cell seen so far"),
            rule: tr("每次只比較目前記住的數值和新讀到的數值。", "Compare the value you kept against the new reading."),
            stage: sought, board: [select(best, tr("目前", "Current")), select(n, tr("新讀值", "New"))], style: "cells" }));
        best = next;
      }
    }
    if (variant === "rescue") return steps;
    const mean = random(8, 17), diff = random(3, 5), data = mix([mean - diff, mean + diff - 1, mean + 1], random), sum = data.reduce((s, n) => s + n, 0);
    const explanation = tr(`總和 ${sum} ÷ ${data.length} 枚電池＝${mean}。`, `Total ${sum} ÷ ${data.length} cells = ${mean}.`);
    steps.push(win(pick(numeric(mean, [mean + 1, mean - 2, sum], random), String(mean),
      tr(`先加起來得到 ${sum}，再除以 3。`, `Add the readings to get ${sum}, then divide by 3.`), explanation),
      { title: tr("每枚電池平均應承擔多少？", "How much load should each cell carry?"),
        rule: tr("平均值＝所有讀值的總和 ÷ 電池數量。", "Mean = sum of all readings ÷ number of cells."), stage: tr("平均值", "Mean"),
        board: data.map((n, i) => select(n, letters[i])), style: "cells" }));
    return steps;
  }

  function cargo(random, variant) {
    const size = variant === "district" ? 4 : 3, start = random(2, 9);
    const data = mix(Array.from({ length: size }, (_, i) => start + i * 2), random);
    if (data.every((value, index) => index === 0 || value > data[index - 1])) [data[0], data[1]] = [data[1], data[0]];
    const steps = [];
    for (let end = size - 1; end > 0; end--) {
      for (let i = 0; i < end; i++) {
        const first = data[i], second = data[i + 1], swap = first > second;
        steps.push(win(pick([option("keep", tr("保留位置", "Keep positions")), option("swap", tr("交換位置", "Swap positions"))], swap ? "swap" : "keep",
          swap ? tr(`${first} 比 ${second} 重，這兩箱要交換。`, `${first} is heavier than ${second}. Swap the two crates.`) :
            tr(`${first} 比 ${second} 輕，保留位置。`, `${first} is lighter than ${second}. Keep them in place.`),
          i + 1 === end ? tr("本輪最重的箱子到達右端，位置鎖定。", "The heaviest crate in this pass reaches the right end and locks into place.") :
            swap ? tr("重箱向右移了一格。", "The heavier crate moved one slot to the right.") : tr("這一對已依重量排好。", "This pair is already in weight order.")),
          { title: tr("處理亮起的兩個相鄰貨箱", "Handle the two highlighted neighbors"),
            rule: tr("從左至右比較相鄰貨箱，只有左邊較重才交換。", "Compare neighbors from left to right. Swap only when the left crate is heavier."),
            stage: tr(`氣泡排序 · 第 ${size - end} 輪`, `Bubble sort · Pass ${size - end}`), style: "crates",
            board: data.map((n, j) => ({ ...select(n, letters[j]), state: j === i || j === i + 1 ? "active" : j > end ? "fixed" : "" })) }));
        if (swap) [data[i], data[i + 1]] = [data[i + 1], data[i]];
      }
    }
    return steps;
  }

  function structure(random, variant, stack) {
    const codes = mix(stack ? ["K4", "M7", "P1", "X2", "A9"] : ["R4", "J7", "A1", "T5", "B2"], random);
    const active = codes.slice(0, 3), steps = [];
    const stage = stack ? tr("堆疊 · 後進先出", "Stack · Last in, first out") : tr("隊列 · 先進先出", "Queue · First in, first out");
    const rule = stack ? tr("最遲放入的晶片在頂端，要先取出。", "The last chip added is at the top. Remove it first.") :
      tr("最早到的列車在隊首。新到列車從隊尾加入。", "The earliest train waits at the front. New trains join at the back.");
    const rounds = variant === "district" || (variant === "rescue" && !stack) ? 4 : 2;
    for (let i = 0; i < rounds; i++) {
      const arriving = i === 1 && variant !== "rescue" ? codes[3] : variant === "rescue" && i === 0 ? codes[4] : "";
      if (arriving) active.push(arriving);
      const visual = stack ? [...active].reverse() : [...active];
      const answer = visual[0];
      steps.push(win(pick(visual.map((label, j) => ({
        ...option(label, label),
        note: j ? "" : stack ? tr("頂端", "Top") : tr("隊首", "Front")
      })), answer,
      stack ? tr(`取出堆疊頂端的 ${answer}。`, `Remove ${answer} from the top of the stack.`) :
        tr(`放行隊首的 ${answer}。`, `Release ${answer} at the front of the queue.`),
      stack ? tr(`${answer} 是最後放入的晶片，先取出。`, `${answer} went in last and comes out first.`) :
        tr(`${answer} 最早到達，先離開。`, `${answer} arrived first and leaves first.`)),
      { title: stack ? tr("取出最新的一枚晶片", "Pull the most recent chip") : tr("放行下一輛列車", "Release the next train"),
        rule, stage, inline: true, style: stack ? "stack" : "train",
        arriving: arriving && (stack ? tr(`${arriving} 剛放上頂端`, `${arriving} was just placed on top`) :
          tr(`${arriving} 剛到隊尾`, `${arriving} just joined the back of the queue`)) }));
      if (stack) active.pop();
      else active.shift();
    }
    return steps;
  }

  function encounter(id, variant, seed) {
    const random = rng(`${seed}/${id}/${variant}`);
    switch (id) {
      case "signal": return signal(random, variant);
      case "energy": return energy(random, variant);
      case "cargo": return cargo(random, variant);
      case "rail": return structure(random, variant, false);
      case "memory": return structure(random, variant, true);
      default: return [];
    }
  }
  function boss(ids, seed) {
    const random = rng(`${seed}/decision`);
    const steps = ids.flatMap(id => encounter(id, "boss", seed).map(step => ({ ...step, stage: coreInfo[id] })));
    const readingName = id => window.ZeroGuide?.districts?.[id]?.name || readingNames[id];
    const pendingIndex = random(0, 1);
    const pending = readingName(ids[pendingIndex]);
    const verified = readingName(ids[1 - pendingIndex]);
    const readings = ids.map((id, index) => index === pendingIndex ? {
      note: readingName(id), value: tr("未確認", "Unconfirmed"),
      detail: tr("未收到最新讀值", "Latest reading missing"), state: "unconfirmed"
    } : {
      note: readingName(id), value: tr("安全", "Safe"),
      detail: tr("已收到最新讀值", "Latest reading received"), state: "safe"
    });
    const proof = pick(mix([
      option("sensors", tr(`暫停重啟，先向${pending[0]}索取最新讀值`, `Pause and request the latest reading from ${pending[1]}`)),
      option("blind", tr(`立即重啟，因為${verified[0]}已確認安全`, `Reboot now because ${verified[1]} is confirmed safe`))
    ], random), "sensors",
    tr(`${pending[0]}的狀態是「未確認」。再對照重啟條件。`,
      `${pending[1]} is marked Unconfirmed. Compare that with the reboot rule.`),
    tr(`你暫停了重啟。${pending[0]}還未確認安全，維修隊會補查讀值。`,
      `You paused the reboot. The repair team will verify the missing reading from ${pending[1]}.`));
    return [...steps, win(proof, {
      stage: tr("最後決策", "Final decision"),
      title: tr("現在可以重啟夜港嗎？", "Can we reboot Night Harbor now?"),
      advice: tr("現在重啟夜港。", "Reboot Night Harbor now."),
      rule: tr("只有兩區都確認安全，才可以重啟。", "Reboot only when both districts are confirmed safe."),
      retry: tr("一區安全還不夠。看看另一區的讀值有沒有收到。", "One safe district is not enough. Check whether the other reading has arrived."),
      board: readings, style: "safety-check"
    })];
  }
  window.ZeroEncounters = { encounter, boss };
})();
