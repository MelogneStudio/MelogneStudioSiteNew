class BioluminescentFog {
    constructor(canvasElement, options = {}) {
        this.canvas = canvasElement;
        this.ctx = this.canvas.getContext("2d");

        this.width = 0;
        this.height = 0;
        this.dpr = 1;
        this.lastTime = 0;
        this.isVisible = true;
        this.drawBound = this.draw.bind(this);

        this.features = {
            backgroundGradient: true,
            backgroundDust: true,
            layeredFog: true,
            coreGlow: true,
            shockwaves: true,
            waveTurbulence: true,
            chromatic: true,
            organicShape: true,
            elasticCursor: true,
            wisps: true,
            cameraDrift: true,
            turbulence: true,
            additive: true,
            performance: false,
            ...options.features
        };

        this.settings = {
            minParticles: 4600,
            maxParticles: 4600,
            density: 20 / 340,
            blobScale: 0.27,
            maxStretch: 1.75,
            mouseSpeed: 7.5,
            damping: 0.965,
            maxWaves: 8,
            waveLife: 1.45,
            dustCount: 220,
            wispsCount: 120,
            ...options.settings
        };

        this.mouse = {
            x: 0.72,
            y: 0.5,
            targetX: 0.72,
            targetY: 0.5,
            down: false,
            active: false
        };

        this.particles = [];
        this.dust = [];
        this.wisps = [];
        this.waves = [];
        this.isVisible = true;

        this.init();
    }

    init() {
        window.addEventListener("resize", () => this.resize());
        this.setupInputs();
        this.resize();

        document.addEventListener("visibilitychange", () => {
            this.isVisible = document.visibilityState === "visible";
            if (!this.isVisible) {
                window.animationManager.unregister(this.drawBound);
            } else {
                window.animationManager.register(this.drawBound);
            }
        });

        const observer = new IntersectionObserver((entries) => {
            this.isVisible = entries[0].isIntersecting;
            if (this.isVisible) {
                window.animationManager.register(this.drawBound);
            } else {
                window.animationManager.unregister(this.drawBound);
            }
        }, { threshold: 0.1 });
        observer.observe(this.canvas);

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            this.draw(0);
        } else {
            window.animationManager.register(this.drawBound);
        }
    }

    setupInputs() {
        const updatePointer = (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.targetX = (e.clientX - rect.left) / rect.width;
            this.mouse.targetY = (e.clientY - rect.top) / rect.height;
            this.mouse.active = true;
        };

        window.addEventListener("pointermove", updatePointer, { passive: true });

        window.addEventListener("pointerdown", (e) => {
            this.mouse.down = true;
            updatePointer(e);
            this.createWave();
        });

        window.addEventListener("pointerup", () => { this.mouse.down = false; });
        window.addEventListener("pointercancel", () => { this.mouse.down = false; });
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = Math.floor(this.width * this.dpr);
        this.canvas.height = Math.floor(this.height * this.dpr);
        this.canvas.style.width = `${this.width}px`;
        this.canvas.style.height = `${this.height}px`;
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        this.createParticles();
        this.createDust();
    }

    getParticleCount() {
        const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        const isLowEnd = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
                         (navigator.deviceMemory && navigator.deviceMemory <= 4);

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 500;
        if (isMobile) return 1200;
        if (isLowEnd) return 2500;
        return 4600;
    }

    createParticles() {
        this.particles = [];
        const count = this.getParticleCount();
        for (let i = 0; i < count; i++) {
            this.particles.push({
                angle: Math.random() * Math.PI * 2,
                radius: Math.sqrt(Math.random()),
                depth: Math.random(),
                size: 0.5 + Math.random() * 2.25,
                opacity: 0.35 + Math.random() * 0.65,
                phase: Math.random() * Math.PI * 2,
                drift: (Math.random() - 0.5) * 0.16,
                turbulence: 0.3 + Math.random() * 1.2,
                vx: 0,
                vy: 0,
                glow: 0,
                renderX: 0,
                renderY: 0
            });
        }
    }

    createDust() {
        this.dust = [];
        const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        const count = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : (isMobile ? 100 : this.settings.dustCount);
        for (let i = 0; i < count; i++) {
            this.dust.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                size: 0.3 + Math.random() * 1.1,
                opacity: 0.05 + Math.random() * 0.25,
                phase: Math.random() * Math.PI * 2,
                speed: 0.1 + Math.random() * 0.35
            });
        }
    }

    createWisp() {
        if (!this.features.wisps || this.wisps.length >= this.settings.wispsCount) return;
        const blob = this.getBlob();
        const angle = Math.random() * Math.PI * 2;
        const radius = blob.radius * (0.9 + Math.random() * 0.3);
        this.wisps.push({
            angle,
            radius,
            x: blob.centerX + Math.cos(angle) * radius,
            y: blob.centerY + Math.sin(angle) * radius * 0.9,
            vx: (Math.random() - 0.5) * 0.25,
            vy: (Math.random() - 0.5) * 0.25,
            life: 0,
            maxLife: 1.2 + Math.random() * 2.2,
            size: 0.5 + Math.random() * 1.4,
            phase: Math.random() * Math.PI * 2
        });
    }

    getBlob() {
        const centerX = this.width * 0.23;
        const centerY = this.height * 0.5;
        const radius = Math.min(this.width, this.height) * this.settings.blobScale;
        const cursorX = this.mouse.targetX * this.width;
        const cursorY = this.mouse.targetY * this.height;
        let dx = cursorX - centerX;
        let dy = cursorY - centerY;
        const distance = Math.hypot(dx, dy);
        if (distance > 0.0001) {
            dx /= distance;
            dy /= distance;
        } else {
            dx = 1;
            dy = 0;
        }
        const reach = this.features.elasticCursor ? Math.min(distance, radius * this.settings.maxStretch) : 0;
        return {
            centerX, centerY, radius, directionX: dx, directionY: dy, distance, reach,
            angle: Math.atan2(dy, dx)
        };
    }

    createWave() {
        if (!this.features.shockwaves) return;
        const blob = this.getBlob();
        const tipDistance = blob.radius + blob.reach * 0.78;
        this.waves.push({
            x: blob.centerX + blob.directionX * tipDistance,
            y: blob.centerY + blob.directionY * tipDistance,
            directionX: -blob.directionX,
            directionY: -blob.directionY,
            age: 0,
            strength: 0.85 + Math.random() * 0.25,
            speed: 2.8 + Math.random() * 0.6
        });
        if (this.waves.length > this.settings.maxWaves) this.waves.shift();
    }

    applyWaveForce(particle, px, py, wave, blob, delta) {
        const dx = px - wave.x;
        const dy = py - wave.y;
        const projected = dx * wave.directionX + dy * wave.directionY;
        const perpendicular = Math.abs(dx * wave.directionY - dy * wave.directionX);
        const wavePosition = wave.age * blob.radius * wave.speed;
        const distance = projected - wavePosition;
        const halo = Math.exp(-(distance * distance) / (blob.radius * blob.radius * 0.12));
        const core = Math.exp(-(distance * distance) / (blob.radius * blob.radius * 0.018));
        const spread = Math.exp(-(perpendicular * perpendicular) / (blob.radius * blob.radius * 1.7));
        const influence = (core * 1.1 + halo * 0.3) * spread * wave.strength;
        if (influence < 0.001) return 0;
        const compression = distance * 0.018 * influence;
        particle.vx -= wave.directionX * compression * delta * 60;
        particle.vy -= wave.directionY * compression * delta * 60;
        if (this.features.waveTurbulence) {
            const side = Math.sin(perpendicular * 0.025 + particle.phase);
            particle.vx += wave.directionY * side * influence * 0.018;
            particle.vy -= wave.directionX * side * influence * 0.018;
        }
        return influence;
    }

    updateParticles(time, delta, blob) {
        for (const particle of this.particles) {
            particle.angle += particle.drift * delta;
            let shape = 1;
            if (this.features.organicShape) {
                shape = 1 + Math.sin(particle.angle * 3 + particle.phase) * 0.055 +
                        Math.sin(particle.angle * 7 - particle.phase) * 0.025 +
                        Math.sin(particle.angle * 11 + particle.phase * 0.5) * 0.012;
            }
            const particleRadius = blob.radius * particle.radius * shape;
            let x = blob.centerX + Math.cos(particle.angle) * particleRadius;
            let y = blob.centerY + Math.sin(particle.angle) * particleRadius * 0.92;
            if (this.features.elasticCursor) {
                const towardCursor = Math.max(0, Math.cos(particle.angle - blob.angle));
                const stretch = Math.pow(towardCursor, 4.5) * (blob.reach / blob.radius) *
                                Math.min(1, blob.distance / (blob.radius * 0.5));
                x += blob.directionX * blob.radius * 0.78 * stretch * particle.radius;
                y += blob.directionY * blob.radius * 0.78 * stretch * particle.radius;
            }
            if (this.features.turbulence) {
                const noiseX = Math.sin(time * 0.00045 + particle.phase) * particle.turbulence;
                const noiseY = Math.cos(time * 0.00037 + particle.phase * 1.7) * particle.turbulence;
                x += noiseX * 0.55 * particle.depth;
                y += noiseY * 0.55 * particle.depth;
            }
            particle.glow *= Math.pow(0.015, delta);
            if (this.features.shockwaves) {
                for (const wave of this.waves) {
                    particle.glow = Math.max(particle.glow, this.applyWaveForce(particle, x, y, wave, blob, delta));
                }
            }
            if (this.features.elasticCursor) {
                const cursorPull = Math.min(blob.distance / blob.radius, 1);
                const attraction = Math.pow(cursorPull, 1.4) * 0.004;
                particle.vx += blob.directionX * attraction;
                particle.vy += blob.directionY * attraction;
            }
            const swirl = 0.0009 * (1 - particle.radius);
            particle.vx += -Math.sin(particle.angle) * swirl;
            particle.vy += Math.cos(particle.angle) * swirl;
            const damping = Math.pow(this.settings.damping, delta * 60);
            particle.vx *= damping;
            particle.vy *= damping;
            const velocity = Math.hypot(particle.vx, particle.vy);
            const maxVelocity = blob.radius * 0.015;
            if (velocity > maxVelocity) {
                const scale = maxVelocity / velocity;
                particle.vx *= scale;
                particle.vy *= scale;
            }
            x += particle.vx * delta * 60;
            y += particle.vy * delta * 60;
            particle.renderX = x;
            particle.renderY = y;
        }
    }

    updateWisps(delta, blob) {
        if (!this.features.wisps) {
            this.wisps.length = 0;
            return;
        }
        if (Math.random() < delta * 7) this.createWisp();
        for (let i = this.wisps.length - 1; i >= 0; i--) {
            const wisp = this.wisps[i];
            wisp.life += delta;
            const outward = 0.02 + wisp.life * 0.025;
            wisp.x += Math.cos(wisp.angle) * outward;
            wisp.y += Math.sin(wisp.angle) * outward * 0.9;
            wisp.x += wisp.vx * delta * 60;
            wisp.y += wisp.vy * delta * 60;
            wisp.angle += Math.sin(wisp.phase + wisp.life * 2) * 0.001;
            if (wisp.life > wisp.maxLife) this.wisps.splice(i, 1);
        }
    }

    drawBackground(blob, time) {
        if (this.features.backgroundGradient) {
            const gradient = this.ctx.createRadialGradient(
                this.width * 0.5, this.height * 0.5, 0,
                this.width * 0.5, this.height * 0.5,
                Math.max(this.width, this.height) * 0.75
            );
            gradient.addColorStop(0, "#303630");
            gradient.addColorStop(0.48, "#242924");
            gradient.addColorStop(1, "#151715");
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(0, 0, this.width, this.height);
        } else {
            this.ctx.fillStyle = "#202320";
            this.ctx.fillRect(0, 0, this.width, this.height);
        }
        if (!this.features.backgroundDust) return;
        for (const particle of this.dust) {
            const pulse = 0.7 + Math.sin(time * particle.speed * 0.001 + particle.phase) * 0.3;
            this.ctx.fillStyle = `rgba(210, 235, 220, ${particle.opacity * pulse})`;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    drawCoreGlow(blob) {
        if (!this.features.coreGlow) return;
        const gradient = this.ctx.createRadialGradient(
            blob.centerX - blob.radius * 0.18, blob.centerY - blob.radius * 0.2, blob.radius * 0.01,
            blob.centerX, blob.centerY, blob.radius * 1.25
        );
        gradient.addColorStop(0, "rgba(230,255,242,0.16)");
        gradient.addColorStop(0.25, "rgba(210,245,225,0.09)");
        gradient.addColorStop(0.55, "rgba(165,210,190,0.035)");
        gradient.addColorStop(1, "rgba(130,160,145,0)");
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(blob.centerX, blob.centerY, blob.radius * 1.25, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawFogLayers(blob) {
        if (!this.features.layeredFog) return;
        const outer = this.ctx.createRadialGradient(
            blob.centerX, blob.centerY, blob.radius * 0.15,
            blob.centerX, blob.centerY, blob.radius * 1.65
        );
        outer.addColorStop(0, "rgba(170,195,190,0.035)");
        outer.addColorStop(0.55, "rgba(120,155,165,0.018)");
        outer.addColorStop(1, "rgba(100,120,140,0)");
        this.ctx.fillStyle = outer;
        this.ctx.beginPath();
        this.ctx.arc(blob.centerX, blob.centerY, blob.radius * 1.65, 0, Math.PI * 2);
        this.ctx.fill();
        const inner = this.ctx.createRadialGradient(
            blob.centerX, blob.centerY, 0,
            blob.centerX, blob.centerY, blob.radius * 1.05
        );
        inner.addColorStop(0, "rgba(220,235,225,0.09)");
        inner.addColorStop(0.45, "rgba(190,215,205,0.04)");
        inner.addColorStop(1, "rgba(160,190,175,0)");
        this.ctx.fillStyle = inner;
        this.ctx.beginPath();
        this.ctx.arc(blob.centerX, blob.centerY, blob.radius * 1.05, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawWaves(blob) {
        if (!this.features.shockwaves) return;
        for (const wave of this.waves) {
            const progress = wave.age * wave.speed;
            const distance = progress * blob.radius;
            const x = wave.x + wave.directionX * distance;
            const y = wave.y + wave.directionY * distance;
            const fade = Math.max(0, 1 - wave.age / this.settings.waveLife);
            if (fade <= 0) continue;
            const halo = this.ctx.createRadialGradient(x, y, 0, x, y, blob.radius * 0.62);
            halo.addColorStop(0, `rgba(210, 255, 235, ${0.05 * fade})`);
            halo.addColorStop(0.35, `rgba(145, 240, 210, ${0.025 * fade})`);
            halo.addColorStop(1, "rgba(100,150,130,0)");
            this.ctx.fillStyle = halo;
            this.ctx.beginPath();
            this.ctx.arc(x, y, blob.radius * 0.62, 0, Math.PI * 2);
            this.ctx.fill();
            const ringRadius = blob.radius * (0.08 + fade * 0.04);
            const ring = this.ctx.createRadialGradient(x, y, ringRadius * 0.35, x, y, ringRadius);
            if (this.features.chromatic) {
                ring.addColorStop(0, `rgba(225, 255, 240, ${0.11 * fade})`);
                ring.addColorStop(0.45, `rgba(100, 255, 205, ${0.075 * fade})`);
                ring.addColorStop(1, "rgba(120,180,160,0)");
            } else {
                ring.addColorStop(0, `rgba(235, 245, 238, ${0.09 * fade})`);
                ring.addColorStop(1, "rgba(180,200,190,0)");
            }
            this.ctx.fillStyle = ring;
            this.ctx.beginPath();
            this.ctx.arc(x, y, ringRadius, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    drawParticles(time) {
        for (const particle of this.particles) {
            let alpha = 0.065 + 0.24 * (1 - particle.radius);
            alpha *= particle.opacity;
            let size = particle.size * (0.7 + (1 - particle.radius) * 1.35);
            size *= 0.8 + particle.depth * 0.25;
            size *= 1 + Math.sin(time * 0.001 + particle.phase) * 0.025;
            const glow = Math.min(1, particle.glow);
            if (glow > 0.008) {
                let red = 225, green = 232, blue = 225;
                if (this.features.chromatic) {
                    red = Math.round(225 - glow * 95);
                    green = Math.round(235 + glow * 20);
                    blue = Math.round(228 - glow * 35);
                }
                alpha = Math.min(0.95, alpha + glow * 0.62);
                size *= 1 + glow * 0.75;
                this.ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha})`;
            } else {
                this.ctx.fillStyle = `rgba(218, 230, 222, ${alpha})`;
            }
            this.ctx.beginPath();
            this.ctx.arc(particle.renderX, particle.renderY, size, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    drawWisps() {
        if (!this.features.wisps) return;
        for (const wisp of this.wisps) {
            const life = wisp.life / wisp.maxLife;
            const fade = Math.sin(life * Math.PI);
            const alpha = 0.16 * fade;
            this.ctx.fillStyle = `rgba(175, 230, 205, ${alpha})`;
            this.ctx.beginPath();
            this.ctx.arc(wisp.x, wisp.y, wisp.size, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    getCamera(time) {
        if (!this.features.cameraDrift) return { x: 0, y: 0 };
        return {
            x: Math.sin(time * 0.00015) * 3.5,
            y: Math.cos(time * 0.00012) * 2.5
        };
    }

    draw(time) {
        if (!this.isVisible) return;
        const delta = this.lastTime ? Math.min((time - this.lastTime) / 1000, 0.033) : 0.016;
        this.lastTime = time;

        if (this.features.shockwaves) {
            for (let i = this.waves.length - 1; i >= 0; i--) {
                this.waves[i].age += delta;
                if (this.waves[i].age > this.settings.waveLife) this.waves.splice(i, 1);
            }
        } else {
            this.waves.length = 0;
        }

        const blob = this.getBlob();
        this.updateParticles(time, delta, blob);
        this.updateWisps(delta, blob);

        this.ctx.save();
        const camera = this.getCamera(time);
        this.ctx.translate(camera.x, camera.y);
        this.ctx.globalCompositeOperation = "source-over";
        this.drawBackground(blob, time);
        this.ctx.globalCompositeOperation = this.features.additive ? "screen" : "source-over";
        this.drawCoreGlow(blob);
        this.drawFogLayers(blob);
        this.drawWaves(blob);
        this.drawWisps();
        this.drawParticles(time);
        this.ctx.restore();
    }
}
