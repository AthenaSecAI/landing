/* ==========================================================
   Command-line background (Features + How it works)
   To REMOVE it: comment out the <canvas class="cmd-bg"> lines in index.html
   (or the <script> tag for this file). Nothing else needs to change.
   ========================================================== */
const CMD = {
  fontSize: 13,
  lineHeight: 26,
  base: "rgba(255,255,255,0.17)",   // normal text colour (raise the last number for brighter text)
  log:  "rgba(101,178,255,0.26)",   // lines that start with [
  glow: [101, 178, 255],            // colour of the spotlight around the mouse (r, g, b)
  glowRadius: 170,                  // size of the spotlight in px
  typeSpeed: 0.55,                  // characters typed per frame
  lines: [
    "$ ./scripts/install.sh",
    "$ docker compose up -d wazuh-manager",
    "$ systemctl status wazuh-agent",
    "$ tail -f /var/ossec/logs/alerts/alerts.json",
    "$ athena triage --alert 4821 --model llama3",
    "$ curl -s https://misp.local/events/restSearch",
    "$ psql -d athenasec -c 'SELECT * FROM cases;'",
    "$ git pull origin main",
    "[WAZUH] rule 5710 fired: sshd brute force from 203.0.113.7",
    "[ML] event 18342 classified suspicious (score 0.93)",
    "[MISP] IOC match 198.51.100.23 (tag: botnet)",
    "[LANGGRAPH] investigate -> enrich -> decide",
    "[OLLAMA] model loaded in 2.1s",
    "[CORTEX] analyzer finished: report ready",
    "[POLICY] block_ip needs approval, case #207 created",
    "[OK] response authorised: isolate host web-02",
  ],
};

(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = { x: -9999, y: -9999 };
  window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = () => CMD.lines[Math.floor(Math.random() * CMD.lines.length)];
  const NOISE = "01#$%&@*<>/\\";

  function start(canvas) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, charW = 8, rows = [], running = false;

    function reset(r, initial) {
      r.text = pick();
      r.x = (0.3 + 0.7 * Math.random()) * Math.max(0, w - r.text.length * charW);   // leans right
      r.shown = reduce ? r.text.length : initial ? Math.random() * r.text.length : 0;
      r.delay = reduce ? 0 : rand(0, initial ? 200 : 260);
      r.hold = rand(140, 420);
      r.fade = 1;
      r.glitch = 0;
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${CMD.fontSize}px "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace`;
      ctx.textBaseline = "top";
      charW = ctx.measureText("M").width;
      rows = Array.from({ length: Math.floor(h / CMD.lineHeight) }, (_, i) => {
        const r = { y: i * CMD.lineHeight + 4 };
        reset(r, true);
        return r;
      });
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const box = canvas.getBoundingClientRect();
      const mx = mouse.x - box.left, my = mouse.y - box.top;
      const [gr, gg, gb] = CMD.glow;

      rows.forEach((r) => {
        if (!reduce) {
          if (r.delay > 0) { r.delay--; return; }
          const len = r.text.length;
          if (r.shown < len) r.shown += CMD.typeSpeed * rand(0.6, 1.4);
          else if (r.hold-- <= 0) { r.fade -= 0.03; if (r.fade <= 0) { reset(r, false); return; } }
        }
        const len = r.text.length;
        const n = Math.min(len, Math.floor(r.shown));
        let text = r.text.slice(0, n);

        // mouse passes over a finished line -> it scrambles for a moment
        const done = n >= len;
        if (!reduce && done && r.glitch <= 0 && Math.abs(my - (r.y + 8)) < 14 && mx > r.x - 20 && mx < r.x + len * charW + 20) r.glitch = 22;
        if (r.glitch > 0) {
          r.glitch--;
          text = [...text].map((c) => (c !== " " && Math.random() < 0.35 ? NOISE[Math.floor(Math.random() * NOISE.length)] : c)).join("");
        }

        ctx.globalAlpha = r.fade;
        ctx.fillStyle = r.text[0] === "[" ? CMD.log : CMD.base;
        ctx.fillText(text, r.x, r.y);
        if (!done && !reduce) ctx.fillRect(r.x + n * charW, r.y, charW * 0.6, CMD.fontSize);   // typing cursor

        // spotlight: letters near the mouse light up
        if (!reduce && Math.abs(my - (r.y + 8)) < CMD.glowRadius) {
          for (let i = 0; i < n; i++) {
            const cx = r.x + i * charW + charW / 2;
            const t = 1 - Math.hypot(cx - mx, r.y + 8 - my) / CMD.glowRadius;
            if (t > 0 && text[i] !== " ") {
              ctx.globalAlpha = r.fade * t * 0.9;
              ctx.fillStyle = `rgb(${gr},${gg},${gb})`;
              ctx.fillText(text[i], r.x + i * charW, r.y);
            }
          }
        }
      });
      ctx.globalAlpha = 1;
    }

    function loop() { if (!running) return; draw(); requestAnimationFrame(loop); }

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
    resize();
    window.addEventListener("resize", resize);

    if (reduce) return;                                   // static picture only
    new IntersectionObserver(([e]) => {                   // only animate while on screen
      const on = e.isIntersecting;
      if (on && !running) { running = true; loop(); } else if (!on) running = false;
    }).observe(canvas);
  }

  document.querySelectorAll(".cmd-bg").forEach(start);
})();
