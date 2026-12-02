import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const container = document.getElementById('blender-canvas-container');
const photoView = document.getElementById('blender-photo-view');
const threeHint = document.getElementById('blender-3d-hint');
const fileLabel = document.getElementById('blender-file-label');
const counterLabel = document.getElementById('blender-slide-counter');
const titleLabel = document.getElementById('blender-model-title');
const descLabel = document.getElementById('blender-model-desc');
const pills = Array.from(document.querySelectorAll('.win-pill'));

// Check exact filenames in your folder!
const blenderSlides = [
  {
    type: 'photo',
    src: 'modelrido.jpeg',
    fileName: 'modelrido.jpeg',
    badge: 'Photo 1 / 3',
    title: 'Foto Pratinjau',
    desc: 'Foto pratinjau model 3d celana ecoprint.'
  },
  {
    type: '3d',
    file: 'celana bagus.glb',
    fileName: 'celana_keren.glb',
    badge: 'Model 2 / 3',
    title: 'Celana Ecoprint',
    desc: 'Modeled by Rido.',
    fallbackColor: 0x2e6f56
  },
  {
    type: '3d',
    file: 'Untitled.glb',
    fileName: 'InteractiveModel.glb',
    badge: 'Model 3 / 3',
    title: '3D Model Interaktif',
    desc: 'Modeled by Rido. Modelnya bisa dirotasi dan dizoom.',
    fallbackColor: 0x46698c
  }
];

let currentModelIndex = 0;
let activeObject = null;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  40,
  (container.clientWidth || 660) / (container.clientHeight || 390),
  0.1,
  1000
);
camera.position.set(0, 1.1, 3.2);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(container.clientWidth || 660, container.clientHeight || 390);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);
renderer.domElement.id = 'blender-3d-canvas';

const hemiLight = new THREE.HemisphereLight(0xffffff, 0x8fb3c4, 1.8);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfffdf8, 2.2);
dirLight.position.set(3, 5, 4);
scene.add(dirLight);

const backLight = new THREE.DirectionalLight(0xd8eef8, 1.0);
backLight.position.set(-3, 2, -4);
scene.add(backLight);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.3;

const loader = new GLTFLoader();

function fitCameraToObject(object) {
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());

  // Center the model at (0, 0, 0)
  object.position.sub(center);

  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  // Normalize largest dimension to ~1.6 units so any scale is clearly visible
  const scaleFactor = 1.6 / maxDim;
  object.scale.setScalar(scaleFactor);

  // Re-center after scaling
  const scaledBox = new THREE.Box3().setFromObject(object);
  const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
  object.position.sub(scaledCenter);

  camera.position.set(0, 0.35, 3.2);
  controls.target.set(0, 0, 0);
  controls.update();
}

function loadBlenderSlide(index) {
  currentModelIndex = (index + blenderSlides.length) % blenderSlides.length;
  const slide = blenderSlides[currentModelIndex];

  fileLabel.textContent = slide.fileName;
  counterLabel.textContent = slide.badge;
  titleLabel.textContent = slide.title;
  descLabel.textContent = slide.desc;
  pills.forEach((pill, i) => pill.classList.toggle('active', i === currentModelIndex));

if (slide.type === 'photo') {
  if (photoView) {
    photoView.src = slide.src;
    photoView.classList.remove('is-hidden');
  }
  renderer.domElement.classList.add('is-hidden');
  if (threeHint) threeHint.classList.add('is-hidden');
  return;
}

if (photoView) photoView.classList.add('is-hidden');
renderer.domElement.classList.remove('is-hidden');
if (threeHint) threeHint.classList.remove('is-hidden');

  // Make sure renderer size matches container when switching back from photo
  const w = container.clientWidth || 660;
  const h = container.clientHeight || 390;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);

  if (activeObject) {
    scene.remove(activeObject);
    activeObject = null;
  }

  loader.load(
    encodeURI(slide.file),
    (gltf) => {
      activeObject = gltf.scene;
      fitCameraToObject(activeObject);
      scene.add(activeObject);
    },
    undefined,
    (err) => {
      console.warn(`Could not load "${slide.file}". Check filename and path.`, err);
      const geo = new THREE.CylinderGeometry(0.65, 0.75, 1.15, 20);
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

loadBlenderSlide(0);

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
  if (!renderer.domElement.classList.contains('is-hidden')) {
    controls.update();
    renderer.render(scene, camera);
  }
}
animate();