"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const BACKGROUND = "#0f2a33";
const COLORS = ["#eef4f4", "#b9d6da", "#5c9aa6", "#1c6f80", "#e8962e"];

export default function SphereField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BACKGROUND);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.z = 11;
    scene.add(new THREE.HemisphereLight("#ffffff", "#1c6f80", 1.6));
    const key = new THREE.DirectionalLight("#ffffff", 1.6);
    key.position.set(-6, 10, 8);
    const rim = new THREE.DirectionalLight("#ffffff", 1.2);
    rim.position.set(8, 7, -8);
    scene.add(key, rim);

    let width = 8;
    let isDesktop = window.innerWidth >= 1024;
    const height = 2 * Math.tan(THREE.MathUtils.degToRad(19)) * 11;
    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      isDesktop = window.innerWidth >= 1024;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      width = height * camera.aspect;
      renderer.render(scene, camera);
    };

    const geometry = new THREE.SphereGeometry(1, 24, 24);
    const count = window.innerWidth < 768 ? 28 : 42;
    const balls = Array.from({ length: count }, (_, i) => {
      const roll = Math.random();
      const radius =
        roll < 0.3
          ? 0.22 + Math.random() * 0.1
          : roll < 0.8
            ? 0.34 + Math.random() * 0.15
            : 0.54 + Math.random() * 0.18;
      const color = COLORS[i % 9 === 0 ? 4 : Math.floor(Math.random() * 4)];
      const glossy = Math.random() < 0.22;
      // Avoid `transmission` which forces a full secondary render pass every frame
      const material = new THREE.MeshPhysicalMaterial(
        glossy
          ? {
              color,
              roughness: 0.12,
              metalness: 0.08,
              clearcoat: 1,
              clearcoatRoughness: 0.08,
              transparent: true,
              opacity: 0.88,
              emissive: color,
              emissiveIntensity: 0.12,
            }
          : {
              color,
              roughness: 0.4,
              clearcoat: 0.25,
              emissive: color,
              emissiveIntensity: 0.08,
            }
      );
      const mesh = new THREE.Mesh(geometry, material);
      mesh.scale.setScalar(radius);
      const angle = Math.random() * Math.PI * 2;
      const layoutAngle = (i / count) * Math.PI * 2;
      const spread = Math.sqrt((i + 0.5) / count);
      mesh.position.set(
        Math.cos(angle) * 12,
        Math.sin(angle) * 10,
        (Math.random() - 0.5) * 3
      );
      scene.add(mesh);
      return {
        mesh,
        radius,
        mass: radius ** 3,
        spreadX: Math.cos(layoutAngle) * spread * 0.22,
        spreadY: Math.sin(layoutAngle) * spread * 0.25,
        velocity: new THREE.Vector3(),
      };
    });

    const pointer = new THREE.Vector2(99, 99);
    const onMove = (e: PointerEvent) => {
      const box = host.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width;
      const y = (e.clientY - box.top) / box.height;
      pointer.set(x * 2 - 1, 1 - y * 2);
    };
    const onLeave = () => pointer.set(99, 99);
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave, { passive: true });

    const mouse = new THREE.Vector3();
    const diff = new THREE.Vector3();
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(19));
    let time = 0;

    const step = () => {
      time += 0.016;
      const inside = Math.abs(pointer.x) <= 1 && Math.abs(pointer.y) <= 1;
      mouse.set((pointer.x * width) / 2, (pointer.y * height) / 2, 0);
      const clusterX = isDesktop ? width * 0.18 : 0;
      const clusterY = isDesktop ? -height * 0.12 : 0;

      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        const p = b.mesh.position;
        const targetBallX = clusterX + b.spreadX * width;
        const targetBallY = clusterY + b.spreadY * height;
        b.velocity.x +=
          (targetBallX - p.x) * 0.0025 + Math.sin(time * 0.4 + i * 1.5) * 0.0004;
        b.velocity.y +=
          (targetBallY - p.y) * 0.0025 + Math.cos(time * 0.5 + i * 1.2) * 0.0004;
        b.velocity.z += -p.z * 0.006;
        if (inside) {
          diff.subVectors(p, mouse).setZ(0);
          const d = diff.length();
          if (d < 2.6 && d > 0.001) {
            b.velocity.addScaledVector(diff.normalize(), (1 - d / 2.6) * 0.04);
          }
        }
        b.velocity.multiplyScalar(0.91);
        p.add(b.velocity);
      }

      for (let i = 0; i < balls.length; i++) {
        const a = balls[i];
        for (let j = i + 1; j < balls.length; j++) {
          const b = balls[j];
          diff.subVectors(b.mesh.position, a.mesh.position);
          const d = diff.length();
          const overlap = a.radius + b.radius - d;
          if (overlap > 0 && d > 0.001) {
            diff.multiplyScalar((overlap * 0.6) / d / (a.mass + b.mass));
            a.mesh.position.addScaledVector(diff, -b.mass);
            b.mesh.position.addScaledVector(diff, a.mass);
          }
        }
      }

      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        const p = b.mesh.position;
        const x = p.x;
        const y = p.y;
        const viewHeight = 2 * tanHalfFov * Math.max(camera.near, camera.position.z - p.z);
        const viewWidth = viewHeight * camera.aspect;
        p.x = THREE.MathUtils.clamp(p.x, -viewWidth / 2 + b.radius, viewWidth / 2 - b.radius);
        p.y = THREE.MathUtils.clamp(p.y, -viewHeight / 2 + b.radius, viewHeight / 2 - b.radius);
        if (p.x !== x) b.velocity.x *= -0.35;
        if (p.y !== y) b.velocity.y *= -0.35;
      }
    };

    let resizeRaf = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(resize);
    });
    observer.observe(host);
    resize();

    const visibility = new IntersectionObserver(([entry]) => {
      renderer.setAnimationLoop(
        entry.isIntersecting && !still
          ? () => {
              step();
              renderer.render(scene, camera);
            }
          : null
      );
    });
    if (still) {
      for (let i = 0; i < 300; i++) step();
      renderer.render(scene, camera);
    }
    visibility.observe(host);

    return () => {
      cancelAnimationFrame(resizeRaf);
      renderer.setAnimationLoop(null);
      observer.disconnect();
      visibility.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      balls.forEach((b) => b.mesh.material.dispose());
      geometry.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={ref} aria-hidden="true" className={`h-full w-full overflow-hidden ${className}`} />;
}
