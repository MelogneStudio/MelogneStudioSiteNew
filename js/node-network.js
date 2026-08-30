class NodeNetwork {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.nodes = [];
        this.linkDistance = 150;
        this.resize = this.resize.bind(this);
        new ResizeObserver(this.resize).observe(canvas.parentElement);
        this.resize();
        requestAnimationFrame((time) => this.animate(time));
    }

    resize() {
        const rect = this.canvas.getBoundingClientRect();
        this.width = Math.max(1, rect.width);
        this.height = Math.max(1, rect.height);
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = this.width * this.dpr;
        this.canvas.height = this.height * this.dpr;
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        this.nodes = Array.from({ length: 70 }, () => ({ x: Math.random() * this.width, y: Math.random() * this.height, vx: (Math.random() - 0.5) * 0.24, vy: (Math.random() - 0.5) * 0.24, phase: Math.random() * Math.PI * 2, radius: 2.1 + Math.random() * 2.2 }));
    }

    animate(time) {
        this.ctx.clearRect(0, 0, this.width, this.height);
        for (const node of this.nodes) {
            node.x += node.vx; node.y += node.vy;
            if (node.x < 0 || node.x > this.width) node.vx *= -1;
            if (node.y < 0 || node.y > this.height) node.vy *= -1;
        }
        for (let i = 0; i < this.nodes.length; i++) for (let j = i + 1; j < this.nodes.length; j++) {
            const a = this.nodes[i], b = this.nodes[j], distance = Math.hypot(a.x - b.x, a.y - b.y);
            if (distance >= this.linkDistance) continue;
            this.ctx.strokeStyle = `rgba(120, 220, 160, ${(1 - distance / this.linkDistance) * 0.75})`;
            this.ctx.lineWidth = 1.2;
            this.ctx.beginPath(); this.ctx.moveTo(a.x, a.y); this.ctx.lineTo(b.x, b.y); this.ctx.stroke();
        }
        for (const node of this.nodes) {
            const pulse = 0.6 + Math.sin(time * 0.002 + node.phase) * 0.4;
            this.ctx.fillStyle = `rgba(180, 255, 210, ${0.8 + pulse * 0.5})`;
            this.ctx.beginPath(); this.ctx.arc(node.x, node.y, node.radius * (1.1 + pulse * 0.7), 0, Math.PI * 2); this.ctx.fill();
        }
        requestAnimationFrame((nextTime) => this.animate(nextTime));
    }
}

new NodeNetwork(document.getElementById("node-network-canvas"));
