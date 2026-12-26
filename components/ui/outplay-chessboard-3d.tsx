import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export interface OutplayChessboard3DProps {
  className?: string;
}

function createRoundedSquareShape(size: number, radius: number): THREE.Shape {
  const half = size / 2;
  const r = Math.min(radius, half - 0.001);
  const shape = new THREE.Shape();

  shape.moveTo(-half + r, -half);
  shape.lineTo(half - r, -half);
  shape.absarc(half - r, -half + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(half, half - r);
  shape.absarc(half - r, half - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-half + r, half);
  shape.absarc(-half + r, half - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-half, -half + r);
  shape.absarc(-half + r, -half + r, r, Math.PI, (Math.PI * 3) / 2, false);

  return shape;
}

function createRoundedRingShape(
  outerSize: number,
  outerRadius: number,
  innerSize: number,
  innerRadius: number,
): THREE.Shape {
  const outer = createRoundedSquareShape(outerSize, outerRadius);
  const half = innerSize / 2;
  const r = Math.min(innerRadius, half - 0.001);
  const hole = new THREE.Path();

  // Clockwise hole inside counter-clockwise outer boundary
  hole.moveTo(-half + r, -half);
  hole.absarc(-half + r, -half + r, r, (Math.PI * 3) / 2, Math.PI, true);
  hole.lineTo(-half, half - r);
  hole.absarc(-half + r, half - r, r, Math.PI, Math.PI / 2, true);
  hole.lineTo(half - r, half);
  hole.absarc(half - r, half - r, r, Math.PI / 2, 0, true);
  hole.lineTo(half, -half + r);
  hole.absarc(half - r, -half + r, r, 0, -Math.PI / 2, true);
  hole.lineTo(-half + r, -half);

  outer.holes.push(hole);
  return outer;
}

function detectSoftwareWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const probeCanvas = document.createElement("canvas");
    const gl =
      (probeCanvas.getContext("webgl2") as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext("webgl") as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "");
    return /swiftshader|llvmpipe|software/i.test(rendererStr);
  } catch {
    return true;
  }
}

export function OutplayChessboard3D({ className = "" }: OutplayChessboard3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer | null = null;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: "high-performance",
        preserveDrawingBuffer: true,
      });
    } catch {
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(26, 1.6, 0.1, 100);
    camera.position.set(10.6, 11.8, 15.0);
    camera.lookAt(0, -0.35, 0);

    // Studio 3-point lighting for controlled dark-monochrome reflections
    const hemiLight = new THREE.HemisphereLight(0xb2bdd4, 0x090a0d, 0.58);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf6f7fa, 2.35);
    keyLight.position.set(-7.5, 13.0, 8.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9fb4d8, 1.9);
    rimLight.position.set(10.5, 5.2, -9.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x7c8498, 0.72);
    fillLight.position.set(6.5, 3.2, 11.5);
    scene.add(fillLight);

    const boardGroup = new THREE.Group();
    boardGroup.rotation.y = 0.08;
    scene.add(boardGroup);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    // 1. Thick rounded obsidian plinth frame
    const plinthShape = createRoundedSquareShape(9.5, 0.62);
    const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, {
      depth: 0.54,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.14,
      bevelSegments: 6,
      curveSegments: 24,
    });
    plinthGeo.rotateX(-Math.PI / 2);
    geometries.push(plinthGeo);

    const plinthMat = new THREE.MeshPhysicalMaterial({
      color: 0x111318,
      roughness: 0.56,
      metalness: 0.34,
      clearcoat: 0.2,
      clearcoatRoughness: 0.38,
      envMapIntensity: 1.05,
    });
    materials.push(plinthMat);

    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.position.y = -0.68;
    boardGroup.add(plinthMesh);

    // 2. Continuous brushed gunmetal perimeter trim band wrapping the outer plinth side wall
    const trimShape = createRoundedRingShape(9.84, 0.74, 9.1, 0.48);
    const trimGeo = new THREE.ExtrudeGeometry(trimShape, {
      depth: 0.085,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 5,
      curveSegments: 24,
    });
    trimGeo.rotateX(-Math.PI / 2);
    geometries.push(trimGeo);

    const trimMat = new THREE.MeshPhysicalMaterial({
      color: 0x6f7786,
      metalness: 0.92,
      roughness: 0.2,
      clearcoat: 0.28,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.5,
    });
    materials.push(trimMat);

    const trimMesh = new THREE.Mesh(trimGeo, trimMat);
    trimMesh.position.y = -0.44;
    boardGroup.add(trimMesh);

    // 3. Recessed carbon bed underneath the 8x8 tile grid
    const bedGeo = new THREE.BoxGeometry(8.26, 0.06, 8.26);
    geometries.push(bedGeo);

    const bedMat = new THREE.MeshStandardMaterial({
      color: 0x050608,
      roughness: 0.9,
      metalness: 0.08,
    });
    materials.push(bedMat);

    const bedMesh = new THREE.Mesh(bedGeo, bedMat);
    bedMesh.position.y = 0.02;
    boardGroup.add(bedMesh);

    // 4. Subtle metallic inner fillet framing the 8x8 playing surface
    const filletShape = createRoundedRingShape(8.46, 0.18, 8.14, 0.09);
    const filletGeo = new THREE.ExtrudeGeometry(filletShape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 3,
      curveSegments: 16,
    });
    filletGeo.rotateX(-Math.PI / 2);
    geometries.push(filletGeo);

    const filletMat = new THREE.MeshPhysicalMaterial({
      color: 0x454b57,
      metalness: 0.88,
      roughness: 0.25,
      envMapIntensity: 1.25,
    });
    materials.push(filletMat);

    const filletMesh = new THREE.Mesh(filletGeo, filletMat);
    filletMesh.position.y = 0.005;
    boardGroup.add(filletMesh);

    // 5. 64 raised beveled 3D chess squares (black obsidian & dark architectural graphite)
    const tileShape = createRoundedSquareShape(0.9, 0.035);
    const tileGeo = new THREE.ExtrudeGeometry(tileShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.032,
      bevelSegments: 4,
      curveSegments: 8,
    });
    tileGeo.rotateX(-Math.PI / 2);
    geometries.push(tileGeo);

    const darkSquareMat = new THREE.MeshPhysicalMaterial({
      color: 0x08090c,
      roughness: 0.28,
      metalness: 0.22,
      clearcoat: 0.46,
      clearcoatRoughness: 0.24,
      envMapIntensity: 1.05,
    });
    const graphiteSquareMat = new THREE.MeshPhysicalMaterial({
      color: 0x262b35,
      roughness: 0.42,
      metalness: 0.28,
      clearcoat: 0.25,
      clearcoatRoughness: 0.32,
      envMapIntensity: 1.18,
    });
    materials.push(darkSquareMat, graphiteSquareMat);

    const darkSquares = new THREE.InstancedMesh(tileGeo, darkSquareMat, 32);
    const graphiteSquares = new THREE.InstancedMesh(tileGeo, graphiteSquareMat, 32);

    const dummy = new THREE.Object3D();
    let darkIdx = 0;
    let graphiteIdx = 0;

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        dummy.position.set(col - 3.5, 0.07, row - 3.5);
        dummy.updateMatrix();
        if ((row + col) % 2 === 0) {
          graphiteSquares.setMatrixAt(graphiteIdx++, dummy.matrix);
        } else {
          darkSquares.setMatrixAt(darkIdx++, dummy.matrix);
        }
      }
    }

    darkSquares.instanceMatrix.needsUpdate = true;
    graphiteSquares.instanceMatrix.needsUpdate = true;
    darkSquares.computeBoundingSphere();
    graphiteSquares.computeBoundingSphere();

    boardGroup.add(darkSquares, graphiteSquares);

    let rafId = 0;
    let disposed = false;

    const renderOnce = () => {
      if (disposed || !renderer) return;
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      renderer.render(scene, camera);
    };

    const requestRender = () => {
      if (disposed || rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        renderOnce();
      });
    };

    const ro = new ResizeObserver(requestRender);
    ro.observe(host);
    renderOnce();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      darkSquares.dispose();
      graphiteSquares.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer?.dispose();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className={`relative w-full h-full pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}

export default OutplayChessboard3D;
