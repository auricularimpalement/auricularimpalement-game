/**
 * Title:       "Auricular Impalement" Game
 * Author:      Ghethen
 * Description: Journey the universe and travel to various planets that each have a mystery to solve.
 */

const version = 'v0.12'

// CREATE THE CANVAS

const canvas = document.querySelector('canvas')
const c = canvas.getContext('2d')

// Create and set score

let playerScore = 0

// Set the canvas size to fill up the current window and set a background

canvas.width = window.innerWidth
canvas.height = window.innerHeight

c.fillStyle = 'black'
c.fillRect(0, 0, canvas.width, canvas.height)

// CREATE START SCREEN

// Set a variable to determine if the game has started, in progress, or has ended
let gameStarted = false;
let gameIsOver = false;
let canRestart = false; // Short delay after Game Over so a stray tap/key doesn't instantly restart

// Load start screen image
const startImage = new Image();
startImage.src = './images/auricular_impalement_logo.jpg';

// Show start screen until player starts
drawStartScreen()

// Function to draw the start screen

function drawStartScreen() {
    // Only draw if the game hasn't started yet
    if (gameStarted) return;

    c.fillStyle = 'black';
    c.fillRect(0, 0, canvas.width, canvas.height);

    // Scale image to fit inside the canvas without stretching
    const scale = Math.min(canvas.width / startImage.width, canvas.height / startImage.height);
    const width = startImage.width * scale * 0.5;
    const height = startImage.height * scale * 0.5;
    const x = (canvas.width - width) / 2;
    const y = (canvas.height - height) / 2;

    c.drawImage(startImage, x, y, width, height);

    c.save();
    c.font = '20px Courier, monospace';
    c.fillStyle = 'white';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('Press Enter or Tap to Start', canvas.width / 2, canvas.height - 60);
    c.fillText(version, canvas.width / 2, canvas.height - 40);
    c.restore();
}

// Wait for the image to load before drawing it
startImage.onload = () => {
  drawStartScreen();
};

// CONSTANTS and VARIABLES used throughout the game

// const SHIP_COLOR = 'blue'    // color of the ship
const SPEED = 3                 // foward speed of the ship once put in motion
const ROTATIONAL_SPEED = 0.05   // rotations spead of the ship
const FRICTION = 0.97           // how much the ship slows down if not pushed foward
const PROJECTILE_RADIUS = 3     // how large is the projectiles from the space ship

let asteroidSpeedMultiplier = 1
let scoreIncrement = 500
let speedIncrement = 0.1
const MAX_SPEED_MULTIPLIER = 3  // Caps speed at 3x original speed

const keys = {
    up: {
        pressed: false,
    },
    left: {
        pressed: false,
    },
    right: {
        pressed: false,
    },
}

// Create joystick

const joystick = {
  active: false,
  pointerId: null,
  baseX: canvas.width - 100,
  baseY: canvas.height - 100,
  stickX: canvas.width - 100,
  stickY: canvas.height - 100,
  outerRadius: 55,
  innerRadius: 22,
  deadzone: 8,         // Smaller deadzone for finer micro-adjustments
  thrustPower: 0,      // Smooth analog value from 0.0 to 1.0
  targetRotation: null // Angle the ship should smoothly turn toward
};

/*
const joystick = {
    active: false,
    thrusting: false,
    pointerId: null,
    baseX: canvas.width - 100,   // Bottom-right position
    baseY: canvas.height - 100,
    stickX: canvas.width - 100,
    stickY: canvas.height - 100,
    outerRadius: 55,             // Outer ring size
    innerRadius: 22,             // Inner thumb knob size
    deadzone: 12                 // Minimum drag before moving
};
*/

const fireButton = {
    x: 100,                      // Bottom-left position
    y: canvas.height - 100,
    radius: 45,
    pressed: false
};


// STAR CLASS - Creates background of game

class Star {
    constructor() {
        this.position = {
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
        };
        
        this.radius = Math.random() * 1.5 + 0.5; // Sizes between 0.5px and 2px
        
        this.velocity = {
            x: -this.radius * 0.15, // Larger stars drift slightly faster
            y: 0,
        };
        
        this.opacity = Math.random() * 0.7 + 0.3; // Varying brightness
    }

    draw() {
        c.save();
        c.beginPath();
        c.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        c.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        c.fill();
        c.restore();
    }

    update() {
        this.draw();
        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;

        // Wrap stars back to the opposite edge when they drift off-screen
        if (this.position.x < 0) this.position.x = canvas.width;
        if (this.position.x > canvas.width) this.position.x = 0;
        if (this.position.y < 0) this.position.y = canvas.height;
        if (this.position.y > canvas.height) this.position.y = 0;
    }
}

// Create 120 stars once when the game loads
const stars = [];
for (let i = 0; i < 120; i++) {
    stars.push(new Star())
}

// PLAYER CLASS - Draw a space ship that represents the player in space

const shipImage = new Image()
shipImage.src = './images/space_ship.png'

class Player {
    constructor({ position, velocity }) {
        this.position = position // {x, y}
        this.velocity = velocity
        this.rotation = -Math.PI / 2
        this.width = 40
        this.height = 40
    }
    
    draw() {

        c.save();
        c.translate(this.position.x, this.position.y);
        c.rotate(this.rotation);
        // c.translate(-this.position.x, -this.position.y)

        c.rotate(Math.PI / 2);

        if (shipImage.complete && shipImage.naturalWidth > 0) {
            c.drawImage(
                shipImage,
                -this.width / 2,
                -this.height / 2,
                this.width,
                this.height
            );

            /*
            c.beginPath()
            c.moveTo(this.position.x + 30, this.position.y)
            c.lineTo(this.position.x - 10, this.position.y - 10)
            c.lineTo(this.position.x - 10, this.position.y + 10)
            c.closePath()
        
            c.fillStyle = SHIP_COLOR
            c.fill()

            c.strokeStyle= 'white'
            c.stroke()
            c.restore()
            */

        c.restore();

        // Optional: Uncomment your old triangle stroke temporarily to check hitbox alignment

        /*
        c.save();
        c.translate(this.position.x, this.position.y);
        c.rotate(this.rotation);
        c.beginPath();
        c.moveTo(30, 0);
        c.lineTo(-10, -10);
        c.lineTo(-10, 10);
        c.closePath();
        c.strokeStyle = 'lime';
        c.stroke();
        c.restore();
        */

        }
    }

    update() {
        this.position.x += this.velocity.x
        this.position.y += this.velocity.y

        const halfWidth = this.width / 2
        const halfHeight = this.height / 2

        // Horizontal wrap with buffer
        if (this.position.x < -halfWidth) {
            this.position.x = canvas.width + halfWidth
        } else if (this.position.x > canvas.width + halfWidth) {
            this.position.x = -halfWidth
        }

        // Vertical wrap with buffer
        if (this.position.y < -halfHeight) {
            this.position.y = canvas.height + halfHeight
        } else if (this.position.y > canvas.height + halfHeight) {
            this.position.y = -halfHeight
        }

        this.draw()
    }

    getVertices() {
        const cos = Math.cos(this.rotation)
        const sin = Math.sin(this.rotation)

        return [
        {
            x: this.position.x + cos * 30 - sin * 0,
            y: this.position.y + sin * 30 + cos * 0,
        },
        {
            x: this.position.x + cos * -10 - sin * 10,
            y: this.position.y + sin * -10 + cos * 10,
        },
        {
            x: this.position.x + cos * -10 - sin * -10,
            y: this.position.y + sin * -10 + cos * -10,
        },
        ]
    }
}

// Create the player's space ship in the game using the Player class

const player = new Player({
    position: { x: canvas.width / 2, y: canvas.height / 2 }, 
    velocity: { x: 0, y: 0 }, 
})

// player.draw()

// PROJECTILE CLASS - Draw projectiles that will spawn from the player's space ship

class Projectile {
    constructor({position, velocity}) {
        this.position = position
        this.velocity = velocity
        this.radius = PROJECTILE_RADIUS
    }

    draw() {
        c.beginPath()
        c.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2, false)
        c.closePath()
        c.fillStyle = 'white'
        c.fill()
    }

    update() {
        this.draw()
        this.position.x += this.velocity.x
        this.position.y += this.velocity.y
    }
}

const projectiles = []
const P_SPEED = 5 // Projectile speed

// Load asteroid image
const asteroidImage = new Image();
asteroidImage.src = './images/asteroid.png';

// ASTEROID CLASS - Draw asteroids that the player's space ship will avoid or destroy

class Asteroid {
    
    constructor({ position, velocity, radius }) {
        this.position = position;
        this.velocity = velocity;
        this.radius = radius;
    }

    draw() {
        // Draw the rock image centered on the circle's position
        if (asteroidImage.complete && asteroidImage.naturalWidth > 0) {
            c.drawImage(
                asteroidImage,
                this.position.x - this.radius, // Top-left X
                this.position.y - this.radius, // Top-left Y
                this.radius * 2,               // Width (diameter)
                this.radius * 2                // Height (diameter)
            );
        }

    // Test circle outline visible temporarily to verify hitbox alignment
    
    /*
    c.beginPath();
    c.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2, false);
    c.strokeStyle = 'red';
    c.stroke();
    */
    }

    update() {
        this.draw()
        this.position.x += this.velocity.x
        this.position.y += this.velocity.y
    }
}

const asteroids = []

function randomAngle(baseAngle) {

    // Add a random spread of up to ±45 degrees (±Math.PI / 4) so it enters at an angle
    const spread = (Math.random() - 0.5) * (Math.PI / 2)
    const angle = baseAngle + spread

    const speed = (Math.random() * 1.0 + 0.5)
    const vx = Math.cos(angle) * speed
    const vy = Math.sin(angle) * speed

    return { vx, vy }
}

// Set a time interval, randomly spawn asteroids from the top, bottom, left and right sides of the canvas

let intervalID;
let planetIntervalID

function startGame() {
  
    if (gameStarted) return;
    gameStarted = true;

    // Start spawning asteroids
    intervalID = window.setInterval(() => {

        // Spawn 1 asteroid at 0 pts, 2 at 1000 pts, 3 at 2000 pts (capped at 4)
        const spawnCount = Math.min(1 + Math.floor(playerScore / 1000), 4)

        for (let n = 0; n < spawnCount; n++) {

            const index = Math.floor(Math.random() * 4)
            let x, y
            // let vx, vy
            let baseAngle
            let radius = 50 * Math.random() + 10

            switch (index) {
                case 0: // left side of the screen
                    x = 0 - radius
                    y = Math.random() * canvas.height
                    baseAngle = 0
                    break
                case 1: // bottom of the screen
                    x = Math.random() * canvas.width
                    y = canvas.height + radius
                    baseAngle = -Math.PI / 2
                    break
                case 2: // right side of the screen
                    x = canvas.width + radius
                    y = Math.random() * canvas.height
                    baseAngle = Math.PI
                    break
                case 3: // top of the screen
                    x = Math.random() * canvas.width
                    y = 0 - radius
                    baseAngle = Math.PI / 2
                    break
            }

            const { vx, vy } = randomAngle(baseAngle)

            asteroids.push(
                new Asteroid({
                    position: {
                        x: x,
                        y: y,
                    },
                    velocity: {
                        x: vx * asteroidSpeedMultiplier,
                        y: vy * asteroidSpeedMultiplier,
                    },
                    radius,
                })
            )
        }
    }, 3000)

// Add your planet interval right next to it (e.g., every 15 seconds):
planetIntervalID = window.setInterval(() => {
    spawnNextPlanet()

    if (availablePlanets.length === 0) {
        clearInterval(planetIntervalID)
    }
}, 15000)

  // Start the animation loop
  animate();
}

// OBJECT COLLISION FUNCTION that monitors when a projectile collides with an asteroid

function collision(object1, object2) {
    const xDifference = object2.position.x - object1.position.x
    const yDifference = object2.position.y - object1.position.y

    const distance = Math.sqrt(
        xDifference * xDifference + yDifference * yDifference
    )
    
    if (distance <= object1.radius + object2.radius) {
        return true
    }
    return false
}

// Functions to check if triangle (the player's space ship) has collided with a circle (asteroid)

function circleTriangleCollision(circle, triangle) {
  // Check if the circle is colliding with any of the triangle's edges
  for (let i = 0; i < 3; i++) {
    let start = triangle[i]
    let end = triangle[(i + 1) % 3]

    let dx = end.x - start.x
    let dy = end.y - start.y
    let length = Math.sqrt(dx * dx + dy * dy)

    let dot =
      ((circle.position.x - start.x) * dx +
        (circle.position.y - start.y) * dy) /
      Math.pow(length, 2)

    let closestX = start.x + dot * dx
    let closestY = start.y + dot * dy

    if (!isPointOnLineSegment(closestX, closestY, start, end)) {
      closestX = closestX < start.x ? start.x : end.x
      closestY = closestY < start.y ? start.y : end.y
    }

    dx = closestX - circle.position.x
    dy = closestY - circle.position.y

    let distance = Math.sqrt(dx * dx + dy * dy)

    if (distance <= circle.radius) {
      return true
    }
  }

  // No collision
  return false
}

function isPointOnLineSegment(x, y, start, end) {
  return (
    x >= Math.min(start.x, end.x) &&
    x <= Math.max(start.x, end.x) &&
    y >= Math.min(start.y, end.y) &&
    y <= Math.max(start.y, end.y)
  )
}

// Function to draw controls for touch

function drawControls() {
  c.save();

  // --- LEFT: Fire Button ---
  c.beginPath();
  c.arc(fireButton.x, fireButton.y, fireButton.radius, 0, Math.PI * 2);
  c.fillStyle = fireButton.pressed
    ? 'rgba(255, 80, 80, 0.45)'
    : 'rgba(255, 255, 255, 0.12)';
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  c.stroke();

  c.font = 'bold 14px Courier, monospace';
  c.fillStyle = 'rgba(255, 255, 255, 0.8)';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('FIRE', fireButton.x, fireButton.y);

  // --- RIGHT: 360-Degree Joystick ---
  c.beginPath();
  c.arc(joystick.baseX, joystick.baseY, joystick.outerRadius, 0, Math.PI * 2);
  c.fillStyle = 'rgba(255, 255, 255, 0.1)';
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  c.stroke();

  c.beginPath();
  c.arc(joystick.stickX, joystick.stickY, joystick.innerRadius, 0, Math.PI * 2);
  c.fillStyle = 'rgba(255, 255, 255, 0.5)';
  c.fill();

  c.restore();
}

// SCORE functions

function updateScore(radius) {
    const previousScore = playerScore

    // Award more points for smaller asteroids
    if (radius > 40) {
        playerScore += 50
    } else if (radius > 20) {
        playerScore += 100
    } else {
        playerScore += 200
    }

    // Increase speed of asteroids when acheiving a certain score
    asteroidSpeedMultiplier = Math.min(1 + (playerScore / scoreIncrement) * speedIncrement, MAX_SPEED_MULTIPLIER)

    reportScoreMilestones(previousScore, playerScore)
}

function drawScore() {
    c.save()
    c.fillStyle = 'white'
    c.font = '24px "Courier New", Courier, monospace'
    c.textAlign = 'left'
    c.textBaseline = 'top'
    c.fillText(`SCORE: ${playerScore}`, 20, 20)
    c.restore()
}

// ANIMATION LOOP

function animate() {
    const animationID = window.requestAnimationFrame(animate)

    c.fillStyle = 'black'
    c.fillRect(0, 0, canvas.width, canvas.height)

    // Draw and move the starfield in the background
    for (let i = 0; i < stars.length; i++) {
        stars[i].update()
    }

    // Draw and move planets in the background
    for (let i = planets.length - 1; i >= 0; i--) {
        const planet = planets[i]
        planet.update()

        // Garbage collection once the planet drifts off-screen
        if (
            planet.position.x + planet.radius < 0 ||
            planet.position.x - planet.radius > canvas.width ||
            planet.position.y - planet.radius > canvas.height ||
            planet.position.y + planet.radius < 0
        ) {
            planets.splice(i, 1)
        }
    }

    player.update()

    for (let i = projectiles.length - 1; i >= 0; i--) {
        const projectile = projectiles[i]
        projectile.update()

        // Garbage collection for projectiles
        if (projectile.position.x + projectile.radius < 0 ||
            projectile.position.x - projectile.radius > canvas.width ||
            projectile.position.y - projectile.radius > canvas.height ||
            projectile.position.y + projectile.radius  < 0
        ) {
            projectiles.splice(i, 1)
        }
    }

    // Asteroid management
    for (let i = asteroids.length - 1; i >= 0; i--) {
        const asteroid = asteroids[i]
        asteroid.update()

        // GAME OVER if player's space ship collides with an asteroied
        if (circleTriangleCollision(asteroid, player.getVertices())) {
          
            // Pause game on animation frame where collision occurs
            window.cancelAnimationFrame(animationID)

            // Pause spawning of asteroids
            clearInterval(intervalID)

            // Pause spawning of planets
            clearInterval(planetIntervalID)

            // Display Game Over message to player
            gameOver();

            // Stop processing this frame so nothing draws over the Game Over screen
            return;
        }

        // Determine if projectile hits asteroid
        for (let j = projectiles.length - 1; j >= 0; j--) {
            const projectile = projectiles[j]

            if (collision(asteroid, projectile)) {
                // Split asteroid if it's larger than the minimum radius
                if (asteroid.radius > 15) {
                    for (let k = 0; k < 2; k++) {
                        const angle = Math.random() * Math.PI * 2
                        const speed = Math.random() * 2 + 1

                        asteroids.push(
                            new Asteroid({
                                position: {
                                    x: asteroid.position.x,
                                    y: asteroid.position.y
                                },
                                velocity: {
                                    x: Math.cos(angle) * speed * asteroidSpeedMultiplier,
                                    y: Math.sin(angle) * speed * asteroidSpeedMultiplier
                                },
                                radius: asteroid.radius / 2
                            })
                        )
                    }
                }

                updateScore(asteroid.radius)
                asteroids.splice(i, 1)
                projectiles.splice(j, 1)

                console.log(playerScore)
                break // Exit the projectile loop since this asteroid is gone
            }
        }

        // Garbage collection for asteroids
        if (asteroid.position.x + asteroid.radius < -50 ||
            asteroid.position.x - asteroid.radius > canvas.width + 50 ||
            asteroid.position.y - asteroid.radius > canvas.height + 50 ||
            asteroid.position.y + asteroid.radius  < -50
        ) {
            asteroids.splice(i, 1)
        }
    }

    if (keys.right.pressed) player.rotation += ROTATIONAL_SPEED
        else if (keys.left.pressed) player.rotation -= ROTATIONAL_SPEED

    // Joystick for touch

    // Smoothly rotate toward joystick angle (or use keyboard arrows)
    if (joystick.active && joystick.targetRotation !== null) {

        let angleDiff = joystick.targetRotation - player.rotation;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

        // Turn smoothly at a fast, responsive rate (adjust 0.18 higher/lower to taste)
        player.rotation += angleDiff * 0.18;
    } else {
        if (keys.right.pressed) player.rotation += ROTATIONAL_SPEED;
        else if (keys.left.pressed) player.rotation -= ROTATIONAL_SPEED;
    }

    // Apply smooth analog thrust (or full thrust for keyboard ArrowUp)
    if (keys.up.pressed) {

        player.velocity.x = Math.cos(player.rotation) * SPEED;
        player.velocity.y = Math.sin(player.rotation) * SPEED;
    
    } else if (joystick.thrustPower > 0) {
    
        player.velocity.x = Math.cos(player.rotation) * (SPEED * joystick.thrustPower);
        player.velocity.y = Math.sin(player.rotation) * (SPEED * joystick.thrustPower);
    
    } else {
        player.velocity.x *= FRICTION;
        player.velocity.y *= FRICTION;
    }

    /*
    if (keys.up.pressed || joystick.thrusting) {
        player.velocity.x = Math.cos(player.rotation) * SPEED;
        player.velocity.y = Math.sin(player.rotation) * SPEED;
    } else {
        player.velocity.x *= FRICTION;
        player.velocity.y *= FRICTION;
    }
    */

    // For keyboard keys

    if (keys.right.pressed) player.rotation += ROTATIONAL_SPEED;
    else if (keys.left.pressed) player.rotation -= ROTATIONAL_SPEED;

    // Draw player's score
    drawScore()

    // Draw touch controls last so they stay on top
    drawControls()
}

// Game Over message to player
function gameOver() {
    gameIsOver = true;
    canRestart = false;
    setTimeout(() => {
        canRestart = true;
    }, 1000);

    reportEvent('game_over', { score: playerScore });

    c.save();

    // Semi-transparent dark overlay so text stands out
    c.fillStyle = 'rgba(0, 0, 0, 0.65)';
    c.fillRect(0, 0, canvas.width, canvas.height);

    // Main text
    c.font = '50px Courier, monospace';
    c.fillStyle = 'white';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);

    // Final score
    c.font = '24px Courier, monospace';
    c.fillText(`SCORE: ${playerScore}`, canvas.width / 2, canvas.height / 2 + 30);

    // Sub-message
    c.font = '15px Courier, monospace';
    c.fillStyle = 'white';
    c.fillText('Press Enter or Tap to Play Again', canvas.width / 2, canvas.height / 2 + 70);

    c.restore();
}

// Reset everything back to its starting state and begin a new run
function restartGame() {
    if (!gameIsOver || !canRestart) return;

    // Clear everything on screen
    asteroids.length = 0;
    projectiles.length = 0;
    planets.length = 0;
    availablePlanets = [...planetConfigs];

    // Reset score and difficulty
    playerScore = 0;
    asteroidSpeedMultiplier = 1;

    // Put the ship back in the center, pointing up
    player.position = { x: canvas.width / 2, y: canvas.height / 2 };
    player.velocity = { x: 0, y: 0 };
    player.rotation = -Math.PI / 2;

    gameIsOver = false;
    gameStarted = false;
    startGame();
}

// EVENT LISTENERS to capture key presses that move the player's space ship or shoot a projectile

window.addEventListener('keydown', (event) => {
    switch (event.code) {
    case 'ArrowUp':
        keys.up.pressed = true
        break
    case 'ArrowLeft':
        keys.left.pressed = true
        break
    case 'ArrowRight':
        keys.right.pressed = true
        break
    case 'Space':
        // Ignore auto-repeat from holding the key: one press = one shot
        if (!event.repeat) launchProjectile()
        break
    }
    })

function launchProjectile() {
    projectiles.push(new Projectile({
                position: {
                    x: player.position.x + Math.cos(player.rotation) * 30,
                    y: player.position.y + Math.sin(player.rotation) * 30,
                },
                velocity: {
                    x: Math.cos(player.rotation) * P_SPEED,
                    y: Math.sin(player.rotation) * P_SPEED,
                }
            }
        )
    )
}

window.addEventListener('keyup', (event) => {
    switch (event.code) {
    case 'ArrowUp':
        keys.up.pressed = false
        break
    case 'ArrowLeft':
        keys.left.pressed = false
        break
    case 'ArrowRight':
        keys.right.pressed = false
        break
    }
})

// Start (or restart after Game Over) with Enter
window.addEventListener('keydown', (event) => {
  if (event.code !== 'Enter') return;

  if (!gameStarted) {
    startGame();
  } else if (gameIsOver) {
    restartGame();
  }
});

// TOUCH EVENT LISTENERS

function updateJoystickAim() {
    const dx = joystick.stickX - joystick.baseX;
    const dy = joystick.stickY - joystick.baseY;
    const distance = Math.hypot(dx, dy);

    if (distance <= joystick.deadzone) {
        joystick.thrustPower = 0;
        joystick.targetRotation = null; // Keep current ship angle when centered
        return;
    }

    // Smoothly scale thrust from 0.0 at the deadzone edge to 1.0 at the outer ring
    const effectiveDistance = Math.min(distance - joystick.deadzone, joystick.outerRadius - joystick.deadzone);
    const maxEffectiveDistance = joystick.outerRadius - joystick.deadzone;
    joystick.thrustPower = effectiveDistance / maxEffectiveDistance;

    // Store the desired angle instead of snapping immediately
    joystick.targetRotation = Math.atan2(dy, dx);
}

/*
function updateJoystickAim() {
    const dx = joystick.stickX - joystick.baseX;
    const dy = joystick.stickY - joystick.baseY;
    const distance = Math.hypot(dx, dy);

  // Stop thrusting if thumb is inside the center deadzone
  if (distance < joystick.deadzone) {
    joystick.thrusting = false;
    return;
  }

  // Point the ship directly toward the 360-degree angle of the thumb
  player.rotation = Math.atan2(dy, dx);
  joystick.thrusting = true;
}
*/

canvas.addEventListener('pointerdown', (e) => {

    // 1. START SCREEN: Tap anywhere on the screen to start
    if (!gameStarted) {
        startGame();
    return; // Prevents that first tap from firing a shot or grabbing the joystick
    }

    // GAME OVER SCREEN: Tap anywhere to play again
    if (gameIsOver) {
        restartGame();
        return;
    }

    // 2. GAMEPLAY - LEFT HALF -> Fire Projectile
    if (e.clientX < canvas.width / 2) {
        fireButton.pressed = true;
        launchProjectile();
        setTimeout(() => {
            fireButton.pressed = false;
        }, 100);
    return;
    }

    // 3. GAMEPLAY - RIGHT HALF -> Activate 360-Degree Joystick
    if (e.clientX >= canvas.width / 2 && !joystick.active) {
        joystick.active = true;
        joystick.pointerId = e.pointerId;
        canvas.setPointerCapture(e.pointerId);

        joystick.baseX = e.clientX;
        joystick.baseY = e.clientY;
        joystick.stickX = e.clientX;
        joystick.stickY = e.clientY;
    }
});

canvas.addEventListener('pointermove', (e) => {
  if (!joystick.active || e.pointerId !== joystick.pointerId) return;

  const dx = e.clientX - joystick.baseX;
  const dy = e.clientY - joystick.baseY;
  const distance = Math.hypot(dx, dy);

  // Keep the inner thumb knob inside the outer ring
  if (distance > joystick.outerRadius) {
    const angle = Math.atan2(dy, dx);
    joystick.stickX = joystick.baseX + Math.cos(angle) * joystick.outerRadius;
    joystick.stickY = joystick.baseY + Math.sin(angle) * joystick.outerRadius;
  } else {
    joystick.stickX = e.clientX;
    joystick.stickY = e.clientY;
  }

  updateJoystickAim();
});

function resetJoystick(e) {
  if (e.pointerId !== joystick.pointerId) return;

  joystick.active = false;
  joystick.pointerId = null;
  joystick.thrustPower = 0;
  joystick.targetRotation = null;
  joystick.baseX = canvas.width - 100;
  joystick.baseY = canvas.height - 100;
  joystick.stickX = joystick.baseX;
  joystick.stickY = joystick.baseY;
}

canvas.addEventListener('pointerup', resetJoystick);
canvas.addEventListener('pointercancel', resetJoystick);