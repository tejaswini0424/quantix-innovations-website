import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const stage = document.querySelector('[data-quantix-globe]');
const canvas = stage?.querySelector('canvas');

const wordmark = stage?.querySelector('.quantix-globe-wordmark');
const heroDescription = document.querySelector('.quantix-hero-copy p');
const firstHeroAction = document.querySelector('.quantix-hero-copy a');

if (stage && wordmark && heroDescription && firstHeroAction) {
  function positionWordmark() {
    const stageTop = stage.getBoundingClientRect().top;
    const textBottom = heroDescription.getBoundingClientRect().bottom;
    const halfMarkHeight = wordmark.offsetHeight / 2;
    const minTop = textBottom - stageTop + halfMarkHeight + 18;
    const maxTop = firstHeroAction.getBoundingClientRect().top - stageTop - halfMarkHeight - 17;
    stage.style.setProperty('--quantix-wordmark-min-top', `${minTop}px`);
    stage.style.setProperty('--quantix-wordmark-max-top', `${maxTop}px`);
  }

  const wordmarkLayout = new ResizeObserver(positionWordmark);
  wordmarkLayout.observe(stage);
  wordmarkLayout.observe(heroDescription);
  wordmarkLayout.observe(wordmark);
  wordmarkLayout.observe(firstHeroAction);
  positionWordmark();
}

if (stage && canvas) {
  initializeGlobe(stage, canvas);
}

function initializeGlobe(container, renderCanvas) {
  const isSmallScreen = window.matchMedia('(max-width: 639px)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({
    canvas: renderCanvas,
    alpha: true,
    antialias: !isSmallScreen,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmallScreen ? 1.25 : 1.7));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const scene = new THREE.Scene();
  const world = new THREE.Group();
  scene.add(world);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
  const cameraBaseY = 0.88;
  camera.position.set(0, cameraBaseY, 4.8);

  scene.add(new THREE.AmbientLight(0x7899ff, 1.15));

  const keyLight = new THREE.PointLight(0x55caff, 3.8, 9);
  keyLight.position.set(-2.2, 2.4, 3.8);
  scene.add(keyLight);

  const violetLight = new THREE.PointLight(0x8c4cff, 3.2, 8);
  violetLight.position.set(2.5, -0.5, 2.6);
  scene.add(violetLight);

  const rimLight = new THREE.PointLight(0x9deaff, 1.8, 7);
  rimLight.position.set(0, 1.5, -2.6);
  scene.add(rimLight);

  const glow = createAtmosphericGlow();
  glow.position.set(0, 0, -0.65);
  world.add(glow);

  const stars = createStarfield(isSmallScreen ? 150 : 300);
  scene.add(stars);

  const earthRadius = 1.04;
  const earth = new THREE.Group();
  world.add(earth);

  const ocean = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius, 64, 48),
    new THREE.MeshPhongMaterial({
      color: 0x071832,
      emissive: 0x071c46,
      emissiveIntensity: 0.72,
      specular: 0x4caeff,
      shininess: 54
    })
  );
  earth.add(ocean);

  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.075, 48, 36),
    new THREE.MeshBasicMaterial({
      color: 0x287eff,
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  earth.add(atmosphere);

  addLatitudeLongitudeGrid(earth, earthRadius * 1.006);
  earth.add(createGlobeParticles(earthRadius * 1.012, isSmallScreen ? 42000 : 96000, isSmallScreen));

  const logo = createQuantixLogo();
  const logoBaseY = -0.78;
  logo.position.set(0, logoBaseY, 0.08);
  logo.scale.setScalar(0.55);
  world.add(logo);

  const orbits = [
    createOrbit(1.38, 0.58, [0.82, 0.22, -0.16], 0x30d5ff, 0.12, 0.25),
    createOrbit(1.46, 0.82, [1.32, -0.42, 0.58], 0x9a55ff, -0.085, 2.4),
    createOrbit(1.3, 0.5, [0.28, 1.05, 0.92], 0x3f8dff, 0.16, 4.1)
  ];
  orbits.forEach((orbit) => world.add(orbit.rig));

  const platform = createHolographicPlatform();
  world.add(platform.group);

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.12, 0.24, 24),
    new THREE.MeshBasicMaterial({
      color: 0x3daeff,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    })
  );
  beam.position.y = -0.95;
  world.add(beam);

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  window.addEventListener('pointermove', (event) => {
    const bounds = container.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    ) {
      pointer.targetX = 0;
      pointer.targetY = 0;
      return;
    }

    pointer.targetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    pointer.targetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
  }, { passive: true });

  function resize() {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const narrowLayout = width < 1024;
    const viewHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const globeDiameterAtUnitScale = 2 * earthRadius * height / viewHeight;
    const narrowScale = THREE.MathUtils.clamp(width * 0.86 / globeDiameterAtUnitScale, 0.9, 1.65);
    world.scale.setScalar(narrowLayout ? narrowScale : 1.22);
    world.position.set(
      narrowLayout ? 0 : Math.min(1.15, Math.max(0.65, (width / height) * 0.66)),
      narrowLayout ? -0.18 : -0.08,
      0
    );
  }

  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  if (reducedMotion) {
    renderer.render(scene, camera);
    return;
  }

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (document.hidden) return;

    const delta = Math.min(clock.getDelta(), 0.04);
    const elapsed = clock.elapsedTime;
    pointer.x += (pointer.targetX - pointer.x) * 0.025;
    pointer.y += (pointer.targetY - pointer.y) * 0.025;

    earth.rotation.y += delta * 0.105;
    earth.rotation.x += (pointer.y * 0.07 - earth.rotation.x) * 0.02;
    earth.rotation.z += (pointer.x * 0.025 - earth.rotation.z) * 0.02;

    logo.position.y = logoBaseY + Math.sin(elapsed * 0.85) * 0.018;
    logo.rotation.y = Math.sin(elapsed * 0.28) * 0.08;
    logo.rotation.z = Math.sin(elapsed * 0.44) * 0.01;

    orbits.forEach((orbit) => {
      orbit.phase += delta * orbit.speed;
      orbit.rig.rotation.y += delta * orbit.speed * 0.34;
      orbit.rig.rotation.z += delta * orbit.speed * 0.12;
      orbit.satellites.forEach((satellite, index) => {
        const angle = orbit.phase + index * Math.PI;
        satellite.position.set(
          orbit.radiusX * Math.cos(angle),
          orbit.radiusY * Math.sin(angle),
          0
        );
      });
    });

    platform.rings.forEach((ring) => {
      ring.group.rotation.y += delta * ring.speed;
      ring.mesh.material.opacity = ring.baseOpacity + Math.sin(elapsed * ring.pulse) * 0.04;
    });

    stars.rotation.y += delta * 0.003;
    camera.position.x += (pointer.x * 0.12 - camera.position.x) * 0.015;
    camera.position.y += (cameraBaseY - pointer.y * 0.08 - camera.position.y) * 0.015;
    camera.lookAt(0, -0.12, 0);
    renderer.render(scene, camera);
  }

  animate();
}

function createAtmosphericGlow() {
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 256;
  glowCanvas.height = 256;
  const context = glowCanvas.getContext('2d');
  const gradient = context.createRadialGradient(128, 128, 8, 128, 128, 128);
  gradient.addColorStop(0, 'rgba(24, 110, 255, 0.46)');
  gradient.addColorStop(0.42, 'rgba(63, 66, 255, 0.2)');
  gradient.addColorStop(1, 'rgba(30, 80, 255, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(glowCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0.82
  }));
  sprite.scale.set(3.55, 3.55, 1);
  return sprite;
}

function createStarfield(count) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const colorOptions = [
    new THREE.Color(0x8ddcff),
    new THREE.Color(0x9472ff),
    new THREE.Color(0xe4f7ff)
  ];

  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = randomBetween(-2.6, 2.6);
    positions[i * 3 + 1] = randomBetween(-2.1, 2.1);
    positions[i * 3 + 2] = randomBetween(-3.8, -1.8);
    const color = colorOptions[Math.floor(Math.random() * colorOptions.length)];
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size: 0.022,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
}

function createGlobeParticles(radius, candidateCount, isSmallScreen) {
  const continents = [
    [[-168, 68], [-150, 61], [-140, 58], [-130, 53], [-124, 48], [-123, 42], [-117, 32], [-109, 29], [-105, 24], [-97, 19], [-90, 18], [-84, 22], [-81, 25], [-80, 32], [-74, 40], [-66, 45], [-59, 50], [-63, 57], [-74, 61], [-82, 69], [-100, 74], [-125, 73], [-148, 71]],
    [[-81, 12], [-70, 10], [-61, 7], [-50, 2], [-44, -4], [-39, -13], [-48, -23], [-53, -35], [-66, -55], [-73, -48], [-75, -30], [-79, -8]],
    [[-10, 36], [-10, 55], [0, 60], [15, 70], [42, 72], [60, 68], [80, 75], [110, 72], [135, 58], [145, 48], [140, 42], [125, 38], [120, 30], [110, 20], [100, 15], [90, 20], [80, 8], [75, 10], [68, 24], [60, 26], [50, 32], [44, 35], [35, 34], [28, 42], [18, 40], [10, 37]],
    [[-17, 36], [0, 37], [16, 32], [32, 30], [42, 12], [50, 10], [44, -12], [34, -35], [18, -35], [7, -30], [-5, -5], [-17, 15]],
    [[112, -11], [130, -11], [153, -25], [146, -40], [128, -43], [115, -33]],
    [[-53, 59], [-43, 61], [-20, 72], [-25, 82], [-43, 84], [-58, 76]],
    [[45, -13], [50, -16], [49, -25], [44, -25]]
  ];

  const landPositions = [];
  const landColors = [];
  const oceanPositions = [];
  const oceanColors = [];
  const glowPositions = [];
  const landPalette = [
    new THREE.Color(0x16d9ff),
    new THREE.Color(0x3569ff),
    new THREE.Color(0x7650ff),
    new THREE.Color(0xb136ff)
  ];
  const oceanPalette = [
    new THREE.Color(0x087dff),
    new THREE.Color(0x08b8ff),
    new THREE.Color(0x443fff)
  ];

  for (let i = 0; i < candidateCount; i += 1) {
    const latitude = Math.asin(randomBetween(-1, 1)) * (180 / Math.PI);
    const longitude = randomBetween(-180, 180);
    const isLand = continents.some((polygon) => isInsidePolygon(longitude, latitude, polygon));
    if (!isLand && Math.random() > 0.58) continue;

    const latitudeRadians = latitude * (Math.PI / 180);
    const longitudeRadians = longitude * (Math.PI / 180);
    const cosLatitude = Math.cos(latitudeRadians);
    const point = [
      radius * cosLatitude * Math.sin(longitudeRadians),
      radius * Math.sin(latitudeRadians),
      radius * cosLatitude * Math.cos(longitudeRadians)
    ];

    if (isLand) {
      landPositions.push(...point);
      const colorIndex = Math.floor(Math.random() * landPalette.length);
      const color = landPalette[colorIndex].clone().lerp(landPalette[(colorIndex + 1) % landPalette.length], Math.random() * 0.55);
      const brightness = randomBetween(0.58, 0.95);
      landColors.push(color.r * brightness, color.g * brightness, color.b * brightness);

      if (Math.random() > 0.975) {
        glowPositions.push(...point);
      }
    } else {
      oceanPositions.push(...point);
      const colorIndex = Math.floor(Math.random() * oceanPalette.length);
      const color = oceanPalette[colorIndex].clone().lerp(oceanPalette[(colorIndex + 1) % oceanPalette.length], Math.random() * 0.4);
      const brightness = randomBetween(0.45, 0.78);
      oceanColors.push(color.r * brightness, color.g * brightness, color.b * brightness);
    }
  }

  const particleCloud = new THREE.Group();
  particleCloud.add(createPointCloud(oceanPositions, oceanColors, isSmallScreen ? 0.007 : 0.0065, 0.58));
  particleCloud.add(createPointCloud(landPositions, landColors, isSmallScreen ? 0.01 : 0.0095, 0.95));

  const highlightGeometry = new THREE.BufferGeometry();
  highlightGeometry.setAttribute('position', new THREE.Float32BufferAttribute(glowPositions, 3));
  const highlights = new THREE.Points(
    highlightGeometry,
    new THREE.PointsMaterial({
      color: 0x8beaff,
      size: isSmallScreen ? 0.014 : 0.012,
      transparent: true,
      opacity: 0.38,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    })
  );
  particleCloud.add(highlights);
  return particleCloud;
}

function createPointCloud(positions, colors, size, opacity) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size,
      vertexColors: true,
      transparent: true,
      opacity,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    })
  );
}

function addLatitudeLongitudeGrid(parent, radius) {
  const material = new THREE.LineBasicMaterial({
    color: 0x258cff,
    transparent: true,
    opacity: 0.11,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });

  for (let latitude = -75; latitude <= 75; latitude += 15) {
    const points = [];
    const lat = latitude * (Math.PI / 180);
    for (let longitude = 0; longitude <= 360; longitude += 4) {
      const lon = longitude * (Math.PI / 180);
      points.push(new THREE.Vector3(
        radius * Math.cos(lat) * Math.sin(lon),
        radius * Math.sin(lat),
        radius * Math.cos(lat) * Math.cos(lon)
      ));
    }
    parent.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), material));
  }

  for (let longitude = 0; longitude < 180; longitude += 20) {
    const points = [];
    const lon = longitude * (Math.PI / 180);
    for (let latitude = -88; latitude <= 88; latitude += 3) {
      const lat = latitude * (Math.PI / 180);
      points.push(new THREE.Vector3(
        radius * Math.cos(lat) * Math.sin(lon),
        radius * Math.sin(lat),
        radius * Math.cos(lat) * Math.cos(lon)
      ));
    }
    parent.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), material));
  }
}

function createQuantixLogo() {
  const logo = new THREE.Group();
  const ringGeometry = new THREE.TorusGeometry(0.34, 0.078, 24, 120);
  const colors = [];
  const purple = new THREE.Color(0x8f42ff);
  const cyan = new THREE.Color(0x35dfff);
  const positions = ringGeometry.getAttribute('position');

  for (let i = 0; i < positions.count; i += 1) {
    const angle = (Math.atan2(positions.getY(i), positions.getX(i)) + Math.PI) / (Math.PI * 2);
    const color = purple.clone().lerp(cyan, angle);
    colors.push(color.r, color.g, color.b);
  }
  ringGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

  const metallicMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.58,
    roughness: 0.19,
    emissive: 0x3a168d,
    emissiveIntensity: 0.82,
    toneMapped: false
  });
  const ring = new THREE.Mesh(ringGeometry, metallicMaterial);
  metallicMaterial.depthTest = false;
  metallicMaterial.depthWrite = false;
  ring.renderOrder = 20;
  logo.add(ring);

  const edgeGlow = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.105, 12, 120),
    new THREE.MeshBasicMaterial({
      color: 0x7d63ff,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    })
  );
  edgeGlow.material.depthTest = false;
  edgeGlow.renderOrder = 20;
  logo.add(edgeGlow);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.074, 0.074, 0.5, 24),
    new THREE.MeshStandardMaterial({
      color: 0x64dfff,
      metalness: 0.78,
      roughness: 0.2,
      emissive: 0x3b36c8,
      emissiveIntensity: 0.78,
      toneMapped: false
    })
  );
  stem.material.depthTest = false;
  stem.material.depthWrite = false;
  stem.renderOrder = 21;
  stem.position.set(0.25, -0.25, 0.025);
  stem.rotation.z = Math.PI * 0.75;
  logo.add(stem);

  return logo;
}

function createOrbit(radiusX, radiusY, rotation, color, speed, phase) {
  const rig = new THREE.Group();
  rig.rotation.set(rotation[0], rotation[1], rotation[2]);

  const orbitCurve = new THREE.EllipseCurve(0, 0, radiusX, radiusY, 0, Math.PI * 2, false, 0);
  const orbitPoints = orbitCurve.getPoints(240).map((point) => new THREE.Vector3(point.x, point.y, 0));
  const path = new THREE.CatmullRomCurve3(orbitPoints, true);

  rig.add(new THREE.Mesh(
    new THREE.TubeGeometry(path, 240, 0.008, 6, true),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    })
  ));
  rig.add(new THREE.Mesh(
    new THREE.TubeGeometry(path, 240, 0.022, 6, true),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    })
  ));

  const trailCurve = new THREE.EllipseCurve(0, 0, radiusX, radiusY, phase, phase + 0.46, false, 0);
  const trailPoints = trailCurve.getPoints(36).map((point) => new THREE.Vector3(point.x, point.y, 0));
  rig.add(new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trailPoints), 36, 0.014, 6, false),
    new THREE.MeshBasicMaterial({
      color: 0xb7f4ff,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    })
  ));

  const satelliteMaterial = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.98,
    blending: THREE.AdditiveBlending
  });
  const satellites = [0, 1].map(() => {
    const satellite = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), satelliteMaterial);
    rig.add(satellite);
    return satellite;
  });

  return { rig, radiusX, radiusY, speed, phase, satellites };
}

function createHolographicPlatform() {
  const group = new THREE.Group();
  group.position.y = -1.08;

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 1.08, 0.12, 96),
    new THREE.MeshBasicMaterial({
      color: 0x315cf5,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    })
  );
  group.add(base);

  const ringSpecs = [
    { radius: 0.36, color: 0x36dfff, speed: 0.45, opacity: 0.78, pulse: 1.5 },
    { radius: 0.58, color: 0x9c5aff, speed: -0.32, opacity: 0.7, pulse: 1.1 },
    { radius: 0.82, color: 0x368eff, speed: 0.23, opacity: 0.74, pulse: 1.8 },
    { radius: 1.04, color: 0x35d9ff, speed: -0.16, opacity: 0.64, pulse: 1.3 }
  ];

  const rings = ringSpecs.map((spec, index) => {
    const ringGroup = new THREE.Group();
    ringGroup.position.y = 0.1;
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(spec.radius, index === 3 ? 0.016 : 0.019, 8, 128),
      new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: spec.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false
      })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.material.depthTest = false;
    mesh.renderOrder = 5;
    ringGroup.add(mesh);

    const linePoints = [];
    for (let step = 0; step < 128; step += 1) {
      const angle = (step / 128) * Math.PI * 2;
      linePoints.push(new THREE.Vector3(Math.cos(angle) * spec.radius, 0.004, Math.sin(angle) * spec.radius));
    }
    const centerLine = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(linePoints),
      new THREE.LineBasicMaterial({
        color: index % 2 === 0 ? 0x9cf4ff : 0xc79aff,
        transparent: true,
        opacity: 0.94,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false
      })
    );
    centerLine.renderOrder = 6;
    ringGroup.add(centerLine);
    group.add(ringGroup);
    return { mesh, group: ringGroup, speed: spec.speed, baseOpacity: spec.opacity, pulse: spec.pulse };
  });

  return { group, rings };
}

function isInsidePolygon(longitude, latitude, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const xi = polygon[i][0];
    const yi = polygon[i][1];
    const xj = polygon[j][0];
    const yj = polygon[j][1];
    const crossesLatitude = (yi > latitude) !== (yj > latitude);
    if (crossesLatitude && longitude < ((xj - xi) * (latitude - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

function randomBetween(minimum, maximum) {
  return minimum + Math.random() * (maximum - minimum);
}
