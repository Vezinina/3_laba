class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        
        this.input = new InputHandler();
        this.player = new Player(100, 300);
        this.platforms = [];
        this.coins = [];
        
        this.score = 0;
        this.level = 1;
        this.gameTime = 0;
        this.levelTime = 0;
        this.isRunning = false;
        this.isPaused = false;
        this.gameOver = false;
        this.levelComplete = false;
        
        this.lastTime = 0;
        this.animationId = null;
        
        this.setupEventListeners();
        this.initLevel(this.level);
    }

    setupEventListeners() {
        // Обработка клавиши P для паузы
        window.addEventListener('keydown', (e) => {
            if (e.key.toLowerCase() === 'p') {
                this.togglePause();
            }
            if (e.key.toLowerCase() === 'r') {
                this.restartLevel();
            }
        });
    }

    initLevel(levelNum) {
        this.platforms = [];
        this.coins = [];
        this.player.resetPosition();
        this.levelTime = 0;
        this.levelComplete = false;
        
        // Базовые платформы
        this.platforms.push(new Platform(0, this.height - 20, this.width, 20, 'normal'));
        
        // Уровень 1
        if (levelNum === 1) {
            this.platforms.push(new Platform(100, 400, 150, 20, 'normal'));
            this.platforms.push(new Platform(300, 350, 100, 20, 'normal'));
            this.platforms.push(new Platform(450, 300, 150, 20, 'normal'));
            this.platforms.push(new Platform(650, 250, 100, 20, 'normal'));
            
            // Монеты
            this.coins.push(new Coin(150, 370));
            this.coins.push(new Coin(350, 320));
            this.coins.push(new Coin(500, 270));
            this.coins.push(new Coin(700, 220));
        }
        // Уровень 2
        else if (levelNum === 2) {
            this.platforms.push(new Platform(100, 400, 100, 20, 'moving'));
            this.platforms.push(new Platform(250, 350, 100, 20, 'bouncy'));
            this.platforms.push(new Platform(400, 300, 100, 20, 'danger'));
            this.platforms.push(new Platform(550, 250, 100, 20, 'normal'));
            this.platforms.push(new Platform(700, 200, 100, 20, 'goal'));
            
            // Больше монет
            for (let i = 0; i < 8; i++) {
                this.coins.push(new Coin(120 + i * 70, 200 + Math.sin(i * 0.8) * 50));
            }
        }
        // Уровень 3 - ИСПРАВЛЕННЫЙ (все монеты достижимы)
        else if (levelNum === 3) {
            // Создаем цепочку достижимых платформ
            this.platforms.push(new Platform(50, 400, 80, 20, 'moving'));
            this.platforms.push(new Platform(150, 350, 80, 20, 'bouncy'));
            this.platforms.push(new Platform(250, 300, 80, 20, 'normal'));
            this.platforms.push(new Platform(350, 250, 80, 20, 'moving'));
            this.platforms.push(new Platform(450, 200, 80, 20, 'bouncy'));
            this.platforms.push(new Platform(550, 150, 80, 20, 'danger'));
            this.platforms.push(new Platform(650, 100, 100, 20, 'goal'));
            
            // Дополнительные платформы для сбора монет
            this.platforms.push(new Platform(100, 200, 60, 15, 'normal'));  // Для левой монеты
            this.platforms.push(new Platform(300, 180, 60, 15, 'normal'));  // Для центральной монеты
            this.platforms.push(new Platform(500, 130, 60, 15, 'normal'));  // Для правой монеты
            
            // Монеты - все достижимы
            // Монеты на основных платформах
            this.coins.push(new Coin(85, 375));   // На первой платформе
            this.coins.push(new Coin(185, 325));  // На второй платформе
            this.coins.push(new Coin(285, 275));  // На третьей платформе
            this.coins.push(new Coin(385, 225));  // На четвертой платформе
            this.coins.push(new Coin(485, 175));  // На пятой платформе
            this.coins.push(new Coin(585, 125));  // На шестой платформе
            this.coins.push(new Coin(700, 75));   // Возле цели
            
            // Монеты на дополнительных платформах
            this.coins.push(new Coin(125, 185));  // На левой дополнительной
            this.coins.push(new Coin(325, 165));  // На центральной дополнительной
            this.coins.push(new Coin(525, 115));  // На правой дополнительной
            
            // Воздушные монеты, до которых можно допрыгнуть
            this.coins.push(new Coin(200, 250));  // Между 2 и 3 платформами
            this.coins.push(new Coin(400, 180));  // Между 4 и 5 платформами
            this.coins.push(new Coin(600, 80));   // Над 6 платформой
        }
        
        this.updateUI();
    }

    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.isPaused = false;
            this.lastTime = performance.now();
            this.gameLoop();
            this.showMessage('Игра началась!', 'info');
        }
    }

    togglePause() {
        if (!this.isRunning) return;
        
        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            cancelAnimationFrame(this.animationId);
            this.showMessage('Игра на паузе', 'info');
        } else {
            this.lastTime = performance.now();
            this.gameLoop();
            this.showMessage('', 'info');
        }
    }

    restartLevel() {
        this.initLevel(this.level);
        this.gameOver = false;
        this.levelComplete = false;
        this.showMessage('Уровень перезапущен', 'info');
    }

    nextLevel() {
        if (this.level < 3) {
            this.level++;
            this.initLevel(this.level);
            this.showMessage(`Уровень ${this.level}!`, 'success');
        } else {
            this.showMessage('Поздравляем! Вы прошли все уровни!', 'success');
            this.isRunning = false;
        }
    }

    gameLoop(currentTime = 0) {
        if (!this.isRunning || this.isPaused) return;
        
        // Расчет deltaTime
        const deltaTime = Math.min(currentTime - this.lastTime, 100) / 16.67;
        this.lastTime = currentTime;
        
        // Обновление времени
        this.gameTime += deltaTime;
        this.levelTime += deltaTime;
        
        // Обновление состояния игры
        this.update(deltaTime);
        
        // Отрисовка
        this.render();
        
        // Продолжение цикла
        this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
    }

    update(deltaTime) {
        // Проверка управления из UI
        if (this.input.keys['start'] && !this.isRunning) {
            this.start();
        }
        if (this.input.keys['pause'] && this.isRunning) {
            this.togglePause();
        }
        if (this.input.keys['restart']) {
            this.restartLevel();
        }
        if (this.input.keys['nextlevel'] && this.levelComplete) {
            this.nextLevel();
        }
        
        if (this.gameOver || !this.isRunning) return;
        
        // Обновление платформ
        this.platforms.forEach(platform => platform.update(deltaTime));
        
        // Обновление монет
        this.coins.forEach(coin => coin.update(deltaTime));
        
        // Обновление игрока
        this.player.update(this.input, this.platforms, deltaTime);
        
        // Проверка сбора монет
        this.coins.forEach((coin, index) => {
            if (coin.active && Collision.checkCoinCollision(this.player, coin)) {
                if (coin.collect()) {
                    this.score += 100;
                    this.player.heal(10);
                    this.updateUI();
                    
                    // Проверка, все ли монеты собраны
                    const remainingCoins = this.coins.filter(c => c.active).length;
                    if (remainingCoins === 0) {
                        this.showMessage('Все монеты собраны! +500 очков', 'success');
                        this.score += 500;
                        this.updateUI();
                    }
                    
                    // Воспроизведение звука сбора монеты
                    this.playCoinSound();
                }
            }
        });
        
        // Проверка завершения уровня
        if (!this.levelComplete) {
            const goalPlatform = this.platforms.find(p => p.type === 'goal');
            if (goalPlatform && Collision.checkRectCollision(this.player, goalPlatform)) {
                this.levelComplete = true;
                
                // Бонус за время
                const timeBonus = Math.max(0, 3000 - Math.floor(this.levelTime) * 10);
                this.score += timeBonus;
                
                // Бонус за здоровье
                const healthBonus = Math.floor(this.player.health);
                this.score += healthBonus;
                
                // Бонус за оставшиеся монеты (штраф)
                const remainingCoins = this.coins.filter(c => c.active).length;
                if (remainingCoins > 0) {
                    this.showMessage(`Пропущено ${remainingCoins} монет!`, 'info');
                }
                
                this.updateUI();
                this.showMessage('Уровень пройден!', 'success');
            }
        }
        
        // Проверка опасных платформ
        this.platforms.forEach(platform => {
            if (platform.type === 'danger' && Collision.checkRectCollision(this.player, platform)) {
                if (this.player.takeDamage(20)) {
                    this.updateUI();
                    if (this.player.health <= 0) {
                        this.gameOver = true;
                        this.showMessage('Игра окончена!', 'error');
                    }
                }
            }
        });
        
        // Проверка падения с уровня
        if (this.player.y > this.height + 100) {
            this.player.takeDamage(30);
            if (this.player.health <= 0) {
                this.gameOver = true;
                this.showMessage('Игра окончена!', 'error');
            } else {
                this.player.resetPosition();
                this.showMessage('Падение! -30 здоровья', 'error');
            }
        }
        
        // Обновление UI
        this.updateUI();
    }

    render() {
        // Очистка canvas
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Рисуем фон
        this.drawBackground();
        
        // Рисуем платформы
        this.platforms.forEach(platform => platform.draw(this.ctx));
        
        // Рисуем монеты
        this.coins.forEach(coin => coin.draw(this.ctx));
        
        // Рисуем игрока
        this.player.draw(this.ctx);
        
        // Рисуем UI на canvas
        this.drawGameUI();
    }

    drawBackground() {
        // Градиентный фон
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#1a237e');
        gradient.addColorStop(1, '#0d47a1');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Звезды
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        for (let i = 0; i < 50; i++) {
            const x = (i * 47) % this.width;
            const y = (i * 23) % this.height;
            const size = Math.sin(this.gameTime * 0.001 + i) * 2 + 2;
            this.ctx.fillRect(x, y, size, size);
        }
    }

    drawGameUI() {
        // Время уровня
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        this.ctx.font = '16px Arial';
        this.ctx.fillText(`Время: ${Math.floor(this.levelTime)}с`, 10, 30);
        
        // Монеты на уровне
        const activeCoins = this.coins.filter(coin => coin.active).length;
        const totalCoins = this.coins.length;
        this.ctx.fillText(`Монеты: ${totalCoins - activeCoins}/${totalCoins}`, 10, 55);
        
        // Прогресс сбора монет
        const progress = ((totalCoins - activeCoins) / totalCoins) * 100;
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.fillRect(10, 65, 100, 10);
        this.ctx.fillStyle = progress === 100 ? '#2ecc71' : '#3498db';
        this.ctx.fillRect(10, 65, progress, 10);
        
        // Сообщение о завершении уровня
        if (this.levelComplete) {
            this.ctx.fillStyle = 'rgba(46, 204, 113, 0.9)';
            this.ctx.font = 'bold 24px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('УРОВЕНЬ ПРОЙДЕН!', this.width / 2, 100);
            
            // Показываем оставшиеся монеты
            const remainingCoins = this.coins.filter(c => c.active).length;
            if (remainingCoins > 0) {
                this.ctx.font = '18px Arial';
                this.ctx.fillStyle = '#f39c12';
                this.ctx.fillText(`Осталось монет: ${remainingCoins}`, this.width / 2, 130);
                this.ctx.fillStyle = 'white';
                this.ctx.fillText('Можно вернуться или продолжить', this.width / 2, 160);
            } else {
                this.ctx.font = '18px Arial';
                this.ctx.fillStyle = '#f1c40f';
                this.ctx.fillText('Все монеты собраны!', this.width / 2, 130);
            }
            
            this.ctx.fillStyle = 'white';
            this.ctx.fillText('Нажмите "Следующий уровень"', this.width / 2, remainingCoins > 0 ? 190 : 160);
            this.ctx.textAlign = 'left';
        }
        
        // Сообщение о Game Over
        if (this.gameOver) {
            this.ctx.fillStyle = 'rgba(231, 76, 60, 0.9)';
            this.ctx.fillRect(0, 0, this.width, this.height);
            this.ctx.fillStyle = 'white';
            this.ctx.font = 'bold 36px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('ИГРА ОКОНЧЕНА', this.width / 2, this.height / 2 - 50);
            this.ctx.font = '24px Arial';
            this.ctx.fillText(`Счет: ${this.score}`, this.width / 2, this.height / 2);
            this.ctx.font = '20px Arial';
            this.ctx.fillText('Нажмите "Рестарт"', this.width / 2, this.height / 2 + 50);
            this.ctx.textAlign = 'left';
        }
        
        // Пауза
        if (this.isPaused) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, this.width, this.height);
            this.ctx.fillStyle = 'white';
            this.ctx.font = 'bold 36px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('ПАУЗА', this.width / 2, this.height / 2);
            this.ctx.font = '20px Arial';
            this.ctx.fillText('Нажмите P для продолжения', this.width / 2, this.height / 2 + 40);
            
            // Показываем подсказки
            this.ctx.font = '16px Arial';
            this.ctx.fillText(`Собрано монет: ${this.coins.length - this.coins.filter(c => c.active).length}/${this.coins.length}`, 
                this.width / 2, this.height / 2 + 80);
            this.ctx.fillText('Используйте двойной прыжок (Space дважды)', 
                this.width / 2, this.height / 2 + 110);
            this.ctx.textAlign = 'left';
        }
        
        // Отображение подсказки для третьего уровня
        if (this.level === 3 && this.levelTime < 5) {
            this.ctx.fillStyle = 'rgba(241, 196, 15, 0.8)';
            this.ctx.font = '16px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('Используйте двойной прыжок для сбора всех монет!', 
                this.width / 2, 80);
            this.ctx.textAlign = 'left';
        }
    }

    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('health').textContent = this.player.health;
        document.getElementById('level').textContent = this.level;
        document.getElementById('timer').textContent = Math.floor(this.levelTime);
    }

    showMessage(text, type) {
        const messageEl = document.getElementById('message');
        messageEl.textContent = text;
        messageEl.className = `message ${type}`;
        
        if (text) {
            setTimeout(() => {
                messageEl.textContent = '';
                messageEl.className = 'message';
            }, 3000);
        }
    }

    playCoinSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
        } catch (e) {
            console.log('Web Audio API не поддерживается');
        }
    }
}