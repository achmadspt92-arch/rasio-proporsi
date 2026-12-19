import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RotateCcw } from 'lucide-react';
import {
  createGridFloorTexture,
  createLabelSprite,
  createStudioScene,
  disposeGroupChildren,
  StudioContext,
} from '../threeHelpers';

interface DirectProportion3DCanvasProps {
  factor: number;
  perPortion: number;
  unit: string;
}

export function DirectProportion3DCanvas({
  factor,
  perPortion,
  unit,
}: DirectProportion3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const studioRef = useRef<StudioContext | null>(null);
  const contentGroupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const studio = createStudioScene({
      container: mountRef.current,
      bgColor: 0xeaf5ff,
      fogColor: 0xeaf5ff,
      fogNear: 16,
      fogFar: 38,
      cameraPos: [5.4, 4.6, 8.2],
      target: [0, 1.8, 0],
      minDistance: 4.5,
      maxDistance: 16,
    });

    // Studio coordinate floor plate
    const floorTex = createGridFloorTexture('#f8fbff', '#cbd5e1', '#93c5fd', studio.renderer);
    floorTex.repeat.set(2, 2);
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.24, 5.2),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0.04 })
    );
    floor.position.y = -0.12;
    floor.receiveShadow = true;
    studio.scene.add(floor);

    // X and Y axes beams
    const axisMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.25 });
    const xAxis = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.1, 0.12), axisMat);
    xAxis.position.set(0.2, 0.05, 0);
    studio.scene.add(xAxis);

    const yAxis = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.4, 0.12), axisMat);
    yAxis.position.set(-3.2, 2.2, 0);
    studio.scene.add(yAxis);

    const contentGroup = new THREE.Group();
    studio.scene.add(contentGroup);

    studioRef.current = studio;
    contentGroupRef.current = contentGroup;

    return () => {
      studio.dispose();
      studioRef.current = null;
      contentGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const studio = studioRef.current;
    const group = contentGroupRef.current;
    if (!studio || !group) return;

    disposeGroupChildren(group);

    const originX = -3.2;
    const stepX = 1.05;
    const maxH = 3.85;

    // Straight line tube starting cleanly at origin (0, 0)
    const startPt = new THREE.Vector3(originX, 0.08, 0.22);
    const endPt = new THREE.Vector3(originX + 6 * stepX, 0.08 + maxH, 0.22);
    const curve = new THREE.LineCurve3(startPt, endPt);
    const lineTube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 16, 0.065, 12, false),
      new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        roughness: 0.25,
        metalness: 0.35,
        emissive: 0x0369a1,
        emissiveIntensity: 0.18,
      })
    );
    group.add(lineTube);

    // Origin sphere marker
    const originDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 })
    );
    originDot.position.copy(startPt);
    group.add(originDot);

    const originTag = createLabelSprite('(0, 0)', '#0f172a', '#ffffff', 0.008);
    originTag.position.set(originX - 0.55, 0.45, 0.45);
    group.add(originTag);

    // 6 Proportional 3D columns
    for (let i = 1; i <= 6; i++) {
      const isActive = i === factor;
      const barH = (i / 6) * maxH;
      const bx = originX + i * stepX;

      // Pedestal shadow pad
      const barColor = isActive ? 0xf59e0b : 0x38bdf8;
      const barMesh = new THREE.Mesh(
        new THREE.BoxGeometry(isActive ? 0.68 : 0.52, barH, isActive ? 0.68 : 0.52),
        new THREE.MeshPhysicalMaterial({
          color: barColor,
          roughness: isActive ? 0.2 : 0.35,
          metalness: isActive ? 0.15 : 0.05,
          clearcoat: isActive ? 0.9 : 0.3,
        })
      );
      barMesh.position.set(bx, barH / 2, -0.35);
      barMesh.castShadow = true;
      barMesh.receiveShadow = true;
      group.add(barMesh);

      // Top cap rim
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(isActive ? 0.74 : 0.56, 0.08, isActive ? 0.74 : 0.56),
        new THREE.MeshStandardMaterial({
          color: isActive ? 0xb45309 : 0x0284c7,
          roughness: 0.25,
          metalness: 0.4,
        })
      );
      cap.position.set(bx, barH + 0.04, -0.35);
      group.add(cap);

      // Point sphere on straight line
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(isActive ? 0.19 : 0.11, 20, 20),
        new THREE.MeshStandardMaterial({
          color: isActive ? 0xf59e0b : 0xffffff,
          roughness: 0.15,
          metalness: 0.2,
          emissive: isActive ? 0xd97706 : 0x0284c7,
          emissiveIntensity: isActive ? 0.35 : 0.1,
        })
      );
      dot.position.set(bx, 0.08 + barH, 0.22);
      group.add(dot);

      // Number label along X axis
      const xTick = createLabelSprite(
        `${i}`,
        isActive ? '#d97706' : '#0369a1',
        '#ffffff',
        0.0075
      );
      xTick.position.set(bx, 0.18, 0.88);
      group.add(xTick);

      if (isActive) {
        const yVal = i * perPortion;
        const callout = createLabelSprite(
          `(${i}, ${yVal} ${unit})`,
          '#0f172a',
          '#fde68a',
          0.0085
        );
        callout.position.set(bx, barH + 0.75, 0.1);
        group.add(callout);

        // Horizontal guide beam to Y axis
        const guideGeo = new THREE.CylinderGeometry(0.03, 0.03, bx - originX, 8);
        guideGeo.rotateZ(Math.PI / 2);
        const guide = new THREE.Mesh(
          guideGeo,
          new THREE.MeshBasicMaterial({ color: 0xf59e0b })
        );
        guide.position.set((originX + bx) / 2, 0.08 + barH, 0.22);
        group.add(guide);
      }
    }

    studio.requestRender();
  }, [factor, perPortion, unit]);

  return (
    <div className="relative w-full h-[330px] sm:h-[360px] rounded-2xl overflow-hidden border border-sky-300 bg-[#eaf5ff]">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute top-2.5 left-2.5 bg-white/95 border border-sky-200 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-sky-950 shadow-xs">
        Mode 3D · Geser untuk memutar · Scroll untuk zoom
      </div>
      <button
        type="button"
        onClick={() => studioRef.current?.resetCamera()}
        className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 bg-white/95 hover:bg-sky-50 border border-sky-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-sky-950 shadow-xs cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Reset Kamera
      </button>
    </div>
  );
}
