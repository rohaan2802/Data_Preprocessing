(function(){
  const root = document.documentElement;
  const KEY = "dp-theme";
  const prefer = () => window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const apply = (t) => {
    root.setAttribute("data-theme", t);
    const btn = document.getElementById("theme-toggle");
    if (btn){
      btn.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
      btn.textContent = t === "dark" ? "\u263C" : "\u263E";
    }
  };
  apply(localStorage.getItem(KEY) || prefer());
  document.getElementById("theme-toggle")?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    localStorage.setItem(KEY, next);
    apply(next);
  });

  const menuBtn = document.getElementById("menu-toggle");
  const nav = document.getElementById("site-nav");
  menuBtn?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  nav?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open");
    menuBtn?.setAttribute("aria-expanded", "false");
  }));

  // active nav
  const sections = [...document.querySelectorAll("section[id]")];
  const links = [...document.querySelectorAll("#site-nav a")];
  const onScroll = () => {
    const y = window.scrollY + 90;
    let cur = sections[0]?.id;
    for (const s of sections){ if (s.offsetTop <= y) cur = s.id; }
    links.forEach(a => a.classList.toggle("is-on", a.getAttribute("href") === "#"+cur));
  };
  window.addEventListener("scroll", onScroll, {passive:true});
  onScroll();

  // gallery filter + search
  const shots = [...document.querySelectorAll(".shot")];
  const filters = [...document.querySelectorAll(".filter")];
  const search = document.getElementById("shot-search");
  let tag = "all";
  const paint = () => {
    const q = (search?.value || "").trim().toLowerCase();
    shots.forEach(s => {
      const tags = (s.getAttribute("data-tags") || "").toLowerCase();
      const text = (s.textContent || "").toLowerCase();
      const okTag = tag === "all" || tags.includes(tag);
      const okQ = !q || text.includes(q) || tags.includes(q);
      s.classList.toggle("hidden", !(okTag && okQ));
    });
  };
  filters.forEach(b => b.addEventListener("click", () => {
    filters.forEach(x => x.classList.remove("is-on"));
    b.classList.add("is-on");
    tag = b.getAttribute("data-filter") || "all";
    paint();
  }));
  search?.addEventListener("input", paint);

  // lightbox
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbCap = document.getElementById("lb-cap");
  const items = shots.map(s => {
    const img = s.querySelector("img");
    return {
      full: img?.getAttribute("data-full") || img?.getAttribute("src"),
      title: s.querySelector("h3")?.textContent || "",
      el: s
    };
  });
  let idx = 0;
  const show = (i) => {
    idx = (i + items.length) % items.length;
    const it = items[idx];
    lbImg.src = it.full;
    lbImg.alt = it.title;
    lbCap.textContent = (idx+1) + "/" + items.length + " \u2014 " + it.title;
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
  };
  const close = () => {
    lb.classList.remove("open");
    document.body.style.overflow = "";
  };
  shots.forEach((s,i) => s.addEventListener("click", () => show(i)));
  document.getElementById("lb-close")?.addEventListener("click", close);
  document.getElementById("lb-prev")?.addEventListener("click", () => show(idx-1));
  document.getElementById("lb-next")?.addEventListener("click", () => show(idx+1));
  lb?.addEventListener("click", (e) => { if (e.target === lb) close(); });
  document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(idx-1);
    if (e.key === "ArrowRight") show(idx+1);
  });

  const toTop = document.getElementById("to-top");
  const syncTop = () => toTop && toTop.classList.toggle("show", window.scrollY > 500);
  window.addEventListener("scroll", syncTop, {passive:true});
  syncTop();
  toTop?.addEventListener("click", () => window.scrollTo({top:0, behavior:"smooth"}));
})();
