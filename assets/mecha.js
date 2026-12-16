/* RX-0 visual transform controller — silent, no audio or music. */
(() => {
 const stage=document.querySelector(".universe-stage"), model=document.querySelector(".mech-model"), transform=document.querySelector("#mech-transform"), modeLabel=document.querySelector("#mech-mode-label"), modeHud=document.querySelector(".mech-mode-hud"), avatarButton=document.querySelector('[data-dva-switch="avatar"]'), coreButton=document.querySelector('[data-dva-switch="core"]');
 if(!stage||!model||!transform||!modeLabel||!modeHud)return;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 let ntd=false,busy=false,timer=0;
 function update(){model.dataset.mode=ntd?"ntd":"unicorn";stage.classList.toggle("is-ntd",ntd&&!model.hidden);transform.setAttribute("aria-pressed",String(ntd));transform.textContent=ntd?"Transform · Unicorn":"Transform · NT-D";modeLabel.textContent=ntd?"NT-D / DESTROY MODE":"UNICORN MODE";modeHud.querySelector("small").textContent=ntd?"PSYCHO-FRAME / ACTIVE":"PSYCHO-FRAME / STANDBY"}
 function finish(){busy=false;transform.disabled=false;stage.classList.remove("is-transforming")}
 transform.addEventListener("click",()=>{if(busy)return;if(model.hidden)avatarButton?.click();stage.dispatchEvent(new Event("dva:transform"));ntd=!ntd;update();if(reduced.matches)return;busy=true;transform.disabled=true;stage.classList.add("is-transforming");clearTimeout(timer);timer=setTimeout(finish,1450)});
 avatarButton?.addEventListener("click",()=>{modeHud.hidden=false;update()});
 coreButton?.addEventListener("click",()=>{stage.classList.remove("is-ntd");modeHud.hidden=true;clearTimeout(timer);finish()});
 update();
})();
