import * as THREE from 'three';

const canvas = document.createElement('canvas');
canvas.id = 'three-bg-canvas';
canvas.style.position = 'fixed';
canvas.style.inset = '0';
canvas.style.width = '100%';
canvas.style.height = '100%';
canvas.style.pointerEvents = 'none';
canvas.style.zIndex = '0';
canvas.style.opacity = '0.35';
document.body.prepend(canvas);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 8;

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Soft floating leaf/dew shapes in river-blue and foliage-green
const group = new THREE.Group();
const leafGeo = new THREE.OctahedronGeometry(0.14, 0);
const colors = [0x1e6b8c, 0x2e6f56, 0x6ba4bc, 0x5f967f];

for (let i = 0; i < 36; i++) {
  const mat = new THREE.MeshBasicMaterial({
    color: colors[i % colors.length],
    transparent: true,
    opacity: 0.45
  });
  const mesh = new THREE.Mesh(leafGeo, mat);
  mesh.position.set(
    (Math.random() - 0.5) * 12,
    (Math.random() - 0.5) * 8,
    (Math.random() - 0.5) * 4
  );
  mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
  mesh.userData = {
    speedY: 0.002 + Math.random() * 0.003,
    rotSpeed: 0.005 + Math.random() * 0.01
  };
  group.add(mesh);
}
scene.add(group);

let scrollProgress = 0;
window.addEventListener('scroll', () => {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);

  group.children.forEach((mesh) => {
    mesh.position.y += mesh.userData.speedY;
    mesh.rotation.x += mesh.userData.rotSpeed;
    mesh.rotation.y += mesh.userData.rotSpeed * 0.7;

    if (mesh.position.y > 4.5) {
      mesh.position.y = -4.5;
    }
  });

  // Gentle camera tilt tied to manual scroll position
  camera.position.y = -scrollProgress * 2.2;
  group.rotation.y = scrollProgress * 0.6;

  renderer.render(scene, camera);
}
animate();