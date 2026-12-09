// Define the planets

const planetConfigs = [
    {
        name: 'Netpune',
        radius: 60,
        imageSrc: './images/neptune.png',
        speed: 0.6
    },
    {
        name: 'Venus',
        radius: 90,
        imageSrc: './images/venus.png',
        speed: 0.3
    },
    {
        name: 'Mercury',
        radius: 45,
        imageSrc: './images/mercury.png',
        speed: 0.5
    }
]

// PLANET class

class Planet {
    constructor({ position, velocity, radius, imageSrc }) {
        this.position = position
        this.velocity = velocity
        this.radius = radius

        this.image = new Image()
        this.image.src = imageSrc
    }

    draw() {
        if (this.image.complete && this.image.naturalWidth > 0) {
            c.drawImage(
                this.image,
                this.position.x - this.radius,
                this.position.y - this.radius,
                this.radius * 2,
                this.radius * 2
            )
        }
    }

    update() {
        this.position.x += this.velocity.x
        this.position.y += this.velocity.y
        this.draw()
    }
}

// Randomly spawn the planets

const planets = []

// Create a shallow copy of planetConfigs to draw from
let availablePlanets = [...planetConfigs]

function spawnNextPlanet() {
    // Stop if all 3 planets have already been spawned
    // (Or refill with `availablePlanets = [...planetConfigs]` if you want them to cycle again later)
    if (availablePlanets.length === 0) return

    // 1. Pick a random planet blueprint and remove it from the available pool
    const randomIndex = Math.floor(Math.random() * availablePlanets.length)
    const config = availablePlanets.splice(randomIndex, 1)[0]

    // 2. Pick a random off-screen spawn edge (same style as asteroids)
    const index = Math.floor(Math.random() * 4)
    let x, y
    let vx = 0, vy = 0

    switch (index) {
        case 0: // Left side
            x = 0 - config.radius
            y = Math.random() * canvas.height
            vx = config.speed
            break
        case 1: // Bottom side
            x = Math.random() * canvas.width
            y = canvas.height + config.radius
            vy = -config.speed
            break
        case 2: // Right side
            x = canvas.width + config.radius
            y = Math.random() * canvas.height
            vx = -config.speed
            break
        case 3: // Top side
            x = Math.random() * canvas.width
            y = 0 - config.radius
            vy = config.speed
            break
    }

    // 3. Spawn the planet
    planets.push(
        new Planet({
            position: { x, y },
            velocity: { x: vx, y: vy },
            radius: config.radius,
            imageSrc: config.imageSrc
        })
    )
}