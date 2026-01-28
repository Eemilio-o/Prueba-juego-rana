// main.js

/**
 * Constantes y Configuración del Juego
 */
const CONFIG = {
    gridSize: 50, // Tamaño de cada celda (movimiento de la rana)
    cols: 15,
    rows: 15,
    width: 0, // Se calculará
    height: 0, // Se calculará
    colors: {
        frog: '#00ff88',
        frogShadow: 'rgba(0, 255, 136, 0.4)',
        water: '#1a1a20', // Por ahora será todo asfalto neon
        road: '#1a1a20',
        safe: '#222',
        cars: ['#ff0055', '#00ccff', '#ffaa00', '#aa00ff']
    },
    speeds: {
        slow: 2,
        medium: 3.5,
        fast: 5,
        superFast: 7
    }
};

// Ajustar tamaño basado en grid
CONFIG.width = CONFIG.gridSize * CONFIG.cols;
CONFIG.height = CONFIG.gridSize * CONFIG.rows;

/**
 * Clases del Juego
 */

class Frog {
    constructor() {
        this.width = CONFIG.gridSize * 0.7;
        this.height = CONFIG.gridSize * 0.7;
        this.reset();
    }

    reset() {
        // Empezar en la parte inferior central
        this.x = Math.floor(CONFIG.cols / 2) * CONFIG.gridSize + (CONFIG.gridSize - this.width) / 2;
        this.y = (CONFIG.rows - 1) * CONFIG.gridSize + (CONFIG.gridSize - this.height) / 2;
        this.direction = 'up';
        this.isMoving = false;
        this.isDead = false;
    }

    move(dir) {
        if (this.isDead) return;

        const jump = CONFIG.gridSize;
        
        // Calcular nueva posición
        let nextX = this.x;
        let nextY = this.y;

        if (dir === 'up') nextY -= jump;
        if (dir === 'down') nextY += jump;
        if (dir === 'left') nextX -= jump;
        if (dir === 'right') nextX += jump;

        this.direction = dir;

        // Limites
        if (nextX >= 0 && nextX + this.width <= CONFIG.width) {
            this.x = nextX;
        }
        if (nextY >= 0 && nextY + this.height <= CONFIG.height) {
            this.y = nextY;
        }
    }

    draw(ctx) {
        ctx.save();
        
        // Efecto de brillo
        ctx.shadowBlur = 15;
        ctx.shadowColor = CONFIG.colors.frogShadow;
        ctx.fillStyle = CONFIG.colors.frog;
        
        // Dibujar cuerpo de la rana (simple rectángulo redondeado/círculo por ahora)
        const radius = 8;
        this.roundRect(ctx, this.x, this.y, this.width, this.height, radius, true);
        
        // Ojos
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#000';
        
        // Posicion de ojos según dirección (efecto básico)
        // Por simplicidad, ojos fijos arriba por ahora
        ctx.fillRect(this.x + 5, this.y + 5, 8, 8);
        ctx.fillRect(this.x + this.width - 13, this.y + 5, 8, 8);

        ctx.restore();
    }

    // Función auxiliar para dibujar rectángulos redondeados
    roundRect(ctx, x, y, w, h, r, fill = false) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
        if (fill) ctx.fill();
    }
}

class Vehicle {
    constructor(x, y, width, speed, type) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = CONFIG.gridSize * 0.6;
        this.speed = speed;
        this.type = type; // 0: car, 1: truck, etc.
        
        // Centrar verticalmente en la fila
        this.y += (CONFIG.gridSize - this.height) / 2;

        this.color = CONFIG.colors.cars[Math.floor(Math.random() * CONFIG.colors.cars.length)];
    }

    update() {
        this.x += this.speed;

        // Resetear si sale de la pantalla
        if (this.speed > 0 && this.x > CONFIG.width) {
            this.x = -this.width - 50;
        } else if (this.speed < 0 && this.x + this.width < 0) {
            this.x = CONFIG.width + 50;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        
        // Carrocería
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Detalles (luces)
        ctx.fillStyle = '#fff';
        ctx.shadowBlur = 5;
        if (this.speed > 0) {
            // Luces delanteras (derecha)
            ctx.fillRect(this.x + this.width - 2, this.y + 2, 2, 4);
            ctx.fillRect(this.x + this.width - 2, this.y + this.height - 6, 2, 4);
        } else {
            // Luces delanteras (izquierda)
            ctx.fillRect(this.x, this.y + 2, 2, 4);
            ctx.fillRect(this.x, this.y + this.height - 6, 2, 4);
        }

        ctx.restore();
    }
}

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 3 + 1;
        this.speedX = Math.random() * 2 - 1;
        this.speedY = Math.random() * 2 - 1;
        this.life = 1.0;
    }
    
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= 0.02;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.size, this.size);
        ctx.restore();
    }
}

class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Setup Canvas
        this.canvas.width = CONFIG.width;
        this.canvas.height = CONFIG.height;
        document.getElementById('game-container').style.width = `${CONFIG.width}px`;
        document.getElementById('game-container').style.height = `${CONFIG.height}px`;

        // UI Elements
        this.ui = {
            score: document.getElementById('score-value'),
            highScore: document.getElementById('highscore-value'),
            lives: document.getElementById('lives-value'),
            startScreen: document.getElementById('start-screen'),
            gameOverScreen: document.getElementById('game-over-screen'),
            finalScore: document.getElementById('final-score-value'),
            btnStart: document.getElementById('start-btn'),
            btnRestart: document.getElementById('restart-btn')
        };

        // Game State
        this.score = 0;
        this.lives = 3;
        this.gameActive = false;
        this.highScoreValue = localStorage.getItem('frogger-highscore') || 0;
        this.ui.highScore.innerText = this.highScoreValue;
        
        this.frog = new Frog();
        this.vehicles = [];
        this.particles = [];
        
        this.initLevels();
        this.bindEvents();
        
        // Loop
        this.lastTime = 0;
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);
    }

    initLevels() {
        // Configuración de carriles (filas)
        // FILA 0-1: Safe (Inicio)
        // FILA 2-6: Carretera
        // FILA 7: Safe (Medio)
        // FILA 8-12: Carretera Rapida
        // FILA 13-14: Meta
        
        this.lanes = [
            // { row: 13, type: 'goal' },
            // ...
        ];
        
        this.resetVehicles();
    }

    resetVehicles() {
        this.vehicles = [];
        
        const createLane = (row, count, speed, width, delay = 0) => {
            const spacing = CONFIG.width / count;
            for (let i = 0; i < count; i++) {
                let x = i * spacing + delay;
                // Si la velocidad es negativa, empezar desde la derecha
                // Mantener simple: x inicial
                let v = new Vehicle(
                    x, 
                    row * CONFIG.gridSize, 
                    width, 
                    speed, 
                    'car'
                );
                this.vehicles.push(v);
            }
        };

        // Nivel 1 facil - abajo
        createLane(12, 2, CONFIG.speeds.slow, CONFIG.gridSize * 2);
        createLane(11, 3, -CONFIG.speeds.slow, CONFIG.gridSize * 1.5);
        createLane(10, 2, CONFIG.speeds.medium, CONFIG.gridSize * 2, 100);
        
        // Zona segura intermedia (Fila 8-9)
        
        // Nivel 2 dificil - arriba
        createLane(7, 3, -CONFIG.speeds.medium, CONFIG.gridSize * 2);
        createLane(6, 2, CONFIG.speeds.fast, CONFIG.gridSize * 3); // Camiones
        createLane(5, 3, -CONFIG.speeds.superFast, CONFIG.gridSize, 50); // Motos rapidas
        createLane(3, 2, CONFIG.speeds.medium, CONFIG.gridSize * 2.5);
    }

    bindEvents() {
        // Keyboard
        window.addEventListener('keydown', (e) => {
            if (!this.gameActive) return;
            
            // Prevenir scroll con flechas
            if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.code)) {
                e.preventDefault();
            }

            switch(e.key) {
                case 'ArrowUp':
                case 'w':
                case 'W':
                    this.frog.move('up');
                    this.addScore(10);
                    break;
                case 'ArrowDown':
                case 's':
                case 'S':
                    this.frog.move('down');
                    break;
                case 'ArrowLeft':
                case 'a':
                case 'A':
                    this.frog.move('left');
                    break;
                case 'ArrowRight':
                case 'd':
                case 'D':
                    this.frog.move('right');
                    break;
            }
        });

        // Buttons
        this.ui.btnStart.addEventListener('click', () => this.startGame());
        this.ui.btnRestart.addEventListener('click', () => this.startGame());
    }

    startGame() {
        this.score = 0;
        this.lives = 3;
        this.updateUI();
        this.frog.reset();
        this.resetVehicles();
        this.gameActive = true;
        
        this.ui.startScreen.classList.remove('active');
        this.ui.gameOverScreen.classList.remove('active');
    }

    gameOver() {
        this.gameActive = false;
        this.createExplosion(this.frog.x + this.frog.width/2, this.frog.y + this.frog.height/2, 50);
        
        if (this.score > this.highScoreValue) {
            this.highScoreValue = this.score;
            localStorage.setItem('frogger-highscore', this.highScoreValue);
        }
        
        this.ui.finalScore.innerText = this.score;
        setTimeout(() => {
            this.ui.gameOverScreen.classList.add('active');
        }, 500);
    }

    winLevel() {
        this.addScore(500);
        this.frog.reset();
        this.createExplosion(CONFIG.width / 2, 0, 100, '#00ff88');
        // Incrementar dificultad podria ir aqui aumentando velocidad de vehiculos
    }

    addScore(points) {
        this.score += points;
        this.updateUI();
    }

    updateUI() {
        this.ui.score.innerText = this.score;
        this.ui.lives.innerText = this.lives;
        this.ui.highScore.innerText = this.highScoreValue;
    }

    checkCollisions() {
        // Frog rect
        const fr = { x: this.frog.x + 5, y: this.frog.y + 5, w: this.frog.width - 10, h: this.frog.height - 10 };

        // 1. Check Win (Reach top)
        if (this.frog.y < CONFIG.gridSize) {
            this.winLevel();
            return;
        }

        // 2. Check Vehicles
        for (let v of this.vehicles) {
            // Simple AABB collision
            if (fr.x < v.x + v.width &&
                fr.x + fr.w > v.x &&
                fr.y < v.y + v.height &&
                fr.y + fr.h > v.y) {
                
                this.handleDeath();
                return;
            }
        }
    }

    handleDeath() {
        this.createExplosion(this.frog.x + this.frog.width/2, this.frog.y + this.frog.height/2);
        this.lives--;
        this.updateUI();
        
        if (this.lives <= 0) {
            this.gameOver();
        } else {
            this.frog.reset();
        }
    }

    createExplosion(x, y, count = 20, color = null) {
        for(let i=0; i<count; i++) {
            this.particles.push(new Particle(x, y, color || CONFIG.colors.frog));
        }
    }

    drawBackground() {
        // Fondo base
        this.ctx.fillStyle = CONFIG.colors.safe;
        this.ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

        // Dibujar Carriles (Carretera)
        this.ctx.fillStyle = CONFIG.colors.road;
        // Dibujamos bloques de carretera donde hay coches
        // Filas: 3, 5, 6, 7, 10, 11, 12
        [3, 5, 6, 7, 10, 11, 12].forEach(row => {
            this.ctx.fillRect(0, row * CONFIG.gridSize, CONFIG.width, CONFIG.gridSize);
            
            // Lineas de carril
            this.ctx.strokeStyle = 'rgba(255,255,255,0.1)';
            this.ctx.setLineDash([10, 20]);
            this.ctx.beginPath();
            this.ctx.moveTo(0, (row + 1) * CONFIG.gridSize);
            this.ctx.lineTo(CONFIG.width, (row + 1) * CONFIG.gridSize);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
        });
        
        // Meta (Top)
        this.ctx.fillStyle = 'rgba(0, 255, 136, 0.1)';
        this.ctx.fillRect(0, 0, CONFIG.width, CONFIG.gridSize);
        
        // Safe Zones
        this.ctx.fillStyle = '#2a2a30';
        [4, 8, 9, 13, 14].forEach(row => {
             // Safe zones styles if needed
        });
    }

    animate(timestamp) {
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawBackground();

        if (this.gameActive) {
            // Update & Draw Vehicles
            this.vehicles.forEach(v => {
                v.update();
                v.draw(this.ctx);
            });

            // Update & Draw Frog
            this.frog.draw(this.ctx);
            
            // Collisions
            this.checkCollisions();
        } else {
            // Fondo animado suave si el juego no está activo
             this.vehicles.forEach(v => {
                v.update();
                v.draw(this.ctx);
            });
        }

        // Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            p.update();
            p.draw(this.ctx);
            if (p.life <= 0) this.particles.splice(i, 1);
        }

        requestAnimationFrame(this.animate);
    }
}

// Iniciar juego
window.onload = () => {
    const game = new Game();
};
