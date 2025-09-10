// Matrix Rain Effect
class MatrixRain {
    constructor() {
        this.canvas = document.getElementById('matrixCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.setupCanvas();
        this.initializeMatrix();
        this.animate();
    }

    setupCanvas() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.initializeMatrix();
    }

    initializeMatrix() {
        // Characters to use in the matrix
        this.characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()_+-=[]{}|;:,.<>?";
        this.fontSize = 14;
        this.columns = Math.floor(this.canvas.width / this.fontSize);
        
        // Initialize drops array
        this.drops = [];
        for (let i = 0; i < this.columns; i++) {
            this.drops[i] = {
                y: Math.random() * this.canvas.height,
                speed: Math.random() * 3 + 1,
                opacity: Math.random() * 0.5 + 0.3
            };
        }
    }

    getRandomCharacter() {
        return this.characters[Math.floor(Math.random() * this.characters.length)];
    }

    draw() {
        // Create trailing effect
        this.ctx.fillStyle = 'rgba(10, 10, 15, 0.05)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Set text properties
        this.ctx.font = `${this.fontSize}px 'Courier New', monospace`;
        this.ctx.textAlign = 'center';

        // Draw matrix characters
        for (let i = 0; i < this.drops.length; i++) {
            const drop = this.drops[i];
            const x = i * this.fontSize + this.fontSize / 2;
            
            // Create gradient effect for each column
            const gradient = this.ctx.createLinearGradient(0, drop.y - 100, 0, drop.y);
            gradient.addColorStop(0, 'rgba(0, 212, 255, 0)');
            gradient.addColorStop(0.5, `rgba(0, 212, 255, ${drop.opacity * 0.8})`);
            gradient.addColorStop(1, `rgba(0, 212, 255, ${drop.opacity})`);
            
            this.ctx.fillStyle = gradient;
            
            // Draw multiple characters in the trail
            for (let j = 0; j < 10; j++) {
                const charY = drop.y - j * this.fontSize;
                if (charY > 0 && charY < this.canvas.height) {
                    const char = this.getRandomCharacter();
                    const alpha = Math.max(0, drop.opacity - j * 0.1);
                    this.ctx.globalAlpha = alpha;
                    this.ctx.fillText(char, x, charY);
                }
            }
            
            // Reset alpha
            this.ctx.globalAlpha = 1;
            
            // Update drop position
            drop.y += drop.speed;
            
            // Reset drop when it goes off screen
            if (drop.y > this.canvas.height + 100) {
                drop.y = -100;
                drop.speed = Math.random() * 3 + 1;
                drop.opacity = Math.random() * 0.5 + 0.3;
            }
        }
    }

    animate() {
        this.draw();
        requestAnimationFrame(() => this.animate());
    }

    // Add special effects
    addGlitch() {
        // Temporarily increase speed and add random characters
        this.drops.forEach(drop => {
            drop.speed *= 3;
            drop.opacity = 1;
        });
        
        setTimeout(() => {
            this.drops.forEach(drop => {
                drop.speed /= 3;
                drop.opacity = Math.random() * 0.5 + 0.3;
            });
        }, 500);
    }

    addWave() {
        // Create a wave effect across the screen
        this.drops.forEach((drop, index) => {
            setTimeout(() => {
                drop.speed *= 2;
                drop.opacity = 1;
                
                setTimeout(() => {
                    drop.speed /= 2;
                    drop.opacity = Math.random() * 0.5 + 0.3;
                }, 200);
            }, index * 10);
        });
    }
}

// Cyber Text Effect
class CyberTextEffect {
    static glitchText(element, originalText, duration = 2000) {
        const glitchChars = "!@#$%^&*()_+-=[]{}|;:,.<>?";
        const textLength = originalText.length;
        let currentText = originalText;
        
        const interval = setInterval(() => {
            let glitchedText = '';
            
            for (let i = 0; i < textLength; i++) {
                if (Math.random() < 0.1) {
                    glitchedText += glitchChars[Math.floor(Math.random() * glitchChars.length)];
                } else {
                    glitchedText += originalText[i];
                }
            }
            
            element.textContent = glitchedText;
        }, 50);
        
        setTimeout(() => {
            clearInterval(interval);
            element.textContent = originalText;
        }, duration);
    }

    static typeWriter(element, text, speed = 50) {
        element.textContent = '';
        let i = 0;
        
        const interval = setInterval(() => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
            } else {
                clearInterval(interval);
            }
        }, speed);
    }

    static scrambleReveal(element, finalText, duration = 1000) {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        const textLength = finalText.length;
        let revealedChars = 0;
        
        const interval = setInterval(() => {
            let displayText = '';
            
            for (let i = 0; i < textLength; i++) {
                if (i < revealedChars) {
                    displayText += finalText[i];
                } else {
                    displayText += chars[Math.floor(Math.random() * chars.length)];
                }
            }
            
            element.textContent = displayText;
            
            if (Math.random() < 0.1 && revealedChars < textLength) {
                revealedChars++;
            }
            
            if (revealedChars >= textLength) {
                clearInterval(interval);
                element.textContent = finalText;
            }
        }, 50);
    }
}

// Initialize matrix rain when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const matrixRain = new MatrixRain();
    
    // Make effects available globally
    window.matrixEffects = {
        glitch: () => matrixRain.addGlitch(),
        wave: () => matrixRain.addWave()
    };
    
    window.cyberText = CyberTextEffect;
    
    // Add some random glitch effects
    setInterval(() => {
        if (Math.random() < 0.1) {
            matrixRain.addGlitch();
        }
    }, 10000);
});