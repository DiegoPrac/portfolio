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

/* DVA Universe: one stage, two evergreen models; projects use existing JSON. */
(() => {
 const stage=document.querySelector(".universe-stage"),rig=document.querySelector(".dva-rig"),toggle=document.querySelector("#orbit-toggle");
 if(!stage||!rig||!toggle)return;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 let x=-12,y=-25,velocity=0,frame=0,last=0,visible=true,paused=reduced.matches,p=null,hover=null,hold=0;
 const models=[...document.querySelectorAll("[data-dva-model]")],switches=[...document.querySelectorAll("[data-dva-switch]")];
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const arm=document.querySelector(".dva-wave-limb"),greeting=document.querySelector("#dva-greeting"),hello=document.querySelector("#dva-hello"),avatar=models.find(m=>m.dataset.dvaModel==="avatar");let waveTimer=0,lastWave=0;
 function wave(message,force=false){if(!arm||!greeting||avatar?.hidden||!visible||document.hidden)return;if(!force&&performance.now()-lastWave<3200)return;lastWave=performance.now();clearTimeout(waveTimer);greeting.textContent=message;greeting.hidden=false;arm.classList.remove("is-waving");if(!reduced.matches&&!paused){void arm.offsetWidth;arm.classList.add("is-waving")}waveTimer=setTimeout(()=>{arm.classList.remove("is-waving");greeting.hidden=true},2000)}
 hello?.addEventListener("click",()=>{if(avatar?.hidden)switches.find(b=>b.dataset.dvaSwitch==="avatar")?.click();wave("Halo! Senang bertemu denganmu.",true)});
 stage.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")wave("Halo! Senang bertemu denganmu.")});
 stage.addEventListener("focus",()=>wave("Halo! Senang bertemu denganmu."));

 function draw(){rig.style.transform="rotateX("+x+"deg) rotateY("+y+"deg)"}
 function active(){return visible&&!document.hidden&&!paused&&!reduced.matches}
 function request(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
 function tick(t){frame=0;const dt=last?Math.min((t-last)/1000,.05):0;last=t;if(active()&&!p&&t>=hold){
  if(hover){x+=(hover.x-x)*Math.min(dt*7,1);y+=(hover.y-y)*Math.min(dt*7,1)}
  else{velocity+=(14-velocity)*Math.min(dt*2.5,1);y+=velocity*dt;x+=(-12+Math.sin(t/2400)*6-x)*Math.min(dt*2,1)}
 }draw();if(active())request();else last=0}
 function sync(){toggle.textContent=paused||reduced.matches?"Putar otomatis ▶":"Jeda rotasi Ⅱ";toggle.setAttribute("aria-pressed",String(paused||reduced.matches));toggle.disabled=reduced.matches;last=0;request()}
 function turn(dx,dy){x=clamp(x+dx,-65,65);y+=dy;hover=null;hold=performance.now()+850;draw();request()}
 function reset(){x=-12;y=-25;velocity=0;hover=null;hold=performance.now()+850;draw();request()}
 stage.addEventListener("pointerdown",e=>{if(p||(e.pointerType==="mouse"&&e.button!==0))return;hover=null;p={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),touch:e.pointerType!=="mouse",drag:e.pointerType==="mouse"};velocity=0;if(p.drag){stage.setPointerCapture(e.pointerId);stage.classList.add("is-dragging")}});
 stage.addEventListener("pointermove",e=>{
  if(p&&p.id===e.pointerId){
   const dx=e.clientX-p.x,dy=e.clientY-p.y,now=performance.now();
   if(!p.drag){if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>8){p=null;request();return}if(Math.abs(dx)<6)return;p.drag=true;stage.setPointerCapture(e.pointerId);stage.classList.add("is-dragging")}
   turn(-dy*.48,dx*.65);velocity=clamp(dx*.65/Math.max((now-p.t)/1000,.016),-85,85);p.x=e.clientX;p.y=e.clientY;p.t=now;
  }else if(e.pointerType==="mouse"&&active()){const rect=stage.getBoundingClientRect();if(!hover)hover={base:y,x,y};hover.x=-12-(e.clientY-rect.top-rect.height/2)/rect.height*45;hover.y=hover.base+(e.clientX-rect.left-rect.width/2)/rect.width*95;request()}
 });
 function release(e){if(!p||p.id!==e.pointerId)return;p=null;hover=null;hold=performance.now()+240;stage.classList.remove("is-dragging");request()}
 for(const event of ["pointerup","pointercancel","lostpointercapture"])stage.addEventListener(event,release);
 stage.addEventListener("pointerleave",e=>{hover=null;if(p&&!p.drag)release(e);request()});
 stage.addEventListener("keydown",e=>{const keys={ArrowLeft:[0,-30],ArrowRight:[0,30],ArrowUp:[-30,0],ArrowDown:[30,0]};if(keys[e.key]){e.preventDefault();turn(...keys[e.key])}});
 document.querySelectorAll("[data-turn]").forEach(b=>b.addEventListener("click",()=>turn(0,Number(b.dataset.turn)*45)));
 document.querySelector("#orbit-reset").addEventListener("click",reset);
 stage.addEventListener("dva:transform",()=>{hover=null;x=-7;y=Math.round(y/360)*360-8;velocity=0;hold=performance.now()+1800;draw();request()});
 toggle.addEventListener("click",()=>{paused=!paused;hover=null;sync()});
 reduced.addEventListener("change",()=>{paused=reduced.matches;sync()});
 switches.forEach(b=>b.addEventListener("click",()=>{const name=b.dataset.dvaSwitch;models.forEach(m=>m.hidden=m.dataset.dvaModel!==name);switches.forEach(s=>s.setAttribute("aria-pressed",String(s===b)));reset();if(name==="avatar")wave("Halo! Senang bertemu denganmu.",true);else{if(greeting)greeting.hidden=true;if(arm)arm.classList.remove("is-waving")}}));
 if("IntersectionObserver" in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;if(visible){request();if(!lastWave)wave("Halo! Senang bertemu denganmu.",true)}else if(frame){cancelAnimationFrame(frame);frame=0}},{threshold:0}).observe(stage);
 document.addEventListener("visibilitychange",()=>{last=0;if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0}else request()});
 draw();sync();
 const name=document.querySelector("#dva-project-title"),desc=document.querySelector("#dva-project-desc"),tech=document.querySelector("#dva-project-tech"),link=document.querySelector("#dva-project-link"),counter=document.querySelector("#dva-project-counter"),screen=document.querySelector("#dva-screen-title");
 const prev=document.querySelector("#dva-prev"),next=document.querySelector("#dva-next");
 if(!name||!desc||!tech||!link||!counter||!screen||!prev||!next)return;
 let projects=[],index=0;
 function safeUrl(raw){try{const u=new URL(raw,location.href);return u.protocol==="https:"?u.href:null}catch{return null}}
 function render(){const item=projects[index];if(!item)return;name.textContent=item.title;screen.textContent=item.title;desc.textContent=item.description||"";tech.textContent=(Array.isArray(item.tech)?item.tech:[]).slice(0,5).join(" · ");counter.textContent=(index+1)+" / "+projects.length;const url=safeUrl(item.demo||item.repository||"");link.href=item.demo||item.repository?url||"#proyek":"#proyek";link.textContent=url&&(item.demo||item.repository)?(item.demo?"Buka demo ↗":"Buka repositori ↗"):"Lihat daftar proyek ↓";if(link.href.startsWith(location.origin+location.pathname+"#")){link.removeAttribute("target")}else{link.target="_blank";link.rel="noopener noreferrer"}prev.disabled=next.disabled=projects.length<2}
 function move(delta){if(projects.length){index=(index+delta+projects.length)%projects.length;render();wave("Mari jelajahi proyek ini!",true)}}
 prev.addEventListener("click",()=>move(-1));next.addEventListener("click",()=>move(1));
 fetch(document.body.dataset.projectsUrl||"data/projects.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("projects");return r.json()}).then(data=>{if(!Array.isArray(data))throw Error("format");projects=data.filter(v=>v&&typeof v.title==="string");if(projects.length){index=Math.max(0,projects.findIndex(v=>v.id==="explorenusa"));render()}}).catch(()=>{counter.textContent="Daftar proyek tersedia di bawah."});
})();
