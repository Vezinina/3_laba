class InputHandler {
    constructor() {
        this.keys = {};
        this.init();
    }

    init() {
        // Обработка нажатий клавиш
        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            
            // Предотвращение стандартного поведения для игровых клавиш
            const gameKeys = [' ', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's', 'r', 'p'];
            if (gameKeys.includes(e.key.toLowerCase())) {
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });

        // Обработка кнопок мыши
        document.getElementById('startBtn').addEventListener('click', () => {
            this.keys['start'] = true;
            setTimeout(() => this.keys['start'] = false, 100);
        });

        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.keys['pause'] = true;
            setTimeout(() => this.keys['pause'] = false, 100);
        });

        document.getElementById('restartBtn').addEventListener('click', () => {
            this.keys['restart'] = true;
            setTimeout(() => this.keys['restart'] = false, 100);
        });

        document.getElementById('nextLevelBtn').addEventListener('click', () => {
            this.keys['nextlevel'] = true;
            setTimeout(() => this.keys['nextlevel'] = false, 100);
        });
    }

    isKeyPressed(key) {
        // Алиасы для удобства
        const aliases = {
            'left': ['arrowleft', 'a'],
            'right': ['arrowright', 'd'],
            'jump': [' ', 'w', 'arrowup'],
            'restart': ['r'],
            'pause': ['p']
        };

        if (aliases[key]) {
            return aliases[key].some(k => this.keys[k]);
        }
        
        return this.keys[key] === true;
    }

    getHorizontalMovement() {
        let move = 0;
        if (this.isKeyPressed('left')) move -= 1;
        if (this.isKeyPressed('right')) move += 1;
        return move;
    }

    isJumpPressed() {
        return this.isKeyPressed('jump');
    }
}