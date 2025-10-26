document.addEventListener('DOMContentLoaded', () => {
  const bird = document.querySelector('.bird');
  const gameDisplay = document.querySelector('.game-container');
  const ground = document.querySelector('.ground-moving');
  const sky = document.querySelector('.sky');
  const tether = document.getElementById('tether');

  // --- Audio (autoplay with user gesture) ---
  const soundtrack = new Audio('Sounds/Soundtrack.mp3');
  soundtrack.loop = true;
  soundtrack.volume = 0.6;
  let soundtrackStarted = false;
  function startSoundtrack() {
    if (!soundtrackStarted) {
      soundtrackStarted = true;
      soundtrack.play().catch(()=>{});
    }
  }

  // --- Game state ---
  let birdLeft = 220;
  let birdBottom = 100;
  const gravity = 3;
  let isGameOver = false;
  const gap = 430;   // vertical gap between pipes
  let gameTimerId = null;

  function startGame() {
    birdBottom -= gravity;
    bird.style.bottom = birdBottom + 'px';
    bird.style.left = birdLeft + 'px';

    // Update the magic tether to the bird center
    const birdHalfW = 30; // 60px / 2
    const birdHalfH = 22; // ~45px / 2
    tether.style.left = (birdLeft + birdHalfW) + 'px';
    // sky (playfield) is 580px tall; bottom is distance from sky floor
    const skyH = 580;
    const tetherHeight = Math.max(0, skyH - (birdBottom + birdHalfH));
    tether.style.height = tetherHeight + 'px';

    // hit the top/bottom bounds
    if (birdBottom < 0) birdBottom = 0;
    if (birdBottom > 540) birdBottom = 540;
  }

  let jumpCooldown = false;
  function jump() {
    if (isGameOver || jumpCooldown) return;
    birdBottom += 50;          // hop strength
    bird.style.bottom = birdBottom + 'px';
    jumpCooldown = true;
    setTimeout(()=> jumpCooldown = false, 60);
  }

  function control(e) {
    if (e.keyCode === 32) { // space
      startSoundtrack();
      jump();
    }
  }
  document.addEventListener('keyup', control);
  document.addEventListener('click', () => { startSoundtrack(); jump(); });

  gameTimerId = setInterval(startGame, 20);

  // --- Pipes ---
  function generateObstacle() {
    let obstacleLeft = 500;
    const randomHeight = Math.random() * 60;
    const obstacleBottom = randomHeight;
    const obstacle = document.createElement('div');
    const topObstacle = document.createElement('div');
    if (!isGameOver) {
      obstacle.classList.add('obstacle');
      topObstacle.classList.add('topObstacle');
    }
    gameDisplay.appendChild(obstacle);
    gameDisplay.appendChild(topObstacle);
    obstacle.style.left = obstacleLeft + 'px';
    topObstacle.style.left = obstacleLeft + 'px';
    obstacle.style.bottom = obstacleBottom + 'px';
    topObstacle.style.bottom = obstacleBottom + gap + 'px';

    function moveObstacle() {
      obstacleLeft -= 2;
      obstacle.style.left = obstacleLeft + 'px';
      topObstacle.style.left = obstacleLeft + 'px';

      // Collision detection
      const isWithinX =
        obstacleLeft > (birdLeft - 60) && obstacleLeft < (birdLeft + 60);
      const hitsBottom =
        (birdBottom < obstacleBottom + 300) && isWithinX;
      const hitsTop =
        (birdBottom + 45 > obstacleBottom + gap) && isWithinX;

      if (hitsBottom || hitsTop || birdBottom === 0) {
        gameOver();
        clearInterval(timerId);
      }

      if (obstacleLeft <= -60) {
        clearInterval(timerId);
        gameDisplay.removeChild(obstacle);
        gameDisplay.removeChild(topObstacle);
      }
    }

    let timerId = setInterval(moveObstacle, 20);
    if (!isGameOver) setTimeout(generateObstacle, 3000);
  }
  generateObstacle();

  function gameOver() {
    clearInterval(gameTimerId);
    isGameOver = true;
    document.removeEventListener('keyup', control);
    ground.classList.add('ground');
    ground.classList.remove('ground-moving');
    tether.style.height = '0px';
    try { soundtrack.pause(); soundtrack.currentTime = 0; } catch (e) {}
  }
});
