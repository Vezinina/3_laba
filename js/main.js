document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const game = new Game(canvas);
    
    // Установка обработчиков кнопок
    document.getElementById('startBtn').addEventListener('click', () => {
        game.start();
    });
    
    document.getElementById('pauseBtn').addEventListener('click', () => {
        game.togglePause();
    });
    
    document.getElementById('restartBtn').addEventListener('click', () => {
        game.restartLevel();
    });
    
    document.getElementById('nextLevelBtn').addEventListener('click', () => {
        game.nextLevel();
    });
    
    // Запуск игрового цикла
    game.gameLoop();
    
    // Показать приветственное сообщение
    game.showMessage('Добро пожаловать в платформер! Нажмите "Старт"', 'info');
    
    // Обновление FPS счетчика (для отладки)
    let fps = 0;
    let lastFpsUpdate = 0;
    let frameCount = 0;
    
    function updateFPS(currentTime) {
        frameCount++;
        if (currentTime - lastFpsUpdate >= 1000) {
            fps = frameCount;
            frameCount = 0;
            lastFpsUpdate = currentTime;
        }
        return fps;
    }
});