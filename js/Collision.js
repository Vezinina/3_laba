class Collision {
    static checkRectCollision(rect1, rect2) {
        return (
            rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.y + rect1.height > rect2.y
        );
    }

    static resolveCollision(player, platform) {
        const playerBottom = player.y + player.height;
        const playerRight = player.x + player.width;
        const platformBottom = platform.y + platform.height;
        const platformRight = platform.x + platform.width;

        // Определяем, с какой стороны произошло столкновение
        const bottomCollision = playerBottom - player.velocityY <= platform.y;
        const topCollision = player.y - player.velocityY >= platformBottom;
        const leftCollision = playerRight - player.velocityX <= platform.x;
        const rightCollision = player.x - player.velocityX >= platformRight;

        // Коллизия сверху (игрок падает на платформу)
        if (player.velocityY > 0 && bottomCollision) {
            player.y = platform.y - player.height;
            player.velocityY = 0;
            player.isJumping = false;
            player.jumpsLeft = player.maxJumps;
            return 'top';
        }

        // Коллизия снизу (игрок ударяется головой)
        if (player.velocityY < 0 && topCollision) {
            player.y = platformBottom;
            player.velocityY = 0;
            return 'bottom';
        }

        // Коллизия слева
        if (player.velocityX > 0 && leftCollision) {
            player.x = platform.x - player.width;
            player.velocityX = 0;
            return 'left';
        }

        // Коллизия справа
        if (player.velocityX < 0 && rightCollision) {
            player.x = platformRight;
            player.velocityX = 0;
            return 'right';
        }

        return null;
    }

    static checkCoinCollision(player, coin) {
        if (!coin.active) return false;

        const playerCenterX = player.x + player.width / 2;
        const playerCenterY = player.y + player.height / 2;
        const coinCenterX = coin.x + coin.size / 2;
        const coinCenterY = coin.y + coin.size / 2;

        const distance = Math.sqrt(
            Math.pow(playerCenterX - coinCenterX, 2) +
            Math.pow(playerCenterY - coinCenterY, 2)
        );

        return distance < (player.width / 2 + coin.size / 2);
    }
}