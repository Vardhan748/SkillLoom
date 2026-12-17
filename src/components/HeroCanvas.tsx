"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { ListingKind } from "@/types/marketplace";

interface HeroCanvasProps {
  activeMode?: ListingKind | "both";
  className?: string;
}

export function HeroCanvas({ activeMode = "both", className = "" }: HeroCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<ListingKind | "both">(activeMode);

  useEffect(() => {
    modeRef.current = activeMode;
  }, [activeMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      container.innerHTML =
        '<div class="h-full w-full flex items-center justify-center"><div class="h-64 w-64 rounded-full bg-gradient-to-tr from-emerald-500/30 via-cyan-500/20 to-amber-500/30 blur-3xl animate-pulse"></div></div>';
      return;
    }

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 480;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const pointLightA = new THREE.PointLight(0x10b981, 3.2, 20);
    pointLightA.position.set(4, 3, 4);
    scene.add(pointLightA);

    const pointLightB = new THREE.PointLight(0xf59e0b, 2.8, 20);
    pointLightB.position.set(-4, -3, 3);
    scene.add(pointLightB);

    // Central group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Outer wireframe icosahedron (represents connected talent & briefs)
    const outerGeo = new THREE.IcosahedronGeometry(1.75, 1);
    const outerMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
      roughness: 0.2,
      metalness: 0.8,
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    rootGroup.add(outerMesh);

    // 2. Inner faceted core
    const coreGeo = new THREE.OctahedronGeometry(0.92, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x064e3b,
      emissiveIntensity: 0.75,
      roughness: 0.15,
      metalness: 0.85,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    // 3. Dual orbital rings (Offer ring + Request ring)
    const ringGeoA = new THREE.TorusGeometry(2.35, 0.018, 12, 96);
    const ringMatA = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.55,
    });
    const ringA = new THREE.Mesh(ringGeoA, ringMatA);
    ringA.rotation.x = Math.PI / 3;
    ringA.rotation.y = Math.PI / 6;
    rootGroup.add(ringA);

    const ringGeoB = new THREE.TorusGeometry(2.7, 0.015, 12, 96);
    const ringMatB = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.45,
    });
    const ringB = new THREE.Mesh(ringGeoB, ringMatB);
    ringB.rotation.x = -Math.PI / 3.2;
    ringB.rotation.z = Math.PI / 5;
    rootGroup.add(ringB);

    // 4. Floating node particles
    const particleCount = 140;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const emerald = new THREE.Color(0x10b981);
    const amber = new THREE.Color(0xf59e0b);
    const cyan = new THREE.Color(0x38bdf8);

    for (let i = 0; i < particleCount; i++) {
      const r = 2.1 + Math.random() * 2.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      const c = i % 3 === 0 ? emerald : i % 3 === 1 ? amber : cyan;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particlesGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particlesMat = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    rootGroup.add(particles);

    // 5. Orbiting satellite nodes on the two rings
    const satGeo = new THREE.SphereGeometry(0.09, 16, 16);
    const satMatA = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const satMatB = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    const satA = new THREE.Mesh(satGeo, satMatA);
    const satB = new THREE.Mesh(satGeo, satMatB);
    rootGroup.add(satA);
    rootGroup.add(satB);

    // Pointer tracking
    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
      targetPointer.x = Math.max(-1, Math.min(1, nx));
      targetPointer.y = Math.max(-1, Math.min(1, ny));
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 600;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    const clock = new THREE.Clock();
    let frameId = 0;

    const targetCoreColor = new THREE.Color(0x10b981);
    const targetEmissive = new THREE.Color(0x064e3b);

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      currentPointer.x += (targetPointer.x - currentPointer.x) * 0.05;
      currentPointer.y += (targetPointer.y - currentPointer.y) * 0.05;

      // Dynamic palette based on active section
      const mode = modeRef.current;
      if (mode === "offer") {
        targetCoreColor.setHex(0x10b981);
        targetEmissive.setHex(0x065f46);
        ringMatA.opacity = 0.85;
        ringMatB.opacity = 0.2;
      } else if (mode === "request") {
        targetCoreColor.setHex(0xf59e0b);
        targetEmissive.setHex(0x78350f);
        ringMatA.opacity = 0.2;
        ringMatB.opacity = 0.85;
      } else {
        targetCoreColor.setHex(0x06b6d4);
        targetEmissive.setHex(0x0e7490);
        ringMatA.opacity = 0.55;
        ringMatB.opacity = 0.5;
      }

      coreMat.color.lerp(targetCoreColor, 0.06);
      coreMat.emissive.lerp(targetEmissive, 0.06);

      outerMesh.rotation.y = t * 0.22 + currentPointer.x * 0.45;
      outerMesh.rotation.x = t * 0.14 + currentPointer.y * 0.35;

      coreMesh.rotation.y = -t * 0.4;
      coreMesh.rotation.z = t * 0.25;
      const pulse = 1 + Math.sin(t * 2.1) * 0.06;
      coreMesh.scale.set(pulse, pulse, pulse);

      ringA.rotation.z = t * 0.32;
      ringB.rotation.z = -t * 0.28;

      satA.position.set(
        Math.cos(t * 0.9) * 2.35,
        Math.sin(t * 0.9) * 1.15,
        Math.sin(t * 0.9) * 1.95
      );
      satB.position.set(
        Math.cos(-t * 0.75) * 2.65,
        Math.sin(-t * 0.75) * 1.45,
        Math.cos(-t * 0.75) * 1.35
      );

      particles.rotation.y = t * 0.06;
      rootGroup.rotation.y = currentPointer.x * 0.25;
      rootGroup.rotation.x = -currentPointer.y * 0.2;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);
      outerGeo.dispose();
      outerMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      ringGeoA.dispose();
      ringMatA.dispose();
      ringGeoB.dispose();
      ringMatB.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      satGeo.dispose();
      satMatA.dispose();
      satMatB.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full min-h-[340px] select-none ${className}`}
      aria-label="Interactive 3D marketplace constellation"
    />
  );
}
