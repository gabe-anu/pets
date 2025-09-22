import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import gsap from 'gsap';

// Create audio element
const audio = new Audio('./Shiba Yip.mp3'); 
audio.volume = 0.5; // Set volume to 50%

// Array of background colors to cycle through
const backgroundColors = [
    0x9ee1f1ff, // Light blue
    0xe7bcff, // Light pink
    0xbaffc9, // Light green
    0xff9ae1ff, // Light purple
    0xffd1d3ff, // Light red
    0xffffff,
];
let currentColorIndex = 0;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);


const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(1, 1, 1);
scene.add(directionalLight);

const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('canvas') });
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; 

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(new THREE.Color(0xffffff)); 

const loader = new GLTFLoader();

let shiba;
loader.load(
    './shiba.glb',
    function (gltf) {
        shiba = gltf.scene;
        scene.add(shiba);
        console.log('Shiba model loaded successfully!', shiba);
        
        
        shiba.position.set(0, 0, 0);
        shiba.scale.set(1, 1, 1);
    },
    function (progress) {
        console.log('Loading progress:', (progress.loaded / progress.total * 100) + '%');
    },
    function (error) {
        console.error('Error loading Shiba model:', error);
        console.log('Make sure shiba.glb is in the public folder');
    }
);

camera.position.z = 5;

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

function onDocumentMouseDown(event) {
    event.preventDefault();

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = - (event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObjects(scene.children, true);

    if (intersects.length > 0) {
        // Play audio
        audio.currentTime = 0; 
        audio.play().catch(e => console.log('Audio play failed:', e));
        
        // Change background color
        currentColorIndex = (currentColorIndex + 1) % backgroundColors.length;
        const newColor = backgroundColors[currentColorIndex];
        renderer.setClearColor(new THREE.Color(newColor));
        
        // Animate background color change with GSAP
        gsap.to(document.body.style, {
            backgroundColor: `#${newColor.toString(16).padStart(6, '0')}`,
            duration: 0.5,
            ease: "power2.out"
        });
        
        // Animate jump
        const jumpHeight = 1.5;
        const jumpDuration = 0.4;
        gsap.to(shiba.position, { y: jumpHeight, duration: jumpDuration, yoyo: true, repeat: 1, ease: "power1.inOut" });
    }
}

document.addEventListener('mousedown', onDocumentMouseDown, false);

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

animate();