class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 50;
        this.velocityX = 0;
        this.velocityY = 0;
        this.speed = 5;
        this.jumpForce = -12;
        this.gravity = 0.5;
        this.maxJumps = 2;
        this.jumpsLeft = this.maxJumps;
        this.isJumping = false;
        this.facing = 'right';
        this.color = '#e74c3c';
        this.health = 100;
        this.maxHealth = 100;
        this.invincible = 0;
        this.blinkTimer = 0;
    }

    update(input, platforms, deltaTime) {
        // Применяем гравитацию
        this.velocityY += this.gravity;
        
        // Обрабатываем ввод
        const move = input.getHorizontalMovement();
        this.velocityX = move * this.speed;
        
        // Определяем направление
        if (move !== 0) {
            this.facing = move > 0 ? 'right' : 'left';
        }
        
        // Прыжок
        if (input.isJumpPressed() && this.jumpsLeft > 0 && !this.isJumping) {
            this.velocityY = this.jumpForce;
            this.jumpsLeft--;
            this.isJumping = true;
        }
        
        // Обработка неуязвимости
        if (this.invincible > 0) {
            this.invincible -= deltaTime;
            this.blinkTimer += deltaTime;
        }
        
        // Обновляем позицию
        this.x += this.velocityX;
        this.y += this.velocityY;
        
        // Ограничение движения в пределах игрового поля
        this.x = Math.max(0, Math.min(this.x, 800 - this.width));
        
        // Если упали ниже экрана
        if (this.y > 500) {
            this.takeDamage(30);
            this.resetPosition();
        }
        
        // Коллизии с платформами
        for (const platform of platforms) {
            if (Collision.checkRectCollision(this, platform)) {
                Collision.resolveCollision(this, platform);
            }
        }
        
        // Сброс isJumping, если на земле
        if (this.velocityY === 0 && this.jumpsLeft === this.maxJumps) {
            this.isJumping = false;
        }
    }

    draw(ctx) {
        ctx.save();
        
        // Эффект мигания при неуязвимости
        if (this.invincible > 0 && Math.floor(this.blinkTimer / 100) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }
        
        // Тело игрока
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Голова
        ctx.fillStyle = '#c0392b';
        ctx.fillRect(this.x + 5, this.y - 10, this.width - 10, 15);
        
        // Глаза
        ctx.fillStyle = '#fff';
        const eyeOffset = this.facing === 'right' ? 10 : 5;
        ctx.fillRect(this.x + eyeOffset, this.y - 5, 5, 5);
        ctx.fillRect(this.x + eyeOffset + 10, this.y - 5, 5, 5);
        
        // Зрачки
        ctx.fillStyle = '#000';
        ctx.fillRect(this.x + eyeOffset + 1, this.y - 4, 3, 3);
        ctx.fillRect(this.x + eyeOffset + 11, this.y - 4, 3, 3);
        
        // Ноги при движении
        if (this.velocityX !== 0) {
            ctx.fillStyle = '#c0392b';
            const legOffset = Math.sin(Date.now() * 0.01) * 5;
            ctx.fillRect(this.x + 5, this.y + this.height, 5, 10 + legOffset);
            ctx.fillRect(this.x + 20, this.y + this.height, 5, 10 - legOffset);
        } else {
            ctx.fillStyle = '#c0392b';
            ctx.fillRect(this.x + 5, this.y + this.height, 5, 10);
            ctx.fillRect(this.x + 20, this.y + this.height, 5, 10);
        }
        
        // Эффект прыжка
        if (this.isJumping) {
            ctx.strokeStyle = 'rgba(255, 255, 0, 0.5)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(this.x + this.width / 2, this.y + this.height);
            ctx.lineTo(this.x + this.width / 2, this.y + this.height + 20);
            ctx.stroke();
        }
        
        ctx.restore();
    }

    takeDamage(amount) {
        if (this.invincible <= 0) {
            this.health = Math.max(0, this.health - amount);
            this.invincible = 2000; // 2 секунды неуязвимости
            this.blinkTimer = 0;
            return true;
        }
        return false;
    }

    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }

    resetPosition() {
        this.x = 100;
        this.y = 300;
        this.velocityX = 0;
        this.velocityY = 0;
        this.jumpsLeft = this.maxJumps;
        this.isJumping = false;
    }
}