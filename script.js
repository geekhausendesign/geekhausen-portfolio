const menuButton=document.querySelector(".menu-toggle");const nav=document.querySelector(".main-nav");
if(menuButton&&nav){menuButton.addEventListener("click",()=>{const open=menuButton.getAttribute("aria-expanded")==="true";menuButton.setAttribute("aria-expanded",String(!open));nav.classList.toggle("is-open",!open)});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{menuButton.setAttribute("aria-expanded","false");nav.classList.remove("is-open")}))}
const year=document.querySelector("#year");if(year)year.textContent=new Date().getFullYear();


// Contact modal + form submission.
// Before launch, set FORM_ENDPOINT to the form endpoint configured to deliver to geekhausendesign@gmail.com.
(() => {
  const FORM_ENDPOINT = ""; // Example: https://formspree.io/f/your-form-id
  const modal = document.querySelector("#contact-modal");
  const form = document.querySelector("#contact-form");
  if (!modal || !form) return;
  const formView = document.querySelector("#contact-form-view");
  const success = document.querySelector("#contact-success");
  const note = document.querySelector("#contact-form-note");
  const email = document.querySelector("#visitor-email");
  const openers = document.querySelectorAll("#open-contact, .js-open-contact");
  const close = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  };
  const open = () => {
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    window.setTimeout(() => email.focus(), 60);
  };
  openers.forEach(button => button.addEventListener("click", event => {
    event.preventDefault();
    open();
  }));
  document.querySelector("#close-contact").addEventListener("click", close);
  document.querySelector("#close-success").addEventListener("click", close);
  modal.addEventListener("click", event => { if (event.target === modal) close(); });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) close();
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (!FORM_ENDPOINT) {
      note.textContent = "The contact form is not connected yet. Please try again later.";
      note.classList.add("is-error");
      return;
    }
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Sending…";
    note.classList.remove("is-error");
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Accept": "application/json" },
        body: new FormData(form)
      });
      if (!response.ok) throw new Error("Submission failed");
      formView.hidden = true;
      success.hidden = false;
    } catch (error) {
      note.textContent = "Your message could not be sent. Please try again in a moment.";
      note.classList.add("is-error");
      submit.disabled = false;
      submit.innerHTML = 'Send message <span>↗</span>';
    }
  });
})();


// Approved Geekhausen scratch-card interaction.
(() => {
  const card = document.querySelector("#scratch-card");
  const canvas = document.querySelector("#scratch-canvas");
  const hint = document.querySelector("#scratch-hint");
  if (!card || !canvas || !hint) return;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  let drawing = false, revealed = false, lastCheck = 0, activePointer = null, previous = null;
  let dpr = 1, brushWidth = 96;

  function paint() {
    const rect = card.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    brushWidth = window.matchMedia("(max-width:760px)").matches ? 78 : 96;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    [["#e8e8e8",0],["#aeb0b2",.18],["#f7f7f7",.38],["#b7b9bb",.58],["#eeeeef",.78],["#999b9e",1]]
      .forEach(([color, stop]) => gradient.addColorStop(stop, color));
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, rect.width, rect.height);
    for (let i = 0; i < Math.floor(rect.width * rect.height / 7); i++) {
      ctx.fillStyle = Math.random() > .5 ? "rgba(255,255,255,.13)" : "rgba(35,35,35,.045)";
      ctx.fillRect(Math.random() * rect.width, Math.random() * rect.height, Math.random() * 2 + .3, 1);
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#171815";
    const headlineSize = Math.max(32, Math.min(72, rect.width * .062));
    ctx.font = "600 " + headlineSize + "px Manrope,Arial,sans-serif";
    ctx.fillText("Looking for a creative?", rect.width / 2, rect.height / 2 - 12);
    ctx.fillStyle = "rgba(25,25,25,.62)";
    ctx.font = "500 18px 'DM Mono',monospace";
    ctx.fillText("SCRATCH TO REVEAL", rect.width / 2, rect.height / 2 + 34);
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    canvas.style.pointerEvents = "auto";
    drawing = false; revealed = false; activePointer = null; previous = null;
    hint.textContent = "A little curiosity goes a long way. Scratch to reveal.";
  }
  function point(x, y) {
    const rect = canvas.getBoundingClientRect();
    return { x: x - rect.left, y: y - rect.top };
  }
  function strokeTo(p) {
    if (!previous) {
      ctx.beginPath(); ctx.arc(p.x, p.y, brushWidth / 2, 0, Math.PI * 2); ctx.fill();
      previous = p; return;
    }
    const dx = p.x - previous.x, dy = p.y - previous.y;
    const distance = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(distance / Math.max(4, brushWidth * .13)));
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = brushWidth; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(previous.x, previous.y);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      ctx.lineTo(previous.x + dx * t, previous.y + dy * t);
    }
    ctx.stroke(); previous = p;
  }
  function checkProgress() {
    if (revealed || Date.now() - lastCheck < 450) return;
    lastCheck = Date.now();
    const sample = document.createElement("canvas");
    sample.width = 70; sample.height = 40;
    const sampleCtx = sample.getContext("2d", { willReadFrequently: true });
    sampleCtx.drawImage(canvas, 0, 0, 70, 40);
    const pixels = sampleCtx.getImageData(0, 0, 70, 40).data;
    let cleared = 0;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] < 40) cleared++;
    if (cleared / (pixels.length / 4) > .35) {
      revealed = true; drawing = false; previous = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.style.pointerEvents = "none";
      hint.textContent = "You found it. Now let’s make something together.";
    }
  }
  function move(x, y) {
    if (!drawing || revealed) return;
    strokeTo(point(x, y)); checkProgress();
  }
  if (window.PointerEvent) {
    canvas.addEventListener("pointerdown", event => {
      if (revealed) return;
      event.preventDefault(); drawing = true; activePointer = event.pointerId;
      try { canvas.setPointerCapture(event.pointerId); } catch (_) {}
      previous = null; move(event.clientX, event.clientY);
    }, { passive: false });
    canvas.addEventListener("pointermove", event => {
      if (!drawing || event.pointerId !== activePointer) return;
      event.preventDefault(); move(event.clientX, event.clientY);
    }, { passive: false });
    const stop = event => {
      if (activePointer !== null && event.pointerId !== activePointer) return;
      drawing = false; activePointer = null; previous = null;
    };
    ["pointerup","pointercancel","lostpointercapture"].forEach(type => canvas.addEventListener(type, stop));
  } else {
    canvas.addEventListener("touchstart", event => {
      if (revealed) return; event.preventDefault(); drawing = true;
      const touch = event.changedTouches[0]; move(touch.clientX, touch.clientY);
    }, { passive: false });
    canvas.addEventListener("touchmove", event => {
      if (!drawing) return; event.preventDefault();
      const touch = event.changedTouches[0]; move(touch.clientX, touch.clientY);
    }, { passive: false });
    ["touchend","touchcancel"].forEach(type => canvas.addEventListener(type, () => { drawing = false; previous = null; }));
  }
  if ("ResizeObserver" in window) new ResizeObserver(() => { if (!drawing) paint(); }).observe(card);
  else window.addEventListener("resize", () => { if (!drawing) paint(); });
  paint();
})();

