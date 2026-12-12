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

/* DVA Core: auto-orbit, direct manipulation and accessible motion controls. */
(() => {
  const stage=document.querySelector(".orbit-stage"), cube=document.querySelector(".orbit-cube"), status=document.querySelector("#orbit-status"), toggle=document.querySelector("#orbit-toggle");
  if(!stage||!cube||!status||!toggle)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let x=-16,y=-28,p=null,frame=0,last=0,visible=true,paused=reduced.matches,holdUntil=0,velocity=0, hover=null;
  const labels=["Web · Laravel / JS","Data · SQL / MySQL","Design · Figma","AI · Gemini API"];
  const mod=(n,m)=>((n%m)+m)%m;
  function draw(){
    cube.style.transform="rotateX("+x+"deg) rotateY("+y+"deg)";
    const tilt=mod(x,360),angle=mod(Math.round(y/90),4);
    const label=tilt>45&&tilt<135?"Deploy · Git / Docker":tilt>225&&tilt<315?"Quality · Testing":labels[angle];
    if(status.textContent!==label)status.textContent=label;
  }
  function active(){return visible&&!document.hidden&&!paused&&!reduced.matches}
  function request(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
  function tick(t){
    frame=0;const dt=last?Math.min((t-last)/1000,.05):0;last=t;
    if(active()&&!p){
      if(hover&&t>=holdUntil){
        x+=(hover.x-x)*Math.min(dt*7,1);y+= (hover.y-y)*Math.min(dt*7,1);
      }else if(t>=holdUntil){
        velocity+=(18-velocity)*Math.min(dt*2.5,1);y+=velocity*dt;
        x+=(-16+Math.sin(t/2200)*8-x)*Math.min(dt*2,1);
      }
    }
    draw();if(active())request();else last=0;
  }
  function sync(){toggle.textContent=paused||reduced.matches?"Putar otomatis ▶":"Jeda rotasi Ⅱ";toggle.setAttribute("aria-pressed",String(paused||reduced.matches));toggle.disabled=reduced.matches;last=0;request()}
  function turn(dx,dy){x=Math.max(-85,Math.min(85,x+dx));y+=dy;hover=null;holdUntil=performance.now()+1000;draw();request()}
  stage.addEventListener("pointerdown",e=>{
    if(p||(e.pointerType==="mouse"&&e.button!==0))return;
    hover=null;p={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};velocity=0;stage.setPointerCapture(e.pointerId);stage.classList.add("is-dragging");
  });
  stage.addEventListener("pointermove",e=>{
    if(p&&p.id===e.pointerId){
      const now=performance.now(),dx=e.clientX-p.x,dy=e.clientY-p.y;
      turn(-dy*.55,dx*.65);velocity=Math.max(-110,Math.min(110,dx*.65/Math.max((now-p.t)/1000,.016)));
      p={id:e.pointerId,x:e.clientX,y:e.clientY,t:now};
    }else if(e.pointerType==="mouse"&&active()){
      const rect=stage.getBoundingClientRect();
      if(!hover)hover={base:y,x,y};
      hover.x=-16-(e.clientY-rect.top-rect.height/2)/rect.height*46;
      hover.y=hover.base+(e.clientX-rect.left-rect.width/2)/rect.width*95;
      request();
    }
  });
  function release(e){if(!p||p.id!==e.pointerId)return;p=null;hover=null;holdUntil=performance.now()+280;stage.classList.remove("is-dragging");request()}
  for(const event of ["pointerup","pointercancel","lostpointercapture"])stage.addEventListener(event,release);
  stage.addEventListener("pointerleave",()=>{hover=null;request()});
  stage.addEventListener("keydown",e=>{const keys={ArrowLeft:[0,-30],ArrowRight:[0,30],ArrowUp:[-30,0],ArrowDown:[30,0]};if(keys[e.key]){e.preventDefault();turn(...keys[e.key])}});
  document.querySelectorAll("[data-turn]").forEach(b=>b.addEventListener("click",()=>turn(0,Number(b.dataset.turn)*90)));
  document.querySelector("#orbit-reset").addEventListener("click",()=>{x=-16;y=-28;velocity=0;hover=null;holdUntil=performance.now()+1200;draw();request()});
  toggle.addEventListener("click",()=>{paused=!paused;hover=null;sync()});
  reduced.addEventListener("change",()=>{paused=reduced.matches;sync()});
  if("IntersectionObserver" in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;if(visible)request();else if(frame){cancelAnimationFrame(frame);frame=0}},{threshold:0}).observe(stage);
  document.addEventListener("visibilitychange",()=>{last=0;if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0}else request()});
  draw();sync();
})();
