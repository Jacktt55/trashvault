import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/**
 * Procedural 3D vault coin for the Overview hero. No external
 * models or textures: a beveled-rim cylinder coin, an extruded
 * shield emblem with a keyhole inset, an emissive cyan ring, and
 * a slow particle halo. Loaded lazily from App so three.js stays
 * out of the initial bundle and only mounts on Overview.
 *
 * Performance discipline (3d-web-experiences skill): under 15 draw
 * calls, a few thousand triangles, pixel ratio capped at 2 (1.5 on
 * small/coarse-pointer screens), delta-time animation, rendering
 * paused offscreen and when the tab is hidden, full disposal on
 * unmount, and a static frame under prefers-reduced-motion.
 */

const ACCENT = 0x22d3ee;

function buildShieldGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Shield outline, roughly 0.62 wide and 0.78 tall, centered.
  s.moveTo(0, 0.39);
  s.lineTo(0.31, 0.3);
  s.lineTo(0.31, 0.02);
  s.quadraticCurveTo(0.31, -0.26, 0, -0.39);
  s.quadraticCurveTo(-0.31, -0.26, -0.31, 0.02);
  s.lineTo(-0.31, 0.3);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 2,
    curveSegments: 24,
  });
}

interface SceneRefs {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  coin: THREE.Group;
  particles: THREE.Points;
  keyLight: THREE.DirectionalLight;
  rimLight: THREE.PointLight;
  particleMaterial: THREE.PointsMaterial;
  disposables: { dispose: () => void }[];
}

function buildScene(canvas: HTMLCanvasElement): SceneRefs {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
  camera.position.set(0, 0.15, 4.6);
  camera.lookAt(0, 0, 0);

  // Image-based lighting from a procedural room so the metals read
  // as metal without shipping an HDRI file.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTexture;
  scene.environmentIntensity = 0.5;

  const disposables: { dispose: () => void }[] = [pmrem, envTexture];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Three-point lighting: warm-white key, cyan rim from behind for
  // separation on the near-black card, soft hemisphere fill.
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
  keyLight.position.set(2.5, 3, 4);
  scene.add(keyLight);
  const rimLight = new THREE.PointLight(ACCENT, 14, 0, 2);
  rimLight.position.set(-2.6, 1.2, -1.6);
  scene.add(rimLight);
  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x111114, 0.5));

  const gold = track(
    new THREE.MeshStandardMaterial({
      color: 0xc9a24b,
      metalness: 1,
      roughness: 0.32,
    }),
  );
  const goldBright = track(
    new THREE.MeshStandardMaterial({
      color: 0xe3bc63,
      metalness: 1,
      roughness: 0.22,
    }),
  );
  const face = track(
    new THREE.MeshStandardMaterial({
      color: 0x1b1e26,
      metalness: 0.85,
      roughness: 0.42,
    }),
  );
  const darkInset = track(
    new THREE.MeshStandardMaterial({
      color: 0x0b0d12,
      metalness: 0.6,
      roughness: 0.55,
    }),
  );
  const emissiveRing = track(
    new THREE.MeshStandardMaterial({
      color: 0x083344,
      emissive: ACCENT,
      emissiveIntensity: 1.6,
      metalness: 0.2,
      roughness: 0.4,
    }),
  );

  const coin = new THREE.Group();
  scene.add(coin);

  // Coin body: cylinder turned to face the camera. Material groups
  // are side, top cap, bottom cap, so the edge reads gold while
  // both faces stay dark graphite.
  const body = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1, 1, 0.16, 72)),
    [gold, face, face],
  );
  body.rotation.x = Math.PI / 2;
  coin.add(body);

  // Torus rim gives the micro-bevel highlight a raw cylinder edge
  // lacks; one per face so the silhouette catches light both ways.
  const rimGeo = track(new THREE.TorusGeometry(0.97, 0.045, 20, 96));
  for (const z of [0.07, -0.07]) {
    const rim = new THREE.Mesh(rimGeo, goldBright);
    rim.position.z = z;
    coin.add(rim);
  }

  // Emissive accent ring inset on each face.
  const ringGeo = track(new THREE.TorusGeometry(0.8, 0.014, 12, 96));
  for (const z of [0.085, -0.085]) {
    const ring = new THREE.Mesh(ringGeo, emissiveRing);
    ring.position.z = z;
    coin.add(ring);
  }

  // Shield emblem extruded off each face, keyhole inset on top.
  const shieldGeo = track(buildShieldGeometry());
  const keyholeTopGeo = track(new THREE.CylinderGeometry(0.085, 0.085, 0.03, 32));
  const keyholeStemGeo = track(new THREE.BoxGeometry(0.075, 0.17, 0.03));
  for (const side of [1, -1]) {
    const shield = new THREE.Mesh(shieldGeo, goldBright);
    shield.position.z = side > 0 ? 0.08 : -0.13;
    if (side < 0) shield.rotation.y = Math.PI;
    coin.add(shield);
    const holeTop = new THREE.Mesh(keyholeTopGeo, darkInset);
    holeTop.rotation.x = Math.PI / 2;
    holeTop.position.set(0, 0.1, side * 0.155);
    coin.add(holeTop);
    const holeStem = new THREE.Mesh(keyholeStemGeo, darkInset);
    holeStem.position.set(0, -0.03, side * 0.155);
    coin.add(holeStem);
  }

  // Six rivets around the rim, echoing a vault door.
  const rivetGeo = track(new THREE.SphereGeometry(0.045, 20, 14));
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    for (const z of [0.09, -0.09]) {
      const rivet = new THREE.Mesh(rivetGeo, gold);
      rivet.position.set(Math.cos(angle) * 0.97, Math.sin(angle) * 0.97, z);
      coin.add(rivet);
    }
  }

  // Particle halo in a flat ring around the coin, additive cyan.
  const particleCount = 160;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 1.25 + Math.random() * 0.55;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.sin(angle) * radius * 0.82;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 0.7;
  }
  const particleGeo = track(new THREE.BufferGeometry());
  particleGeo.setAttribute(
    'position',
    new THREE.BufferAttribute(positions, 3),
  );
  const particleMaterial = track(
    new THREE.PointsMaterial({
      color: ACCENT,
      size: 0.035,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const particles = new THREE.Points(particleGeo, particleMaterial);
  scene.add(particles);

  coin.rotation.x = 0.08;

  return {
    renderer,
    scene,
    camera,
    coin,
    particles,
    keyLight,
    rimLight,
    particleMaterial,
    disposables,
  };
}

export default function HeroCoin3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let refs: SceneRefs;
    try {
      refs = buildScene(canvas);
    } catch {
      // No WebGL: keep the gradient placeholder, stay silent.
      setFailed(true);
      return;
    }
    const { renderer, scene, camera, coin, particles } = refs;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)',
    ).matches;

    const applyTheme = () => {
      const light = document.documentElement.dataset.theme === 'light';
      scene.environmentIntensity = light ? 0.85 : 0.5;
      refs.keyLight.intensity = light ? 2.9 : 2.4;
      refs.rimLight.intensity = light ? 8 : 14;
      refs.particleMaterial.opacity = light ? 0.35 : 0.55;
      renderer.toneMappingExposure = light ? 1.12 : 1.05;
    };
    applyTheme();
    const themeObserver = new MutationObserver(() => {
      applyTheme();
      if (reducedMotion) renderer.render(scene, camera);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width === 0 || height === 0) return;
      const cap = width < 640 || !finePointer ? 1.5 : 2;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      // Keep the whole coin plus halo in frame at any aspect.
      const fit = Math.max(1, 1.55 / camera.aspect);
      camera.position.z = 4.6 * fit;
      camera.updateProjectionMatrix();
      if (reducedMotion) renderer.render(scene, camera);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    // Pointer parallax targets, lerped in the frame loop.
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    const onPointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      targetY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.55;
      targetX = -((event.clientY - rect.top) / rect.height - 0.5) * 0.35;
    };
    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
    };
    if (finePointer && !reducedMotion) {
      container.addEventListener('pointermove', onPointerMove);
      container.addEventListener('pointerleave', onPointerLeave);
    }

    let raf = 0;
    let running = false;
    let onScreen = true;
    const clock = new THREE.Clock();
    let elapsed = 0;

    const frame = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;
      currentX += (targetX - currentX) * Math.min(1, dt * 5);
      currentY += (targetY - currentY) * Math.min(1, dt * 5);
      // Gentle sway instead of a full spin so the emblem stays
      // readable, plus a slow float.
      coin.rotation.y = Math.sin(elapsed * 0.45) * 0.42 + currentY;
      coin.rotation.x = 0.08 + Math.sin(elapsed * 0.32) * 0.05 + currentX;
      coin.position.y = Math.sin(elapsed * 0.9) * 0.07;
      particles.rotation.z = elapsed * 0.03;
      renderer.render(scene, camera);
      if (!ready) setReady(true);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (running || reducedMotion) return;
      running = true;
      clock.getDelta();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const syncRunning = () => {
      if (onScreen && !document.hidden) start();
      else stop();
    };

    if (reducedMotion) {
      coin.rotation.y = 0.35;
      renderer.render(scene, camera);
      setReady(true);
    } else {
      syncRunning();
    }

    const intersection = new IntersectionObserver(
      (entries) => {
        onScreen = entries[0]?.isIntersecting ?? true;
        syncRunning();
      },
      { threshold: 0.05 },
    );
    intersection.observe(container);
    document.addEventListener('visibilitychange', syncRunning);

    return () => {
      stop();
      intersection.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener('visibilitychange', syncRunning);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      for (const item of refs.disposables) item.dispose();
      renderer.dispose();
    };
    // ready is a one-way reveal flag, not a scene input.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative h-40 w-full overflow-hidden rounded-xl sm:h-48 lg:h-52"
    >
      {/* Gradient placeholder, also the permanent fallback when
          WebGL is unavailable. Fixed-height container, no shift. */}
      <div
        className={`absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(34,211,238,0.16),transparent_62%)] transition-opacity duration-700 ${
          ready && !failed ? 'opacity-60' : 'opacity-100'
        }`}
      />
      {!failed && (
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${
            ready ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
