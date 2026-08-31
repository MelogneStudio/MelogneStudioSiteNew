class CircuitTraces {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.grid = 8;
        this.tiles = new Map();
        this.walkers = [];
        this.isVisible = true;
        this.animateBound = this.animate.bind(this);
        this.resize = this.resize.bind(this);
        new ResizeObserver(this.resize).observe(canvas.parentElement);
        this.resize();

        document.addEventListener("visibilitychange", () => {
            this.isVisible = document.visibilityState === "visible";
            if (this.isVisible) {
                window.animationManager.register(this.animateBound);
            } else {
                window.animationManager.unregister(this.animateBound);
            }
        });

        const observer = new IntersectionObserver((entries) => {
            this.isVisible = entries[0].isIntersecting;
            if (this.isVisible) {
                window.animationManager.register(this.animateBound);
            } else {
                window.animationManager.unregister(this.animateBound);
            }
        }, { threshold: 0.1 });
        observer.observe(this.canvas);

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            this.animate(0);
        } else {
            window.animationManager.register(this.animateBound);
        }
    }

    resize() {
        const bounds = this.canvas.getBoundingClientRect();
        this.width = Math.max(1, bounds.width); this.height = Math.max(1, bounds.height);
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = this.width * this.dpr; this.canvas.height = this.height * this.dpr;
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        this.cols = Math.floor(this.width / this.grid); this.rows = Math.floor(this.height / this.grid);
        this.tiles.clear(); this.walkers = [];
        for (let i = 0; i < 6; i++) this.spawn();
    }

    spawn() {
        const edge = Math.floor(Math.random() * 4);
        const positions = [[Math.floor(Math.random() * this.cols), 0, 2], [this.cols - 1, Math.floor(Math.random() * this.rows), 3], [Math.floor(Math.random() * this.cols), this.rows - 1, 0], [0, Math.floor(Math.random() * this.rows), 1]];
        const [x, y, dir] = positions[edge];
        this.walkers.push({ x, y, dir, steps: 0, maxSteps: 20 + Math.random() * 40, moveIn: Math.random() * 200 });
        this.tiles.set(`${x}:${y}`, { x, y, pad: false });
    }

    step(walker) {
        if (Math.random() < 0.18) walker.dir = Math.random() < 0.5 ? (walker.dir + 1) % 4 : (walker.dir + 3) % 4;
        const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][walker.dir];
        walker.x = Math.max(0, Math.min(this.cols - 1, walker.x + dx)); walker.y = Math.max(0, Math.min(this.rows - 1, walker.y + dy));
        this.tiles.set(`${walker.x}:${walker.y}`, { x: walker.x, y: walker.y, pad: false });
        walker.steps++;
        if (walker.steps < walker.maxSteps) return false;
        this.tiles.set(`${walker.x}:${walker.y}`, { x: walker.x, y: walker.y, pad: true });
        return true;
    }

    animate(time) {
        if (!this.isVisible) return;
        const delta = Math.min(time - this.lastTime || 16, 100); this.lastTime = time; this.spawnTimer = (this.spawnTimer || 0) + delta;
        if (this.spawnTimer > 400 && this.walkers.length < 10) { this.spawnTimer = 0; this.spawn(); }
        this.walkers = this.walkers.filter((walker) => { walker.moveIn -= delta; if (walker.moveIn > 0) return true; walker.moveIn = 60 + Math.random() * 40; return !this.step(walker); });
        this.ctx.clearRect(0, 0, this.width, this.height);
        for (const tile of this.tiles.values()) { const size = tile.pad ? 4 : 2.4, offset = (this.grid - size) / 2; this.ctx.fillStyle = tile.pad ? "rgba(140,255,190,0.6)" : "rgba(90,160,120,0.3)"; this.ctx.fillRect(tile.x * this.grid + offset, tile.y * this.grid + offset, size, size); }
        for (const walker of this.walkers) { this.ctx.fillStyle = "rgba(150,255,195,0.7)"; this.ctx.fillRect(walker.x * this.grid + 1, walker.y * this.grid + 1, this.grid - 2, this.grid - 2); }

        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            // Animation is now managed by AnimationManager
        }
    }
}

new CircuitTraces(document.getElementById("circuit-canvas"));
