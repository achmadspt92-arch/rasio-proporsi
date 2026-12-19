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

interface InverseProportion3DCanvasProps {
  scenario: 'speed' | 'workers';
  activeX: number;
  activeY: number;
  constantK: number;
  maxX: number;
  maxY: number;
  showTrapLine: boolean;
}

function buildMiniCar(): THREE.Group {
  const car = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.3, 0.52),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.28, metalness: 0.35 })
  );
  body.position.y = 0.26;
  body.castShadow = true;
  car.add(body);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.25, 0.44),
    new THREE.MeshStandardMaterial({ color: 0xfff7ed, roughness: 0.2, metalness: 0.1 })
  );
  cabin.position.set(-0.05, 0.52, 0);
  cabin.castShadow = true;
  car.add(cabin);

  const wheelGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.1, 18);
  wheelGeo.rotateX(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75 });
  const positions: Array<[number, number, number]> = [
    [-0.28, 0.14, 0.27],
    [0.28, 0.14, 0.27],
    [-0.28, 0.14, -0.27],
    [0.28, 0.14, -0.27],
  ];
  positions.forEach(([x, y, z]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(x, y, z);
    car.add(w);
  });

  const headLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.1, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.4 })
  );
  headLight.position.set(0.49, 0.28, 0);
  car.add(headLight);
  return car;
}

function buildMiniWorker(colorHex: number): THREE.Group {
  const person = new THREE.Group();
  const legs = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.28, 12),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
  );
  legs.position.y = 0.14;
  person.add(legs);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.11, 0.34, 14),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.55 })
  );
  torso.position.y = 0.45;
  torso.castShadow = true;
  person.add(torso);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.65 })
  );
  head.position.y = 0.74;
  person.add(head);

  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.135, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.1 })
  );
  helmet.position.y = 0.77;
  person.add(helmet);
  return person;
}

export function InverseProportion3DCanvas({
  scenario,
  activeX,
  activeY,
  constantK,
  maxX,
  maxY,
  showTrapLine,
}: InverseProportion3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const studioRef = useRef<StudioContext | null>(null);
  const contentGroupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const studio = createStudioScene({
      container: mountRef.current,
      bgColor: 0xfff5ea,
      fogColor: 0xfff5ea,
      fogNear: 16,
      fogFar: 38,
      cameraPos: [4.8, 5.2, 7.8],
      target: [0, 1.3, 0],
      minDistance: 4.5,
      maxDistance: 16,
    });

    const floorTex = createGridFloorTexture('#fffdf9', '#fed7aa', '#fb923c', studio.renderer);
    floorTex.repeat.set(2, 2);
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 0.24, 6.2),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.76, metalness: 0.03 })
    );
    floor.position.y = -0.12;
    floor.receiveShadow = true;
    studio.scene.add(floor);

    const axisMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.2 });
    const xAxis = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.08, 0.1), axisMat);
    xAxis.position.set(0.2, 0.04, 1.8);
    studio.scene.add(xAxis);

    const yAxis = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4.1, 0.1), axisMat);
    yAxis.position.set(-3.1, 2.05, 1.8);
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

    const isSpeed = scenario === 'speed';
    const minX = isSpeed ? 20 : 2;
    const originX = -3.1;
    const plotW = 6.2;
    const plotH = 3.7;
    const zBack = 0.0;

    const to3DX = (x: number) => originX + (x / maxX) * plotW;
    const to3DY = (y: number) => Math.min(plotH, (y / maxY) * plotH);

    // Constant-area translucent 3D slab (proves x * y = k!)
    const slabW = Math.max(0.25, to3DX(activeX) - originX);
    const slabH = Math.max(0.25, to3DY(activeY));
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(slabW, slabH, 1.35),
      new THREE.MeshPhysicalMaterial({
        color: 0xfb923c,
        roughness: 0.25,
        metalness: 0.05,
        transparent: true,
        opacity: 0.45,
        clearcoat: 0.5,
      })
    );
    slab.position.set(originX + slabW / 2, slabH / 2, 0.68);
    group.add(slab);

    // Crisp wireframe edge on slab
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(slabW, slabH, 1.35)),
      new THREE.LineBasicMaterial({ color: 0x9a3412 })
    );
    edges.position.copy(slab.position);
    group.add(edges);

    // Hyperbola 3D curve tube
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 36; i++) {
      const x = minX + ((maxX - minX) * i) / 36;
      const y = constantK / x;
      pts.push(new THREE.Vector3(to3DX(x), 0.08 + to3DY(y), zBack + 1.5));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 48, 0.08, 12, false),
      new THREE.MeshStandardMaterial({
        color: 0xea580c,
        roughness: 0.25,
        metalness: 0.3,
        emissive: 0xc2410c,
        emissiveIntensity: 0.16,
      })
    );
    group.add(tube);

    // Optional Trap comparison straight line
    if (showTrapLine) {
      const baseX = isSpeed ? 60 : 6;
      const baseY = constantK / baseX;
      const endY = Math.min(maxY, (maxX / baseX) * baseY);
      const trapCurve = new THREE.LineCurve3(
        new THREE.Vector3(originX, 0.08, 1.52),
        new THREE.Vector3(to3DX(maxX), 0.08 + to3DY(endY), 1.52)
      );
      const trapTube = new THREE.Mesh(
        new THREE.TubeGeometry(trapCurve, 12, 0.035, 8, false),
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.6 })
      );
      group.add(trapTube);

      const trapLabel = createLabelSprite('Jebakan (Garis Lurus)', '#475569', '#ffffff', 0.0068);
      trapLabel.position.set(to3DX(maxX * 0.72), 0.45 + to3DY(endY * 0.72), 1.65);
      group.add(trapLabel);
    }

    // Active glowing sphere marker on hyperbola
    const activePt = new THREE.Vector3(to3DX(activeX), 0.08 + to3DY(activeY), 1.5);
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 20, 20),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        roughness: 0.18,
        metalness: 0.2,
        emissive: 0xd97706,
        emissiveIntensity: 0.35,
      })
    );
    dot.position.copy(activePt);
    group.add(dot);

    // Area label inside slab front
    const areaLabel = createLabelSprite(`Luas Tetap = ${constantK}`, '#9a3412', '#fff7ed', 0.008);
    areaLabel.position.set(originX + slabW / 2, slabH / 2 + 0.1, 1.52);
    group.add(areaLabel);

    const ptLabel = createLabelSprite(
      `(${activeX}, ${formatIdNumber(activeY, 2)} ${isSpeed ? 'jam' : 'hari'})`,
      '#0f172a',
      '#fde68a',
      0.008
    );
    ptLabel.position.set(
      Math.min(activePt.x + 0.3, 2.3),
      Math.min(activePt.y + 0.58, 3.85),
      1.6
    );
    group.add(ptLabel);

    // Contextual 3D Actors on foreground lane (z = -1.6)
    if (isSpeed) {
      const road = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 0.05, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 })
      );
      road.position.set(0.0, 0.025, -1.65);
      road.receiveShadow = true;
      group.add(road);

      const car = buildMiniCar();
      // Position car further along road when speed is faster!
      const t = (activeX - minX) / (maxX - minX);
      car.position.set(-2.5 + t * 4.8, 0.05, -1.65);
      group.add(car);

      const carTag = createLabelSprite(`${activeX} km/jam`, '#ea580c', '#ffffff', 0.0072);
      carTag.position.set(car.position.x, 1.08, -1.65);
      group.add(carTag);
    } else {
      // Render stylized 3D workers (up to 10 shown visually cleanly)
      const shownCount = Math.min(10, Math.round(activeX));
      const palette = [0x0284c7, 0x059669, 0xea580c, 0x7c3aed, 0xd97706];
      const spacing = Math.min(0.62, 5.2 / Math.max(1, shownCount - 1 || 1));
      const startX = -((shownCount - 1) * spacing) / 2;
      for (let i = 0; i < shownCount; i++) {
        const worker = buildMiniWorker(palette[i % palette.length]);
        worker.position.set(startX + i * spacing, 0.0, -1.65);
        group.add(worker);
      }
      const workerTag = createLabelSprite(
        `${activeX} pekerja aktif`,
        '#c2410c',
        '#ffffff',
        0.0075
      );
      workerTag.position.set(0, 1.32, -1.65);
      group.add(workerTag);
    }

    studio.requestRender();
  }, [scenario, activeX, activeY, constantK, maxX, maxY, showTrapLine]);

  return (
    <div className="relative w-full h-[330px] sm:h-[360px] rounded-2xl overflow-hidden border border-orange-300 bg-[#fff5ea]">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute top-2.5 left-2.5 bg-white/95 border border-orange-200 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-orange-950 shadow-xs">
        Mode 3D · Geser untuk memutar · Scroll untuk zoom
      </div>
      <button
        type="button"
        onClick={() => studioRef.current?.resetCamera()}
        className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 bg-white/95 hover:bg-orange-50 border border-orange-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-orange-950 shadow-xs cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Reset Kamera
      </button>
    </div>
  );
}
