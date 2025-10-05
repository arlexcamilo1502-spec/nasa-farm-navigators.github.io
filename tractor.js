// tractor.js — motor 3D + sincronización con mapa 2D + telemetría
let scene, camera, renderer, tractor, controls;
let keys = {};
let fuel = 100;
let telemetry = []; // buffer telemetría

function init3D() {
  const container = document.getElementById("threeContainer");
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xaee1f9);

  camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 6, 15);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  controls = new THREE.OrbitControls(camera, renderer.domElement);

  scene.add(new THREE.AmbientLight(0x404040, 1.5));
  const light = new THREE.DirectionalLight(0xffffff, 1);
  light.position.set(10, 20, 10);
  scene.add(light);

  // suelo (fallback si textura falta)
  const loaderTex = new THREE.TextureLoader();
  loaderTex.load('assets/soil-texture.png',
    (tex) => {
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(40, 40);
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(500,500), new THREE.MeshStandardMaterial({ map: tex }));
      ground.rotation.x = -Math.PI/2;
      ground.receiveShadow = true;
      scene.add(ground);
    },
    undefined,
    () => {
      // fallback procedural
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(500,500), new THREE.MeshStandardMaterial({ color: 0x2b6b35 }));
      ground.rotation.x = -Math.PI/2;
      scene.add(ground);
    }
  );

  // cargar tractor (GLB) con fallback
  const loader = new THREE.GLTFLoader();
  loader.load('assets/tractor.glb',
    (gltf) => {
      tractor = gltf.scene;
      tractor.scale.set(2.2,2.2,2.2);
      tractor.position.set(0,0,0);
      tractor.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }});
      scene.add(tractor);
    },
    undefined,
    (err) => {
      console.warn('tractor.glb no cargó, usando placeholder', err);
      tractor = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(3,1.2,5), new THREE.MeshStandardMaterial({ color:0xc0392b }));
      body.position.y = 0.7;
      tractor.add(body);
      const wheelGeom = new THREE.CylinderGeometry(0.6,0.6,0.8,12);
      const wheelMat = new THREE.MeshStandardMaterial({ color:0x111111 });
      for (let i=0;i<4;i++){
        const w = new THREE.Mesh(wheelGeom, wheelMat);
        w.rotation.z = Math.PI/2;
        w.position.set(i<2? -1.2:1.2, 0.3, i%2? -1.8:1.8);
        tractor.add(w);
      }
      scene.add(tractor);
    }
  );

  animate3D();
}

function animate3D() {
  requestAnimationFrame(animate3D);
  if (tractor) {
    // movement update
    handleKeys3D();
    // send position to map sync if defined
    if (window.updateTractorOnMap) window.updateTractorOnMap(tractor.position.x, tractor.position.z);
    // store telemetry at intervals
    addTelemetryIfNeeded();
  }
  renderer.render(scene, camera);
}

function handleKeys3D() {
  const speed = 0.25;
  if (fuel <= 0) return;
  if (keys['w']) tractor.position.z -= speed, fuel -= 0.02;
  if (keys['s']) tractor.position.z += speed, fuel -= 0.02;
  if (keys['a']) tractor.position.x -= speed, fuel -= 0.02;
  if (keys['d']) tractor.position.x += speed, fuel -= 0.02;
  // update UI
  document.getElementById('speed').textContent = Math.min(50, Math.abs((keys['w']||keys['s']?1:0)*20)).toFixed(1);
  document.getElementById('fuel').textContent = fuel.toFixed(1);
}

let lastTele = 0;
function addTelemetryIfNeeded() {
  const now = Date.now();
  if (now - lastTele < 1200) return;
  lastTele = now;
  if (!tractor) return;
  const pos = { x: tractor.position.x, z: tractor.position.z };
  const rec = { ts: new Date().toISOString(), pos, fuel: +fuel.toFixed(2) };
  telemetry.push(rec);
  if (telemetry.length > 2000) telemetry.shift();
  // opcional mostrar tail
  const tail = telemetry.slice(-6).map(t => `${t.ts} | x:${t.pos.x.toFixed(2)} z:${t.pos.z.toFixed(2)} f:${t.fuel}`).join('\n');
  const el = document.getElementById('telemetry');
  if (el) el.textContent = tail;
}

document.addEventListener('keydown', e => keys[e.key.toLowerCase()] = true);
document.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

window.init3D = init3D;
window.getTelemetry = () => telemetry;
