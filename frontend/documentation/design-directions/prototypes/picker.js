/* Prototype switcher only. It is not part of any design. */
(() => {
  const pages = [["pink-paper", "Pink Paper"], ["the-board", "The Board"], ["after-hours", "After Hours"], ["evening-edition", "Evening Edition"]];
  const here = pages.findIndex(([f]) => location.pathname.includes(f));
  const go = (i) => { location.href = `${pages[(i + pages.length) % pages.length][0]}.html`; };
  const host = document.createElement("div");
  document.body.append(host);
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>
    nav{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9999;display:flex;gap:2px;padding:4px;background:#1b1b1b;border-radius:999px;box-shadow:0 6px 24px rgba(0,0,0,.35)}
    a{font:500 13px/1 system-ui,sans-serif;color:#cfcfcf;text-decoration:none;padding:10px 14px;border-radius:999px;white-space:nowrap}
    a:focus-visible{outline:2px solid #fff;outline-offset:-3px}
    a[aria-current]{background:#fff;color:#111}
    @media(max-width:560px){a:not([aria-current]) span{display:none}}
  </style><nav aria-label="Prototype">${pages.map(([f, n], i) => `<a href="${f}.html" ${i === here ? 'aria-current="page"' : ""}>${i + 1}<span> ${n}</span></a>`).join("")}</nav>`;
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (["1", "2", "3", "4"].includes(e.key)) go(+e.key - 1);
  });
})();
