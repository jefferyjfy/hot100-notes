(function () {
  // 1. Mobile sidebar drawer
  const aside = document.querySelector("aside");
  const menuBtn = document.getElementById("mobile-menu-btn");
  const backdrop = document.getElementById("sidebar-backdrop");

  function closeSidebar() {
    if (aside) aside.classList.remove("open");
    if (backdrop) backdrop.classList.remove("open");
  }

  if (menuBtn && aside && backdrop) {
    menuBtn.addEventListener("click", () => {
      aside.classList.toggle("open");
      backdrop.classList.toggle("open");
    });
    backdrop.addEventListener("click", closeSidebar);
    aside.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        if (window.innerWidth <= 860) closeSidebar();
      });
    });
  }

  // 2. Sidebar instant search across all 100 problems
  const searchInput = document.getElementById("sidebar-search");
  const navTree = document.getElementById("sidebar-nav-tree");
  const searchResults = document.getElementById("search-results");

  if (searchInput && navTree && searchResults) {
    const allItems = [];
    navTree.querySelectorAll("details").forEach((det) => {
      const chTitle = det.querySelector("summary")?.textContent?.trim() || "";
      det.querySelectorAll("a").forEach((a) => {
        const text = a.textContent.trim();
        if (text === "本章提要与通用框架") return;
        allItems.push({
          text,
          chTitle,
          href: a.getAttribute("href"),
          hay: (text + " " + chTitle).toLowerCase(),
        });
      });
    });

    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        searchResults.classList.remove("active");
        searchResults.innerHTML = "";
        navTree.style.display = "";
        return;
      }
      const matched = allItems.filter((it) => it.hay.includes(q)).slice(0, 25);
      navTree.style.display = "none";
      searchResults.classList.add("active");
      if (matched.length === 0) {
        searchResults.innerHTML = '<div class="search-empty">未找到匹配的题目或章节</div>';
      } else {
        searchResults.innerHTML = matched
          .map(
            (it) =>
              `<a href="${it.href}">${it.text}<span class="sr-ch">${it.chTitle}</span></a>`
          )
          .join("");
      }
    });
  }

  // 3. Home page card filter
  const homeFilter = document.getElementById("home-filter");
  if (homeFilter) {
    const cards = document.querySelectorAll(".chapter-card");
    homeFilter.addEventListener("input", () => {
      const q = homeFilter.value.trim().toLowerCase();
      cards.forEach((card) => {
        const hay = (card.dataset.search || card.textContent).toLowerCase();
        card.style.display = !q || hay.includes(q) ? "" : "none";
      });
    });
  }

  // 4. Enhance code blocks: line numbers + subtle blue-gray Python highlight + copy button
  const PY_KW = new Set([
    "def", "return", "if", "elif", "else", "for", "while", "in", "not",
    "and", "or", "is", "None", "True", "False", "from", "import", "class",
    "break", "continue", "pass", "lambda", "with", "as", "try", "except",
    "raise", "yield", "nonlocal", "global"
  ]);

  function escHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function highlightLine(raw) {
    const tokens = [];
    const re = /('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\b[A-Za-z_]\w*\b|\b\d+(?:\.\d+)?\b)/g;
    let last = 0;
    let m;
    while ((m = re.exec(raw)) !== null) {
      if (m.index > last) tokens.push(escHtml(raw.slice(last, m.index)));
      const tok = m[0];
      if (tok[0] === "'" || tok[0] === '"') {
        tokens.push(`<span class="tok-str">${escHtml(tok)}</span>`);
      } else if (/^\d/.test(tok)) {
        tokens.push(`<span class="tok-num">${escHtml(tok)}</span>`);
      } else if (PY_KW.has(tok)) {
        tokens.push(`<span class="tok-kw">${escHtml(tok)}</span>`);
      } else {
        tokens.push(escHtml(tok));
      }
      last = re.lastIndex;
    }
    if (last < raw.length) tokens.push(escHtml(raw.slice(last)));
    return tokens.join("") || " ";
  }

  document.querySelectorAll("main pre").forEach((pre) => {
    const codeEl = pre.querySelector("code");
    const rawText = (codeEl ? codeEl.textContent : pre.textContent).replace(/\n+$/, "");
    const lines = rawText.split("\n");

    const wrap = document.createElement("div");
    wrap.className = "code-wrap";

    const bar = document.createElement("div");
    bar.className = "code-bar";
    bar.innerHTML = '<span>Python</span><button type="button" class="copy-btn">复制</button>';

    const copyBtn = bar.querySelector(".copy-btn");
    copyBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText(rawText).then(() => {
        copyBtn.textContent = "已复制";
        setTimeout(() => (copyBtn.textContent = "复制"), 1500);
      });
    });

    const newPre = document.createElement("pre");
    newPre.innerHTML = lines
      .map(
        (ln, idx) =>
          `<span class="code-line"><span class="line-num">${idx + 1}</span><span class="line-text">${highlightLine(ln)}</span></span>`
      )
      .join("");

    wrap.appendChild(bar);
    wrap.appendChild(newPre);
    pre.replaceWith(wrap);
  });

  // 5. Back to top button
  const backBtn = document.createElement("button");
  backBtn.className = "back-top";
  backBtn.type = "button";
  backBtn.title = "回到顶部";
  backBtn.textContent = "↑";
  backBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.documentElement.scrollTop = 0;
  });
  document.body.appendChild(backBtn);

  window.addEventListener(
    "scroll",
    () => {
      backBtn.classList.toggle("show", window.scrollY > 360);
    },
    { passive: true }
  );
})();

(function () {
  const problemSlugs = {
  "1": "two-sum",
  "2": "add-two-numbers",
  "3": "longest-substring-without-repeating-characters",
  "4": "median-of-two-sorted-arrays",
  "5": "longest-palindromic-substring",
  "11": "container-with-most-water",
  "15": "3sum",
  "17": "letter-combinations-of-a-phone-number",
  "19": "remove-nth-node-from-end-of-list",
  "20": "valid-parentheses",
  "21": "merge-two-sorted-lists",
  "22": "generate-parentheses",
  "23": "merge-k-sorted-lists",
  "24": "swap-nodes-in-pairs",
  "25": "reverse-nodes-in-k-group",
  "31": "next-permutation",
  "32": "longest-valid-parentheses",
  "33": "search-in-rotated-sorted-array",
  "34": "find-first-and-last-position-of-element-in-sorted-array",
  "35": "search-insert-position",
  "39": "combination-sum",
  "41": "first-missing-positive",
  "42": "trapping-rain-water",
  "45": "jump-game-ii",
  "46": "permutations",
  "48": "rotate-image",
  "49": "group-anagrams",
  "51": "n-queens",
  "53": "maximum-subarray",
  "54": "spiral-matrix",
  "55": "jump-game",
  "56": "merge-intervals",
  "62": "unique-paths",
  "64": "minimum-path-sum",
  "70": "climbing-stairs",
  "72": "edit-distance",
  "73": "set-matrix-zeroes",
  "74": "search-a-2d-matrix",
  "75": "sort-colors",
  "76": "minimum-window-substring",
  "78": "subsets",
  "79": "word-search",
  "84": "largest-rectangle-in-histogram",
  "94": "binary-tree-inorder-traversal",
  "98": "validate-binary-search-tree",
  "101": "symmetric-tree",
  "102": "binary-tree-level-order-traversal",
  "104": "maximum-depth-of-binary-tree",
  "105": "construct-binary-tree-from-preorder-and-inorder-traversal",
  "108": "convert-sorted-array-to-binary-search-tree",
  "114": "flatten-binary-tree-to-linked-list",
  "118": "pascals-triangle",
  "121": "best-time-to-buy-and-sell-stock",
  "124": "binary-tree-maximum-path-sum",
  "128": "longest-consecutive-sequence",
  "131": "palindrome-partitioning",
  "136": "single-number",
  "138": "copy-list-with-random-pointer",
  "139": "word-break",
  "141": "linked-list-cycle",
  "142": "linked-list-cycle-ii",
  "146": "lru-cache",
  "148": "sort-list",
  "152": "maximum-product-subarray",
  "153": "find-minimum-in-rotated-sorted-array",
  "155": "min-stack",
  "160": "intersection-of-two-linked-lists",
  "169": "majority-element",
  "189": "rotate-array",
  "198": "house-robber",
  "199": "binary-tree-right-side-view",
  "200": "number-of-islands",
  "206": "reverse-linked-list",
  "207": "course-schedule",
  "208": "implement-trie-prefix-tree",
  "215": "kth-largest-element-in-an-array",
  "226": "invert-binary-tree",
  "230": "kth-smallest-element-in-a-bst",
  "234": "palindrome-linked-list",
  "236": "lowest-common-ancestor-of-a-binary-tree",
  "238": "product-of-array-except-self",
  "239": "sliding-window-maximum",
  "240": "search-a-2d-matrix-ii",
  "279": "perfect-squares",
  "283": "move-zeroes",
  "287": "find-the-duplicate-number",
  "295": "find-median-from-data-stream",
  "300": "longest-increasing-subsequence",
  "322": "coin-change",
  "347": "top-k-frequent-elements",
  "394": "decode-string",
  "416": "partition-equal-subset-sum",
  "437": "path-sum-iii",
  "438": "find-all-anagrams-in-a-string",
  "543": "diameter-of-binary-tree",
  "560": "subarray-sum-equals-k",
  "739": "daily-temperatures",
  "763": "partition-labels",
  "994": "rotting-oranges",
  "1143": "longest-common-subsequence"
};
  document.querySelectorAll('main h2[id^="p"]').forEach((heading) => {
    const slug = problemSlugs[heading.id.slice(1)];
    if (!slug || heading.nextElementSibling?.classList.contains("problem-details")) return;
    let description = heading.nextElementSibling;
    while (description && description.tagName !== "H2") {
      if (description.tagName === "P" && description.textContent.includes("题意")) break;
      description = description.nextElementSibling;
    }
    const details = document.createElement("details");
    details.className = "problem-details";
    const summary = document.createElement("summary");
    summary.textContent = "查看题目 · 题意摘要与力扣原题";
    details.appendChild(summary);
    const content = document.createElement("div");
    content.className = "problem-description";
    if (description?.tagName === "P") content.appendChild(description);
    const link = document.createElement("a");
    link.href = "https://leetcode.cn/problems/" + slug + "/description/";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "在力扣打开原题 ↗";
    content.appendChild(link);
    details.appendChild(content);
    heading.after(details);
  });
})();

