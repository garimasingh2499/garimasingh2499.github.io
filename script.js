import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js";

const yearEl = document.querySelector("#year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

const revealItems = document.querySelectorAll("[data-reveal]");
if (revealItems.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealItems.forEach((item) => observer.observe(item));
}

const sceneSteps = Array.from(document.querySelectorAll("[data-scene-step]"));
const canvas = document.querySelector("#bg-canvas");
if (canvas) {
  initBackground(canvas, sceneSteps);
}

function initBackground(canvasEl, sceneStepElements) {
  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });
  } catch (_error) {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0a1730, 7, 26);

  const camera = new THREE.PerspectiveCamera(
    52,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 1.15, 8.4);

  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  const keyLight = new THREE.DirectionalLight(0x8fb8ff, 1.1);
  keyLight.position.set(4, 6, 5);
  scene.add(ambient, keyLight);

  const qaRig = new THREE.Group();
  scene.add(qaRig);

  const outlineMaterial = new THREE.LineBasicMaterial({
    color: 0x92b8ff,
    transparent: true,
    opacity: 0.78
  });

  const chassisPoints = [
    new THREE.Vector3(-2.6, -0.45, 0),
    new THREE.Vector3(-2.0, 0.1, 0),
    new THREE.Vector3(-0.8, 0.45, 0),
    new THREE.Vector3(1.4, 0.45, 0),
    new THREE.Vector3(2.4, 0.1, 0),
    new THREE.Vector3(2.8, -0.45, 0),
    new THREE.Vector3(-2.6, -0.45, 0)
  ];
  const chassis = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(chassisPoints),
    outlineMaterial
  );
  qaRig.add(chassis);

  const batteryCellMaterial = new THREE.MeshBasicMaterial({
    color: 0x7fa1ff,
    wireframe: true,
    transparent: true,
    opacity: 0.28
  });

  for (let i = 0; i < 6; i += 1) {
    const cell = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.18, 0.42),
      batteryCellMaterial
    );
    cell.position.set(-1.5 + i * 0.58, -0.16, -0.18);
    qaRig.add(cell);
  }

  const wheelMaterial = new THREE.MeshStandardMaterial({
    color: 0xa7beff,
    wireframe: true,
    transparent: true,
    opacity: 0.56,
    metalness: 0.4,
    roughness: 0.35
  });

  const wheelLeft = new THREE.Mesh(
    new THREE.TorusGeometry(0.6, 0.06, 14, 40),
    wheelMaterial
  );
  const wheelRight = wheelLeft.clone();
  wheelLeft.position.set(-1.7, -0.6, 0);
  wheelRight.position.set(1.7, -0.6, 0);
  qaRig.add(wheelLeft, wheelRight);

  const hubMaterial = new THREE.MeshBasicMaterial({
    color: 0xd5e3ff,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide
  });
  const hubLeft = new THREE.Mesh(new THREE.CircleGeometry(0.2, 28), hubMaterial);
  const hubRight = hubLeft.clone();
  hubLeft.position.set(-1.7, -0.6, 0.02);
  hubRight.position.set(1.7, -0.6, 0.02);
  qaRig.add(hubLeft, hubRight);

  const spokeMaterial = new THREE.LineBasicMaterial({
    color: 0xc5d8ff,
    transparent: true,
    opacity: 0.65
  });
  const spokesLeft = createWheelSpokes(0.5, 6, spokeMaterial);
  const spokesRight = createWheelSpokes(0.5, 6, spokeMaterial);
  spokesLeft.position.set(-1.7, -0.6, 0.04);
  spokesRight.position.set(1.7, -0.6, 0.04);
  qaRig.add(spokesLeft, spokesRight);

  const laneMaterial = new THREE.LineBasicMaterial({
    color: 0x89adff,
    transparent: true,
    opacity: 0.23
  });
  const laneLength = 8.5;
  const laneY = [0.95, 1.35, 1.75];
  const laneZ = [-1.0, -1.15, -1.3];

  for (let i = 0; i < laneY.length; i += 1) {
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-laneLength / 2, laneY[i], laneZ[i]),
        new THREE.Vector3(laneLength / 2, laneY[i], laneZ[i])
      ]),
      laneMaterial
    );
    qaRig.add(line);
  }

  const pulseCountPerLane = 16;
  const pulseCount = pulseCountPerLane * laneY.length;
  const pulsePositions = new Float32Array(pulseCount * 3);
  const pulsePhases = new Float32Array(pulseCount);
  const pulseLaneIndex = new Uint8Array(pulseCount);
  const pulseGeometry = new THREE.BufferGeometry();

  let pulseIndex = 0;
  for (let lane = 0; lane < laneY.length; lane += 1) {
    for (let i = 0; i < pulseCountPerLane; i += 1) {
      pulsePhases[pulseIndex] = i / pulseCountPerLane + Math.random() * 0.15;
      pulseLaneIndex[pulseIndex] = lane;
      pulseIndex += 1;
    }
  }

  pulseGeometry.setAttribute("position", new THREE.BufferAttribute(pulsePositions, 3));
  const pulseMaterial = new THREE.PointsMaterial({
    color: 0x9dbfff,
    size: 0.08,
    transparent: true,
    opacity: 0.9
  });
  const canPulses = new THREE.Points(pulseGeometry, pulseMaterial);
  qaRig.add(canPulses);

  const telemetryCount = window.innerWidth < 768 ? 220 : 420;
  const telemetryPositions = new Float32Array(telemetryCount * 3);
  const telemetryGeometry = new THREE.BufferGeometry();
  for (let i = 0; i < telemetryCount; i += 1) {
    const i3 = i * 3;
    telemetryPositions[i3] = (Math.random() - 0.5) * 16;
    telemetryPositions[i3 + 1] = -2 + Math.random() * 5.5;
    telemetryPositions[i3 + 2] = -1.8 - Math.random() * 18;
  }
  telemetryGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(telemetryPositions, 3)
  );
  const telemetryMaterial = new THREE.PointsMaterial({
    color: 0xb6ccff,
    size: 0.045,
    transparent: true,
    opacity: 0.72
  });
  const telemetryParticles = new THREE.Points(telemetryGeometry, telemetryMaterial);
  scene.add(telemetryParticles);

  const diagArcMaterial = new THREE.LineBasicMaterial({
    color: 0xa9c5ff,
    transparent: true,
    opacity: 0.26
  });
  const diagArc = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(buildArcPoints(2.8, -0.9, 0.9, 64)),
    diagArcMaterial
  );
  qaRig.add(diagArc);

  const sceneTargets = [
    {
      rigPos: [0, 0, 0],
      rigRot: [0.01, 0.06, 0],
      cameraPos: [0, 1.15, 8.4],
      pulseSpeed: 0.45,
      wheelSpeed: 0.6,
      telemetrySpeed: 0.28
    },
    {
      rigPos: [-0.8, 0.12, -0.2],
      rigRot: [0.05, 0.22, 0.03],
      cameraPos: [0.8, 1.3, 7.9],
      pulseSpeed: 0.85,
      wheelSpeed: 0.95,
      telemetrySpeed: 0.46
    },
    {
      rigPos: [0.9, -0.1, -0.45],
      rigRot: [-0.04, -0.18, -0.03],
      cameraPos: [-0.7, 1.15, 7.3],
      pulseSpeed: 1.2,
      wheelSpeed: 1.25,
      telemetrySpeed: 0.64
    },
    {
      rigPos: [-0.6, 0.2, -0.3],
      rigRot: [0.07, 0.28, 0.04],
      cameraPos: [0.5, 1.4, 7.1],
      pulseSpeed: 1.0,
      wheelSpeed: 1.4,
      telemetrySpeed: 0.57
    },
    {
      rigPos: [0, 0.03, 0],
      rigRot: [0, 0.02, 0],
      cameraPos: [0, 1.2, 8.2],
      pulseSpeed: 0.5,
      wheelSpeed: 0.7,
      telemetrySpeed: 0.35
    }
  ];

  while (sceneTargets.length < sceneStepElements.length) {
    sceneTargets.push(sceneTargets[sceneTargets.length - 1]);
  }

  const scrollState = { index: 0, progress: 0 };
  let activeStep = -1;
  let wheelSpin = 0;
  let pulseOffset = 0;

  const updateScrollState = () => {
    if (!sceneStepElements.length) {
      scrollState.index = 0;
      scrollState.progress = 0;
      return;
    }

    const marker = window.scrollY + window.innerHeight * 0.5;
    let index = 0;
    let progress = 0;

    for (let i = 0; i < sceneStepElements.length; i += 1) {
      const top = sceneStepElements[i].offsetTop;
      const height = sceneStepElements[i].offsetHeight;
      const start = top - window.innerHeight * 0.45;
      const end = top + height - window.innerHeight * 0.45;

      if (marker >= start && marker <= end) {
        index = i;
        progress = (marker - start) / Math.max(end - start, 1);
        break;
      }

      if (marker > end) {
        index = i;
        progress = 1;
      }
    }

    scrollState.index = clamp(index, 0, sceneTargets.length - 1);
    scrollState.progress = clamp(progress, 0, 1);

    if (activeStep !== scrollState.index) {
      if (sceneStepElements[activeStep]) {
        sceneStepElements[activeStep].classList.remove("is-active-step");
      }
      if (sceneStepElements[scrollState.index]) {
        sceneStepElements[scrollState.index].classList.add("is-active-step");
      }
      activeStep = scrollState.index;
    }
  };

  const clock = new THREE.Clock();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let frameId = null;

  const updateCanPulses = (speed, delta, elapsedTime) => {
    pulseOffset = (pulseOffset + speed * delta) % 1;
    const positions = pulseGeometry.attributes.position;

    for (let i = 0; i < pulseCount; i += 1) {
      const lane = pulseLaneIndex[i];
      const lanePhase = (pulsePhases[i] + pulseOffset) % 1;
      const x = lanePhase * laneLength - laneLength / 2;
      const y = laneY[lane] + Math.sin(elapsedTime * 1.4 + i * 0.2) * 0.012;
      const z = laneZ[lane];
      positions.setXYZ(i, x, y, z);
    }

    positions.needsUpdate = true;
  };

  const updateTelemetry = (speed, delta) => {
    const positions = telemetryGeometry.attributes.position;
    for (let i = 0; i < telemetryCount; i += 1) {
      const y = positions.getY(i) + speed * delta * 0.35;
      positions.setY(i, y > 3.8 ? -2.2 : y);
    }
    positions.needsUpdate = true;
  };

  const renderFrame = () => {
    const delta = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    const from = sceneTargets[scrollState.index];
    const to = sceneTargets[Math.min(scrollState.index + 1, sceneTargets.length - 1)];
    const blend = smoothstep(scrollState.progress);

    const rigPosX = mix(from.rigPos[0], to.rigPos[0], blend);
    const rigPosY = mix(from.rigPos[1], to.rigPos[1], blend) + Math.sin(t * 0.75) * 0.04;
    const rigPosZ = mix(from.rigPos[2], to.rigPos[2], blend);
    qaRig.position.x = damp(qaRig.position.x, rigPosX, 0.08);
    qaRig.position.y = damp(qaRig.position.y, rigPosY, 0.08);
    qaRig.position.z = damp(qaRig.position.z, rigPosZ, 0.08);

    const rigRotX = mix(from.rigRot[0], to.rigRot[0], blend);
    const rigRotY = mix(from.rigRot[1], to.rigRot[1], blend);
    const rigRotZ = mix(from.rigRot[2], to.rigRot[2], blend);
    qaRig.rotation.x = damp(qaRig.rotation.x, rigRotX, 0.08);
    qaRig.rotation.y = damp(qaRig.rotation.y, rigRotY, 0.08);
    qaRig.rotation.z = damp(qaRig.rotation.z, rigRotZ, 0.08);

    const camX = mix(from.cameraPos[0], to.cameraPos[0], blend);
    const camY = mix(from.cameraPos[1], to.cameraPos[1], blend);
    const camZ = mix(from.cameraPos[2], to.cameraPos[2], blend);
    camera.position.x = damp(camera.position.x, camX, 0.08);
    camera.position.y = damp(camera.position.y, camY, 0.08);
    camera.position.z = damp(camera.position.z, camZ, 0.08);
    camera.lookAt(0, 0.1, -0.35);

    const wheelSpeed = mix(from.wheelSpeed, to.wheelSpeed, blend);
    wheelSpin += wheelSpeed * delta;
    wheelLeft.rotation.z = wheelSpin;
    wheelRight.rotation.z = wheelSpin;
    spokesLeft.rotation.z = wheelSpin;
    spokesRight.rotation.z = wheelSpin;

    const pulseSpeed = mix(from.pulseSpeed, to.pulseSpeed, blend);
    updateCanPulses(pulseSpeed, delta, t);

    const telemetrySpeed = mix(from.telemetrySpeed, to.telemetrySpeed, blend);
    updateTelemetry(telemetrySpeed, delta);

    diagArc.rotation.z = Math.sin(t * 0.6) * 0.2;
    telemetryParticles.rotation.y = t * 0.015;

    renderer.render(scene, camera);
  };

  const animate = () => {
    frameId = requestAnimationFrame(animate);
    renderFrame();
  };

  const onScroll = () => {
    updateScrollState();
    if (reducedMotion) {
      renderFrame();
    }
  };

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    updateScrollState();
    if (reducedMotion) {
      renderFrame();
    }
  };

  updateScrollState();
  if (reducedMotion) {
    renderFrame();
  } else {
    animate();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);

  window.addEventListener("pagehide", () => {
    if (frameId !== null) {
      cancelAnimationFrame(frameId);
    }
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    renderer.dispose();
  });
}

function buildArcPoints(radius, yOffset, zOffset, segments) {
  const points = [];
  for (let i = 0; i <= segments; i += 1) {
    const t = (i / segments) * Math.PI;
    const x = -radius + (i / segments) * radius * 2;
    const y = yOffset + Math.sin(t) * 0.65;
    points.push(new THREE.Vector3(x, y, zOffset));
  }
  return points;
}

function createWheelSpokes(radius, count, material) {
  const vertices = [];
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    vertices.push(0, 0, 0, x, y, 0);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  return new THREE.LineSegments(geometry, material);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function mix(from, to, t) {
  return from + (to - from) * t;
}

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

function damp(value, target, lambda) {
  return value + (target - value) * lambda;
}
