(function () {
  const mount = document.getElementById("autovim-sim-mount");
  if (!mount) return;

  const style = document.createElement("style");
  style.textContent = `
    #autovim-sim {
      margin: 0.75rem 0 1.25rem;
      border: 1px solid #444;
      background: #000000;
      color: #e5e5e5;
      font-family: Consolas, "Courier New", monospace;
      max-width: 100%;
      box-sizing: border-box;
    }

    #autovim-sim *,
    #autovim-sim *::before,
    #autovim-sim *::after {
      box-sizing: border-box;
    }

    #autovim-sim .sim-panes {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      width: 100%;
    }

    @media (max-width: 820px) {
      #autovim-sim .sim-panes {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    #autovim-sim .vim-pane {
      display: flex;
      flex-direction: column;
      min-width: 0;
      background: #000000;
      color: #d4d4d4;
      border-right: 1px solid #444;
    }

    @media (max-width: 820px) {
      #autovim-sim .vim-pane {
        border-right: none;
        border-bottom: 1px solid #444;
      }
    }

    #autovim-sim .vim-titlebar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.2rem 0.45rem;
      background: #2b2b2b;
      color: #e0e0e0;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 0.78rem;
      border-bottom: 1px solid #3a3a3a;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    #autovim-sim .vim-body {
      position: relative;
      flex: 1 1 auto;
      min-width: 0;
      padding: 0.4rem 0.5rem 0.25rem;
      background: #000000;
    }

    #autovim-sim textarea#sim-script {
      position: relative;
      z-index: 2;
      display: block;
      width: 100%;
      max-width: 100%;
      overflow-y: hidden;
      border: none;
      outline: none;
      background: transparent;
      color: #e6e6e6;
      font-family: Consolas, "Courier New", monospace;
      font-size: 0.85rem;
      line-height: 1.35;
      tab-size: 4;
    }

    #autovim-sim .vim-tildes {
      position: relative;
      z-index: 1;
      color: #3b5bdb;
      font-family: Consolas, "Courier New", monospace;
      font-size: 0.85rem;
      line-height: 1.35;
      user-select: none;
      pointer-events: none;
      margin-top: 0.2rem;
    }

    #autovim-sim .vim-cmdline {
      padding: 0.25rem 0.5rem;
      background: #000000;
      color: #d4d4d4;
      font-family: Consolas, "Courier New", monospace;
      font-size: 0.82rem;
      border-top: 1px solid #1e1e1e;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    #autovim-sim .browser-pane {
      display: flex;
      flex-direction: column;
      min-width: 0;
      background: #2b2b2b;
    }

    #autovim-sim .browser-bar {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.25rem 0.5rem;
      background: #333333;
      color: #dddddd;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 0.78rem;
      border-bottom: 1px solid #444;
      min-width: 0;
    }

    #autovim-sim .browser-url {
      flex: 1 1 auto;
      min-width: 0;
      padding: 0.15rem 0.4rem;
      background: #1b1b1b;
      color: #cccccc;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    #autovim-sim .plot-stage {
      flex: 1 1 auto;
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 0;
      padding: 0.75rem;
      background: #ffffff;
    }

    #autovim-sim canvas#sim-canvas {
      display: block;
      max-width: 100%;
      height: auto;
    }
  `;
  document.head.appendChild(style);

  mount.innerHTML = `
    <div id="autovim-sim">
      <div class="sim-panes">
        <div class="vim-pane">
          <div class="vim-titlebar">
            <span>script.py (~\\Documents\\script) - VIM</span>
            <span>☐ ✕</span>
          </div>
          <div class="vim-body">
            <textarea id="sim-script" spellcheck="false" aria-label="Vim buffer"></textarea>
            <div class="vim-tildes" aria-hidden="true">~<br>~<br>~<br>~<br>~<br>~</div>
          </div>
          <div class="vim-cmdline" id="sim-cmdline">:!python script.py && powershell -NoP -Sta -Command "$w = New-Object -ComObject WScript.Shell; if ($w.AppActivate('Google Chrome')) { Start-Sleep -Milliseconds 100; $w.SendKeys('{F5}') }"</div>
        </div>

        <div class="browser-pane">
          <div class="browser-bar">
            <span>fig.png</span>
            <span class="browser-url" id="sim-url">File C:/Users/tomss/Documents/script/view.html?t=0</span>
          </div>
          <div class="plot-stage">
            <canvas id="sim-canvas" width="560" height="350" aria-label="Plot output"></canvas>
          </div>
        </div>
      </div>
    </div>
  `;

  const PRESETS = {
    quad: {
      fn: (x) => x * x,
      code: [
        "from pathlib import Path",
        "import numpy as np",
        "import matplotlib.pyplot as plt",
        "",
        "plt.rcParams.update({",
        '    "text.usetex": True,',
        "})",
        "",
        "def f(x):",
        "    return x**2",
        "",
        "x = np.linspace(-5, 5, 100)",
        "y = f(x)",
        "",
        "fig, ax = plt.subplots(figsize=(8, 5))",
        "ax.plot(x, y)",
        "plt.xticks([])",
        "plt.yticks([])",
        'ax.set_xlabel(r"$x$")',
        'ax.set_ylabel(r"$f(x)$")',
        "",
        'fig.savefig(Path(__file__).resolve().parent / "fig.png", dpi=300, bbox_inches="tight")'
      ].join("\n")
    }
  };

  const root = document.getElementById("autovim-sim");
  const textarea = document.getElementById("sim-script");
  const cmdline = document.getElementById("sim-cmdline");
  const urlEl = document.getElementById("sim-url");
  const canvas = document.getElementById("sim-canvas");

  function parseReturnExpr(sourceText) {
    const match = sourceText.match(/def\s+f\s*\(\s*x\s*\)\s*:\s*\n\s*return\s+([^\n]+)/);
    return match ? match[1].trim() : null;
  }

  function compileUserFunction(exprStr) {
    if (!exprStr) return null;
    const cleaned = exprStr
      .replace(/\bnp\.sin\b/g, "Math.sin")
      .replace(/\bnp\.cos\b/g, "Math.cos")
      .replace(/\bnp\.tan\b/g, "Math.tan")
      .replace(/\bnp\.exp\b/g, "Math.exp")
      .replace(/\bnp\.sqrt\b/g, "Math.sqrt")
      .replace(/\bnp\.abs\b/g, "Math.abs")
      .replace(/\bnp\.pi\b/g, "Math.PI");

    if (!/^[0-9xX+\-*/().,\sMathsincoxtpqrbPIeE]+$/.test(cleaned)) {
      return null;
    }

    try {
      const fn = new Function("x", `"use strict"; return (${cleaned});`);
      const testVal = fn(1.5);
      if (typeof testVal !== "number" || !Number.isFinite(testVal)) return null;
      return fn;
    } catch (_) {
      return null;
    }
  }

  function drawPlot(fn) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const padLeft = 42;
    const padRight = 16;
    const padTop = 16;
    const padBottom = 38;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    const xMin = -5;
    const xMax = 5;
    const samples = 200;
    const pts = [];

    let yMin = Infinity;
    let yMax = -Infinity;

    for (let i = 0; i <= samples; i++) {
      const x = xMin + (i / samples) * (xMax - xMin);
      let y = fn(x);
      if (typeof y !== "number" || !Number.isFinite(y)) y = 0;
      pts.push({ x, y });
      if (y < yMin) yMin = y;
      if (y > yMax) yMax = y;
    }

    if (Math.abs(yMax - yMin) < 1e-9) {
      yMin -= 1;
      yMax += 1;
    }

    const toPx = (x) => padLeft + ((x - xMin) / (xMax - xMin)) * plotW;
    const toPy = (y) => padTop + plotH - ((y - yMin) / (yMax - yMin)) * plotH;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 1.25;
    ctx.strokeRect(padLeft, padTop, plotW, plotH);

    ctx.fillStyle = "#111111";
    ctx.font = "italic 15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText("x", padLeft + plotW / 2, h - 4);

    ctx.save();
    ctx.translate(14, padTop + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("f(x)", 0, 0);
    ctx.restore();

    ctx.strokeStyle = "#1f77b4";
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      const px = toPx(pt.x);
      const py = toPy(pt.y);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }

  function triggerF5() {
    const rawExpr = parseReturnExpr(textarea.value);
    const compiled = compileUserFunction(rawExpr);
    const activeFn = compiled || PRESETS.quad.fn;

    cmdline.textContent = ':!python script.py && powershell -NoP -Sta -Command "$w = New-Object -ComObject WScript.Shell; if ($w.AppActivate(\'Google Chrome\')) { Start-Sleep -Milliseconds 100; $w.SendKeys(\'{F5}\') }"';
    urlEl.textContent = "File C:/Users/tomss/Documents/script/view.html?t=" + Date.now();
    drawPlot(activeFn);
  }

  root.addEventListener("keydown", (e) => {
    if (e.key === "F5") {
      e.preventDefault();
      triggerF5();
    }
  });

  function fitTextarea() {
    textarea.style.height = "auto";
    textarea.style.height = textarea.scrollHeight + "px";
  }

  textarea.addEventListener("input", fitTextarea);
  textarea.value = PRESETS.quad.code;
  fitTextarea();
  triggerF5();
})();