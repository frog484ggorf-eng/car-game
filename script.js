
const gameArea = document.getElementById('gameArea');
const player = document.getElementById('player');
const scoreValue = document.getElementById('scoreValue');
const overlay = document.getElementById('overlay');
const restartBtn = document.getElementById('restartBtn');

let gameWidth = 400;
let gameHeight = 600;
let lanes = [60, 168, 276]; // left positions for three lanes
let playerLane = 1; // start in middle lane (index)
let enemyList = [];
let running = true;
let score = 0;
let enemySpawnInterval = 1200; // ms
let lastSpawn = 0;

function placePlayer() {
  const x = lanes[playerLane] - 32; // center player image
  player.style.left = x + 'px';
}
placePlayer();

// Controls
const keys = {};
document.addEventListener('keydown', e => {
  keys[e.key] = true;
  if (['ArrowLeft','a','A'].includes(e.key)) moveLeft();
  if (['ArrowRight','d','D'].includes(e.key)) moveRight();
});
document.addEventListener('keyup', e => { keys[e.key] = false; });

function moveLeft(){
  if (!running) return;
  if (playerLane > 0) playerLane--;
  placePlayer();
}
function moveRight(){
  if (!running) return;
  if (playerLane < lanes.length-1) playerLane++;
  placePlayer();
}

// Spawn enemies
function spawnEnemy() {
  const img = document.createElement('img');
  img.src = 'images/enemy.png';
  img.className = 'enemy';
  // random lane
  const lane = Math.floor(Math.random()*lanes.length);
  img.dataset.lane = lane;
  const x = lanes[lane] - 32;
  img.style.left = x + 'px';
  img.style.top = '-160px';
  gameArea.appendChild(img);
  enemyList.push({el: img, y: -160, speed: 2 + Math.random()*2});
}

// Game loop
let lastTime = 0;
function gameLoop(timestamp){
  if (!lastTime) lastTime = timestamp;
  const dt = timestamp - lastTime;
  lastTime = timestamp;

  if (running) {
    // spawn
    lastSpawn += dt;
    if (lastSpawn > enemySpawnInterval) {
      spawnEnemy();
      lastSpawn = 0;
      // gradually increase difficulty
      if (enemySpawnInterval > 600) enemySpawnInterval -= 20;
    }

    // move enemies
    for (let i = enemyList.length - 1; i >= 0; i--) {
      const e = enemyList[i];
      e.y += e.speed * (dt/16);
      e.el.style.top = e.y + 'px';

      // off screen remove
      if (e.y > gameHeight + 50) {
        e.el.remove();
        enemyList.splice(i,1);
        continue;
      }

      // collision check (same lane + overlapping rects)
      const playerRect = player.getBoundingClientRect();
      const enemyRect = e.el.getBoundingClientRect();
      if (rectsOverlap(playerRect, enemyRect)) {
        gameOver();
        break;
      }
    }
  }

  requestAnimationFrame(gameLoop);
}

function rectsOverlap(a,b){
  return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
}

// Score +1 per second
let scoreTimer = setInterval(()=>{
  if (running) {
    score += 1;
    scoreValue.textContent = score;
  }
}, 1000);

function gameOver(){
  running = false;
  overlay.classList.remove('hidden');
}

// Restart
restartBtn.addEventListener('click', ()=>{
  // cleanup enemies
  enemyList.forEach(e=>{ try{ e.el.remove(); }catch(e){} });
  enemyList = [];
  score = 0;
  scoreValue.textContent = score;
  overlay.classList.add('hidden');
  enemySpawnInterval = 1200;
  playerLane = 1;
  placePlayer();
  running = true;
  lastTime = 0;
  lastSpawn = 0;
});

// start loop
requestAnimationFrame(gameLoop);
