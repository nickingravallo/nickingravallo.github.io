(() => {
  const artwork = new URL('../Random/20261130/turbofire.png', document.currentScript.src);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const turn = 4000;
  const holdTime = 300;

  // Divide a jittered grid into triangles with shared edges.
  function shatter(image) {
    const { left, top, width } = image.getBoundingClientRect();
    const floor = window.innerHeight;
    const layer = document.createElement('div');
    layer.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:9999';
    document.body.append(layer);
    const count = 8;
    const step = width / count;
    const point = i => step * (i === 0 || i === count ? i : i + Math.random() * .7 - .35);
    const grid = Array.from({ length: count + 1 }, (_, y) =>
      Array.from({ length: count + 1 }, (_, x) => [point(x), point(y)]));
    const flights = [];

    function fragment(vertices) {
      const xs = vertices.map(v => v[0]);
      const ys = vertices.map(v => v[1]);
      const x = Math.min(...xs), y = Math.min(...ys);
      const w = Math.max(...xs) - x, h = Math.max(...ys) - y;
      const piece = document.createElement('div');
      const polygon = vertices.map(([u, v]) => (u - x) + 'px ' + (v - y) + 'px');
      Object.assign(piece.style, {
        position: 'absolute', left: left + x + 'px', top: top + y + 'px',
        width: w + 'px', height: h + 'px',
        background: 'url("' + image.src + '") ' + -x + 'px ' + -y + 'px / ' + width + 'px no-repeat',
        clipPath: 'polygon(' + polygon.join(',') + ')'
      });
      layer.append(piece);

      // Sample the flight under gravity, then bounce once and settle.
      const gravity = Math.max(1500, floor * 2.5);
      const vx = (x + w / 2 - width / 2) * .65 + (Math.random() - .5) * 260;
      const vy = -100 - Math.random() * 380;
      const spin = (Math.random() - .5) * 1000;
      const drop = Math.max(0, floor - top - y - h * (.7 + Math.random() * .7));
      const impact = Math.sqrt(vy * vy + 2 * gravity * drop);
      const hit = (impact - vy) / gravity;
      const bounce = .36 * impact / gravity;
      const frames = Array.from({ length: 41 }, (_, i) => {
        const t = (hit + bounce) * i / 40;
        const dy = t < hit ? vy * t + gravity * t * t / 2
          : drop + gravity * (t - hit) * (t - hit - bounce) / 2;
        const travel = t < hit ? t : hit + .35 * (t - hit);
        return { transform: `translate(${vx * travel}px, ${dy}px) rotate(${spin * travel}deg)` };
      });
      flights.push(piece.animate(frames, { duration: (hit + bounce) * 1000, fill: 'forwards' }).finished);
    }

    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        const corners = [grid[y][x], grid[y][x+1], grid[y+1][x+1], grid[y+1][x]];
        if (Math.random() < .5) corners.push(corners.shift());
        const [a, b, c, d] = corners;
        fragment([a, b, c]);
        fragment([a, c, d]);
      }
    }
    return { layer, landed: Promise.all(flights) };
  }

  customElements.define('turbofire-logo', class extends HTMLElement {
    constructor() {
      super();
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = `
        <style>
          :host { display: block; }
          button {
            display: block; width: 100%; padding: 0; border: 0; background: none;
            perspective: 1800px; cursor: pointer; touch-action: manipulation;
            user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
            -webkit-tap-highlight-color: transparent;
          }
          img { display: block; width: 100%; height: auto; pointer-events: none; }
        </style>
        <button type="button" aria-label="TurboFire is a free poker solver. Tap to shatter, hold to spin faster.">
          <img width="1080" height="1080" alt="" draggable="false">
        </button>`;
      const button = root.querySelector('button');
      const image = root.querySelector('img');
      image.src = artwork;
      const rotation = angle => `rotateX(-10deg) rotateY(${angle}deg)`;
      const spin = image.animate([{ transform: rotation(0) }, { transform: rotation(360) }],
        { duration: turn, iterations: Infinity });
      let press;
      let busy = false;

      function resume() {
        press = null;
        spin.playbackRate = 1;
        if (reducedMotion.matches) {
          spin.pause();
          spin.currentTime = 0;
        } else spin.play();
      }
      resume();
      this.syncMotion = () => { if (!busy) resume(); };

      async function restart() {
        if (busy || !image.naturalWidth) return;
        busy = true;
        let debris;
        try {
          spin.pause();
          if (!reducedMotion.matches) {
            const angle = spin.currentTime % turn * 360 / turn;
            const burst = image.animate([
              { transform: rotation(angle), easing: 'cubic-bezier(.4,.04,.75,.35)' },
              { transform: 'rotateX(0deg) rotateY(2160deg)' }
            ], { duration: 1850, fill: 'forwards' });
            await burst.finished;
            await new Promise(resolve => setTimeout(resolve, 150));
            debris = shatter(image);
            image.style.visibility = 'hidden';
            burst.cancel();
            await debris.landed;
          }
          const fade = document.body.animate([{ opacity: 1 }, { opacity: 0 }],
            { duration: 350, fill: 'forwards' });
          await fade.finished;
          debris?.layer.remove();
          image.style.visibility = '';
          spin.currentTime = 0;
          resume();
          fade.reverse();
          await fade.finished;
          fade.cancel();
        } finally {
          debris?.layer.remove();
          image.style.visibility = '';
          busy = false;
          resume();
        }
      }

      button.oncontextmenu = event => event.preventDefault();
      button.onpointerdown = event => {
        if (busy || !event.isPrimary || event.button !== 0 || press) return;
        button.setPointerCapture(event.pointerId);
        press = { id: event.pointerId, start: event.timeStamp };
        spin.playbackRate = 2;
      };
      button.onlostpointercapture = button.onpointercancel = event => {
        if (press?.id === event.pointerId) resume();
      };
      button.onpointerup = event => {
        if (press?.id !== event.pointerId) return;
        const tap = event.timeStamp - press.start < holdTime;
        resume();
        if (tap && root.elementFromPoint(event.clientX, event.clientY) === button) restart();
      };
      button.onclick = event => {
        if (event.detail === 0) restart();
      };
    }

    connectedCallback() {
      reducedMotion.addEventListener('change', this.syncMotion);
    }

    disconnectedCallback() {
      reducedMotion.removeEventListener('change', this.syncMotion);
    }
  });
})();
