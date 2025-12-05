class Platform {
    constructor(x, y, width, height, type = 'normal') {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type;
        this.color = this.getColorByType();
    }

    getColorByType() {
        const colors = {
            'normal': '#3498db',
            'moving': '#e74c3c',
            'bouncy': '#2ecc71',
            'danger': '#e67e22',
            'goal': '#9b59b6'
        };
        return colors[this.type] || colors.normal;
    }

    update(deltaTime) {
        // Движение для движущихся платформ
        if (this.type === 'moving') {
            this.x += Math.sin(Date.now() * 0.001) * 0.5;
            // Ограничение движения в пределах игрового поля
            this.x = Math.max(50, Math.min(this.x, 750 - this.width));
        }
    }

    draw(ctx) {
        ctx.save();
        
        // Рисуем платформу
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Добавляем тень для объема
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(this.x, this.y + this.height - 5, this.width, 5);
        
        // Добавляем светлый край
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(this.x, this.y, this.width, 3);
        
        // Добавляем узор для разных типов платформ
        if (this.type === 'bouncy') {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            for (let i = 0; i < this.width; i += 15) {
                ctx.fillRect(this.x + i, this.y + 5, 8, this.height - 10);
            }
        } else if (this.type === 'danger') {
            ctx.fillStyle = '#c0392b';
            for (let i = 0; i < this.width; i += 20) {
                ctx.fillRect(this.x + i, this.y, 10, 5);
            }
        }
        
        ctx.restore();
    }
}