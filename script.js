import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import * as dat from 'lil-gui'
import particle from './2.png'

/**
 * Base
 */
// Debug
const gui = new dat.GUI()

// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Textures
 */
const textureLoader = new THREE.TextureLoader()

// Load particle texture safely (with fallback)
let particleTexture
particleTexture = textureLoader.load(particle)

/**
 * Planet 
 */
const planet_geometry = new THREE.SphereGeometry(1, 32, 32)
const planet_material = new THREE.MeshStandardMaterial({ color: 0x3399ff })
const planet = new THREE.Mesh(planet_geometry, planet_material)
scene.add(planet)

// Lights
const ambient_light = new THREE.AmbientLight(0xffffff, 0.5)
const point_light = new THREE.PointLight(0xffffff, 2)
point_light.position.set(5, 3, 5)
scene.add(ambient_light, point_light)

/**
 * Ring particles
 */
const particles_count = 5000
const positions = new Float32Array(particles_count * 3)
const colors = new Float32Array(particles_count * 3)
const speeds = new Float32Array(particles_count) 
const radii = new Float32Array(particles_count)
const angles = new Float32Array(particles_count)

const inner_radius = 2.5
const outer_radius = 5.0

for (let i = 0; i < particles_count; i++) {
    const i3 = i * 3

    const radius = inner_radius + Math.random() * (outer_radius - inner_radius)
    const angle = Math.random() * Math.PI * 2
    const yOffset = (Math.random() - 0.5) * 0.15 

    positions[i3 + 0] = Math.cos(angle) * radius
    positions[i3 + 1] = yOffset
    positions[i3 + 2] = Math.sin(angle) * radius

    colors[i3 + 0] = 1.0 
    colors[i3 + 1] = 0.8
    colors[i3 + 2] = 0.3

    radii[i] = radius
    angles[i] = angle
    speeds[i] = 0.2 + Math.random() * 0.4 
}

const particles_geometry = new THREE.BufferGeometry()
particles_geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
particles_geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

const particles_material = new THREE.PointsMaterial({
    size: 0.12,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    alphaMap: particleTexture
})

const ring = new THREE.Points(particles_geometry, particles_material)
scene.add(ring)

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.set(0, 4, 10)
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas
})
renderer.setClearColor(0x000010)
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Animate
 */
const clock = new THREE.Clock()

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()
    const posAttr = particles_geometry.attributes.position

    // Particles orbit
    for (let i = 0; i < particles_count; i++) {
        const i3 = i * 3
        const radius = radii[i]
        const angle = angles[i] + elapsedTime * speeds[i] * 0.5

        posAttr.array[i3 + 0] = Math.cos(angle) * radius
        posAttr.array[i3 + 2] = Math.sin(angle) * radius
    }
    posAttr.needsUpdate = true

    // Update controls
    controls.update()

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()
