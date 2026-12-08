const menuButton=document.querySelector(".menu-toggle");const nav=document.querySelector(".main-nav");
if(menuButton&&nav){menuButton.addEventListener("click",()=>{const open=menuButton.getAttribute("aria-expanded")==="true";menuButton.setAttribute("aria-expanded",String(!open));nav.classList.toggle("is-open",!open)});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{menuButton.setAttribute("aria-expanded","false");nav.classList.remove("is-open")}))}
const year=document.querySelector("#year");if(year)year.textContent=new Date().getFullYear();

// Interactive scratch-card introduction
(() => {
  const card = document.querySelector("#scratch-card");
  const canvas = document.querySelector("#scratch-canvas");
  const hint = document.querySelector("#scratch-hint");
  if (!card || !canvas || !hint) return;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  let drawing = false, revealed = false, lastCheck = 0;

  function paintSurface() {
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = rect.width, h = rect.height;
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, "#e7e7e7");
    gradient.addColorStop(.2, "#a9aaac");
    gradient.addColorStop(.4, "#f7f7f7");
    gradient.addColorStop(.62, "#b4b5b7");
    gradient.addColorStop(.82, "#eeeeef");
    gradient.addColorStop(1, "#999b9e");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < Math.floor(w * h / 5); i++) {
      ctx.fillStyle = Math.random() > .5 ? "rgba(255,255,255,.13)" : "rgba(35,35,35,.045)";
      ctx.fillRect(Math.random() * w, Math.random() * h, Math.random() * 2 + .3, 1);
    }
    ctx.fillStyle = "rgba(25,25,25,.62)";
    ctx.font = "500 10px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("SCRATCH TO REVEAL", w / 2, h / 2 + 4);
    ctx.globalCompositeOperation = "destination-out";
    revealed = false;
    hint.textContent = "A little curiosity goes a long way. Scratch to reveal.";
  }

  function scratch(event) {
    if (!drawing || revealed) return;
    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(event.clientX - rect.left, event.clientY - rect.top, 19, 0, Math.PI * 2);
    ctx.fill();
    if (Date.now() - lastCheck > 450) {
      lastCheck = Date.now();
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      for (let i = 3; i < pixels.length; i += 4) if (pixels[i] < 40) cleared++;
      if (cleared / (pixels.length / 4) > .52) {
        revealed = true;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        hint.textContent = "You found it. Now let’s make something together.";
      }
    }
  }

  canvas.addEventListener("pointerdown", event => {
    if (revealed) return;
    drawing = true;
    canvas.setPointerCapture(event.pointerId);
    scratch(event);
  });
  canvas.addEventListener("pointermove", scratch);
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(type =>
    canvas.addEventListener(type, () => { drawing = false; })
  );
  if ("ResizeObserver" in window) new ResizeObserver(paintSurface).observe(card);
  else window.addEventListener("resize", paintSurface);
  paintSurface();
})();
