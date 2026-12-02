import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const container = document.getElementById('blender-canvas-container');
const fileLabel = document.getElementById('blender-file-label');
const counterLabel = document.getElementById('blender-slide-counter');
const titleLabel = document.getElementById('blender-model-title');
const descLabel = document.getElementById('blender-model-desc');
const pills = Array.from(document.querySelectorAll('.win-pill'));

// Define your 3 Blender models here
const blenderSlides = [
  {
    file: 'celana bagus.glb',
    fileName: 'Celana_Bagus.glb',
    title: 'Celana Bagus',
    desc: 'Modeled by Rido.',
    fallbackColor: 0x1e6b8c
  },
  {
    file: 'celana bagus.glb',
    fileName: 'Celana_Bagus.glb',
    title: 'Celana Ecoprint',
    desc: 'Modeled by Rido.',
    fallbackColor: 0x2e6f56
  },
  {
    file: 'untitled.glb',
    fileName: 'anuanrido.glb',
    title: '03. Final Ecoprint Texture',
    desc: 'Completed natural tannin pigments & fabric finish.',
    fallbackColor: 0x46698c
  }
];

let currentModelIndex = 0;
let activeObject = null;

// 1. Scene, Camera & Renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  40,
  (container.clientWidth || 660) / (container.clientHeight || 390),
  0.1,
  100
);
camera.position.set(0, 1.1, 3.2);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(container.clientWidth || 660, container.clientHeight || 390);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
container.appendChild(renderer.domElement);

// 2. Lighting
const hemiLight = new THREE.HemisphereLight(0xffffff, 0x8fb3c4, 1.4);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfffdf8, 1.8);
dirLight.position.set(3, 5, 4);
scene.add(dirLight);

// 3. Orbit Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.3;

const loader = new GLTFLoader();

function loadBlenderSlide(index) {
  currentModelIndex = (index + blenderSlides.length) % blenderSlides.length;
  const slide = blenderSlides[currentModelIndex];

  // Update window header & footer UI
  fileLabel.textContent = slide.fileName;
  counterLabel.textContent = `Model ${currentModelIndex + 1} / ${blenderSlides.length}`;
  titleLabel.textContent = slide.title;
  descLabel.textContent = slide.desc;
  pills.forEach((pill, i) => pill.classList.toggle('active', i === currentModelIndex));

  // Clear previous model from scene
  if (activeObject) {
    scene.remove(activeObject);
    activeObject = null;
  }

  loader.load(
    slide.file,
    (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      model.position.sub(center);
      activeObject = model;
      scene.add(activeObject);
    },
    undefined,
    () => {
      // Distinct placeholder shapes per slide until your 3 .glb files are added
      let geo;
      if (currentModelIndex === 0) geo = new THREE.CylinderGeometry(0.65, 0.75, 1.15, 20);
      else if (currentModelIndex === 1) geo = new THREE.TorusKnotGeometry(0.55, 0.18, 80, 12);
      else geo = new THREE.IcosahedronGeometry(0.8, 1);

      const mat = new THREE.MeshStandardMaterial({
        color: slide.fallbackColor,
        roughness: 0.5,
        wireframe: true
      });
      activeObject = new THREE.Mesh(geo, mat);
      scene.add(activeObject);
    }
  );
}

// Wire up internal window slide buttons
document.getElementById('prev-model-btn').addEventListener('click', () => {
  loadBlenderSlide(currentModelIndex - 1);
});

document.getElementById('next-model-btn').addEventListener('click', () => {
  loadBlenderSlide(currentModelIndex + 1);
});

pills.forEach((pill) => {
  pill.addEventListener('click', () => {
    loadBlenderSlide(Number(pill.dataset.modelIndex));
  });
});

// Load initial model (Model 1)
loadBlenderSlide(0);

// Handle window resize when split view opens
window.addEventListener('resize', () => {
  const width = container.clientWidth;
  const height = container.clientHeight;
  if (width > 0 && height > 0) {
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }
});

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();