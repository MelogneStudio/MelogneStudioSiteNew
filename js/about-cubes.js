class AboutCubes {
    constructor(canvas) {
        this.canvas = canvas;
        this.section = canvas.closest(".about");
        this.ctx = canvas.getContext("2d");
        this.grid = 10;
        this.cubeSize = 7;
        this.walkers = [];
        this.tiles = new Map();
        this.lastTime = 0;
        this.spawnTimer = 0;
        this.isVisible = true;
        this.animateBound = this.animate.bind(this);

        this.resize = this.resize.bind(this);
        new ResizeObserver(this.resize).observe(this.section);
        this.resize();

        document.addEventListener("visibilitychange", () => {
            this.isVisible = document.visibilityState === "visible";
            if (!this.isVisible) {
                window.animationManager.unregister(this.animateBound);
            } else {
                window.animationManager.register(this.animateBound);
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
        const bounds = this.section.getBoundingClientRect();
        this.width = Math.max(1, Math.floor(bounds.width));
        this.height = Math.max(1, Math.floor(bounds.height));
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = this.width * this.dpr;
        this.canvas.height = this.height * this.dpr;
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        this.walkers = [];
        this.tiles.clear();
        const baseCount = Math.floor((this.width + this.height) / 55);
        for (let i = 0; i < baseCount * 2; i++) this.spawn();
    }

    spawn() {
        const maxX = Math.floor(this.width / this.grid);
        const maxY = Math.floor(this.height / this.grid);
        // Most paths enter from the left so the construction can reach the copy,
        // while the remaining walkers keep the other edges alive.
        const side = Math.random() < 0.58 ? 3 : Math.floor(Math.random() * 3);
        const positions = [
            [Math.floor(Math.random() * maxX), 0, 2],
            [maxX - 1, Math.floor(Math.random() * maxY), 3],
            [Math.floor(Math.random() * maxX), maxY - 1, 0],
            [0, Math.floor(Math.random() * maxY), 1]
        ];
        const [x, y, direction] = positions[side];
        this.walkers.push({ x, y, direction, moveIn: 100 + Math.random() * 500, age: 0, life: 4000 + Math.random() * 7000 });
        this.leaveTile(x, y);
    }

    getTileKey(x, y) {
        return `${x}:${y}`;
    }

    multiply(walker) {
        const maxX = Math.floor(this.width / this.grid) - 1;
        const maxY = Math.floor(this.height / this.grid) - 1;
        const direction = Math.floor(Math.random() * 4);
        const movement = [[0, -1], [1, 0], [0, 1], [-1, 0]][direction];
        this.walkers.push({
            x: Math.max(0, Math.min(maxX, walker.x + movement[0])),
            y: Math.max(0, Math.min(maxY, walker.y + movement[1])),
            direction,
            moveIn: 120 + Math.random() * 350,
            age: 0,
            life: 2500 + Math.random() * 5000
        });
    }

    leaveTile(x, y, settled = false) {
        const key = this.getTileKey(x, y);
        const existing = this.tiles.get(key);
        if (existing?.settled) return;
        this.tiles.set(key, { x, y, settled });
    }

    step(walker) {
        const directions = [walker.direction, walker.direction, walker.direction, (walker.direction + 3) % 4, (walker.direction + 1) % 4];
        walker.direction = directions[Math.floor(Math.random() * directions.length)];
        const movement = [[0, -1], [1, 0], [0, 1], [-1, 0]][walker.direction];
        const maxX = Math.floor(this.width / this.grid) - 1;
        const maxY = Math.floor(this.height / this.grid) - 1;
        walker.x = Math.max(0, Math.min(maxX, walker.x + movement[0]));
        walker.y = Math.max(0, Math.min(maxY, walker.y + movement[1]));
        this.leaveTile(walker.x, walker.y);

        // A small number of walkers become part of the structure permanently.
        if (Math.random() < 0.07) {
            this.leaveTile(walker.x, walker.y, true);
            return true;
        }
        if (Math.random() < 0.012) this.multiply(walker);
        return false;
    }

    animate(time) {
        if (!this.isVisible) return;
        const delta = Math.min(time - this.lastTime || 16, 100);
        this.lastTime = time;
        this.spawnTimer += delta;
        if (this.spawnTimer > 275) { this.spawnTimer = 0; this.spawn(); }

        this.walkers = this.walkers.filter((walker) => {
            walker.age += delta;
            walker.moveIn -= delta;
            if (walker.moveIn <= 0) {
                if (this.step(walker)) return false;
                walker.moveIn = 100 + Math.random() * 300;
            }
            if (walker.age >= walker.life) {
                if (Math.random() < 0.35) this.leaveTile(walker.x, walker.y, true);
                return false;
            }
            return true;
        });

        this.ctx.clearRect(0, 0, this.width, this.height);
        for (const tile of this.tiles.values()) {
            const x = tile.x * this.grid;
            const y = tile.y * this.grid;
            this.ctx.fillStyle = tile.settled ? "rgba(156, 165, 157, 0.72)" : "rgba(244, 250, 245, 0.8)";
            this.ctx.fillRect(x, y, this.cubeSize, this.cubeSize);
            this.ctx.fillStyle = tile.settled ? "rgba(115, 124, 117, 0.85)" : "rgba(255, 255, 255, 0.9)";
            this.ctx.fillRect(x + 1, y + 1, this.cubeSize - 2, this.cubeSize - 2);
        }
        for (const { x, y } of this.walkers) {
            this.ctx.fillStyle = "rgba(75, 181, 104, 0.9)";
            this.ctx.fillRect(x * this.grid, y * this.grid, this.cubeSize, this.cubeSize);
            this.ctx.fillStyle = "rgba(142, 238, 166, 0.98)";
            this.ctx.fillRect(x * this.grid + 1, y * this.grid + 1, this.cubeSize - 2, this.cubeSize - 2);
        }

        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            // Animation is now managed by AnimationManager
        }
    }
}

new AboutCubes(document.querySelector(".about-cubes"));
