export class AureaEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.absorbers = []; // Special "Natural Absorber" fragments
        this.validationPoints = []; // Avatar vs Natural validation duals
        this.accentColor = '100, 149, 237';
        this.center = { x: 0, y: 0 };
        this.mouse = { x: -1000, y: -1000 };
        this.state = 'idle'; // idle, clumping, vacuum, relax
        this.emotion = 'normal';
        this.humorCharge = 0.5; // -1 to 1 gradual scale
        this.vacuumArea = null;
        
        this.init();
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    }

    init() {
        this.resize();
        this.createParticles(200);
        this.createAbsorbers(12);
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.center.x = this.canvas.width / 2;
        this.center.y = this.canvas.height / 2;
    }

    handleMouseMove(e) {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
    }

    createParticles(count) {
        this.particles = [];
        for (let i = 0; i < count; i++) this.particles.push(new Particle(this));
    }

    createAbsorbers(count) {
        this.absorbers = [];
        for (let i = 0; i < count; i++) this.absorbers.push(new NaturalAbsorber(this));
    }

    setProfile(colorRgb, density) {
        this.accentColor = colorRgb;
        if (Math.abs(this.particles.length - density) > 20) {
            this.createParticles(density);
        }
    }

    setState(state, area = null) {
        this.state = state;
        this.vacuumArea = area;
    }

    setEmotion(emotion) {
        this.emotion = emotion;
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);


        this.particles.forEach(p => {
            p.update();
            p.draw();
        });


        this.absorbers.forEach(a => {
            a.update();
            a.draw();
        });

        requestAnimationFrame(() => this.animate());
    }
}

class Particle {
    constructor(engine) {
        this.engine = engine;
        this.reset();
    }

    reset() {
        this.x = Math.random() * this.engine.canvas.width;
        this.y = Math.random() * this.engine.canvas.height;
        this.vx = 0;
        this.vy = 0;
        this.size = Math.random() * 1.5 + 0.2;
        this.alpha = Math.random() * 0.2 + 0.05;
        this.angle = Math.random() * Math.PI * 2;
        this.radius = 100 + Math.random() * 300;
        this.speed = 0.001 + Math.random() * 0.003;
        this.charge = 0; // Local data capture state
    }

    update() {
        if (this.engine.state === 'vacuum' && this.engine.vacuumArea) {
            const area = this.engine.vacuumArea;
            if (this.x > area.x && this.x < area.x + area.w && this.y > area.y && this.y < area.y + area.h) {
                const dx = this.x - (area.x + area.w/2);
                const dy = this.y - (area.y + area.h/2);
                this.vx += Math.sign(dx) * 0.4;
                this.vy += Math.sign(dy) * 0.4;
            }
        } else if (this.engine.state === 'clumping') {
            const dx = this.engine.center.x - this.x;
            const dy = this.engine.center.y - this.y;
            this.vx += dx * 0.002;
            this.vy += dy * 0.002;
        } else {
            this.angle += this.speed;
            const tx = this.engine.center.x + Math.cos(this.angle) * this.radius;
            const ty = this.engine.center.y + Math.sin(this.angle) * this.radius;
            this.vx += (tx - this.x) * 0.01;
            this.vy += (ty - this.y) * 0.01;
        }


        const dist = Math.hypot(this.x - this.engine.mouse.x, this.y - this.engine.mouse.y);
        if (dist < 120) {
            const mdx = this.x - this.engine.mouse.x;
            const mdy = this.y - this.engine.mouse.y;
            this.vx += mdx * 0.1;
            this.vy += mdy * 0.1;
            this.alpha = Math.min(this.alpha + 0.05, 0.6);
        } else {
            this.alpha *= 0.99;
        }


        if (this.engine.emotion === 'fear') {
            this.vx += (Math.random() - 0.5) * 3;
            this.vy += (Math.random() - 0.5) * 3;
        }

        this.vx *= 0.92;
        this.vy *= 0.92;
        this.x += this.vx;
        this.y += this.vy;
    }

    draw() {
        const ctx = this.engine.ctx;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.engine.accentColor}, ${this.alpha})`;
        ctx.fill();
    }
}

class NaturalAbsorber {
    constructor(engine) {
        this.engine = engine;
        this.reset();
    }

    reset() {
        this.x = Math.random() * this.engine.canvas.width;
        this.y = Math.random() * this.engine.canvas.height;
        this.size = 2 + Math.random() * 4;
        this.pulse = Math.random() * Math.PI;
        this.capturedData = 0; // Weight of captured data
    }

    update() {
        this.pulse += 0.02;
        const orbitX = this.engine.center.x + Math.sin(this.pulse * 0.3) * 400;
        const orbitY = this.engine.center.y + Math.cos(this.pulse * 0.4) * 250;
        
        this.x += (orbitX - this.x) * 0.01;
        this.y += (orbitY - this.y) * 0.01;


        if (this.engine.state === 'clumping') {
            this.capturedData = Math.min(this.capturedData + 0.01, 1);
        }
    }

    draw() {
        const ctx = this.engine.ctx;
        const glow = this.size * (3 + this.capturedData * 2);
        const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, glow);
        
        grad.addColorStop(0, `rgba(${this.engine.accentColor}, ${0.1 + this.capturedData * 0.3})`);
        grad.addColorStop(1, `rgba(${this.engine.accentColor}, 0)`);

        ctx.beginPath();
        ctx.arc(this.x, this.y, glow, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size / 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${0.4 + this.capturedData * 0.6})`;
        ctx.fill();
    }
}
