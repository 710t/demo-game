const canvas = document.getElementById('gameCanvas');
const context = canvas.getContext('2d');

// プレイヤーキャラクターの設定
const player = {
    x: 0, // 左端
    y: canvas.height - 50, // 底（左下）
    width: 50,
    height: 50,
    color: 'blue',
    speed: 5, // 移動速度
    velocityY: 0, // 垂直速度
    isJumping: false // ジャンプ状態のフラグ
};

// 敵キャラクターの設定
const enemy = {
    x: canvas.width - 50, // 右下
    y: canvas.height - 50,
    width: 50,
    height: 50,
    color: 'red',
    speed: 3, // プレイヤーより遅い
    direction: -1 // 初期移動方向: 左側
};

let gameOver = false;
let resultText = "";

// 重力とジャンプの設定
const gravity = 0.3; // 重力
const jumpStrength = -12; // ジャンプの力

// キーボードの入力状態を保持
const keys = {
    w: false,
    a: false,
    d: false
};

// キーボードの押下を監視
document.addEventListener('keydown', (event) => {
    if (event.key === 'w' && !player.isJumping) {
        player.velocityY = jumpStrength; // ジャンプ
        player.isJumping = true; // ジャンプ中にする
    }
    if (event.key === 'a') {
        keys.a = true;
    }
    if (event.key === 'd') {
        keys.d = true;
    }
});

document.addEventListener('keyup', (event) => {
    if (event.key === 'a') {
        keys.a = false;
    }
    if (event.key === 'd') {
        keys.d = false;
    }
});

// プレイヤーの描画
function drawPlayer() {
    context.fillStyle = player.color;
    context.fillRect(player.x, player.y, player.width, player.height);
}

// 敵キャラクターの描画
function drawEnemy() {
    context.fillStyle = enemy.color;
    context.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
}

// 敵の移動ロジック
function moveEnemy() {
    enemy.x += enemy.speed * enemy.direction;
    // 画面端に到達したら反対方向に移動
    if (enemy.x <= 0 || enemy.x + enemy.width >= canvas.width) {
        enemy.direction *= -1;
    }
}

// プレイヤーと敵の衝突判定
function checkCollision() {
    // プレイヤーが敵の上に乗った場合
    if (player.y + player.height <= enemy.y && player.y + player.height + player.velocityY >= enemy.y &&
        player.x + player.width > enemy.x && player.x < enemy.x + enemy.width) {
        resultText = "You win";
        gameOver = true;
    }

    // プレイヤーが敵の左右に接触した場合
    if (player.x + player.width > enemy.x && player.x < enemy.x + enemy.width &&
        player.y + player.height > enemy.y && player.y < enemy.y + enemy.height) {
        resultText = "You lose";
        gameOver = true;
    }
}

// リスタートボタンの生成
function createRestartButton() {
    const button = document.createElement('button');
    button.textContent = "Restart";
    button.style.position = 'absolute';
    button.style.top = `${canvas.height / 2 - 20}px`;
    button.style.left = `${canvas.width / 2 - 40}px`;
    document.body.appendChild(button);

    button.addEventListener('click', () => {
        // ゲームを初期化
        player.x = 0;
        player.y = canvas.height - 50;
        player.velocityY = 0;
        player.isJumping = false;

        enemy.x = canvas.width - 50;
        enemy.direction = -1;

        resultText = "";
        gameOver = false;
        button.remove(); // ボタンを削除

        // ゲームループを再開
        updateGame();
    });
}

// ゲームの更新
function updateGame() {
    if (!gameOver) {
        // 左に移動
        if (keys.a && player.x > 0) {
            player.x -= player.speed;
        }
        // 右に移動
        if (keys.d && player.x + player.width < canvas.width) {
            player.x += player.speed;
        }

        // 重力の影響を加える
        player.velocityY += gravity;
        player.y += player.velocityY;

        // 地面に着地したら、ジャンプ状態をリセット
        if (player.y + player.height >= canvas.height) {
            player.y = canvas.height - player.height;
            player.velocityY = 0;
            player.isJumping = false; // 着地したらジャンプを解除
        }

        moveEnemy();
        checkCollision();
    }

    context.clearRect(0, 0, canvas.width, canvas.height); // 画面をクリア
    drawPlayer();
    drawEnemy();

    // 勝敗結果を表示
    if (gameOver) {
        context.fillStyle = 'black';
        context.font = '48px Arial';
        context.textAlign = 'center';
        context.fillText(resultText, canvas.width / 2, canvas.height / 2 - 40);
        createRestartButton();
    } else {
        // ゲームループを続ける
        requestAnimationFrame(updateGame);
    }
}

// ゲーム開始
updateGame();
