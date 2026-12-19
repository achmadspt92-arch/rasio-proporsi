import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RotateCcw } from 'lucide-react';
import {
  createContactShadow,
  createLabelSprite,
  createStudioScene,
  disposeGroupChildren,
  StudioContext,
} from '../threeHelpers';
import { formatIdNumber } from '../../../data/curriculumData';

interface Ratio3DCanvasProps {
  mode: 'same' | 'different';
  waterMl: number;
  syrupMl: number;
  cups: number;
  sugarSpoons: number;
}

function createGraduationTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(6, 95, 70, 0.85)';
  ctx.fillStyle = 'rgba(6, 95, 70, 0.92)';
  ctx.font = 'bold 24px "IBM Plex Mono", monospace';
  ctx.textBaseline = 'middle';

  const marks = [100, 200, 300, 400, 500, 600, 700];
  marks.forEach((ml) => {
    const y = 480 - (ml / 750) * 420;
    ctx.lineWidth = ml % 200 === 0 ? 5 : 3;
    const len = ml % 200 === 0 ? 80 : 48;
    ctx.beginPath();
    ctx.moveTo(220, y);
    ctx.lineTo(220 + len, y);
    ctx.stroke();
    if (ml % 200 === 0 || ml === 700) {
      ctx.fillText(`${ml}`, 140, y);
    }
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Ratio3DCanvas({
  mode,
  waterMl,
  syrupMl,
  cups,
  sugarSpoons,
}: Ratio3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const studioRef = useRef<StudioContext | null>(null);
  const contentGroupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const studio = createStudioScene({
      container: mountRef.current,
      bgColor: 0xe6f8f1,
      fogColor: 0xe6f8f1,
      fogNear: 12,
      fogFar: 32,
      cameraPos: [0, 3.6, 6.8],
      target: [0, 1.45, 0],
      minDistance: 3.5,
      maxDistance: 13,
    });

    // Studio wooden/mint tabletop disk
    const tableGeo = new THREE.CylinderGeometry(5.5, 5.8, 0.3, 48);
    const tableMat = new THREE.MeshStandardMaterial({
      color: 0xf8fffc,
      roughness: 0.72,
      metalness: 0.04,
    });
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.position.y = -0.15;
    table.receiveShadow = true;
    studio.scene.add(table);

    const rimGeo = new THREE.TorusGeometry(5.5, 0.06, 12, 64);
    rimGeo.rotateX(Math.PI / 2);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      roughness: 0.35,
      metalness: 0.2,
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.position.y = 0.0;
    studio.scene.add(rim);

    studio.scene.add(createContactShadow(3.0, 0.25));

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

    if (mode === 'same') {
      const totalMl = waterMl + syrupMl;
      const syrupRatio = syrupMl / totalMl;

      // Coaster base (composite multi-part)
      const coasterGroup = new THREE.Group();
      const woodCoaster = new THREE.Mesh(
        new THREE.CylinderGeometry(1.75, 1.85, 0.14, 40),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.82, metalness: 0.05 })
      );
      woodCoaster.position.y = 0.07;
      woodCoaster.castShadow = true;
      woodCoaster.receiveShadow = true;
      coasterGroup.add(woodCoaster);

      const steelRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.76, 0.035, 12, 48),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.9 })
      );
      steelRing.rotation.x = Math.PI / 2;
      steelRing.position.y = 0.14;
      coasterGroup.add(steelRing);
      group.add(coasterGroup);

      // Liquid heights inside beaker (interior bottom at y = 0.28, max height = 2.75)
      const maxH = 2.65;
      const baseInnerY = 0.28;
      const syrupH = Math.max(0.14, (syrupMl / 750) * maxH);
      const waterH = Math.max(0.18, (waterMl / 750) * maxH);
      const totalH = Math.min(maxH + 0.15, syrupH + waterH);

      // Bottom concentrated syrup layer
      const syrupColor = new THREE.Color().setHSL(0.43, 0.78, 0.34 - syrupRatio * 0.08);
      const syrupMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(1.22, 1.15, syrupH, 36),
        new THREE.MeshStandardMaterial({
          color: syrupColor,
          roughness: 0.18,
          metalness: 0.05,
        })
      );
      syrupMesh.position.y = baseInnerY + syrupH / 2;
      syrupMesh.renderOrder = 2;
      group.add(syrupMesh);

      // Upper mixed water/drink layer
      const upperColor = new THREE.Color(0x6ee7b7).lerp(new THREE.Color(0x059669), syrupRatio * 0.75);
      const waterMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(1.24, 1.22, Math.max(0.12, totalH - syrupH), 36),
        new THREE.MeshPhysicalMaterial({
          color: upperColor,
          roughness: 0.12,
          metalness: 0.0,
          transparent: true,
          opacity: 0.72 + syrupRatio * 0.16,
          clearcoat: 1.0,
        })
      );
      waterMesh.position.y = baseInnerY + syrupH + (totalH - syrupH) / 2;
      waterMesh.renderOrder = 3;
      group.add(waterMesh);

      // Top glossy liquid surface meniscus
      const meniscus = new THREE.Mesh(
        new THREE.CircleGeometry(1.24, 36),
        new THREE.MeshPhysicalMaterial({
          color: 0xa7f3d0,
          roughness: 0.05,
          clearcoat: 1,
          transparent: true,
          opacity: 0.85,
        })
      );
      meniscus.rotation.x = -Math.PI / 2;
      meniscus.position.y = baseInnerY + totalH + 0.005;
      meniscus.renderOrder = 4;
      group.add(meniscus);

      // Floating 3D ice cubes
      const icePositions: Array<[number, number, number]> = [
        [-0.38, 0.2, -0.25],
        [0.42, 0.52, 0.18],
        [-0.08, 0.34, 0.48],
      ];
      const iceMat = new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        roughness: 0.12,
        metalness: 0,
        transparent: true,
        opacity: 0.72,
        clearcoat: 1,
      });
      icePositions.forEach(([ix, rot, iz], i) => {
        const ice = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.42), iceMat);
        ice.position.set(ix, baseInnerY + totalH - 0.14 - i * 0.03, iz);
        ice.rotation.set(rot, rot * 1.4, -rot * 0.6);
        ice.renderOrder = 5;
        group.add(ice);
      });

      // Playful bubbles inside liquid
      const bubbleGeo = new THREE.SphereGeometry(0.06, 12, 12);
      const bubbleMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.05,
        metalness: 0.1,
        transparent: true,
        opacity: 0.7,
      });
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const r = 0.45 + (i % 3) * 0.24;
        const b = new THREE.Mesh(bubbleGeo, bubbleMat);
        b.position.set(
          Math.cos(angle) * r,
          baseInnerY + 0.18 + ((i * 0.33) % Math.max(0.3, totalH - 0.3)),
          Math.sin(angle) * r
        );
        b.scale.setScalar(0.65 + (i % 3) * 0.35);
        b.renderOrder = 4;
        group.add(b);
      }

      // Composite glass beaker profile via LatheGeometry
      const points = [
        new THREE.Vector2(0, 0.14),
        new THREE.Vector2(1.24, 0.14),
        new THREE.Vector2(1.32, 0.22),
        new THREE.Vector2(1.38, 3.05),
        new THREE.Vector2(1.52, 3.16),
        new THREE.Vector2(1.46, 3.22),
        new THREE.Vector2(1.30, 3.06),
        new THREE.Vector2(1.25, 0.28),
        new THREE.Vector2(0, 0.28),
      ];
      const beakerGeo = new THREE.LatheGeometry(points, 44);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.06,
        metalness: 0.08,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        clearcoat: 1.0,
        side: THREE.DoubleSide,
      });
      const beaker = new THREE.Mesh(beakerGeo, glassMat);
      beaker.renderOrder = 10;
      group.add(beaker);

      // Graduation tick overlay cylinder
      const gradTex = createGraduationTexture();
      const gradMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(1.41, 1.35, 2.8, 32, 1, true, -Math.PI * 0.35, Math.PI * 0.7),
        new THREE.MeshBasicMaterial({
          map: gradTex,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      gradMesh.position.y = 1.62;
      gradMesh.renderOrder = 11;
      group.add(gradMesh);

      // Crisp 3D Label Sprites
      const totalLabel = createLabelSprite(`Total: ${totalMl} mL`, '#065f46', '#ffffff', 0.01);
      totalLabel.position.set(0, 3.65, 0);
      group.add(totalLabel);

      const waterTag = createLabelSprite(`Air: ${waterMl} mL`, '#0284c7', '#ffffff', 0.0085);
      waterTag.position.set(2.15, baseInnerY + Math.min(totalH, syrupH + waterH * 0.55), 0);
      group.add(waterTag);

      const syrupTag = createLabelSprite(`Sirup: ${syrupMl} mL`, '#059669', '#ffffff', 0.0085);
      syrupTag.position.set(-2.15, baseInnerY + syrupH * 0.55, 0);
      group.add(syrupTag);
    } else {
      // Mode Satuan Berbeda: 3D Tea Cups row + stacked Sugar Cubes!
      const cupSpacing = 1.35;
      const startX = -((cups - 1) * cupSpacing) / 2;

      for (let i = 0; i < cups; i++) {
        const cupGroup = new THREE.Group();
        cupGroup.position.set(startX + i * cupSpacing, 0, 0.55);

        // Saucer
        const saucer = new THREE.Mesh(
          new THREE.CylinderGeometry(0.56, 0.42, 0.08, 28),
          new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.3, metalness: 0.1 })
        );
        saucer.position.y = 0.04;
        saucer.castShadow = true;
        saucer.receiveShadow = true;
        cupGroup.add(saucer);

        // Cup body
        const cupBody = new THREE.Mesh(
          new THREE.CylinderGeometry(0.42, 0.32, 0.78, 28),
          new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.28, metalness: 0.05 })
        );
        cupBody.position.y = 0.47;
        cupBody.castShadow = true;
        cupGroup.add(cupBody);

        // Handle
        const handle = new THREE.Mesh(
          new THREE.TorusGeometry(0.2, 0.05, 10, 20, Math.PI),
          new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.08 })
        );
        handle.position.set(0.39, 0.48, 0);
        handle.rotation.z = -Math.PI / 2;
        cupGroup.add(handle);

        // Tea liquid surface
        const tea = new THREE.Mesh(
          new THREE.CylinderGeometry(0.36, 0.36, 0.06, 24),
          new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.15, metalness: 0.05 })
        );
        tea.position.y = 0.84;
        cupGroup.add(tea);

        group.add(cupGroup);
      }

      // Sugar Cubes tray behind the cups
      const sugarGroup = new THREE.Group();
      sugarGroup.position.set(0, 0, -1.35);

      const tray = new THREE.Mesh(
        new THREE.BoxGeometry(Math.max(2.6, Math.min(sugarSpoons, 6) * 0.72 + 0.6), 0.12, 1.5),
        new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.45, metalness: 0.08 })
      );
      tray.position.y = 0.06;
      tray.castShadow = true;
      tray.receiveShadow = true;
      sugarGroup.add(tray);

      const cubeGeo = new THREE.BoxGeometry(0.42, 0.42, 0.42);
      const cubeMat = new THREE.MeshStandardMaterial({
        color: 0xfffbeb,
        roughness: 0.65,
        metalness: 0.02,
      });

      for (let i = 0; i < sugarSpoons; i++) {
        const col = i % 6;
        const row = Math.floor(i / 6);
        const cube = new THREE.Mesh(cubeGeo, cubeMat);
        cube.position.set(
          (col - (Math.min(sugarSpoons, 6) - 1) / 2) * 0.62,
          0.34 + row * 0.45,
          0
        );
        cube.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.14;
        cube.castShadow = true;
        sugarGroup.add(cube);
      }

      group.add(sugarGroup);

      const sugarLabel = createLabelSprite(
        `${sugarSpoons} sendok gula`,
        '#059669',
        '#ffffff',
        0.0095
      );
      sugarLabel.position.set(0, 1.55 + Math.floor((sugarSpoons - 1) / 6) * 0.42, -1.35);
      group.add(sugarLabel);

      const cupLabel = createLabelSprite(
        `${cups} gelas teh (${formatIdNumber(sugarSpoons / cups, 2)}/gelas)`,
        '#0284c7',
        '#ffffff',
        0.0095
      );
      cupLabel.position.set(0, 1.65, 0.55);
      group.add(cupLabel);
    }

    studio.requestRender();
  }, [mode, waterMl, syrupMl, cups, sugarSpoons]);

  return (
    <div className="relative w-full h-[330px] sm:h-[360px] rounded-2xl overflow-hidden border border-emerald-300 bg-[#e6f8f1]">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute top-2.5 left-2.5 bg-white/95 border border-emerald-200 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-emerald-950 shadow-xs">
        Mode 3D · Geser untuk memutar · Scroll untuk zoom
      </div>
      <button
        type="button"
        onClick={() => studioRef.current?.resetCamera()}
        className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 bg-white/95 hover:bg-emerald-50 border border-emerald-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-emerald-950 shadow-xs cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Reset Kamera
      </button>
    </div>
  );
}
