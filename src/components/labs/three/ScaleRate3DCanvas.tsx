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
import { formatIdNumber } from '../../../data/curriculumData';

interface ScaleRate3DCanvasProps {
  mode: 'scale' | 'rate';
  scaleDenom: number;
  mapCm: number;
  formattedReal: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  deltaX: number;
  deltaY: number;
  rate: number;
}

export function ScaleRate3DCanvas({
  mode,
  scaleDenom,
  mapCm,
  formattedReal,
  x1,
  y1,
  x2,
  y2,
  deltaX,
  deltaY,
  rate,
}: ScaleRate3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const studioRef = useRef<StudioContext | null>(null);
  const contentGroupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const studio = createStudioScene({
      container: mountRef.current,
      bgColor: 0xf4f0ff,
      fogColor: 0xf4f0ff,
      fogNear: 16,
      fogFar: 38,
      cameraPos: [4.5, 5.1, 7.6],
      target: [0, 0.9, 0],
      minDistance: 4,
      maxDistance: 16,
    });

    const floorTex = createGridFloorTexture('#faf8ff', '#ddd6fe', '#a78bfa', studio.renderer);
    floorTex.repeat.set(3, 2);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(8.8, 0.28, 5.8),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0.04 })
    );
    board.position.y = -0.14;
    board.receiveShadow = true;
    studio.scene.add(board);

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.45, metalness: 0.15 });
    const trimFront = new THREE.Mesh(new THREE.BoxGeometry(8.92, 0.34, 0.14), frameMat);
    trimFront.position.set(0, -0.14, 2.94);
    studio.scene.add(trimFront);
    const trimBack = new THREE.Mesh(new THREE.BoxGeometry(8.92, 0.34, 0.14), frameMat);
    trimBack.position.set(0, -0.14, -2.94);
    studio.scene.add(trimBack);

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

    if (mode === 'scale') {
      // Scaled 3D School Field / Architectural Diorama
      const visualLen = Math.max(1.2, Math.min(6.4, (mapCm / 15) * 6.4));
      const visualDepth = 2.6;

      // Turf field / building pad
      const fieldPad = new THREE.Mesh(
        new THREE.BoxGeometry(visualLen, 0.16, visualDepth),
        new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.78 })
      );
      fieldPad.position.set(0, 0.08, -0.35);
      fieldPad.castShadow = true;
      fieldPad.receiveShadow = true;
      group.add(fieldPad);

      // Violet border running track frame
      const track = new THREE.Mesh(
        new THREE.BoxGeometry(visualLen + 0.32, 0.1, visualDepth + 0.32),
        new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.65 })
      );
      track.position.set(0, 0.05, -0.35);
      group.add(track);

      // Mini school building pavilion along the back edge
      const bldgW = Math.max(0.8, visualLen * 0.62);
      const bldgH = 0.78;
      const bldg = new THREE.Mesh(
        new THREE.BoxGeometry(bldgW, bldgH, 0.85),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
      );
      bldg.position.set(0, 0.16 + bldgH / 2, -1.1);
      bldg.castShadow = true;
      group.add(bldg);

      // Pitched roof
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(bldgW + 0.24, 0.22, 1.05),
        new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.42, metalness: 0.12 })
      );
      roof.position.set(0, 0.16 + bldgH + 0.11, -1.1);
      roof.castShadow = true;
      group.add(roof);

      // Corner miniature trees (trunk + foliage sphere)
      const treeSpots: Array<[number, number]> = [
        [-visualLen / 2 + 0.28, 0.55],
        [visualLen / 2 - 0.28, 0.55],
      ];
      treeSpots.forEach(([tx, tz]) => {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.08, 0.36, 10),
          new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 })
        );
        trunk.position.set(tx, 0.34, tz);
        group.add(trunk);

        const crown = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 16, 16),
          new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.72 })
        );
        crown.position.set(tx, 0.68, tz);
        crown.castShadow = true;
        group.add(crown);
      });

      // Yellow 3D Ruler matching exact visualLen in foreground!
      const ruler = new THREE.Mesh(
        new THREE.BoxGeometry(visualLen, 0.14, 0.55),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38, metalness: 0.1 })
      );
      ruler.position.set(0, 0.07, 1.65);
      ruler.castShadow = true;
      group.add(ruler);

      // End tick posts on ruler
      const postMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
      [-visualLen / 2, visualLen / 2].forEach((px) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.58), postMat);
        post.position.set(px, 0.21, 1.65);
        group.add(post);
      });

      // Compass disc in back-right corner
      const compass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 0.08, 24),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
      );
      compass.position.set(3.4, 0.04, -2.0);
      group.add(compass);
      const needle = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.42, 4),
        new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.3 })
      );
      needle.rotation.x = -Math.PI / 2;
      needle.position.set(3.4, 0.12, -2.14);
      group.add(needle);

      const uTag = createLabelSprite('U', '#5b21b6', '#ffffff', 0.008);
      uTag.position.set(3.4, 0.65, -2.15);
      group.add(uTag);

      // Labels
      const realTag = createLabelSprite(
        `Ukuran Asli: ${formattedReal}`,
        '#5b21b6',
        '#ffffff',
        0.009
      );
      realTag.position.set(0, 1.85, -0.8);
      group.add(realTag);

      const rulerTag = createLabelSprite(
        `Denah: ${mapCm} cm  (1 : ${formatIdNumber(scaleDenom)})`,
        '#0f172a',
        '#fde047',
        0.008
      );
      rulerTag.position.set(0, 0.72, 1.65);
      group.add(rulerTag);
    } else {
      // Mode Laju Perubahan Rata-rata: 3D Slope Wedge Ramp
      const originX = -3.1;
      const plotW = 6.2;
      const plotH = 3.4;
      const to3DX = (x: number) => originX + (x / 6) * plotW;
      const to3DY = (y: number) => Math.max(0.15, (y / 160) * plotH);

      const px1 = to3DX(x1);
      const py1 = to3DY(y1);
      const px2 = to3DX(x2);
      const py2 = to3DY(y2);

      // Extruded right-triangle wedge representing Δx and Δy
      const shape = new THREE.Shape();
      shape.moveTo(px1, py1);
      shape.lineTo(px2, py1);
      shape.lineTo(px2, py2);
      shape.closePath();

      const wedgeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
      const wedge = new THREE.Mesh(
        wedgeGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0xa78bfa,
          roughness: 0.3,
          metalness: 0.05,
          transparent: true,
          opacity: 0.65,
        })
      );
      wedge.position.z = -0.45;
      wedge.castShadow = true;
      group.add(wedge);

      // Slope tube connecting (x1,y1) -> (x2,y2)
      const slopeCurve = new THREE.LineCurve3(
        new THREE.Vector3(px1, py1, 0),
        new THREE.Vector3(px2, py2, 0)
      );
      const slopeTube = new THREE.Mesh(
        new THREE.TubeGeometry(slopeCurve, 12, 0.085, 12, false),
        new THREE.MeshStandardMaterial({ color: 0x5b21b6, roughness: 0.25, metalness: 0.3 })
      );
      group.add(slopeTube);

      // Start & End beacon markers
      const p1Dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.2 })
      );
      p1Dot.position.set(px1, py1, 0);
      group.add(p1Dot);

      const p2Dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2 })
      );
      p2Dot.position.set(px2, py2, 0);
      group.add(p2Dot);

      // Support pillars down to floor
      const pMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6 });
      const pil1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, py1, 10), pMat);
      pil1.position.set(px1, py1 / 2, 0);
      group.add(pil1);
      const pil2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, py2, 10), pMat);
      pil2.position.set(px2, py2 / 2, 0);
      group.add(pil2);

      const dxTag = createLabelSprite(`Δx = ${formatIdNumber(deltaX, 1)} jam`, '#5b21b6', '#ffffff', 0.008);
      dxTag.position.set((px1 + px2) / 2, Math.max(0.28, py1 - 0.38), 0.72);
      group.add(dxTag);

      const dyTag = createLabelSprite(`Δy = ${formatIdNumber(deltaY, 1)} km`, '#047857', '#ffffff', 0.008);
      dyTag.position.set(px2 + 0.9, (py1 + py2) / 2, 0.4);
      group.add(dyTag);

      const rateTag = createLabelSprite(
        `Laju = ${formatIdNumber(rate, 1)} km/jam`,
        '#0f172a',
        '#ede9fe',
        0.0085
      );
      rateTag.position.set((px1 + px2) / 2, Math.max(py1, py2) + 0.75, 0);
      group.add(rateTag);
    }

    studio.requestRender();
  }, [mode, scaleDenom, mapCm, formattedReal, x1, y1, x2, y2, deltaX, deltaY, rate]);

  return (
    <div className="relative w-full h-[330px] sm:h-[360px] rounded-2xl overflow-hidden border border-violet-300 bg-[#f4f0ff]">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute top-2.5 left-2.5 bg-white/95 border border-violet-200 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-violet-950 shadow-xs">
        Mode 3D · Geser untuk memutar · Scroll untuk zoom
      </div>
      <button
        type="button"
        onClick={() => studioRef.current?.resetCamera()}
        className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 bg-white/95 hover:bg-violet-50 border border-violet-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-violet-950 shadow-xs cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Reset Kamera
      </button>
    </div>
  );
}
