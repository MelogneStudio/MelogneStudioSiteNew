class AnimationManager {
    constructor() {
        this.tasks = new Set();
        this.isRunning = false;
    }

    register(task) {
        this.tasks.add(task);
        if (!this.isRunning) {
            this.start();
        }
    }

    unregister(task) {
        this.tasks.delete(task);
        if (this.tasks.size === 0) {
            this.stop();
        }
    }

    start() {
        this.isRunning = true;
        const loop = (time) => {
            if (!this.isRunning) return;

            for (const task of this.tasks) {
                task(time);
            }

            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }

    stop() {
        this.isRunning = false;
    }

    pauseAll() {
        this.isRunning = false;
    }

    resumeAll() {
        if (!this.isRunning) {
            this.start();
        }
    }
}

window.animationManager = new AnimationManager();
