/* VoidBit Software — shared site script */
(() => {
    // Cursor spotlight on cards
    document.addEventListener('pointermove', e => {
        const card = e.target.closest && e.target.closest('.glass-card, .project-card');
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });

    // Rotating wireframe tetrahedron (hero)
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const V = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
    const E = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];

    let S = 0, DPR = 1;
    function resize() {
        DPR = Math.min(window.devicePixelRatio || 1, 2);
        const r = canvas.getBoundingClientRect();
        S = r.width;
        canvas.width = S * DPR;
        canvas.height = S * DPR;
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    let ay = 0.6, ax = 0.5, tx = 0, ty = 0, mx = 0, my = 0;
    window.addEventListener('pointermove', e => {
        const r = canvas.getBoundingClientRect();
        mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        my = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });

    function project(v, a, b, scale) {
        let [x, y, z] = v;
        const ca = Math.cos(a), sa = Math.sin(a);
        [x, z] = [x * ca + z * sa, -x * sa + z * ca];
        const cb = Math.cos(b), sb = Math.sin(b);
        [y, z] = [y * cb - z * sb, y * sb + z * cb];
        const d = 4.2 / (4.2 - z);
        return { x: S / 2 + x * scale * d, y: S / 2 + y * scale * d, z };
    }

    function wire(scale, a, b, color, width, glow, alpha) {
        const P = V.map(v => project(v, a, b, scale));
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.shadowColor = '#ef1734';
        ctx.shadowBlur = glow;
        E.forEach(([i, j]) => {
            // edges further from the viewer fade a little for depth
            const depth = (P[i].z + P[j].z) / 2;
            ctx.globalAlpha = alpha * (0.55 + 0.45 * (depth + 1) / 2);
            ctx.beginPath();
            ctx.moveTo(P[i].x, P[i].y);
            ctx.lineTo(P[j].x, P[j].y);
            ctx.stroke();
        });
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        return P;
    }

    let last = performance.now();
    function frame(now) {
        const dt = Math.min(now - last, 50);
        last = now;
        if (!reduce) ay += dt * 0.0006;
        tx += (mx * 0.5 - tx) * 0.05;
        ty += (my * 0.4 - ty) * 0.05;

        ctx.clearRect(0, 0, S, S);
        const a = ay + tx, b = 0.55 + ty;

        // faint inner copy, counter-rotating
        wire(S * 0.13, -ay * 1.6 + tx, b + 0.4, 'rgba(255,255,255,.35)', 1, 0, 0.6);
        // main wireframe
        const P = wire(S * 0.27, a, b, '#ef1734', 2.5, 14, 1);
        // vertices
        ctx.fillStyle = '#fff';
        ctx.shadowColor = '#ef1734';
        ctx.shadowBlur = 10;
        P.forEach(p => ctx.fillRect(p.x - 2.5, p.y - 2.5, 5, 5));
        ctx.shadowBlur = 0;

        if (!reduce) requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener('resize', () => { resize(); if (reduce) frame(performance.now()); });
    requestAnimationFrame(frame);
})();
