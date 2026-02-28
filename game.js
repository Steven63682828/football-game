const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 400,
    parent: 'game-container',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 600 },
            debug: false
        }
    },
    scene: {
        create: create,
        update: update
    }
};

const game = new Phaser.Game(config);

// Game objects
let player1, player2, ball;
let goalLeft, goalRight;
let cursors, keysWASD;
let powerKick1, powerKick2;

// Game state
let score1 = 0;
let score2 = 0;
let scoreText, timerText;
let timeLeft = 60;
let gameOver = false;

function create() {

    /* ---------- COURT ---------- */
    this.add.rectangle(400, 200, 800, 400, 0x1a8f1a);

    /* ---------- GROUND ---------- */
    const ground = this.physics.add.staticGroup();
    ground.create(400, 400, null).setDisplaySize(800, 10).refreshBody();

    /* ---------- GOALS ---------- */
    goalLeft = this.add.rectangle(40, 370, 30, 60, 0xffffff);
    this.physics.add.existing(goalLeft, true);

    goalRight = this.add.rectangle(760, 370, 30, 60, 0xffffff);
    this.physics.add.existing(goalRight, true);

    /* ---------- PLAYERS ---------- */
    player1 = this.add.rectangle(200, 300, 40, 60, 0x0000ff);
    this.physics.add.existing(player1);
    player1.body.setCollideWorldBounds(true).setBounce(0.2);

    player2 = this.add.rectangle(600, 300, 40, 60, 0xff0000);
    this.physics.add.existing(player2);
    player2.body.setCollideWorldBounds(true).setBounce(0.2);

    /* ---------- BALL ---------- */
    ball = this.add.circle(400, 200, 15, 0xffffff);
    this.physics.add.existing(ball);
    ball.body.setCollideWorldBounds(true).setBounce(0.8).setDrag(40);

    /* ---------- COLLISIONS ---------- */
    this.physics.add.collider(player1, ground);
    this.physics.add.collider(player2, ground);
    this.physics.add.collider(ball, ground);

    this.physics.add.collider(player1, ball, kickBall);
    this.physics.add.collider(player2, ball, kickBall);

    /* ---------- SCORING ---------- */
    this.physics.add.overlap(ball, goalLeft, () => scoreGoal(2));
    this.physics.add.overlap(ball, goalRight, () => scoreGoal(1));

    /* ---------- INPUT ---------- */
    cursors = this.input.keyboard.createCursorKeys();
    keysWASD = this.input.keyboard.addKeys({
        up: 'W',
        left: 'A',
        right: 'D'
    });

    powerKick1 = this.input.keyboard.addKey('E');
    powerKick2 = this.input.keyboard.addKey('SHIFT');

    /* ---------- UI ---------- */
    scoreText = this.add.text(300, 20, 'Player 1: 0  Player 2: 0', {
        fontSize: '20px',
        fill: '#fff'
    });

    timerText = this.add.text(20, 20, 'Time: 60', {
        fontSize: '20px',
        fill: '#fff'
    });

    /* ---------- TIMER ---------- */
    this.time.addEvent({
        delay: 1000,
        loop: true,
        callback: () => {
            if (timeLeft > 0 && !gameOver) {
                timeLeft--;
                timerText.setText('Time: ' + timeLeft);
            } else if (timeLeft === 0) {
                endGame.call(this);
            }
        }
    });

    /* ---------- RESTART BUTTON ---------- */
    this.add.text(350, 360, 'Restart', {
        fontSize: '20px',
        fill: '#000000c1',
        backgroundColor: '#7b7a7a17'
    })
    .setInteractive()
    .on('pointerdown', restartGame);
}

/* ---------- FUNCTIONS ---------- */

function kickBall(player, ball) {
    let power = 4;

    if (player === player1 && powerKick1.isDown) power = 8;
    if (player === player2 && powerKick2.isDown) power = 8;

    let dx = ball.x - player.x;
    let dy = ball.y - player.y;

    ball.body.setVelocity(dx * power, dy * 2 - 150);
}

function scoreGoal(playerNumber) {
    if (gameOver) return;

    if (playerNumber === 1) score1++;
    if (playerNumber === 2) score2++;

    scoreText.setText(`Player 1: ${score1}  Player 2: ${score2}`);
    resetBall();
}

function resetBall() {
    ball.setPosition(400, 200);
    ball.body.setVelocity(0);
}

function endGame() {
    gameOver = true;

    let result = 'Draw!';
    if (score1 > score2) result = 'Player 1 Wins!';
    if (score2 > score1) result = 'Player 2 Wins!';

    this.add.text(260, 180, result, {
        fontSize: '32px',
        fill: '#ffffffff',
        backgroundColor: '#000'
    });
};

function restartGame() {
    score1 = 0;
    score2 = 0;
    timeLeft = 60;
    gameOver = false;

    scoreText.setText('Player 1: 0  Player 2: 0');
    timerText.setText('Time: 60');

    player1.setPosition(200, 300);
    player2.setPosition(600, 300);
    resetBall();
}

function update() {
    if (gameOver) return;

    /* Player 1 */
    player1.body.setVelocityX(0);
    if (keysWASD.left.isDown) player1.body.setVelocityX(-200);
    if (keysWASD.right.isDown) player1.body.setVelocityX(200);
    if (keysWASD.up.isDown && player1.body.touching.down) {
        player1.body.setVelocityY(-350);
    }

    /* Player 2 */
    player2.body.setVelocityX(0);
    if (cursors.left.isDown) player2.body.setVelocityX(-200);
    if (cursors.right.isDown) player2.body.setVelocityX(200);
    if (cursors.up.isDown && player2.body.touching.down) {
        player2.body.setVelocityY(-350);
    }
}
