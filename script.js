const CATEGORIES = ["All", "Dash", "Racing", "Runner", "Puzzle", "Video", "AI", "Search"];

const ITEMS = [
  { title: "Cube Dash (Your Build)", category: "Dash", type: "frame", src: "games/cube-dash/index.html" },
  { title: "Stunt Bike (Your Build)", category: "Racing", type: "frame", src: "games/stunt-bike/index.html" },
  { title: "Tunnel Run (Your Build)", category: "Runner", type: "frame", src: "games/tunnel-run/index.html" },
  { title: "2048 (Open-Source)", category: "Puzzle", type: "frame", src: "games/2048/index.html" },
  { title: "YouTube Embed", category: "Video", type: "youtube", videoId: "dQw4w9WgXcQ" },
  { title: "AI Assistant", category: "AI", type: "ai", endpoint: "/api/chat" },
  { title: "DuckDuckGo Search", category: "Search", type: "ddg" }
];

let activeCategory = "All";
const tabs = document.getElementById("tabs");
const grid = document.getElementById("grid");
const search = document.getElementById("search");
const viewer = document.getElementById("viewer");
const viewerTitle = document.getElementById("viewer-title");
const viewerBody = document.getElementById("viewer-body");

document.getElementById("close-viewer").addEventListener("click", () => {
  viewerBody.innerHTML = "";
  viewer.close();
});

function renderTabs() {
  tabs.innerHTML = CATEGORIES.map(
    c => `<button class="${c === activeCategory ? "active" : ""}" data-cat="${c}">${c}</button>`
  ).join("");
  tabs.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      renderTabs();
      renderGrid();
    });
  });
}

function renderGrid() {
  const q = search.value.trim().toLowerCase();
  const list = ITEMS.filter(item => {
    const matchCat = activeCategory === "All" || item.category === activeCategory;
    const matchText = item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
    return matchCat && matchText;
  });

  grid.innerHTML = list.map(item => `
    <button class="card" data-idx="${ITEMS.indexOf(item)}">
      <strong>${item.title}</strong>
      <div class="meta">${item.category}</div>
    </button>
  `).join("");

  grid.querySelectorAll(".card").forEach(card => {
    card.addEventListener("click", () => openItem(ITEMS[Number(card.dataset.idx)]));
  });
}

function openItem(item) {
  viewerTitle.textContent = item.title;
  viewerBody.innerHTML = "";

  if (item.type === "frame") {
    viewerBody.innerHTML = `<iframe src="${item.src}" title="${item.title}"></iframe>`;
  } else if (item.type === "youtube") {
    viewerBody.innerHTML = `
      <form id="yt-form" style="display:flex;gap:8px;margin-bottom:12px;">
        <input id="yt-id" value="${item.videoId}" placeholder="11-character YouTube video ID" style="flex:1;" />
        <button type="submit">Load</button>
      </form>
      <iframe id="yt-frame" src="https://youtube-nocookie.com{item.videoId}" allowfullscreen></iframe>
    `;
    document.getElementById("yt-form").addEventListener("submit", e => {
      e.preventDefault();
      const id = document.getElementById("yt-id").value.trim();
      if (/^[a-zA-Z0-9_-]{11}$/.test(id)) {
        document.getElementById("yt-frame").src = `https://youtube-nocookie.com{id}`;
      }
    });
  } else if (item.type === "ai") {
    viewerBody.innerHTML = `
      <form id="ai-form" style="display:flex;gap:8px;margin-bottom:12px;">
        <input id="ai-prompt" placeholder="Ask something..." style="flex:1;" />
        <button type="submit">Send</button>
      </form>
      <pre id="ai-out" style="white-space:pre-wrap;margin:0;">Connect ${item.endpoint} on a backend to answer prompts.</pre>
    `;
    document.getElementById("ai-form").addEventListener("submit", async e => {
      e.preventDefault();
      const out = document.getElementById("ai-out");
      const prompt = document.getElementById("ai-prompt").value.trim();
      if (!prompt) return;
      out.textContent = "Thinking...";
      try {
        const res = await fetch(item.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt })
        });
        const data = await res.json();
        out.textContent = data.reply || "No reply field returned.";
      } catch {
        out.textContent = "No backend connected yet. GitHub Pages only serves static files.";
      }
    });
  } else if (item.type === "ddg") {
    viewerBody.innerHTML = `
      <form id="ddg-form" style="display:flex;gap:8px;margin-bottom:12px;">
        <input id="ddg-q" placeholder="Search DuckDuckGo..." style="flex:1;" />
        <button type="submit">Open</button>
      </form>
      <p class="meta" style="margin:0;">
        Opens results in a new tab—DuckDuckGo blocks iframes, and static sites cannot act as a web browser.
      </p>
    `;
    document.getElementById("ddg-form").addEventListener("submit", e => {
      e.preventDefault();
      const q = document.getElementById("ddg-q").value.trim();
      if (!q) return;
      const url = `https://duckduckgo.com{encodeURIComponent(q)}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  viewer.showModal();
}

search.addEventListener("input", renderGrid);
renderTabs();
renderGrid();
