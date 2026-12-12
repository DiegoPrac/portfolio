// Tema, gerakan ringan, dan galeri sertifikat. Tidak memerlukan library animasi.
const themeButton = document.querySelector("#theme-button");
const themeRoot = document.documentElement;
try {
  themeRoot.dataset.theme = localStorage.getItem("diego-theme") || "dark";
} catch {}
function updateThemeButton() {
  const dark = themeRoot.dataset.theme === "dark";
  themeButton.textContent = dark ? "☀" : "☾";
  themeButton.setAttribute(
    "aria-label",
    dark ? "Ganti ke tema terang" : "Ganti ke tema gelap",
  );
}
themeButton.hidden = false;
updateThemeButton();
themeButton.addEventListener("click", () => {
  themeRoot.dataset.theme =
    themeRoot.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("diego-theme", themeRoot.dataset.theme);
  } catch {}
  updateThemeButton();
});
const motionButton = document.querySelector("#motion-button");
const technologyTrack = document.querySelector("#technology-track");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let motionPaused = reducedMotion.matches;
let technologyVisible = true;
let pageVisible = !document.hidden;
function updateMotion() {
  technologyTrack.classList.toggle("is-paused", motionPaused || !technologyVisible || !pageVisible);
  motionButton.setAttribute("aria-pressed", String(motionPaused));
  motionButton.textContent = motionPaused
    ? "Putar animasi ▷"
    : "Jeda animasi Ⅱ";
}
motionButton.hidden = false;
updateMotion();
motionButton.addEventListener("click", () => {
  motionPaused = !motionPaused;
  updateMotion();
});
reducedMotion.addEventListener("change", (event) => {
  motionPaused = event.matches;
  updateMotion();
});
if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 },
  );
  document
    .querySelectorAll(
      ".section-heading, .about-layout, .skills-layout, .award-feature",
    )
    .forEach((section) => {
      section.classList.add("reveal-ready");
      observer.observe(section);
    });
}

// Hentikan animasi saat di luar layar atau tab tidak aktif.
if ('IntersectionObserver' in window) {
  const motionObserver = new IntersectionObserver(entries => {
    technologyVisible = entries[0].isIntersecting;
    updateMotion();
  }, {rootMargin:'80px'});
  motionObserver.observe(document.querySelector('.technology-section'));
}
document.addEventListener('visibilitychange', () => {
  pageVisible = !document.hidden;
  updateMotion();
});

let certificates = [];
let certificateCategory = "all";
let certificateFocus;
const certificateList = document.querySelector("#certificate-list");
const certificateFilters = document.querySelector("#certificate-filters");
const certificateDialog = document.querySelector("#project-dialog");
function renderCertificates() {
  const selected = certificates.filter(
    (cert) =>
      certificateCategory === "all" || cert.category === certificateCategory,
  );
  certificateList.replaceChildren();
  selected.forEach((cert) => {
    const card = element("article", "certificate-card");
    const cover = element("a", "certificate-cover");
    cover.href = cert.file;
    cover.target = "_blank";
    cover.rel = "noopener";
    const image = element("img");
    image.src = cert.image;
    image.loading = "lazy";
    image.decoding = "async";
    image.alt = "Pratinjau sertifikat " + cert.title;
    image.width = 1200;
    image.height = 850;
    cover.append(
      image,
      element("span", "certificate-view", "Lihat dokumen ↗"),
    );
    cover.addEventListener("click", (event) => {
      event.preventDefault();
      showCertificate(cert, cover);
    });
    const copy = element("div", "certificate-copy");
    copy.append(
      element("span", "certificate-category", cert.category),
      element("h3", "", cert.title),
      element("p", "", cert.issuer),
      element("time", "", cert.date),
      element("p", "certificate-note", cert.note),
    );
    const quickDownload = element("a", "text-link", "Unduh sertifikat ↓"); quickDownload.href = cert.file; quickDownload.download = cert.id + "." + cert.file.split(".").pop().split("?")[0]; copy.append(quickDownload); card.append(cover, copy);
    certificateList.append(card);
  });
  document.querySelector("#certificate-count").textContent =
    selected.length + " dokumen";
}
function showCertificate(cert, trigger) {
  certificateFocus = trigger;
  const content = document.querySelector("#dialog-content");
  content.replaceChildren();
  const title = element("h2", "", cert.title);
  title.id = "dialog-title";
  const image = element("img", "certificate-dialog-image");
  image.src = cert.image;
  image.alt = "Sertifikat " + cert.title;
  const original = element("a", "text-link", "Buka dokumen asli ↗");
  original.href = cert.file;
  original.target = "_blank";
  original.rel = "noopener";
  const download = element("a", "text-link", "Unduh dokumen ↓");
  download.href = cert.file;
  download.download = cert.id + "." + cert.file.split(".").pop().split("?")[0];
  const actions = element("div", "dialog-links");
  actions.append(original, download);
  content.append(
    element("p", "eyebrow", cert.issuer + " · " + cert.date),
    title,
    image,
    element("p", "", cert.note),
    actions,
  );
  certificateDialog.showModal();
}
certificateDialog.addEventListener("close", () => {
  if (certificateFocus) {
    certificateFocus.focus();
    certificateFocus = null;
  }
});
certificateFilters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  certificateCategory = button.dataset.category;
  certificateFilters.querySelectorAll("button").forEach((item) => {
    item.classList.toggle("active", item === button);
    item.setAttribute("aria-pressed", String(item === button));
  });
  renderCertificates();
});
async function loadCertificates() {
  try {
    const embedded = document.querySelector("#certificate-data");
    if (embedded) certificates = JSON.parse(embedded.textContent);
    else {
      const response = await fetch("data/certificates.json", { cache: "no-cache" });
      if (!response.ok) throw new Error();
      certificates = await response.json();
    }
    renderCertificates();
    certificateFilters.hidden = false;
  } catch {
    document.querySelector("#certificate-status").textContent =
      "Galeri ringkas ditampilkan. Dokumen asli tetap bisa dibuka.";
  }
}
loadCertificates();

/* 3D interaction: CSS transforms only, redraw on input, no permanent render loop. */
(() => {
const stage=document.querySelector(".orbit-stage"),cube=document.querySelector(".orbit-cube"),status=document.querySelector("#orbit-status");
if(!stage||!cube)return;
let x=-16,y=-28,p=null,frame=0;
const labels=["Web · Laravel / JS","Data · SQL / MySQL","Design · Figma","AI · Gemini API"];
function draw(){frame=0;cube.style.transform="rotateX("+x+"deg) rotateY("+y+"deg)";const angle=((Math.round(y/90)%4)+4)%4;const tilt=((x%360)+360)%360;status.textContent=tilt>45&&tilt<135?"Deploy · Git / Docker":tilt>225&&tilt<315?"Quality · Testing":labels[angle];}
function request(){if(!frame)frame=requestAnimationFrame(draw)}
function turn(dx,dy){x+=dx;y+=dy;request()}
stage.addEventListener("pointerdown",e=>{if(e.button!==0&&e.pointerType==="mouse")return;p={id:e.pointerId,x:e.clientX,y:e.clientY};stage.setPointerCapture(e.pointerId)});
stage.addEventListener("pointermove",e=>{if(!p||p.id!==e.pointerId)return;turn(-(e.clientY-p.y)*.55,(e.clientX-p.x)*.55);p.x=e.clientX;p.y=e.clientY});
for(const event of ["pointerup","pointercancel","lostpointercapture"])stage.addEventListener(event,()=>{p=null});
stage.addEventListener("keydown",e=>{const m={ArrowLeft:[0,-30],ArrowRight:[0,30],ArrowUp:[-30,0],ArrowDown:[30,0]};if(m[e.key]){e.preventDefault();turn(...m[e.key])}});
document.querySelectorAll("[data-turn]").forEach(b=>b.addEventListener("click",()=>turn(0,Number(b.dataset.turn)*90)));
document.querySelector("#orbit-reset").addEventListener("click",()=>{x=-16;y=-28;request()});
draw();
})();
