const el = (id) => document.getElementById(id);
const menu = el("menu"),
  panel = el("contents"),
  shade = el("shade");
const links = Array.from(panel.querySelectorAll("a"));
const headings = links.map((a) => el(a.hash.slice(1)));
const narrow = matchMedia("(max-width:680px)");
function toggle(open) {
  panel.classList.toggle("open", open);
  shade.hidden = !open;
  menu.setAttribute("aria-expanded", String(open));
  if (open) el("close").focus();
}
menu.onclick = () => toggle(true);
shade.onclick = el("close").onclick = () => {
  toggle(false);
  menu.focus();
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !shade.hidden) el("close").click();
});
narrow.onchange = () => toggle(false);
let last;
function track() {
  const active =
    links[
      Math.max(
        0,
        headings.findLastIndex((h) => h.getBoundingClientRect().top < 120),
      )
    ];
  if (last === active) return;
  last?.removeAttribute("aria-current");
  active.setAttribute("aria-current", "location");
  last = active;
  if (
    !narrow.matches &&
    active.offsetTop + active.offsetHeight >
      panel.scrollTop + panel.clientHeight
  )
    panel.scrollTop = active.offsetTop - 80;
  if (active.offsetTop < panel.scrollTop)
    panel.scrollTop = active.offsetTop - 60;
}
for (const link of links) link.onclick = () => toggle(false);
document.querySelector("footer a").onclick = (e) => {
  if (narrow.matches) {
    e.preventDefault();
    toggle(true);
  } else {
    e.preventDefault();
    scrollTo(0, 0);
  }
};
if (location.hash === "#contents" && narrow.matches) toggle(true);
addEventListener("scroll", track, { passive: true });
addEventListener("load", track);
track();
