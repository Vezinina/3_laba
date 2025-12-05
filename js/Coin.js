class Coin {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = 20;
        this.active = true;
        this.rotation = 0;
        this.collectAnimation = 0;
    }

    update(deltaTime) {
        this.rotation += 0.05 * deltaTime;
        
        // Анимация сбора
        if (this.collectAnimation > 0) {
            this.collectAnimation += 0.1 * deltaTime;
            if (this.collectAnimation > 2) {
                this.active = false;
            }
        }
    }

    draw(ctx) {
        if (!this.active) return;

        ctx.save();
        ctx.translate(this.x + this.size / 2, this.y + this.size / 2);
        
        if (this.collectAnimation > 0) {
            const scale = 1 + this.collectAnimation;
            ctx.scale(scale, scale);
            ctx.globalAlpha = 1 - this.collectAnimation / 2;
        }
        
        // Вращение монеты
        ctx.rotate(this.rotation);
        
        // Рисуем монету
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size / 2, this.size / 3, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Добавляем блик
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.ellipse(-this.size / 4, -this.size / 6, this.size / 6, this.size / 10, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Контур монеты
        ctx.strokeStyle = '#B8860B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size / 2, this.size / 3, 0, 0, Math.PI * 2);
        ctx.stroke();
        
        // Буква C (Coin)
        ctx.fillStyle = '#B8860B';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('C', 0, 0);
        
        ctx.restore();
    }

    collect() {
        if (this.active && this.collectAnimation === 0) {
            this.collectAnimation = 0.1;
            return true;
        }
        return false;
    }
}