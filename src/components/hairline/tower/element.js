import { createTower } from './engine';

const template = `
<style>
:host{display:block;min-width:0;--ud-red:#ff4837;--ud-ivory:#f6f3ea;--ud-sans:var(--font-body, system-ui),sans-serif;--ud-title:var(--font-display, Impact),'Arial Narrow',sans-serif;color:var(--ud-ivory);font:400 16px/1.45 var(--ud-sans);color-scheme:dark;container-type:inline-size}
:host{aspect-ratio:1.12}
.holder{height:100%}
*,*::before,*::after{box-sizing:border-box}
button{color:inherit;font:inherit;cursor:pointer;padding:0;background:none;border:0;touch-action:manipulation}
button:focus-visible,canvas:focus-visible{outline:2px solid #ff796b;outline-offset:3px}
button:hover{color:white}
svg{width:20px;height:20px;flex:none;display:block}
[hidden]{display:none!important}
.primary{height:100%;min-height:245px;position:relative;isolation:isolate}
.screen{width:100%;height:100%;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:3px 0 17px}
.window{position:relative;flex:1;min-height:0}
canvas{position:absolute;inset:0;display:block;width:100%;height:100%;outline-offset:-4px;touch-action:pan-y pinch-zoom;cursor:grab;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
canvas.offline{background:url("/udgam-tower.webp") center/contain no-repeat}
canvas:active,.grab{cursor:grabbing}
canvas:focus-visible{outline-offset:-7px;border-radius:5px}
.row,.controls,.tool,.expand,.note,.stage,.close,.caption{display:flex;align-items:center}
.row{justify-content:center;gap:11px;min-height:46px;z-index:2}
.tool,.close{width:44px;height:44px;justify-content:center;position:relative;flex:none}
.controls,.expand,.close{border:1px solid #4b4140;border-radius:40px;background:#0f0e0ff0}
.expand,.tool,.close{transition:background .18s,border-color .2s,color .18s}
.expand{gap:9px;height:46px;padding:0 17px;font-weight:600;font-size:14px;justify-content:center}
.expand svg{color:#ff5447}
.expand:hover,.close:hover{border-color:#fd6654;background:#241311}
.tool{border-radius:50%;color:#c6c1be}
.tool:hover,.tool[aria-pressed=true]{background:#30201c;color:#ff6855}
.tool:hover:after,.tool:focus-visible:after{position:absolute;content:attr(aria-label);bottom:calc(100% + 8px);left:50%;transform:translateX(-50%);white-space:nowrap;background:#1d1d20;border:1px solid #3a3838;color:#faf6f0;padding:6px 10px;font-size:13px;line-height:1.35;border-radius:6px;pointer-events:none;z-index:5}
.note{gap:7px;justify-content:center;font-size:13px;text-align:center;color:#b8b2af;line-height:1.4;margin:0 0 9px;pointer-events:none;position:relative}
.note svg{width:17px;height:17px;color:#dfd6cf}
.tip{position:absolute;left:50%;top:8px;transform:translateX(-50%);padding:7px 14px;line-height:1.3;border-radius:6px;background:#111113ed;border:1px solid #554744;color:#f9f6ee;font:500 14px/1.5 var(--ud-sans);pointer-events:none;white-space:nowrap;box-shadow:0 5px 20px #0007}
.tip span{color:#ff6e58;font:600 13px/1.4 monospace;margin-right:7px}
dialog{margin:auto;padding:0;border:1px solid #403739;border-radius:14px;max-width:none;width:min(1000px,94vw);max-height:94dvh;overflow:auto;background:#0d0c0d;color:inherit;overscroll-behavior:contain;box-shadow:0 30px 110px #000b}
dialog::backdrop{background:#020203cf;backdrop-filter:blur(12px)}
.close{position:absolute;z-index:5;top:15px;right:15px}
.grid{display:grid;grid-template-columns:56% 44%;min-height:min(600px,80vh)}
.viewer{background:radial-gradient(ellipse at 50% 48%,#22110e,#09090b 75%);min-height:420px;border-right:1px solid #312727;min-width:0}
.viewer .window{margin-inline:0}
.viewer .expand{display:none}
.viewer canvas{touch-action:none}
.copy{padding:44px 32px 33px 32px;align-self:center;min-width:0}
.caption{font:600 12px/1.3 Consolas,monospace;text-transform:uppercase;gap:9px;color:#ff6653;letter-spacing:.09em}
.caption:before{content:"";width:16px;height:2px;background:currentColor}
h2{font:400 clamp(30px,3.6vw,46px)/1.1 var(--ud-title);letter-spacing:-.018em;text-transform:uppercase;margin:17px 0 23px}
.stage{width:100%;gap:14px;padding:15px 8px;text-align:left;border-top:1px solid #332f2e;color:#c7c0bb;align-items:baseline}
.stage:last-child{border-bottom:1px solid #332f2e}
.stage:hover{background:#1c1615}
.stage b{font-weight:600;letter-spacing:-.015em;font-size:17px}
.stage i{font:500 13px/1.3 Consolas,monospace;color:#aca4a0}
.stage[aria-pressed=true]{color:var(--ud-ivory);background:linear-gradient(95deg,#5d201942,transparent)}
.stage[aria-pressed=true] i{color:#ff6c54}
.stage small{font:400 15px/1.55 var(--ud-sans);display:block;color:#c9c4c1;margin-top:5px}
.stage[aria-pressed=false] small{display:none}
.register{display:block;background:#e83224;border:1px solid #ff5144;color:white;width:100%;padding:14px;border-radius:6px;font-weight:600;font-size:16px;margin-top:24px}
.register:hover{background:#fb402e}
.focused .primary{visibility:hidden}
@container (max-width:520px){
 .screen{padding-bottom:10px;gap:1px}
 .row{gap:8px}
 .note{font-size:13px;margin-bottom:7px}
 .expand{font-size:14px;padding:0 12px;gap:7px}
 .tool:last-child:after{left:auto;right:-3px;transform:none}
}
@container (max-width:315px){
 .tool{width:40px}
 .expand{font-size:13px;padding-inline:10px}
 .expand svg{display:none}
}
@media(max-width:760px){
 .grid{grid-template-columns:1fr}
 .viewer{height:clamp(255px,41dvh,390px);min-height:0;border-right:none;border-bottom:1px solid #332d2a}
 .copy{padding:20px 20px 22px}
 h2{font-size:32px;margin:7px 0 14px}
 .caption{display:none}
 .stage{padding:11px 4px}
 .stage b{font-size:16px}
 .stage small{font-size:14px}
 .register{margin-top:16px}
 .close{top:8px;right:8px}
 .viewer .note{display:none}
 .viewer .screen{padding:0 0 9px}
 .viewer .row{min-height:43px}
}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style>
<div class="holder">
<div class="primary">
 <div class="screen">
  <div class="window">
   <canvas tabindex="0" role="group" aria-label="Interactive five-layer UDGAM tower" aria-describedby="help" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Space Enter R E">Interactive 3D tower. Use Explore stages to choose an event stage.</canvas>
   <div class="tip" hidden><span></span><b></b></div>
  </div>
  <div class="note" id="help"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13a10 5 0 1 0-3 3M17 12v4l4 1"/><circle cx="12" cy="12" r="1.5"/></svg><span>Drag to rotate · Select a layer</span></div>
  <div class="row">
   <button type="button" class="expand" aria-haspopup="dialog"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10"/></svg>Explore stages</button>
   <div class="controls" role="group" aria-label="3D controls">
    <button type="button" class="tool motion" aria-label="Pause motion"><span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5v14M16 5v14" stroke-width="3"/></svg></span><span hidden><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4v16l13-8Z" /></svg></span></button>
    <button type="button" class="tool spread" aria-label="Separate layers" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/></svg></button>
    <button type="button" class="tool reset" aria-label="Reset view"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/></svg></button>
   </div>
  </div>
 </div>
</div>
<dialog aria-labelledby="tour-title">
<button class="close" type="button" aria-label="Close stages" autofocus><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m5 5 14 14M5 19 19 5"/></svg></button>
<div class="grid">
 <div class="viewer"></div>
 <div class="copy">
  <div class="caption">Event stages</div>
  <h2 id="tour-title">Road to demo day</h2>
  <div class="choices" role="group" aria-label="Select a stage"></div>
  <button type="button" class="register" hidden>Register your team</button>
 </div>
</div>
</dialog>
</div>
`;

class UdgamTower extends HTMLElement {
    constructor() { super(); this.attachShadow({ mode: 'open' }); }
    connectedCallback() {
        if (this.running)
            return;
        const stages = JSON.parse(this.getAttribute('stages') || '[]');
        if (stages.length !== 5)
            return;
        this.running = true;
        const root = this.shadowRoot;
        root.innerHTML = template;
        const $ = q => root.querySelector(q), el = $('canvas'), dialog = $('dialog'), primary = $('.primary'), screen = $('.screen');
        const tip = $('.tip'), motion = $('.motion'), explode = $('.spread'), label = $('.note span');
        const ctx = el.getContext('2d', { alpha: true });
        const model = ctx && createTower(ctx, (w, h) => { const t = document.createElement('canvas'); t.width = w; t.height = h; return t; });
        const reduced = matchMedia('(prefers-reduced-motion: reduce)');
        const init = -.748, tilt = .503;
        let move = !reduced.matches, separated = false, show = true, inside = false;
        let yaw = init, pitch = tilt, ty = init, tp = tilt, velocity = 0, elapsed = 0, prev = 0, raf = 0, drag = null, hover = -1, sel = -1;
        let spread = 0, lights = [0, 0, 0, 0, 0], savedView, delay = 1.1, dirty = true;
        let observer, visibility, active = true, focused = false;
        const cap = (v, a, b) => Math.max(a, Math.min(v, b));
        const invalidate = () => { dirty = true; start(); };
        const smooth = (a, b, rate, dt) => reduced.matches || Math.abs(a - b) < .001 ? b : a + (b - a) * (1 - Math.exp(-dt * rate));
        const choices = stages.map(([title, desc], i) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'stage';
            b.innerHTML = '<i>0' + (i + 1) + '</i><span><b></b><small></small></span>';
            b.querySelector('b').textContent = title;
            b.querySelector('small').textContent = desc;
            b.setAttribute('aria-pressed', 'false');
            b.onclick = () => choose(i);
            $('.choices').append(b);
            return b;
        });
        function start() {
            if (!active || raf || !model || (!show && !dialog.open) || document.hidden)
                return;
            raf = requestAnimationFrame(tick);
        }
        function measure() {
            if (!model)
                return;
            const rect = el.getBoundingClientRect();
            if (!rect.width || !rect.height)
                return;
            const scale = Math.min(devicePixelRatio || 1, 2.25, 1220 / rect.width, 1050 / rect.height);
            const w = Math.round(rect.width * scale), h = Math.round(rect.height * scale);
            if (el.width !== w || el.height !== h) {
                el.width = w;
                el.height = h;
                invalidate();
            }
        }
        function updateButtons() {
            motion.setAttribute('aria-label', move ? 'Pause motion' : 'Play motion');
            motion.children[0].hidden = !move;
            motion.children[1].hidden = move;
            explode.setAttribute('aria-pressed', String(separated));
            explode.setAttribute('aria-label', separated ? 'Bring layers together' : 'Separate layers');
            invalidate();
        }
        function tick(now) {
            raf = 0;
            if (!active || !model || document.hidden || (!show && !dialog.open)) {
                prev = 0;
                return;
            }
            const dt = prev ? cap((now - prev) / 1000, 0, .05) : 1 / 60;
            const fps = drag || dirty ? 60 : 36;
            if (prev && dt < 1 / fps - .001) {
                start();
                return;
            }
            prev = now;
            dirty = false;
            delay = Math.max(0, delay - dt);
            if (move)
                elapsed += dt;
            if (!drag && move && !inside && !delay && !focused) {
                ty += dt * (dialog.open ? .105 : .133);
            }
            if (!drag && Math.abs(velocity) > .001) {
                ty += velocity * dt;
                velocity *= Math.exp(-6.3 * dt);
            }
            const speed = drag ? 33 : 11;
            yaw = smooth(yaw, ty, speed, dt);
            pitch = smooth(pitch, tp, speed, dt);
            spread = smooth(spread, +separated, 7.4, dt);
            let changing = spread !== +separated || yaw !== ty || pitch !== tp || Math.abs(velocity) > .001;
            for (let i = 0; i < 5; i++) {
                const aim = sel === i ? 1 : hover === i ? .57 : 0;
                lights[i] = smooth(lights[i], aim, 14, dt);
                if (lights[i] !== aim)
                    changing = true;
            }
            model.render(el.width, el.height, { yaw, pitch, spread, time: elapsed, select: sel, hover, light: lights, lift: lights });
            if (move || changing || drag)
                start();
        }
        function setHover(i) {
            if (hover === i)
                return;
            hover = i;
            tip.hidden = i < 0 || dialog.open || drag !== null;
            if (!tip.hidden) {
                $('.tip span').textContent = '0' + (i + 1);
                $('.tip b').textContent = stages[i][0];
            }
            invalidate();
        }
        function point(e) {
            const r = el.getBoundingClientRect();
            return model ? model.hit((e.clientX - r.left) * el.width / r.width, (e.clientY - r.top) * el.height / r.height) : -1;
        }
        const choose = (i) => {
            sel = i;
            setHover(-1);
            choices.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
            delay = 3;
            this.dispatchEvent(new CustomEvent('udgam-stage', { bubbles: true, detail: { index: i, title: stages[i][0] } }));
            invalidate();
        }
        const openStages = (i) => {
            if (dialog.open) {
                choose(i);
                return;
            }
            savedView = { separated, tp, ty, move, returnTo: root.activeElement };
            velocity = 0;
            inside = false;
            focused = false;
            drag = null;
            setHover(-1);
            separated = true;
            tp = .355;
            ty = yaw;
            move = false;
            delay = 3;
            $('.viewer').append(screen);
            $('.holder').classList.add('focused');
            this.setAttribute('exploring', '');
            dialog.showModal();
            dialog.scrollTop = 0;
            choose(i);
            measure();
            updateButtons();
        }
        const closeStages = () => {
            if (!savedView)
                return;
            let back = savedView;
            savedView = null;
            sel = -1;
            setHover(-1);
            this.removeAttribute('exploring');
            primary.append(screen);
            $('.holder').classList.remove('focused');
            separated = back.separated;
            tp = back.tp;
            ty = yaw + Math.atan2(Math.sin(back.ty - yaw), Math.cos(back.ty - yaw));
            move = back.move;
            inside = false;
            velocity = 0;
            drag = null;
            delay = 1.2;
            if (!this.registering)
                (back.returnTo || $('.expand')).focus({ preventScroll: true });
            measure();
            updateButtons();
        }
        dialog.addEventListener('close', () => {
            closeStages();
            if (this.registering) {
                this.registering = false;
                this.dispatchEvent(new CustomEvent('udgam-register', { bubbles: true }));
            }
        });
        dialog.onclick = e => { if (e.target === dialog)
            dialog.close(); };
        $('.close').onclick = () => dialog.close();
        $('.expand').onclick = () => openStages(0);
        $('.register').hidden = !this.hasAttribute('registration');
        $('.register').onclick = () => { this.registering = true; dialog.close(); };
        motion.onclick = () => {
            move = !move;
            delay = 0;
            inside = false;
            velocity = 0;
            if (!move)
                ty = yaw;
            updateButtons();
        };
        explode.onclick = () => { separated = !separated; tp = separated ? .342 : tilt; delay = 1.4; updateButtons(); };
        $('.reset').onclick = () => {
            velocity = 0;
            setHover(-1);
            ty = yaw + Math.atan2(Math.sin(init - yaw), Math.cos(init - yaw));
            separated = dialog.open;
            tp = separated ? .355 : tilt;
            delay = 3;
            elapsed = 0;
            updateButtons();
        };
        el.onpointerdown = e => {
            if (e.isPrimary === false || e.button !== 0 || drag)
                return;
            velocity = 0;
            ty = yaw;
            tp = pitch;
            drag = { id: e.pointerId, x: e.clientX, y: e.clientY, px: e.clientX, at: e.timeStamp, down: point(e), yaw, pitch, dist: 0 };
            el.setPointerCapture(e.pointerId);
            setHover(-1);
            inside = true;
            invalidate();
        };
        el.onpointermove = e => {
            if (drag && e.pointerId === drag.id) {
                const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
                drag.dist = Math.max(drag.dist, Math.hypot(dx, dy));
                if (drag.dist > 5) {
                    const k = 5.1 / Math.max(270, el.clientWidth);
                    ty = drag.yaw - dx * k;
                    tp = cap(drag.pitch + dy * k * .48, .18, 1.08);
                    if (!reduced.matches)
                        velocity = .66 * velocity + .34 * cap((drag.px - e.clientX) * k * 1000 / Math.max(7, e.timeStamp - drag.at), -4.2, 4.2);
                    drag.px = e.clientX;
                    drag.at = e.timeStamp;
                    invalidate();
                }
            }
            else if (!drag && e.pointerType === 'mouse') {
                inside = true;
                setHover(point(e));
            }
        };
        function end(e, cancel) {
            if (!drag || drag.id !== e.pointerId)
                return;
            const last = drag;
            drag = null;
            if (el.hasPointerCapture(e.pointerId))
                el.releasePointerCapture(e.pointerId);
            if (e.timeStamp - last.at > 75 || cancel || !move)
                velocity = 0;
            inside = false;
            delay = 3;
            setHover(-1);
            if (!cancel && last.dist <= 5 && last.down >= 0)
                openStages(last.down);
            invalidate();
        }
        el.onpointerup = e => end(e, false);
        el.onpointercancel = e => end(e, true);
        el.onlostpointercapture = e => end(e, true);
        el.onpointerleave = () => { if (!drag) {
            inside = false;
            setHover(-1);
            start();
        } };
        el.onfocus = () => { focused = el.matches(':focus-visible'); if (focused)
            label.textContent = 'Arrows rotate · Enter explores'; };
        el.onblur = () => { focused = false; label.textContent = 'Drag to rotate · Select a layer'; start(); };
        el.onkeydown = e => {
            if (e.metaKey || e.ctrlKey || e.altKey)
                return;
            switch (e.key.toLowerCase()) {
                case 'arrowleft':
                    ty += .23;
                    break;
                case 'arrowright':
                    ty -= .23;
                    break;
                case 'arrowup':
                    tp = cap(tp + .1, .18, 1.08);
                    break;
                case 'arrowdown':
                    tp = cap(tp - .1, .18, 1.08);
                    break;
                case ' ':
                    motion.click();
                    break;
                case 'e':
                    explode.click();
                    break;
                case 'r':
                    $('.reset').click();
                    break;
                case 'enter':
                    openStages((sel + 1) % 5);
                    break;
                case '1':
                case '2':
                case '3':
                case '4':
                case '5':
                    openStages(Number(e.key) - 1);
                    break;
                default: return;
            }
            e.preventDefault();
            velocity = 0;
            delay = 3;
            invalidate();
        };
        const onVisibility = () => { prev = 0; start(); };
        const onReduce = () => { if (reduced.matches) {
            move = false;
            velocity = 0;
            updateButtons();
        } };
        document.addEventListener('visibilitychange', onVisibility);
        reduced.addEventListener('change', onReduce);
        if ('ResizeObserver' in window) {
            observer = new ResizeObserver(measure);
            observer.observe(el);
        }
        if ('IntersectionObserver' in window) {
            visibility = new IntersectionObserver(entries => { show = entries[0].isIntersecting; prev = 0; start(); });
            visibility.observe(this);
        }
        window.addEventListener('resize', measure);
        measure();
        updateButtons();
        this.clean = () => {
            active = false;
            cancelAnimationFrame(raf);
            observer?.disconnect();
            visibility?.disconnect();
            window.removeEventListener('resize', measure);
            reduced.removeEventListener('change', onReduce);
            document.removeEventListener('visibilitychange', onVisibility);
        };
        if (!model) {
            el.classList.add('offline');
            $('.controls').hidden = true;
            label.textContent = 'Explore the five event stages';
        }
    }
    disconnectedCallback() { this.clean?.(); this.clean = null; this.running = false; }
}

if (!customElements.get('udgam-tower')) {
  customElements.define('udgam-tower', UdgamTower);
}
