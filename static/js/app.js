class VernamApp {
    constructor() {
        this.currentTab = 'encrypt';
        this.visualizationSteps = [];
        this.currentStep = 0;
        this.theme = 'dark';
        
        // Gaming elements
        this.playerLevel = parseInt(localStorage.getItem('playerLevel') || '1');
        this.playerXP = parseInt(localStorage.getItem('playerXP') || '0');
        this.streakCount = parseInt(localStorage.getItem('streakCount') || '0');
        this.achievements = JSON.parse(localStorage.getItem('achievements') || '[]');
        this.encryptionCount = parseInt(localStorage.getItem('encryptionCount') || '0');
        
        this.initializeEventListeners();
        this.initializeGameElements();
        this.updateCharCount();
        this.updateKeyLength();
        this.updatePlayerStats();
        this.createParticles();
        this.startMatrixRain();
    }

    initializeEventListeners() {
        // Tab navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.closest('.tab-btn').dataset.tab);
            });
        });

        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Message suggestions
        document.querySelectorAll('.chip').forEach(chip => {
            chip.addEventListener('click', (e) => {
                const message = e.target.dataset.message;
                document.getElementById('plaintext').value = message;
                this.updateCharCount();
                this.updateSecurityLevel();
                this.addXP(5, 'Used suggestion');
            });
        });

        // Encrypt tab
        document.getElementById('plaintext').addEventListener('input', () => {
            this.updateCharCount();
            this.updateSecurityLevel();
            this.updateEncryptButton();
        });

        document.getElementById('encryptKey').addEventListener('input', () => {
            this.updateKeyLength();
            this.updateKeyStrength();
            this.updateEncryptButton();
        });

        document.getElementById('generateKey').addEventListener('click', () => {
            this.generateKey();
        });

        document.getElementById('encryptBtn').addEventListener('click', () => {
            this.encrypt();
        });

        // Decrypt tab
        document.getElementById('decryptBtn').addEventListener('click', () => {
            this.decrypt();
        });

        // Visualization tab
        document.getElementById('buildSteps').addEventListener('click', () => {
            this.buildVisualizationSteps();
        });

        document.getElementById('prevStep').addEventListener('click', () => {
            this.navigateStep(-1);
        });

        document.getElementById('nextStep').addEventListener('click', () => {
            this.navigateStep(1);
        });

        document.getElementById('showAllBits').addEventListener('click', () => {
            this.showAllBits();
        });

        // Copy buttons
        document.getElementById('copyHex').addEventListener('click', () => {
            this.copyToClipboard(document.getElementById('ciphertextHex').value);
        });

        document.getElementById('copyB64').addEventListener('click', () => {
            this.copyToClipboard(document.getElementById('ciphertextB64').value);
        });

        document.getElementById('copyDecrypted').addEventListener('click', () => {
            this.copyToClipboard(document.getElementById('decryptedText').value);
        });

        // Key mode radio buttons
        document.querySelectorAll('input[name="keyMode"]').forEach(radio => {
            radio.addEventListener('change', () => {
                this.updateKeyMode();
            });
        });

        // Battle Arena
        document.querySelectorAll('.opponent-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const opponent = e.target.closest('.opponent-card').dataset.opponent;
                
                // Only Rookie Bot is available for now
                if (opponent === 'rookie') {
                    this.startBattle(opponent);
                } else {
                    this.showComingSoon(opponent);
                }
            });
        });

        // Battle interface (will be added dynamically)
        document.addEventListener('click', (e) => {
            if (e.target.id === 'submitAnswer') {
                this.submitBattleAnswer();
            } else if (e.target.id === 'surrenderBattle') {
                this.surrenderBattle();
            } else if (e.target.id === 'hintButton') {
                this.showBattleHint();
            }
        });

        // Battle answer input - submit on Enter
        document.addEventListener('keypress', (e) => {
            if (e.target.id === 'battleAnswer' && e.key === 'Enter') {
                this.submitBattleAnswer();
            }
        });
    }

    // Gaming System Methods
    initializeGameElements() {
        // Set initial theme
        document.documentElement.setAttribute('data-theme', this.theme);
        
        // Initialize progress bars
        this.updateMissionProgress(0);
    }

    updatePlayerStats() {
        document.getElementById('playerLevel').textContent = this.playerLevel;
        document.getElementById('playerXP').textContent = this.playerXP;
        document.getElementById('streakCount').textContent = this.streakCount;
        
        // Save to localStorage
        localStorage.setItem('playerLevel', this.playerLevel.toString());
        localStorage.setItem('playerXP', this.playerXP.toString());
        localStorage.setItem('streakCount', this.streakCount.toString());
    }

    addXP(amount, reason) {
        this.playerXP += amount;
        this.showXPGain(amount, reason);
        
        // Check for level up
        const xpNeeded = this.playerLevel * 100;
        if (this.playerXP >= xpNeeded) {
            this.levelUp();
        }
        
        this.updatePlayerStats();
        this.checkAchievements();
    }

    levelUp() {
        this.playerLevel++;
        this.playerXP = 0;
        this.showLevelUp();
        this.playSound('levelup');
    }

    showXPGain(amount, reason) {
        const xpElement = document.createElement('div');
        xpElement.className = 'xp-gain';
        xpElement.innerHTML = `+${amount} XP<br><small>${reason}</small>`;
        xpElement.style.cssText = `
            position: fixed;
            top: 20%;
            right: 2rem;
            background: linear-gradient(45deg, var(--accent-secondary), var(--accent-primary));
            color: white;
            padding: 1rem;
            border-radius: 0.5rem;
            font-weight: bold;
            z-index: 1000;
            animation: xpFloat 3s ease-out forwards;
            pointer-events: none;
        `;
        
        document.body.appendChild(xpElement);
        
        setTimeout(() => {
            if (document.body.contains(xpElement)) {
                document.body.removeChild(xpElement);
            }
        }, 3000);
    }

    showLevelUp() {
        const popup = document.getElementById('levelupPopup');
        document.getElementById('newLevel').textContent = this.playerLevel;
        popup.classList.add('show');
        
        setTimeout(() => {
            popup.classList.remove('show');
        }, 3000);
    }

    showAchievement(title, description, xp) {
        const popup = document.getElementById('achievementPopup');
        document.getElementById('achievementTitle').textContent = title;
        document.getElementById('achievementDesc').textContent = description;
        document.getElementById('achievementXP').textContent = xp;
        
        popup.classList.add('show');
        
        setTimeout(() => {
            popup.classList.remove('show');
        }, 4000);
    }

    checkAchievements() {
        const newAchievements = [];
        
        // First encryption
        if (this.encryptionCount === 1 && !this.achievements.includes('first_encrypt')) {
            newAchievements.push({
                id: 'first_encrypt',
                title: 'First Steps',
                description: 'Completed your first encryption!',
                xp: 25
            });
        }
        
        // Speed demon (encryption under 5ms)
        if (!this.achievements.includes('speed_demon')) {
            const lastTimeText = document.getElementById('encryptTime').textContent;
            const lastTime = parseInt(lastTimeText);
            if (lastTime < 5) {
                newAchievements.push({
                    id: 'speed_demon',
                    title: 'Speed Demon',
                    description: 'Encrypted in under 5ms!',
                    xp: 50
                });
            }
        }
        
        // Long message (over 100 characters)
        if (!this.achievements.includes('novelist')) {
            const messageLength = document.getElementById('plaintext').value.length;
            if (messageLength > 100) {
                newAchievements.push({
                    id: 'novelist',
                    title: 'The Novelist',
                    description: 'Encrypted a message over 100 characters!',
                    xp: 75
                });
            }
        }
        
        // Show new achievements
        newAchievements.forEach(achievement => {
            this.achievements.push(achievement.id);
            this.showAchievement(achievement.title, achievement.description, achievement.xp);
            this.addXP(achievement.xp, achievement.title);
        });
        
        localStorage.setItem('achievements', JSON.stringify(this.achievements));
    }

    updateSecurityLevel() {
        const text = document.getElementById('plaintext').value;
        const length = text.length;
        const bars = document.querySelectorAll('.meter-bar');
        
        bars.forEach(bar => bar.classList.remove('active'));
        
        let level = 'Minimal';
        let activeCount = 0;
        
        if (length > 10) { activeCount = 1; level = 'Low'; }
        if (length > 25) { activeCount = 2; level = 'Medium'; }
        if (length > 50) { activeCount = 3; level = 'High'; }
        if (length > 100) { activeCount = 4; level = 'Maximum'; }
        if (length > 200) { activeCount = 5; level = 'Legendary'; }
        
        for (let i = 0; i < activeCount; i++) {
            bars[i].classList.add('active');
        }
        
        document.getElementById('securityLevel').textContent = level;
    }

    updateKeyStrength() {
        const key = document.getElementById('encryptKey').value;
        const length = key.length;
        const fill = document.getElementById('keyStrengthFill');
        const text = document.getElementById('keyStrengthText');
        
        let strength = 0;
        let strengthText = 'Enter a key';
        
        if (length > 0) {
            strength = Math.min(100, (length / 50) * 100);
            
            if (length < 10) strengthText = 'Weak';
            else if (length < 25) strengthText = 'Fair';
            else if (length < 50) strengthText = 'Strong';
            else strengthText = 'Unbreakable';
        }
        
        fill.style.width = `${strength}%`;
        text.textContent = strengthText;
    }

    updateEncryptButton() {
        const plaintext = document.getElementById('plaintext').value;
        const key = document.getElementById('encryptKey').value;
        const btn = document.getElementById('encryptBtn');
        
        if (plaintext && key && key.length >= plaintext.length) {
            btn.disabled = false;
            btn.classList.add('ready');
        } else {
            btn.disabled = true;
            btn.classList.remove('ready');
        }
    }

    updateMissionProgress(percentage) {
        const fill = document.getElementById('encryptProgress');
        const text = document.getElementById('encryptProgressText');
        
        fill.style.width = `${percentage}%`;
        text.textContent = `${percentage}%`;
    }

    createParticles() {
        const container = document.getElementById('particles');
        const particleCount = 50;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 6 + 's';
            particle.style.animationDuration = (Math.random() * 3 + 3) + 's';
            container.appendChild(particle);
        }
    }

    startMatrixRain() {
        const canvas = document.getElementById('matrixCanvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        const matrix = "ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789@#$%^&*()*&^%+-/~{[|`]}";
        const matrixArray = matrix.split("");
        
        const fontSize = 10;
        const columns = canvas.width / fontSize;
        
        const drops = [];
        for (let x = 0; x < columns; x++) {
            drops[x] = 1;
        }
        
        const draw = () => {
            ctx.fillStyle = 'rgba(10, 10, 15, 0.04)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            ctx.fillStyle = '#00d4ff';
            ctx.font = fontSize + 'px monospace';
            
            for (let i = 0; i < drops.length; i++) {
                const text = matrixArray[Math.floor(Math.random() * matrixArray.length)];
                ctx.fillText(text, i * fontSize, drops[i] * fontSize);
                
                if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                    drops[i] = 0;
                }
                drops[i]++;
            }
        };
        
        setInterval(draw, 35);
        
        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });
    }

    playSound(type) {
        const audio = document.getElementById(type + 'Sound');
        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(() => {}); // Ignore autoplay restrictions
        }
    }

    showEncryptionSuccess() {
        const animation = document.getElementById('encryptionSuccess');
        animation.classList.add('show');
        
        setTimeout(() => {
            animation.classList.remove('show');
        }, 2000);
        
        this.playSound('success');
    }

    createHexVisualizer(hexData) {
        const visualizer = document.getElementById('hexVisualizer');
        const bytes = hexData.split(' ');
        
        visualizer.innerHTML = '';
        
        bytes.forEach((byte, index) => {
            const byteElement = document.createElement('span');
            byteElement.className = 'hex-byte';
            byteElement.textContent = byte;
            byteElement.style.cssText = `
                display: inline-block;
                margin: 2px;
                padding: 4px 6px;
                background: linear-gradient(45deg, var(--accent-primary), var(--accent-secondary));
                color: white;
                border-radius: 4px;
                font-family: monospace;
                font-size: 0.8rem;
                animation: hexPop ${0.1 + index * 0.05}s ease-out;
                cursor: pointer;
                transition: all 0.3s ease;
            `;
            visualizer.appendChild(byteElement);
        });
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}-tab`).classList.add('active');

        this.currentTab = tabName;
    }

    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', this.theme);
        
        const icon = document.querySelector('#themeToggle i');
        icon.className = this.theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }

    updateCharCount() {
        const plaintext = document.getElementById('plaintext').value;
        const count = plaintext.length;
        document.getElementById('charCount').textContent = count;
    }

    updateKeyLength() {
        const key = document.getElementById('encryptKey').value;
        const length = key.length;
        document.getElementById('keyLength').textContent = length;
    }

    updateKeyMode() {
        const mode = document.querySelector('input[name="keyMode"]:checked').value;
        const keyInput = document.getElementById('encryptKey');
        
        if (mode === 'random') {
            keyInput.placeholder = 'Key will be generated automatically...';
        } else if (mode === 'repeat') {
            keyInput.placeholder = 'Enter base key to repeat...';
        } else {
            keyInput.placeholder = 'Enter or generate key...';
        }
    }

    async generateKey() {
        const plaintext = document.getElementById('plaintext').value;
        const mode = document.querySelector('input[name="keyMode"]:checked').value;
        const baseKey = document.getElementById('encryptKey').value;

        if (!plaintext) {
            this.showToast('Please enter plaintext first', 'warning');
            return;
        }

        this.showLoading(true);

        try {
            const response = await fetch('/api/generate_key', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    length: plaintext.length,
                    mode: mode,
                    base_key: baseKey
                })
            });

            const data = await response.json();

            if (response.ok) {
                document.getElementById('encryptKey').value = data.key;
                this.updateKeyLength();
                this.updateKeyStrength();
                this.updateEncryptButton();
                this.showToast('Key generated successfully', 'success');
            } else {
                this.showToast(data.error, 'error');
            }
        } catch (error) {
            this.showToast('Failed to generate key', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    // Enhanced encrypt method with gaming elements
    async encrypt() {
        const plaintext = document.getElementById('plaintext').value;
        const key = document.getElementById('encryptKey').value;

        if (!plaintext || !key) {
            this.showToast('Please enter both plaintext and key', 'warning');
            return;
        }

        // Update mission progress
        this.updateMissionProgress(25);
        this.updateStatus('encryptStatus', 'processing', 'Encrypting...');
        this.showLoading(true);

        try {
            const response = await fetch('/api/encrypt', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    plaintext: plaintext,
                    key: key
                })
            });

            const data = await response.json();

            if (response.ok) {
                // Update progress
                this.updateMissionProgress(75);
                
                document.getElementById('ciphertextHex').value = data.hex_view;
                document.getElementById('ciphertextB64').value = data.base64_view;
                document.getElementById('encryptTime').textContent = `${data.time_ms}`;
                
                // Complete mission
                this.updateMissionProgress(100);
                this.updateStatus('encryptStatus', 'success', 'Mission Complete!');
                
                // Show success animation
                this.showEncryptionSuccess();
                
                // Award XP based on performance
                let xpReward = 20;
                const keyMode = document.querySelector('input[name="keyMode"]:checked').value;
                if (keyMode === 'manual') xpReward += 10;
                else if (keyMode === 'repeat') xpReward += 15;
                
                if (data.time_ms < 10) xpReward += 20; // Speed bonus
                if (plaintext.length > 50) xpReward += 15; // Length bonus
                
                this.addXP(xpReward, 'Successful encryption');
                this.streakCount++;
                this.encryptionCount++;
                
                localStorage.setItem('encryptionCount', this.encryptionCount.toString());
                
                this.showToast(`🎉 Mission accomplished! +${xpReward} XP`, 'success');
                
                // Auto-populate decrypt tab
                document.getElementById('cipherHexInput').value = data.hex_view;
                document.getElementById('decryptKey').value = key;
                
                // Create hex visualizer
                this.createHexVisualizer(data.hex_view);
                
            } else {
                this.updateMissionProgress(0);
                this.updateStatus('encryptStatus', 'error', 'Mission Failed');
                this.showToast(data.error, 'error');
                this.streakCount = 0;
            }
        } catch (error) {
            this.updateMissionProgress(0);
            this.updateStatus('encryptStatus', 'error', 'Connection Error');
            this.showToast('Encryption failed', 'error');
            this.streakCount = 0;
        } finally {
            this.showLoading(false);
            this.updatePlayerStats();
        }
    }

    async decrypt() {
        const hexText = document.getElementById('cipherHexInput').value;
        const key = document.getElementById('decryptKey').value;

        if (!hexText || !key) {
            this.showToast('Please enter both ciphertext and key', 'warning');
            return;
        }

        this.updateStatus('decryptStatus', 'processing', 'Decrypting...');
        this.showLoading(true);

        try {
            const response = await fetch('/api/decrypt', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    hex_text: hexText,
                    key: key
                })
            });

            const data = await response.json();

            if (response.ok) {
                document.getElementById('decryptedText').value = data.plaintext;
                document.getElementById('decryptTime').textContent = `${data.time_ms} ms`;
                
                this.updateStatus('decryptStatus', 'success', 'Decrypted');
                this.showToast(`Decrypted in ${data.time_ms} ms`, 'success');
                
                // Award XP for successful decryption
                this.addXP(15, 'Successful decryption');
            } else {
                this.updateStatus('decryptStatus', 'error', 'Error');
                this.showToast(data.error, 'error');
            }
        } catch (error) {
            this.updateStatus('decryptStatus', 'error', 'Error');
            this.showToast('Decryption failed', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async buildVisualizationSteps() {
        const plaintext = document.getElementById('plaintext').value;
        const key = document.getElementById('encryptKey').value;

        if (!plaintext || !key) {
            this.showToast('Please encrypt some text first', 'warning');
            return;
        }

        this.showLoading(true);

        try {
            const response = await fetch('/api/visualize', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    plaintext: plaintext,
                    key: key
                })
            });

            const data = await response.json();

            if (response.ok) {
                this.visualizationSteps = data.steps;
                this.currentStep = 0;
                
                document.getElementById('totalSteps').textContent = this.visualizationSteps.length;
                document.getElementById('prevStep').disabled = false;
                document.getElementById('nextStep').disabled = false;
                
                this.showStep(0);
                this.showToast('Visualization ready', 'success');
            } else {
                this.showToast(data.error, 'error');
            }
        } catch (error) {
            this.showToast('Failed to build visualization', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    navigateStep(direction) {
        if (this.visualizationSteps.length === 0) return;

        this.currentStep = Math.max(0, Math.min(this.visualizationSteps.length - 1, this.currentStep + direction));
        this.showStep(this.currentStep);
    }

    showStep(stepIndex) {
        if (!this.visualizationSteps[stepIndex]) return;

        const step = this.visualizationSteps[stepIndex];
        
        // Update step counter
        document.getElementById('currentStep').textContent = stepIndex + 1;
        
        // Update bit displays with animation
        this.animateStepDisplay('plaintextBits', step, 'plain');
        this.animateStepDisplay('keyBits', step, 'key');
        this.animateStepDisplay('ciphertextBits', step, 'cipher');
        
        // Update explanation
        const explanation = `Step ${stepIndex + 1}/${this.visualizationSteps.length}:

Character: '${step.plain_char}' ⊕ '${step.key_char}' = '${step.cipher_char}'

Binary Operation:
  ${step.plain_bin} (${step.plain_ord})
⊕ ${step.key_bin} (${step.key_ord})
= ${step.cipher_bin} (${step.cipher_ord})

XOR Result: ${step.plain_ord} ⊕ ${step.key_ord} = ${step.xor_result}`;

        document.getElementById('stepInfo').textContent = explanation;
    }

    animateStepDisplay(elementId, step, type) {
        const element = document.getElementById(elementId);
        const content = `Character: ${step[`${type}_char`]}
ASCII: ${step[`${type}_ord`]}
Binary: ${step[`${type}_bin`]}`;

        element.style.opacity = '0';
        element.style.transform = 'translateY(10px)';
        
        setTimeout(() => {
            element.textContent = content;
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, 150);
    }

    async showAllBits() {
        if (this.visualizationSteps.length === 0) {
            this.showToast('No visualization data available', 'warning');
            return;
        }

        const plaintextDisplay = document.getElementById('plaintextBits');
        const keyDisplay = document.getElementById('keyBits');
        const ciphertextDisplay = document.getElementById('ciphertextBits');

        let plaintextContent = '';
        let keyContent = '';
        let ciphertextContent = '';

        this.visualizationSteps.forEach((step, index) => {
            plaintextContent += `${step.plain_char} : ${step.plain_ord.toString().padStart(3)} : ${step.plain_bin}\n`;
            keyContent += `${step.key_char} : ${step.key_ord.toString().padStart(3)} : ${step.key_bin}\n`;
            ciphertextContent += `${step.cipher_char} : ${step.cipher_ord.toString().padStart(3)} : ${step.cipher_bin}\n`;
        });

        // Animate the display
        [plaintextDisplay, keyDisplay, ciphertextDisplay].forEach(display => {
            display.style.opacity = '0';
        });

        setTimeout(() => {
            plaintextDisplay.textContent = plaintextContent;
            keyDisplay.textContent = keyContent;
            ciphertextDisplay.textContent = ciphertextContent;

            [plaintextDisplay, keyDisplay, ciphertextDisplay].forEach(display => {
                display.style.opacity = '1';
            });
        }, 200);

        document.getElementById('stepInfo').textContent = `Showing all ${this.visualizationSteps.length} encryption steps.`;
    }

    updateStatus(elementId, type, text) {
        const element = document.getElementById(elementId);
        element.className = `status ${type}`;
        element.textContent = text;
    }

    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (show) {
            overlay.classList.add('show');
        } else {
            overlay.classList.remove('show');
        }
    }

    showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'check-circle' : 
                    type === 'error' ? 'exclamation-circle' : 
                    'exclamation-triangle';
        
        toast.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => {
                if (container.contains(toast)) {
                    container.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    async copyToClipboard(text) {
        if (!text) {
            this.showToast('Nothing to copy', 'warning');
            return;
        }

        try {
            await navigator.clipboard.writeText(text);
            this.showToast('Copied to clipboard', 'success');
        } catch (error) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showToast('Copied to clipboard', 'success');
        }
    }

    // Battle Arena Methods
    async startBattle(opponent) {
        this.showLoading(true);
        
        try {
            const response = await fetch('/api/battle/start', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ opponent: opponent })
            });

            const data = await response.json();

            if (response.ok) {
                this.currentBattle = {
                    opponent: opponent,
                    challenge: data.challenge,
                    hint: data.hint,
                    startTime: Date.now(),
                    timeLimit: 60
                };

                this.showBattleInterface(data);
                this.startBattleTimer();
                this.showToast(`🔥 Battle started against ${this.getOpponentName(opponent)}!`, 'success');
                
                // Add battle XP
                this.addXP(10, 'Started battle');
            } else {
                this.showToast(data.error, 'error');
            }
        } catch (error) {
            this.showToast('Failed to start battle', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    showBattleInterface(battleData) {
        // Hide opponent selection
        document.querySelector('.battle-selection').style.display = 'none';
        
        // Show battle interface
        const battleInterface = document.getElementById('battleInterface');
        battleInterface.style.display = 'block';
        
        // Update battle content
        document.getElementById('challengeText').textContent = battleData.challenge;
        document.getElementById('battleChallenge').innerHTML = `
            🧩 Decrypt this message: <br>
            <small>💡 Hint: ${battleData.hint}</small>
        `;
        
        // Reset scores
        document.getElementById('playerScore').textContent = '0';
        document.getElementById('aiScore').textContent = '0';
        
        // Focus on answer input
        document.getElementById('battleAnswer').focus();
        
        // Add epic battle effects
        this.addBattleEffects();
    }

    startBattleTimer() {
        this.battleTimer = this.currentBattle.timeLimit;
        const timerElement = document.getElementById('battleTimer');
        
        this.battleInterval = setInterval(() => {
            this.battleTimer--;
            timerElement.textContent = this.battleTimer;
            
            // Add urgency effects
            if (this.battleTimer <= 10) {
                timerElement.style.color = '#ff4757';
                timerElement.style.animation = 'pulse 0.5s ease-in-out infinite';
            } else if (this.battleTimer <= 30) {
                timerElement.style.color = '#ffa502';
            }
            
            if (this.battleTimer <= 0) {
                this.endBattle(false, 'Time\'s up!');
            }
        }, 1000);
    }

    async submitBattleAnswer() {
        const answer = document.getElementById('battleAnswer').value.trim();
        
        if (!answer) {
            this.showToast('Enter your answer!', 'warning');
            return;
        }

        this.showLoading(true);

        try {
            const response = await fetch('/api/battle/answer', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ answer: answer })
            });

            const data = await response.json();

            if (response.ok) {
                if (data.correct) {
                    this.endBattle(true, data.message, data.score);
                } else {
                    document.getElementById('aiScore').textContent = data.ai_score;
                    this.showToast(`❌ ${data.message}`, 'error');
                    this.showToast(`💡 Correct answer: ${data.correct_answer}`, 'warning');
                    
                    // Continue battle or end based on score
                    setTimeout(() => {
                        this.endBattle(false, 'AI wins this round!');
                    }, 3000);
                }
            } else {
                this.showToast(data.error, 'error');
            }
        } catch (error) {
            this.showToast('Failed to submit answer', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    endBattle(playerWon, message, score = 0) {
        // Clear timer
        if (this.battleInterval) {
            clearInterval(this.battleInterval);
        }

        // Show result
        if (playerWon) {
            this.showBattleVictory(message, score);
            this.addXP(score, `Battle victory vs ${this.getOpponentName(this.currentBattle.opponent)}`);
            this.streakCount++;
        } else {
            this.showBattleDefeat(message);
            this.streakCount = 0;
        }

        // Reset interface after delay
        setTimeout(() => {
            this.resetBattleInterface();
        }, 5000);

        this.updatePlayerStats();
    }

    showBattleVictory(message, score) {
        const battleInterface = document.getElementById('battleInterface');
        
        // Create victory overlay
        const victoryOverlay = document.createElement('div');
        victoryOverlay.className = 'battle-victory';
        victoryOverlay.innerHTML = `
            <div class="victory-content">
                <div class="victory-icon">🏆</div>
                <h2>VICTORY!</h2>
                <p>${message}</p>
                <div class="victory-score">+${score} XP</div>
                <div class="victory-fireworks">🎆🎇✨</div>
            </div>
        `;
        
        victoryOverlay.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 255, 136, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: var(--radius-xl);
            animation: victoryPop 0.5s ease-out;
            z-index: 100;
        `;
        
        battleInterface.style.position = 'relative';
        battleInterface.appendChild(victoryOverlay);
        
        // Play victory sound
        this.playSound('success');
        
        // Add particle burst
        if (window.addParticleBurst) {
            window.addParticleBurst(window.innerWidth / 2, window.innerHeight / 2, '#00ff88');
        }
    }

    showBattleDefeat(message) {
        const battleInterface = document.getElementById('battleInterface');
        
        // Create defeat overlay
        const defeatOverlay = document.createElement('div');
        defeatOverlay.className = 'battle-defeat';
        defeatOverlay.innerHTML = `
            <div class="defeat-content">
                <div class="defeat-icon">💀</div>
                <h2>DEFEAT</h2>
                <p>${message}</p>
                <div class="defeat-message">Try again, agent!</div>
            </div>
        `;
        
        defeatOverlay.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(255, 71, 87, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: var(--radius-xl);
            animation: defeatShake 0.5s ease-out;
            z-index: 100;
        `;
        
        battleInterface.style.position = 'relative';
        battleInterface.appendChild(defeatOverlay);
    }

    resetBattleInterface() {
        // Hide battle interface
        document.getElementById('battleInterface').style.display = 'none';
        
        // Show opponent selection
        document.querySelector('.battle-selection').style.display = 'block';
        
        // Clear battle data
        this.currentBattle = null;
        
        // Reset timer display
        document.getElementById('battleTimer').textContent = '60';
        document.getElementById('battleTimer').style.color = '';
        document.getElementById('battleTimer').style.animation = '';
        
        // Clear answer input
        document.getElementById('battleAnswer').value = '';
        
        // Remove overlays
        const overlays = document.querySelectorAll('.battle-victory, .battle-defeat');
        overlays.forEach(overlay => overlay.remove());
    }

    addBattleEffects() {
        // Add screen shake effect
        document.body.style.animation = 'battleShake 0.5s ease-out';
        
        setTimeout(() => {
            document.body.style.animation = '';
        }, 500);
        
        // Add matrix glitch effect
        if (window.matrixEffects) {
            window.matrixEffects.glitch();
        }
        
        // Change background temporarily
        const battleInterface = document.getElementById('battleInterface');
        battleInterface.style.background = 'linear-gradient(135deg, #ff4757, #ff6b35)';
        battleInterface.style.boxShadow = '0 0 50px rgba(255, 71, 87, 0.5)';
        
        setTimeout(() => {
            battleInterface.style.background = '';
            battleInterface.style.boxShadow = '';
        }, 2000);
    }

    getOpponentName(opponent) {
        const names = {
            'rookie': 'Rookie Bot',
            'veteran': 'Veteran Cipher',
            'master': 'Crypto Master'
        };
        return names[opponent] || opponent;
    }

    surrenderBattle() {
        if (confirm('Are you sure you want to surrender? You will lose this battle!')) {
            this.endBattle(false, 'You surrendered! The AI wins.');
        }
    }

    showBattleHint() {
        if (this.playerXP < 10) {
            this.showToast('Not enough XP for a hint!', 'warning');
            return;
        }

        // Deduct XP for hint
        this.playerXP -= 10;
        this.updatePlayerStats();

        // Show hint based on current battle
        const hints = {
            'rookie': 'Try common words like HELLO, SECRET, or WORLD',
            'veteran': 'Think about military terms or spy phrases',
            'master': 'Consider advanced cryptography or AI terminology'
        };

        const hint = hints[this.currentBattle.opponent] || 'Look for patterns in the hex values';
        this.showToast(`💡 Hint: ${hint}`, 'warning');

        // Update battle status
        document.getElementById('battleStatus').textContent = `Hint used! ${hint}`;
    }

    // Enhanced battle interface with more visual effects
    showBattleInterface(battleData) {
        // Hide opponent selection with animation
        const battleSelection = document.querySelector('.battle-selection');
        battleSelection.style.transform = 'scale(0.8)';
        battleSelection.style.opacity = '0';
        
        setTimeout(() => {
            battleSelection.style.display = 'none';
        }, 300);
        
        // Show battle interface with dramatic entrance
        const battleInterface = document.getElementById('battleInterface');
        battleInterface.style.display = 'block';
        battleInterface.style.transform = 'scale(0.8)';
        battleInterface.style.opacity = '0';
        
        setTimeout(() => {
            battleInterface.style.transform = 'scale(1)';
            battleInterface.style.opacity = '1';
            battleInterface.style.transition = 'all 0.5s ease-out';
        }, 100);
        
        // Update battle content
        document.getElementById('challengeText').textContent = battleData.challenge;
        document.getElementById('battleChallenge').innerHTML = `
            🧩 Decrypt this message to defeat your opponent!<br>
            <small style="color: var(--accent-warning);">💡 Hint: ${battleData.hint}</small>
        `;
        
        // Reset scores with animation
        this.animateScoreUpdate('playerScore', 0);
        this.animateScoreUpdate('aiScore', 0);
        
        // Focus on answer input
        setTimeout(() => {
            document.getElementById('battleAnswer').focus();
        }, 500);
        
        // Add epic battle effects
        this.addBattleEffects();
        
        // Start battle music effect (visual pulse)
        this.startBattlePulse();
    }

    animateScoreUpdate(elementId, newScore) {
        const element = document.getElementById(elementId);
        element.style.transform = 'scale(1.5)';
        element.style.color = 'var(--accent-gold)';
        
        setTimeout(() => {
            element.textContent = newScore;
            element.style.transform = 'scale(1)';
            element.style.color = '';
        }, 200);
    }

    startBattlePulse() {
        const battleInterface = document.getElementById('battleInterface');
        battleInterface.style.animation = 'battlePulse 2s ease-in-out infinite';
        
        // Stop pulse after battle ends
        this.battlePulseActive = true;
    }

    stopBattlePulse() {
        const battleInterface = document.getElementById('battleInterface');
        battleInterface.style.animation = '';
        this.battlePulseActive = false;
    }

    // Enhanced reset with smooth transitions
    resetBattleInterface() {
        // Stop battle effects
        this.stopBattlePulse();
        
        // Hide battle interface with animation
        const battleInterface = document.getElementById('battleInterface');
        battleInterface.style.transform = 'scale(0.8)';
        battleInterface.style.opacity = '0';
        
        setTimeout(() => {
            battleInterface.style.display = 'none';
            battleInterface.style.transform = '';
            battleInterface.style.opacity = '';
            battleInterface.style.transition = '';
        }, 300);
        
        // Show opponent selection with animation
        setTimeout(() => {
            const battleSelection = document.querySelector('.battle-selection');
            battleSelection.style.display = 'block';
            battleSelection.style.transform = 'scale(0.8)';
            battleSelection.style.opacity = '0';
            
            setTimeout(() => {
                battleSelection.style.transform = 'scale(1)';
                battleSelection.style.opacity = '1';
                battleSelection.style.transition = 'all 0.5s ease-out';
            }, 100);
        }, 200);
        
        // Clear battle data
        this.currentBattle = null;
        
        // Reset timer display
        document.getElementById('battleTimer').textContent = '60';
        document.getElementById('battleTimer').style.color = '';
        document.getElementById('battleTimer').style.animation = '';
        
        // Clear answer input
        document.getElementById('battleAnswer').value = '';
        
        // Reset battle status
        document.getElementById('battleStatus').textContent = 'Choose your opponent!';
        
        // Remove overlays
        const overlays = document.querySelectorAll('.battle-victory, .battle-defeat');
        overlays.forEach(overlay => overlay.remove());
    }

    showComingSoon(opponent) {
        const opponentNames = {
            'veteran': 'Veteran Cipher',
            'master': 'Crypto Master'
        };
        
        const opponentName = opponentNames[opponent] || opponent;
        
        // Create coming soon popup
        const comingSoonPopup = document.createElement('div');
        comingSoonPopup.className = 'coming-soon-popup';
        comingSoonPopup.innerHTML = `
            <div class="coming-soon-content">
                <div class="coming-soon-icon">🚧</div>
                <h2>COMING SOON!</h2>
                <p><strong>${opponentName}</strong> is still training in the cyber dojo!</p>
                <div class="coming-soon-message">
                    This opponent will be available in a future update.<br>
                    For now, challenge the <strong>Rookie Bot</strong> to hone your skills!
                </div>
                <button class="btn btn-neon" id="closeSoonPopup">
                    <i class="fas fa-check"></i>
                    Got it!
                </button>
            </div>
        `;
        
        comingSoonPopup.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            animation: fadeIn 0.3s ease-out;
        `;
        
        document.body.appendChild(comingSoonPopup);
        
        // Add close functionality
        comingSoonPopup.addEventListener('click', (e) => {
            if (e.target.id === 'closeSoonPopup' || e.target === comingSoonPopup) {
                comingSoonPopup.style.animation = 'fadeOut 0.3s ease-out';
                setTimeout(() => {
                    if (document.body.contains(comingSoonPopup)) {
                        document.body.removeChild(comingSoonPopup);
                    }
                }, 300);
            }
        });
        
        // Show toast notification
        this.showToast(`🚧 ${opponentName} coming soon! Try Rookie Bot for now.`, 'warning');
        
        // Add some XP for the attempt
        this.addXP(2, 'Explored coming soon content');
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes xpFloat {
        0% { transform: translateY(0); opacity: 1; }
        100% { transform: translateY(-100px); opacity: 0; }
    }
    
    @keyframes hexPop {
        0% { transform: scale(0); opacity: 0; }
        100% { transform: scale(1); opacity: 1; }
    }
    
    .hex-byte:hover {
        transform: scale(1.2);
        z-index: 10;
        position: relative;
    }
    
    .btn-epic.ready {
        animation: readyPulse 2s ease-in-out infinite;
    }
    
    @keyframes readyPulse {
        0%, 100% { box-shadow: var(--shadow-epic); }
        50% { box-shadow: 0 0 60px rgba(168, 85, 247, 0.8); }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    @keyframes victoryPop {
        0% { transform: scale(0) rotate(-180deg); opacity: 0; }
        50% { transform: scale(1.2) rotate(0deg); opacity: 1; }
        100% { transform: scale(1) rotate(0deg); opacity: 1; }
    }
    
    @keyframes defeatShake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
    
    @keyframes battleShake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-2px); }
        20%, 40%, 60%, 80% { transform: translateX(2px); }
    }
    
    .victory-content, .defeat-content {
        text-align: center;
        color: white;
        font-family: 'Orbitron', monospace;
    }
    
    .victory-icon, .defeat-icon {
        font-size: 4rem;
        margin-bottom: 1rem;
        animation: bounce 1s ease-in-out infinite;
    }
    
    .victory-content h2, .defeat-content h2 {
        font-size: 3rem;
        font-weight: 900;
        margin-bottom: 1rem;
        text-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
    }
    
    .victory-score {
        font-size: 2rem;
        font-weight: 700;
        margin-top: 1rem;
        background: rgba(255, 255, 255, 0.2);
        padding: 0.5rem 1rem;
        border-radius: 1rem;
        display: inline-block;
    }
    
    .victory-fireworks {
        font-size: 2rem;
        margin-top: 1rem;
        animation: spin 2s linear infinite;
    }
    
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
    
    .battle-interface {
        background: linear-gradient(135deg, var(--bg-card), var(--bg-tertiary));
        border: 2px solid var(--accent-danger);
        border-radius: var(--radius-xl);
        padding: 2rem;
        margin-top: 2rem;
        box-shadow: 0 0 30px rgba(255, 71, 87, 0.3);
    }
    
    .battle-timer {
        text-align: center;
        margin-bottom: 2rem;
    }
    
    .timer-circle {
        width: 100px;
        height: 100px;
        border: 4px solid var(--accent-danger);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto;
        font-size: 2rem;
        font-weight: 900;
        font-family: 'Orbitron', monospace;
        color: var(--accent-danger);
        background: var(--bg-primary);
        box-shadow: 0 0 20px rgba(255, 71, 87, 0.3);
    }
    
    .battle-challenge {
        text-align: center;
        margin-bottom: 2rem;
    }
    
    .battle-challenge h3 {
        font-family: 'Orbitron', monospace;
        font-size: 1.5rem;
        margin-bottom: 1rem;
        color: var(--accent-primary);
    }
    
    .challenge-text {
        background: var(--bg-primary);
        padding: 1.5rem;
        border-radius: var(--radius-lg);
        border: 2px solid var(--accent-primary);
        font-family: 'Courier New', monospace;
        font-size: 1.2rem;
        letter-spacing: 2px;
        margin-bottom: 1rem;
        box-shadow: 0 0 15px rgba(0, 212, 255, 0.2);
    }
    
    .battle-score {
        display: flex;
        justify-content: space-around;
        margin-top: 2rem;
        padding: 1rem;
        background: var(--bg-primary);
        border-radius: var(--radius-lg);
        border: 1px solid var(--border-color);
    }
    
    .score-item {
        text-align: center;
        font-family: 'Orbitron', monospace;
        font-weight: 700;
        font-size: 1.2rem;
    }
    
    #battleAnswer {
        width: 100%;
        padding: 1rem;
        font-size: 1.2rem;
        font-family: 'Courier New', monospace;
        text-align: center;
        text-transform: uppercase;
        letter-spacing: 1px;
        border: 2px solid var(--accent-primary);
        border-radius: var(--radius-lg);
        background: var(--bg-primary);
        color: var(--text-primary);
        margin-bottom: 1rem;
    }
    
    #battleAnswer:focus {
        outline: none;
        box-shadow: 0 0 20px rgba(0, 212, 255, 0.5);
        border-color: var(--accent-secondary);
    }
    
    @keyframes battlePulse {
        0%, 100% { 
            box-shadow: 0 0 30px rgba(255, 71, 87, 0.3);
            border-color: var(--accent-danger);
        }
        50% { 
            box-shadow: 0 0 50px rgba(255, 71, 87, 0.6);
            border-color: var(--accent-warning);
        }
    }
    
    .battle-header {
        text-align: center;
        margin-bottom: 2rem;
        padding: 1rem;
        background: linear-gradient(45deg, var(--accent-danger), var(--accent-warning));
        border-radius: var(--radius-lg);
        color: white;
    }
    
    .battle-header h2 {
        font-family: 'Orbitron', monospace;
        font-weight: 900;
        font-size: 1.5rem;
        margin-bottom: 0.5rem;
        text-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
    }
    
    .battle-status {
        font-weight: 600;
        font-size: 1rem;
    }
    
    .timer-label {
        text-align: center;
        margin-top: 0.5rem;
        font-size: 0.9rem;
        color: var(--text-secondary);
        font-weight: 600;
    }
    
    .battle-input-section {
        display: flex;
        gap: 1rem;
        align-items: center;
        margin-top: 1rem;
    }
    
    .battle-input-section input {
        flex: 1;
    }
    
    .score-vs {
        font-family: 'Orbitron', monospace;
        font-weight: 900;
        font-size: 2rem;
        color: var(--accent-primary);
        text-shadow: 0 0 10px var(--accent-primary);
    }
    
    .score-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.5rem;
    }
    
    .score-label {
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--text-secondary);
    }
    
    .score-value {
        font-size: 2.5rem;
        font-weight: 900;
        font-family: 'Orbitron', monospace;
        color: var(--accent-primary);
        text-shadow: 0 0 10px var(--accent-primary);
        transition: all 0.3s ease;
    }
    
    .player-score .score-value {
        color: var(--accent-secondary);
        text-shadow: 0 0 10px var(--accent-secondary);
    }
    
    .ai-score .score-value {
        color: var(--accent-danger);
        text-shadow: 0 0 10px var(--accent-danger);
    }
    
    .battle-actions {
        display: flex;
        justify-content: center;
        gap: 1rem;
        margin-top: 2rem;
        padding-top: 1rem;
        border-top: 1px solid var(--border-color);
    }
    
    /* Coming Soon Styles */
    .opponent-card.coming-soon {
        opacity: 0.6;
        position: relative;
        cursor: pointer;
    }
    
    .opponent-card.coming-soon:hover {
        opacity: 0.8;
        transform: translateY(-5px) scale(1.02);
    }
    
    .coming-soon-badge {
        position: absolute;
        top: -10px;
        right: -10px;
        background: linear-gradient(45deg, var(--accent-warning), var(--accent-danger));
        color: white;
        padding: 0.25rem 0.75rem;
        border-radius: var(--radius-lg);
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        box-shadow: 0 2px 10px rgba(255, 165, 2, 0.3);
        animation: comingSoonPulse 2s ease-in-out infinite;
        z-index: 10;
    }
    
    @keyframes comingSoonPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.1); }
    }
    
    .coming-soon-popup {
        animation: fadeIn 0.3s ease-out;
    }
    
    .coming-soon-content {
        background: linear-gradient(135deg, var(--bg-card), var(--bg-tertiary));
        border: 2px solid var(--accent-warning);
        border-radius: var(--radius-xl);
        padding: 3rem;
        text-align: center;
        max-width: 500px;
        box-shadow: 0 0 50px rgba(255, 165, 2, 0.3);
        position: relative;
        overflow: hidden;
    }
    
    .coming-soon-content::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 165, 2, 0.1), transparent);
        animation: comingSoonScan 3s ease-in-out infinite;
    }
    
    @keyframes comingSoonScan {
        0% { left: -100%; }
        100% { left: 100%; }
    }
    
    .coming-soon-icon {
        font-size: 4rem;
        margin-bottom: 1rem;
        animation: bounce 2s ease-in-out infinite;
    }
    
    .coming-soon-content h2 {
        font-family: 'Orbitron', monospace;
        font-size: 2.5rem;
        font-weight: 900;
        background: linear-gradient(45deg, var(--accent-warning), var(--accent-danger));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        margin-bottom: 1rem;
        text-shadow: 0 0 20px rgba(255, 165, 2, 0.3);
    }
    
    .coming-soon-content p {
        font-size: 1.2rem;
        margin-bottom: 1.5rem;
        color: var(--text-primary);
    }
    
    .coming-soon-message {
        background: var(--bg-primary);
        padding: 1.5rem;
        border-radius: var(--radius-lg);
        border: 1px solid var(--border-color);
        margin-bottom: 2rem;
        font-size: 1rem;
        line-height: 1.6;
        color: var(--text-secondary);
    }
    
    @keyframes fadeIn {
        from { opacity: 0; transform: scale(0.8); }
        to { opacity: 1; transform: scale(1); }
    }
    
    @keyframes fadeOut {
        from { opacity: 1; transform: scale(1); }
        to { opacity: 0; transform: scale(0.8); }
    }
`;
document.head.appendChild(style);

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new VernamApp();
});