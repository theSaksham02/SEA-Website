// Small canvas confetti engine in the SEA Wrapped colours. No dependency.
// The canvas should fill its container; the loop stops itself once every piece has landed.
const COLORS = ['#e0242b', '#f2e6d1', '#ffffff', '#5a0d10', '#c1161d'];
const MAX_LIFE = 260;

export const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function createConfetti(canvas) {
    const ctx = canvas.getContext('2d');
    let pieces = [];
    let frame = null;
    let width = 0;
    let height = 0;

    const resize = () => {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (p) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = Math.min(1, (MAX_LIFE - p.life) / 40);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;
        if (p.shape === 'dot') {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
            ctx.fill();
        } else if (p.shape === 'streamer') {
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (let i = 0; i <= 10; i += 1) {
                ctx.lineTo((i - 5) * p.size * 0.5, Math.sin(i * 1.2 + p.life * 0.15) * p.size * 0.5);
            }
            ctx.stroke();
        } else {
            // Squash the height over time so paper looks like it is tumbling.
            const flip = Math.cos(p.life * p.flip);
            ctx.fillRect(-p.size / 2, (-p.size / 3) * flip, p.size, (p.size / 1.5) * flip);
        }
        ctx.restore();
    };

    const tick = () => {
        ctx.clearRect(0, 0, width, height);
        pieces = pieces.filter(p => p.life < MAX_LIFE && p.y < height + 40);
        pieces.forEach(p => {
            p.life += 1;
            p.vx *= 0.985;
            p.vy = Math.min(p.vy * 0.985 + 0.22, 4.5);
            p.x += p.vx + Math.sin(p.life * 0.06 + p.sway) * 0.6;
            p.y += p.vy;
            p.angle += p.spin;
            draw(p);
        });
        frame = pieces.length ? requestAnimationFrame(tick) : null;
    };

    resize();
    window.addEventListener('resize', resize);

    return {
        // x and y are fractions of the canvas; angle is in degrees, where -90 points straight up.
        burst({ x = 0.5, y = 0.5, count = 80, angle = -90, spread = 360, power = 14 } = {}) {
            if (prefersReducedMotion()) return;
            for (let i = 0; i < count; i += 1) {
                const direction = ((angle + (Math.random() - 0.5) * spread) * Math.PI) / 180;
                const speed = power * (0.35 + Math.random() * 0.75);
                pieces.push({
                    x: x * width,
                    y: y * height,
                    vx: Math.cos(direction) * speed,
                    vy: Math.sin(direction) * speed,
                    size: 6 + Math.random() * 8,
                    angle: Math.random() * Math.PI * 2,
                    spin: (Math.random() - 0.5) * 0.25,
                    flip: 0.05 + Math.random() * 0.12,
                    sway: Math.random() * Math.PI * 2,
                    color: pick(COLORS),
                    shape: pick(['paper', 'paper', 'paper', 'dot', 'streamer']),
                    life: 0,
                });
            }
            if (!frame) frame = requestAnimationFrame(tick);
        },
        destroy() {
            window.removeEventListener('resize', resize);
            if (frame) cancelAnimationFrame(frame);
            pieces = [];
        },
    };
}
