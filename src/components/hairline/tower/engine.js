/* UDGAM · software 3D renderer. X/Z form the board, Y is height.
   Orthographic camera with outward-facing bevels. All layers are separated,
   so plane order plus back-face culling resolves visibility exactly. */
export function createTower(ctx, makeCanvas) {
    const PI = Math.PI, tau = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs;
    const size = [244, 205, 166, 127, 88], thickness = [39, 33, 30, 33, 34];
    const cut = [19, 17, 15, 13, 11];
    let seed = 4321;
    const rand = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    function grad(c, x1, y1, x2, y2, colors) {
        const g = c.createLinearGradient(x1, y1, x2, y2);
        colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
        return g;
    }
    function glow(c, x, y, w, h, colors) {
        c.save();
        c.translate(x, y);
        c.scale(w, h);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
        colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
        c.fillStyle = g;
        c.fillRect(-1, -1, 2, 2);
        c.restore();
    }
    function path(c, a, fill, stroke, width = 1, close = true) {
        c.beginPath();
        c.moveTo(a[0][0], a[0][1]);
        for (let k = 1; k < a.length; k++)
            c.lineTo(a[k][0], a[k][1]);
        if (close)
            c.closePath();
        if (fill) {
            c.fillStyle = fill;
            c.fill();
        }
        if (stroke) {
            c.lineWidth = width;
            c.strokeStyle = stroke;
            c.stroke();
        }
    }
    function dot(c, x, y, r, col) {
        c.fillStyle = col;
        c.beginPath();
        c.arc(x, y, r, 0, tau);
        c.fill();
    }
    const rim = (a, d) => [[-a + d, -a], [a - d, -a], [a, -a + d], [a, a - d], [a - d, a], [-a + d, a], [-a, a - d], [-a, -a + d]];
    function surface(w, h, scale, paint) {
        const target = makeCanvas(Math.ceil(w * scale), Math.ceil(h * scale));
        const c = target.getContext('2d');
        c.scale(target.width / w, target.height / h);
        paint(c);
        return target;
    }
    // Local UV textures are drawn once, then projected onto each moving 3D face.
    function topTexture(i) {
        const r = size[i], d = cut[i], hot = i === 2, cap = i === 4;
        return surface(r * 2, r * 2, 2, c => {
            c.translate(r, r);
            function ring(m, fill, s, w = 1) {
                path(c, rim(r - m, Math.max(3, d - m * .23)), fill, s, w);
            }
            ring(0, grad(c, -r, -r, r, r, hot ? ['#ff4112', '#9e0302', '#ff2a09', '#c50a03', '#ff7e49'] : ['#31323a', '#13151b', '#2d2e35', '#0d0f14', '#25262c']), hot ? '#ffb775' : '#9c9ba3', 1.7);
            ring(2, 0, hot ? '#ffe3ba' : '#07090e', 1.5);
            ring(4, 0, hot ? '#ffb097' : '#9c9da5', .65);
            c.save();
            ring(5, 0, '#1111');
            c.clip();
            for (let k = 0; k < r * r * .48; k++) {
                c.fillStyle = rand() > .45 ? '#ffffff13' : '#00000024';
                c.fillRect((rand() * 2 - 1) * r, (rand() * 2 - 1) * r, 1.1, 1.1);
            }
            for (let a = 0; a < 4; a++) {
                c.rotate(PI / 2);
                for (let x = -r + d + 8; x < r - d - 8; x += 4) {
                    const longer = (x + r - d - 8) % 28 === 0;
                    c.fillStyle = longer ? '#f3f2edf0' : '#cfccd965';
                    c.fillRect(x, -r + 6, longer ? 1.4 : .75, longer ? 6 : 2.9);
                }
                const mx = r - d - 4, mz = -r + 11;
                dot(c, mx, mz, 4.6, '#b3b1ad');
                dot(c, mx, mz, 3.8, '#09090c');
                dot(c, mx, mz, 2.65, '#606169');
                c.fillStyle = '#111116';
                c.fillRect(mx - 2, mz - .5, 4, 1);
            }
            c.restore();
            if (cap) {
                ring(14, '#08090d', '#b2b1b6', 1);
                ring(16, '#1c1d22', '#0a0b11', 1);
                ring(18, grad(c, -r, -r, r, r, ['#48494e', '#18191f', '#07080b', '#24262e']), '#45464d');
                ring(21, 0, '#575961', .6);
                for (let j = -62; j < 63; j += 2) {
                    c.fillStyle = '#ffffff06';
                    c.fillRect(-62, j, 124, .65);
                }
                return;
            }
            ring(14, hot ? '#cd1504' : '#08090c', hot ? '#ffa469' : '#040509', 1.5);
            ring(16, 0, hot ? '#ffdeac' : '#767981', .85);
            ring(19, 0, hot ? '#ffe9bf' : '#393a42', 1.25);
            c.save();
            ring(21, 0, '#0001');
            c.clip();
            for (let a = 0; a < 4; a++) {
                c.rotate(PI / 2);
                for (let j = -r + 24; j < r - 22; j += 10) {
                    const l = rand() * 8 + 7;
                    path(c, [[j, -r + 21], [j, -r + 21 + l], [j + 7, -r + 28 + l], [j + 7, -r + 55]], null, hot ? '#ff9755' : '#424650', .6, false);
                    dot(c, j, -r + 22, 1.2, j % 3 === 0 ? '#ff3512' : '#ad9b88');
                }
            }
            c.restore();
            ring(27, 0, hot ? '#ffaa6b' : '#9d3122', 2.5);
            ring(28, 0, hot ? '#fff6d7' : '#ff3d1e', 1.2);
            ring(32, 0, hot ? '#fff2c4' : '#ec2707', .78);
            const m = i === 1 || i === 2;
            ring(35, grad(c, -r, 0, r, r, m ? ['#640603', '#ff1606', '#ac0802', '#ef1904', '#790800'] : ['#101116', '#2c1819', '#170c0f', '#380d0c', '#121418']), hot ? '#fff3d3' : '#ff623c', 1);
            if (!m) {
                ring(40, 0, '#d02b17');
                ring(45, 0, '#831306', 2);
                ring(50, '#b31307', '#ff4933', 1.7);
            }
            for (let j = 0; j < 4; j++) {
                c.rotate(PI / 2);
                c.fillStyle = grad(c, 0, -r + 35, 0, -r + 59, ['#ff220000', '#ff2b0a45', '#ff624508']);
                c.fillRect(-r + 39, -r + 35, 2 * r - 78, 24);
            }
            // The ring bus becomes visible when the tower opens.
            const well = Math.min(50, r * .32), a = r - well;
            ring(well, grad(c, -a, -a, a, a, hot ? ['#c40600', '#6d0802', '#e71d04'] : ['#37080b', '#0f1015', '#3d1211', '#180c10']), '#ff6744', 1.5);
            ring(well + 4, 0, '#9b2b24', 1);
            ring(well + 8, 0, '#fa3218', 1);
            for (let j = 0; j < 4; j++) {
                c.rotate(PI / 2);
                for (let l = -a + 18; l < a - 17; l += 7) {
                    c.fillStyle = '#fe553a5e';
                    c.fillRect(l, -a + 10, 1.1, 5.5);
                }
                path(c, [[-a + 11, -a + 11], [-a * .57, -a * .57], [-a * .42, -a * .57]], null, '#ff5837a1', 1.35, false);
            }
            for (let k = 0; k < 5; k++) {
                c.setLineDash(k === 1 ? [2, 4] : k === 3 ? [10, 4] : []);
                c.strokeStyle = ['#e92714', '#ffae7b', '#ff2408', '#fd6533', '#ff5732'][k];
                c.lineWidth = [1.3, 2, 1.5, 2.8, .95][k];
                c.beginPath();
                c.arc(0, 0, a * (.85 - k * .072), 0, tau);
                c.stroke();
            }
            c.setLineDash([]);
            glow(c, 0, 0, a * .68, a * .68, ['#ff9c65', '#ef1e03', '#a81607', '#ea0d0000']);
        });
    }
    function sideTexture(i) {
        const w = (size[i] - cut[i]) * 2, h = thickness[i] - 5, hot = i === 2;
        return surface(w, h, 2, c => {
            c.fillStyle = grad(c, 0, 0, 0, h, hot ? ['#fff3b3', '#ff5c1a', '#f71801', '#dc0900', '#ff3815', '#ffcb82'] : ['#0a0b0e', '#222429', '#0b0c10', '#191a20', '#34363b', '#07070a']);
            c.fillRect(0, 0, w, h);
            if (hot) {
                for (let x = 0; x < w; x += 3) {
                    c.fillStyle = rand() < .17 ? '#ffeec469' : '#ffefa12a';
                    c.fillRect(x, 1, .9, rand() * (h - 4));
                }
                c.fillStyle = '#ffecbe95';
                c.fillRect(0, h - 4, w, .8);
                return;
            }
            c.fillStyle = '#06070a';
            c.fillRect(0, 3, w, h - 6);
            for (let x = 1; x < w - 1; x += 4) {
                c.fillStyle = '#2c2f34';
                c.fillRect(x, 4, 2, h - 8);
                c.fillStyle = '#45464b';
                c.fillRect(x, 4, .6, h - 8);
            }
            const pit = (x, pw) => {
                c.fillStyle = '#484950';
                c.fillRect(x - 1, 3.5, pw + 2, h - 7);
                c.fillStyle = '#13151a';
                c.fillRect(x, 4, pw, h - 8);
                c.fillStyle = '#050608';
                c.fillRect(x + 2, 6, pw - 4, h - 12);
            };
            for (let q of [0, 1]) {
                const a = q ? w - 44 : 4;
                pit(a, 40);
                for (let j = 0; j < 4; j++) {
                    const x = a + 5 + 8.3 * j;
                    const color = (j === 0 || j === 3) ? '#ff3011' : (j === 1 ? '#ff8253' : '#fff9cc');
                    c.fillStyle = '#ff160a44';
                    c.fillRect(x - 1, h / 2 - 4, 6, 8);
                    c.fillStyle = color;
                    c.fillRect(x, h / 2 - 2.5, 4, 5);
                }
            }
            if (w > 160) {
                const ww = Math.floor(w * .22);
                pit((w - ww) / 2, ww);
                c.fillStyle = '#32323a';
                c.fillRect((w - ww) / 2 + 6, h / 2 - 2, ww - 12, 4);
                c.fillStyle = '#09090c';
                c.fillRect((w - ww) / 2 + 8, h / 2 - 1, ww - 16, 2);
                for (const x of [55, w - 55]) {
                    dot(c, x, h / 2, 3.8, '#101015');
                    dot(c, x, h / 2, 2.5, '#717079');
                    dot(c, x, h / 2, 1.6, '#121216');
                }
            }
            c.fillStyle = '#b5b4ba';
            c.fillRect(0, 0, w, .8);
            c.fillStyle = '#8c8080';
            c.fillRect(0, h - 1, w, .8);
        });
    }
    const tops = size.map((_, i) => topTexture(i)), sides = size.map((_, i) => sideTexture(i));
    // Printed traces, contact pads and vias on the ground plane.
    const board = surface(1500, 1500, 1.15, c => {
        c.translate(750, 750);
        for (let i = -720; i <= 720; i += 48) {
            path(c, [[i, -750], [i, 750]], 0, '#a2a8b01f', .72, false);
            path(c, [[-750, i], [750, i]], 0, '#a2a8b01f', .72, false);
            for (let j = -720; j <= 720; j += 48)
                dot(c, i, j, rand() > .9 ? 1.9 : 1.35, rand() > .83 ? '#ff392ea8' : '#f4ded265');
        }
        for (let side = 0; side < 4; side++) {
            c.rotate(PI / 2);
            for (let x = -9; x <= 9; x++) {
                const t = x * 22, y = 285 + Math.round(rand() * 13) * 10, dx = (x === 0 ? 0 : Math.sign(x)) * Math.floor(rand() * 4 + 3) * 18;
                const p = [[t, 190], [t, y], [t + dx, y + abs(dx)], [t + dx, 715]];
                path(c, p, 0, '#b5bac12a', 1.45, false);
                path(c, p.map(([xx, yy]) => [xx + 6, yy]), 0, '#e7563729', .64, false);
                dot(c, t, y, 2.8, '#56241e');
                dot(c, t, y, 1.4, '#e589708f');
                if (x % 4 === 0) {
                    path(c, p, 0, '#ff23083e', 4, false);
                    path(c, p, 0, '#fd3c20a5', 1.1, false);
                }
            }
        }
        for (let r of [258, 270, 273, 308]) {
            c.setLineDash(r === 308 ? [3, 9] : []);
            path(c, rim(r, 24), 0, r === 270 ? '#ed2f16aa' : '#e9c1b755', 1.35);
        }
    });
    const sparks = Array.from({ length: 53 }, () => [rand() * tau, rand() * 190, rand(), rand()]);
    const logo = [[[2, 35], [24, 7], [46, 35], [37, 35], [24, 18], [11, 35]], [[16, 35], [24, 25], [32, 35]]];
    const polygons = [];
    function hit(x, y) {
        for (let k = polygons.length - 1; k >= 0; k--) {
            const { i, p } = polygons[k];
            let inside = false;
            for (let l = 0, j = p.length - 1; l < p.length; j = l++) {
                const a = p[l], b = p[j];
                if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0])
                    inside = !inside;
            }
            if (inside)
                return i;
        }
        return -1;
    }
    function render(w, h, state) {
        const { yaw, pitch, time: t, spread = 0, select = -1, hover = -1, light = [] } = state;
        const c = ctx, sx = cos(yaw), sz = sin(yaw), s = sin(pitch), v = cos(pitch);
        const lift = state.lift || [0, 0, 0, 0, 0];
        const heights = size.map((_, i) => i * (88 + 62 * spread) + lift[i] * 18 + 2.8 * sin(t * 1.65 - i * .6));
        const lower = 334 * s + (thickness[0] + 12) * v, upper = (heights[4] + 12) * v + 116 * s;
        const scale = Math.min(w / 870, h / (Math.max(546, lower + upper) + 86));
        const cx = w / 2, cy = h * .49 + (upper - lower) * scale / 2;
        const P = (x, y, z) => [cx + scale * (sx * x + sz * z), cy + scale * (s * (-sz * x + sx * z) - v * y)];
        const ring = (r, d, y) => rim(r, d).map(p => P(p[0], y, p[1]));
        const proj = (img, x, y, z, a, b, d, e) => {
            const o = P(x, y, z), u = P(x + a, y, z + b), q = P(x, y + d, z + e);
            c.save();
            c.transform((u[0] - o[0]) / img.width, (u[1] - o[1]) / img.width, (q[0] - o[0]) / img.height, (q[1] - o[1]) / img.height, o[0], o[1]);
            c.drawImage(img, 0, 0);
            c.restore();
        };
        c.clearRect(0, 0, w, h);
        c.save();
        c.lineJoin = 'round';
        c.lineCap = 'round';
        polygons.length = 0;
        const gy = P(0, -57, 0)[1];
        glow(c, cx, h * .51, w * .57, h * .56, ['#fc220b3e', '#9412061d', '#74080500']);
        proj(board, -750, -57, -750, 1500, 0, 0, 1500);
        // Moving signals follow real paths on the same board that the camera orbits.
        for (let i = 0; i < 16; i++) {
            const a = Math.floor(i / 4) * PI / 2, x = [-176, -88, 88, 176][i % 4], step = (t * .22 + i * .361) % 1;
            const z = 570 - 355 * step;
            function contact(zz) { return P(x * cos(a) - zz * sin(a), -56, x * sin(a) + zz * cos(a)); }
            const q = contact(z), b = contact(z + 74), g = grad(c, ...q, ...b, ['#ff5535', '#fb130773', '#f9170800']);
            path(c, [q, b], 0, g, 1.55 * scale, false);
            glow(c, ...q, 17 * scale, 10 * scale, ['#ff5639ab', '#ff230d39', '#ff130000']);
            dot(c, ...q, 1.55 * scale, '#ffc6a5');
        }
        glow(c, cx, gy, 380 * scale, (s * 296 + 25) * scale, ['#000e', '#000c', '#ff210c33', '#ed100000']);
        const edge = grad(c, cx - 350 * scale, 0, cx + 350 * scale, 0, ['#484b51', '#dfdbd8', '#64666d', '#f7f3ee', '#686b70', '#c6c6cc', '#383a40']);
        function belt(y1, y2, r1, d1, r2, d2, i, color, stroke, record = false) {
            const a = ring(r1, d1, y1), b = ring(r2, d2, y2);
            for (let j = 0; j < 8; j++) {
                let k = (j + 1) % 8;
                let p = [a[j], a[k], b[k], b[j]];
                const u = p[1][0] - p[0][0], vv = p[1][1] - p[0][1];
                if (u * (p[3][1] - p[0][1]) - vv * (p[3][0] - p[0][0]) >= -.0001)
                    continue;
                const fill = typeof color === 'function' ? color(j, p) : color;
                path(c, p, fill, stroke || fill, stroke ? .7 : .45);
                if (record)
                    polygons.push({ p, i });
            }
        }
        function strand(i, y, z) {
            const rad = (size[i] - 45), strength = (.1 + spread * .3);
            for (let k = 0; k < 12; k++) {
                const a = t * .27 + k * tau / 12;
                let x = rad * cos(a), zz = rad * sin(a);
                const q = P(x, y, zz), p = P(x, z, zz);
                path(c, [q, p], 0, 'rgba(255,65,29,' + strength + ')', .88 * scale, false);
                const l = (k * .417 + t * .7) % 1;
                dot(c, ...P(x, y + (z - y) * l, zz), 1.7 * scale, '#ff7148bf');
            }
        }
        for (let i = 0; i < 5; i++) {
            let r = size[i], d = cut[i], y = heights[i], bottom = y - thickness[i], hot = i === 2, cap = i === 4;
            let active = light[i] ?? (i === select || i === hover ? 1 : 0);
            if (i > 0)
                strand(i, heights[i - 1], bottom);
            const o = P(0, bottom + 1, 0);
            const rad = r * 1.56;
            glow(c, o[0], o[1] + 6 * scale, (rad + 22) * scale, (s * rad + 38) * scale, [hot ? '#ff46239c' : '#ff19077b', '#ff150743', '#ff240620', '#ff1b0000']);
            const lamp = grad(c, cx - r * scale * 1.36, 0, cx + r * scale * 1.36, 0, ['#a60a04', '#ff3311', '#ff6a33', '#ffdabb', '#ff4822', '#f62106', '#ad0901']);
            belt(bottom - 1, bottom - 8, r - 9, d - 2, r - 9, d - 2, i, '#ed1806', '#ff4407', true);
            belt(bottom - 3, bottom - 6, r - 8, d - 2, r - 8, d - 2, i, lamp, null, true);
            belt(bottom + 2, bottom - 2, r - 1, d, r - 7, d - 2, i, '#343436', '#82736e', true);
            belt(y - 2, bottom + 2, r, d, r, d, i, hot ? '#f51b05' : '#1e2127', null, true);
            const pts = rim(r, d);
            for (let j = 0; j < 8; j++) {
                const p = pts[j], q = pts[(j + 1) % 8], dx = q[0] - p[0], dz = q[1] - p[1], span = dx * sx + dz * sz;
                if (span >= -.04)
                    continue;
                const a = P(p[0], y - 2, p[1]), b = P(q[0], y - 2, q[1]), e = P(p[0], bottom + 2, p[1]), f = P(q[0], bottom + 2, q[1]);
                const facing = -span / Math.hypot(dx, dz);
                const quad = [a, b, f, e];
                if (j % 2 === 0) {
                    proj(sides[i], p[0], y - 2, p[1], dx, dz, bottom - y + 4, 0);
                    const shift = clamp(.42 + .42 * sin(yaw * 2 + j * .5));
                    const sheen = grad(c, ...a, ...b, ['#1617233a', '#10101805', '#e7eaff26', '#0a071100', '#17181e19']);
                    if (!hot)
                        path(c, quad, sheen);
                    if (!hot)
                        path(c, quad, 'rgba(0,0,5,' + clamp(.38 * (1 - facing)) + ')');
                    if (hot) {
                        const x = a[0] + (b[0] - a[0]) * shift, Y = a[1] + (b[1] - a[1]) * shift;
                        c.save();
                        path(c, quad);
                        c.clip();
                        glow(c, x, Y, abs(span * scale) * .3, 55 * scale, ['#fff8d4ed', '#ffad7344', '#ff592c00']);
                        c.restore();
                    }
                }
                else {
                    path(c, quad, grad(c, ...a, ...b, hot ? ['#ff3510', '#ffbd7f', '#ff330d'] : ['#17181e', '#55575c', '#86858a', '#24252c', '#1a1b20']));
                    path(c, [a, e], null, hot ? '#ffde98' : '#fef0e77f', .8 * scale, false);
                }
                path(c, [e, f], null, hot ? '#ffe7b8' : '#f3e5ddbd', .9 * scale, false);
                if (active > .01) {
                    c.save();
                    c.globalAlpha = active;
                    path(c, [e, f], null, '#ff653b', 3.6 * scale, false);
                    path(c, [e, f], null, '#fff7cf', 1.4 * scale, false);
                    c.restore();
                }
            }
            belt(y + 1, y - 2, r - 3, d - 1, r, d, i, hot ? '#ffab5e' : edge, null, true);
            let top = ring(r - 3, d - 1, y + 1);
            polygons.push({ p: top, i });
            c.save();
            path(c, top, '#17171a');
            c.clip();
            proj(tops[i], -r + 3, y + 1, -r + 3, 2 * r - 6, 0, 0, 2 * r - 6);
            let center = P(0, y + 1, 0);
            const sheenX = cx + sin(yaw * 3 + .28 * i) * r * scale * 1.44;
            const spec = grad(c, sheenX - 125 * scale, 0, sheenX + 125 * scale, 0, ['#fff9fa00', '#efe6eb12', '#fff8ec42', '#fff0ea0f', '#fff3ed00']);
            path(c, top, spec);
            if (!cap) {
                glow(c, ...center, r * 1.31 * scale, (r * s * 1.36 + 14) * scale, ['#ff371a34', '#fc26083e', '#ff380900']);
                c.save();
                c.globalAlpha = .62 - .31 * spread;
                const gap = r - size[i + 1];
                for (let k = 0; k < 7; k++) {
                    let m = gap + 5 * k;
                    path(c, ring(r - m, d - 3, y + 2), k < 2 ? '#00020c29' : '#0901081a');
                }
                c.globalAlpha = .85;
                const spot = center[0] + r * scale * .35 * sin(yaw * 2.5 + t * .22);
                glow(c, spot, center[1] + r * s * scale, 42 * scale, (r * s * .8 + 10) * scale, ['#ffc49c86', '#ff493736', '#ff4a0800']);
                c.restore();
            }
            if (active > .01) {
                c.globalAlpha = active * .21;
                path(c, top, '#ff360a');
                c.globalAlpha = 1;
            }
            c.restore();
            path(c, top, null, hot ? '#ffcb8c' : edge, 1.35 * scale);
            if (active > .01) {
                c.save();
                c.globalAlpha = active;
                path(c, top, null, '#ff3416a6', 8 * scale);
                path(c, top, null, '#fff0d2', 2 * scale);
                c.restore();
            }
            if (cap) {
                const mark = (u, w, yy) => P(((u - 24) + (w - 23)) * 1.85, yy, ((w - 23) - (u - 24)) * 1.85);
                for (const l of logo) {
                    for (let k = 0; k < 5; k++)
                        path(c, l.map(b => mark(...b, y + 2 + k)), k === 4 ? '#fff8e9' : '#8a8986');
                }
            }
            if (select >= 0 && i !== select) {
                c.save();
                const silhouette = top.concat(ring(r, d, bottom - 5)), hull = [];
                silhouette.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
                for (let pass = 0; pass < 2; pass++) {
                    let n = hull.length;
                    for (const p of silhouette) {
                        while (hull.length >= n + 2) {
                            let a = hull[hull.length - 2], b = hull[hull.length - 1];
                            if ((b[0] - a[0]) * (p[1] - a[1]) > (b[1] - a[1]) * (p[0] - a[0]))
                                break;
                            hull.pop();
                        }
                        hull.push(p);
                    }
                    hull.pop();
                    silhouette.reverse();
                }
                c.globalAlpha = (1 - active) * .46;
                path(c, hull, '#09090b');
                c.restore();
            }
        }
        for (let k = 0; k < sparks.length; k++) {
            const [a, d, f, b] = sparks[k], p = (f + t * .093) % 1;
            let q = P((200 + d) * cos(a + t * .06), p * 410, (200 + d) * sin(a + t * .06));
            if (hit(...q) >= 0)
                continue;
            c.globalAlpha = Math.max(0, sin(p * PI) * .8);
            dot(c, ...q, (.65 + b * 1.25) * scale, b > .3 ? '#ff4626' : '#fff5d6');
        }
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'destination-in';
        c.fillStyle = grad(c, 0, 0, w, 0, ['#0000', '#000', '#000', '#000', '#000', '#000', '#000', '#000', '#000', '#000', '#0000']);
        c.fillRect(0, 0, w, h);
        c.fillStyle = grad(c, 0, 0, 0, h, ['#0000', '#000', '#000', '#000', '#000', '#000', '#000', '#000', '#000', '#000', '#0000']);
        c.fillRect(0, 0, w, h);
        c.restore();
    }
    return { render, hit };
}
