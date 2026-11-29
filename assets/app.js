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
