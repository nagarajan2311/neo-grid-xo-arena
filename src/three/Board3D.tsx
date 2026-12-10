import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type {
  CameraPreset,
  CellValue,
  GridSize,
  Mark,
  PlasticThemePalette,
  ScreenState,
  WinResult,
} from '../types/game';
import {
  buildPlasticOMesh,
  buildPlasticXMesh,
  createBeveledSlabGeometry,
  createContactShadowTexture,
  createPieceGeometryPack,
  createPlasticMicroGrainTexture,
  type PieceGeometryPack,
} from './proceduralAssets';

interface Board3DProps {
  board: CellValue[];
  gridSize: GridSize;
  currentTurn: Mark;
  screen: ScreenState;
  isLocked: boolean;
  lastMoveIndex: number | null;
  winResult: WinResult | null;
  theme: PlasticThemePalette;
  cameraPreset: CameraPreset;
  cameraResetSignal: number;
  onCellClick: (index: number) => void;
}

interface AnimatedPiece {
  group: THREE.Group;
  mark: Mark;
  baseY: number;
  y: number;
  vy: number;
  scale: number;
  vScale: number;
  isWinning: boolean;
}

interface ConfettiChip {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  life: number;
}

const BOARD_SPAN = 6.2;
const CHASSIS_HEIGHT = 0.24;
const TRAY_BOTTOM_Y = 0.23;
const TRAY_HEIGHT = 0.04;
const TILE_HEIGHT = 0.105;
const TILE_BOTTOM_Y = 0.26;
const TILE_TOP_Y = TILE_BOTTOM_Y + TILE_HEIGHT;

// Reusable module-scope math objects (zero GC allocations inside render loop)
const _pointerNdc = new THREE.Vector2();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _tmpColorA = new THREE.Color();
const _tmpColorB = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function getCameraGoal(
  preset: CameraPreset,
  screen: ScreenState,
  aspect: number,
  isPortraitViewport: boolean
): [THREE.Vector3, THREE.Vector3] {
  const safeAspect = Math.max(0.45, aspect);
  const vFovRad = THREE.MathUtils.degToRad(40);
  const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * safeAspect);
  const limitingHalfFov = Math.min(vFovRad / 2, hFovRad / 2);

  let basePos: THREE.Vector3;
  let target: THREE.Vector3;
  let requiredRadius: number;

  if (screen === 'TITLE_MENU') {
    basePos = new THREE.Vector3(5.6, 6.8, 6.4);
    target = new THREE.Vector3(0, 0.16, 0.1);

    if (isPortraitViewport && safeAspect < 1.05) {
      // Narrow phone portrait: make board smaller (~48% width)
      // and raise it cleanly toward "Think · Play · Win" so both flanking X & O cartoons stay 100% uncovered
      const offset = basePos.clone().sub(target);
      const currentDist = offset.length();
      const targetHalfWidth = 9.1;
      const desiredDist = Math.max(currentDist, targetHalfWidth / Math.tan(hFovRad / 2));
      offset.multiplyScalar(desiredDist / currentDist);

      const halfHeight = desiredDist * Math.tan(vFovRad / 2);
      const liftY = halfHeight * (safeAspect < 0.9 ? 0.42 : 0.22);
      target.y -= liftY;
      return [target.clone().add(offset), target];
    }

    requiredRadius = 5.15;
  } else if (screen === 'GRID_SELECT') {
    basePos = new THREE.Vector3(0.0, 8.6, 5.2);
    target = new THREE.Vector3(0, 0.16, 0.08);
    requiredRadius = 4.65;
  } else if (preset === 'top') {
    basePos = new THREE.Vector3(0.0, 10.2, 0.85);
    target = new THREE.Vector3(0, 0.16, 0);
    requiredRadius = 4.25;
  } else if (preset === 'angled') {
    basePos = new THREE.Vector3(5.2, 6.6, 6.4);
    target = new THREE.Vector3(0, 0.16, 0);
    requiredRadius = 5.15;
  } else {
    basePos = new THREE.Vector3(0.0, 7.9, 5.4);
    target = new THREE.Vector3(0, 0.16, 0.08);
    requiredRadius = 4.55;
  }

  const offset = basePos.clone().sub(target);
  const currentDist = offset.length();
  let minFitDist = requiredRadius / Math.sin(limitingHalfFov);

  // Guarantee the 3D board stays strictly between the Blue X cartoon (left <= 32%)
  // and Pink O cartoon (right >= 69.5%) without truncating them
  if (screen === 'TITLE_MENU') {
    const mascotSafeHorizontalDist = 14.2 / Math.tan(hFovRad / 2);
    minFitDist = Math.max(minFitDist, mascotSafeHorizontalDist);
  } else if (isPortraitViewport || safeAspect < 1.35) {
    const mascotSafeHorizontalDist = 11.4 / Math.tan(hFovRad / 2);
    minFitDist = Math.max(minFitDist, mascotSafeHorizontalDist);
  }

  if (minFitDist > currentDist) {
    offset.multiplyScalar(minFitDist / currentDist);
  }

  // On portrait or square/narrow aspect ratios during gameplay, gently raise the board
  // toward the clear upper-middle sky so the lower X and O mascots stay 100% uncovered
  if (screen === 'PLAYING' && (isPortraitViewport || safeAspect < 1.32)) {
    const finalDist = offset.length();
    const halfHeight = finalDist * Math.tan(vFovRad / 2);
    const liftY = halfHeight * (safeAspect < 1.0 ? 0.24 : 0.16);
    target.y -= liftY;
  }

  return [target.clone().add(offset), target];
}

function buildShowcaseBoard(gridSize: GridSize): CellValue[] {
  const cells: CellValue[] = Array<CellValue>(gridSize * gridSize).fill(null);
  if (gridSize === 3) {
    cells[0] = 'X';
    cells[4] = 'X';
    cells[8] = 'O';
    cells[2] = 'O';
    cells[6] = 'X';
    cells[1] = 'O';
  } else if (gridSize === 6) {
    const xPos = [7, 14, 21, 26, 9, 16];
    const oPos = [8, 15, 20, 27, 13, 22];
    xPos.forEach((i) => (cells[i] = 'X'));
    oPos.forEach((i) => (cells[i] = 'O'));
  } else {
    const xPos = [20, 30, 40, 50, 31, 49, 24, 56];
    const oPos = [21, 29, 39, 41, 48, 32, 58, 22];
    xPos.forEach((i) => (cells[i] = 'X'));
    oPos.forEach((i) => (cells[i] = 'O'));
  }
  return cells;
}

export const Board3D: React.FC<Board3DProps> = ({
  board,
  gridSize,
  currentTurn,
  screen,
  isLocked,
  lastMoveIndex,
  winResult,
  theme,
  cameraPreset,
  cameraResetSignal,
  onCellClick,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  const propsRef = useRef({
    board,
    gridSize,
    currentTurn,
    screen,
    isLocked,
    lastMoveIndex,
    winResult,
    theme,
    cameraPreset,
    cameraResetSignal,
    onCellClick,
  });
  propsRef.current = {
    board,
    gridSize,
    currentTurn,
    screen,
    isLocked,
    lastMoveIndex,
    winResult,
    theme,
    cameraPreset,
    cameraResetSignal,
    onCellClick,
  };

  const syncHooksRef = useRef<{
    syncGrid?: () => void;
    syncPieces?: () => void;
    syncTheme?: () => void;
    syncCamera?: () => void;
    syncWinLine?: () => void;
  }>({});

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Khronos PBR Neutral tone mapping preserves pure blue (#0000FF) with zero ACES purple hue shift
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';

    const scene = new THREE.Scene();
    const initTheme = propsRef.current.theme;
    scene.background = null;

    // Mandatory studio environment map for crisp glossy plastic specular reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const initW = container.clientWidth || window.innerWidth;
    const initH = Math.max(1, container.clientHeight || window.innerHeight);
    const camera = new THREE.PerspectiveCamera(40, initW / initH, 0.1, 120);
    const [initPos, initTarget] = getCameraGoal(
      propsRef.current.cameraPreset,
      propsRef.current.screen,
      initW / initH,
      window.innerHeight > window.innerWidth
    );
    camera.position.copy(initPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(initTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 6.2;
    controls.maxDistance = 56.0;
    controls.minPolarAngle = 0.12;
    controls.maxPolarAngle = Math.PI / 2.25;
    controls.update();

    let camTransitionActive = false;
    _targetCamPos.copy(initPos);
    _targetLookAt.copy(initTarget);

    controls.addEventListener('start', () => {
      camTransitionActive = false;
    });

    // --- 3-Point Warm/Cool Studio Lighting Rig ---
    const hemiLight = new THREE.HemisphereLight(0xcbe2ff, 0x0b1224, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.95);
    keyLight.position.set(6.5, 11.5, 7.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 28;
    keyLight.shadow.camera.left = -6.5;
    keyLight.shadow.camera.right = 6.5;
    keyLight.shadow.camera.top = 6.5;
    keyLight.shadow.camera.bottom = -6.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.75);
    rimLight.position.set(-7.5, 6.0, -7.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.42);
    fillLight.position.set(-6.0, 4.5, 6.0);
    scene.add(fillLight);

    // --- Procedural Textures ---
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const grainTex = createPlasticMicroGrainTexture(maxAniso);
    const contactShadowTex = createContactShadowTexture();

    // --- Contact Shadow Grounding (transparent canvas blends seamlessly onto stone pedestal) ---
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.62,
    });
    const contactShadowGeo = new THREE.PlaneGeometry(BOARD_SPAN * 1.46, BOARD_SPAN * 1.46);
    const contactShadowMesh = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadowMesh.rotation.x = -Math.PI / 2;
    contactShadowMesh.position.y = -0.02;
    scene.add(contactShadowMesh);

    // --- Shared PBR Materials ---
    const frameMat = new THREE.MeshPhysicalMaterial({
      color: initTheme.frameColor,
      roughness: 0.52,
      metalness: 0.06,
      clearcoat: 0.22,
      clearcoatRoughness: 0.35,
      roughnessMap: grainTex,
    });

    const trayMat = new THREE.MeshStandardMaterial({
      color: initTheme.trayColor,
      roughness: 0.84,
      metalness: 0.02,
    });

    const bumperMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.24,
      metalness: 0.72,
    });

    const accentTrimMat = new THREE.MeshPhysicalMaterial({
      color: initTheme.accentColor,
      roughness: 0.2,
      metalness: 0.05,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
      emissive: new THREE.Color(initTheme.accentColor),
      emissiveIntensity: 0.22,
    });

    // Glossy Injection-Molded ABS Plastic Materials for X and O!
    // Calibrated so the 2x studio lighting rig lands directly on the cartoon X leg blue (#1678DD)
    // without exceeding Khronos Neutral's 0.76 desaturation shoulder or washing out with white IBL
    const xPlasticMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initTheme.xPlastic).multiplyScalar(0.44),
      metalness: 0.0,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      ior: 1.49,
      envMapIntensity: 0.16,
    });

    const xCapMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initTheme.xPlastic).multiplyScalar(0.48),
      metalness: 0.0,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      ior: 1.49,
      envMapIntensity: 0.18,
    });

    const oPlasticMat = new THREE.MeshPhysicalMaterial({
      color: initTheme.oPlastic,
      metalness: 0.0,
      roughness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      ior: 1.49,
      envMapIntensity: 0.95,
    });

    const oCollarMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initTheme.oPlastic).offsetHSL(0, 0.05, 0.09),
      metalness: 0.0,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      ior: 1.49,
      envMapIntensity: 0.95,
    });

    const footPadMat = new THREE.MeshStandardMaterial({
      color: 0x0b101d,
      roughness: 0.88,
      metalness: 0.02,
    });

    const ghostXMat = new THREE.MeshPhysicalMaterial({
      color: initTheme.xPlastic,
      metalness: 0.0,
      roughness: 0.22,
      clearcoat: 0.6,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });

    const ghostOMat = new THREE.MeshPhysicalMaterial({
      color: initTheme.oPlastic,
      metalness: 0.0,
      roughness: 0.22,
      clearcoat: 0.6,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });

    const hitProxyMat = new THREE.MeshBasicMaterial({ visible: false });

    // --- Composite 3D Board Chassis Assembly (6 distinct structural parts) ---
    const boardRoot = new THREE.Group();
    scene.add(boardRoot);

    const chassisOuter = BOARD_SPAN + 0.72;
    const chassisGeo = createBeveledSlabGeometry(
      chassisOuter,
      chassisOuter,
      CHASSIS_HEIGHT,
      0.34,
      0.05,
      4
    );
    const chassisMesh = new THREE.Mesh(chassisGeo, frameMat);
    chassisMesh.position.y = 0.0;
    chassisMesh.castShadow = !isSoftwareGl;
    chassisMesh.receiveShadow = true;
    boardRoot.add(chassisMesh);

    const trayGeo = createBeveledSlabGeometry(
      BOARD_SPAN + 0.18,
      BOARD_SPAN + 0.18,
      TRAY_HEIGHT,
      0.16,
      0.01,
      2
    );
    const trayMesh = new THREE.Mesh(trayGeo, trayMat);
    trayMesh.position.y = TRAY_BOTTOM_Y;
    trayMesh.receiveShadow = true;
    boardRoot.add(trayMesh);

    // Subtle molded LED/plastic side trim bars along 4 edges
    const trimBarGeo = new THREE.BoxGeometry(BOARD_SPAN * 0.56, 0.042, 0.055);
    const edgeOffset = chassisOuter / 2 - 0.03;
    const trimPositions: Array<[number, number, number, number]> = [
      [0, CHASSIS_HEIGHT * 0.5, edgeOffset, 0],
      [0, CHASSIS_HEIGHT * 0.5, -edgeOffset, 0],
      [edgeOffset, CHASSIS_HEIGHT * 0.5, 0, Math.PI / 2],
      [-edgeOffset, CHASSIS_HEIGHT * 0.5, 0, Math.PI / 2],
    ];
    trimPositions.forEach(([x, y, z, rotY]) => {
      const bar = new THREE.Mesh(trimBarGeo, accentTrimMat);
      bar.position.set(x, y, z);
      bar.rotation.y = rotY;
      boardRoot.add(bar);
    });

    // 4 Machined Metallic Corner Pins for roughness/material contrast
    const cornerPinGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.045, 16);
    const cornerOffset = chassisOuter / 2 - 0.2;
    [
      [-cornerOffset, -cornerOffset],
      [cornerOffset, -cornerOffset],
      [-cornerOffset, cornerOffset],
      [cornerOffset, cornerOffset],
    ].forEach(([cx, cz]) => {
      const pin = new THREE.Mesh(cornerPinGeo, bumperMat);
      pin.position.set(cx, CHASSIS_HEIGHT + 0.02, cz);
      pin.castShadow = !isSoftwareGl;
      boardRoot.add(pin);
    });

    // Dynamic Grid, Pieces, Ghost, Win Beam & Confetti Groups
    const tilesGroup = new THREE.Group();
    const piecesGroup = new THREE.Group();
    const fxGroup = new THREE.Group();
    boardRoot.add(tilesGroup);
    boardRoot.add(piecesGroup);
    boardRoot.add(fxGroup);

    let currentBuiltGrid: GridSize | null = null;
    let currentCellPitch = BOARD_SPAN / 6;
    let piecePack: PieceGeometryPack | null = null;
    let tileGeo: THREE.BufferGeometry | null = null;
    let hitProxyGeo: THREE.BufferGeometry | null = null;
    let tileMeshes: THREE.Mesh[] = [];
    let tileMaterials: THREE.MeshPhysicalMaterial[] = [];
    let hitProxies: THREE.Mesh[] = [];
    let cellCenters: Array<{ x: number; z: number }> = [];

    const activePieces = new Map<number, AnimatedPiece>();
    let hoveredIndex: number | null = null;
    let ghostX: THREE.Group | null = null;
    let ghostO: THREE.Group | null = null;

    let winRodMesh: THREE.Mesh | null = null;
    let winRodTargetLength = 0;
    let winRodCurrentScale = 0;
    let confettiChips: ConfettiChip[] = [];
    const confettiGeo = new THREE.BoxGeometry(0.14, 0.04, 0.14);

    function clearPiecesAndFx() {
      activePieces.forEach((p) => piecesGroup.remove(p.group));
      activePieces.clear();

      if (winRodMesh) {
        fxGroup.remove(winRodMesh);
        winRodMesh.geometry.dispose();
        (winRodMesh.material as THREE.Material).dispose();
        winRodMesh = null;
      }

      confettiChips.forEach((c) => {
        fxGroup.remove(c.mesh);
        (c.mesh.material as THREE.Material).dispose();
      });
      confettiChips = [];
    }

    function clearGhost() {
      if (ghostX) {
        fxGroup.remove(ghostX);
        ghostX = null;
      }
      if (ghostO) {
        fxGroup.remove(ghostO);
        ghostO = null;
      }
    }

    function rebuildGrid(gridSizeToBuild: GridSize) {
      if (currentBuiltGrid === gridSizeToBuild) return;
      currentBuiltGrid = gridSizeToBuild;

      clearPiecesAndFx();
      clearGhost();

      tileMeshes.forEach((m) => tilesGroup.remove(m));
      hitProxies.forEach((m) => tilesGroup.remove(m));
      tileMaterials.forEach((mat) => mat.dispose());
      if (tileGeo) tileGeo.dispose();
      if (hitProxyGeo) hitProxyGeo.dispose();
      if (piecePack) piecePack.dispose();

      tileMeshes = [];
      tileMaterials = [];
      hitProxies = [];
      cellCenters = [];

      const pitch = BOARD_SPAN / gridSizeToBuild;
      currentCellPitch = pitch;
      const gap = gridSizeToBuild === 3 ? 0.15 : gridSizeToBuild === 6 ? 0.09 : 0.062;
      const tileW = pitch - gap;
      const bevel = gridSizeToBuild === 3 ? 0.034 : gridSizeToBuild === 6 ? 0.022 : 0.015;

      tileGeo = createBeveledSlabGeometry(tileW, tileW, TILE_HEIGHT, bevel * 2.1, bevel, 2);
      hitProxyGeo = new THREE.PlaneGeometry(pitch * 0.96, pitch * 0.96);
      hitProxyGeo.rotateX(-Math.PI / 2);

      piecePack = createPieceGeometryPack(tileW);

      const startCoord = -BOARD_SPAN / 2 + pitch / 2;
      const currentTheme = propsRef.current.theme;

      for (let r = 0; r < gridSizeToBuild; r++) {
        for (let c = 0; c < gridSizeToBuild; c++) {
          const idx = r * gridSizeToBuild + c;
          const isLightSquare = (r + c) % 2 === 0;
          const x = startCoord + c * pitch;
          const z = startCoord + r * pitch;
          cellCenters.push({ x, z });

          const mat = new THREE.MeshPhysicalMaterial({
            color: isLightSquare ? currentTheme.tileLightColor : currentTheme.tileDarkColor,
            roughness: isLightSquare ? 0.34 : 0.46,
            metalness: 0.03,
            clearcoat: isLightSquare ? 0.42 : 0.28,
            clearcoatRoughness: isLightSquare ? 0.18 : 0.26,
            envMapIntensity: 0.78,
            roughnessMap: grainTex,
          });
          tileMaterials.push(mat);

          const tile = new THREE.Mesh(tileGeo, mat);
          tile.position.set(x, TILE_BOTTOM_Y, z);
          tile.castShadow = !isSoftwareGl;
          tile.receiveShadow = true;
          tilesGroup.add(tile);
          tileMeshes.push(tile);

          const proxy = new THREE.Mesh(hitProxyGeo, hitProxyMat);
          proxy.position.set(x, TILE_TOP_Y + 0.012, z);
          proxy.userData.cellIndex = idx;
          tilesGroup.add(proxy);
          hitProxies.push(proxy);
        }
      }

      // Build ghost preview pieces
      ghostX = buildPlasticXMesh(piecePack, ghostXMat, ghostXMat, footPadMat, tileW, false);
      ghostX.visible = false;
      fxGroup.add(ghostX);

      ghostO = buildPlasticOMesh(piecePack, ghostOMat, ghostOMat, footPadMat, false);
      ghostO.visible = false;
      fxGroup.add(ghostO);
    }

    function getEffectiveBoard(): CellValue[] {
      const p = propsRef.current;
      if (p.screen !== 'PLAYING') {
        return buildShowcaseBoard(p.gridSize);
      }
      return p.board;
    }

    function syncPieces() {
      const p = propsRef.current;
      if (currentBuiltGrid !== p.gridSize) {
        rebuildGrid(p.gridSize);
      }
      if (!piecePack) return;

      const effectiveBoard = getEffectiveBoard();
      const winSet = new Set(p.screen === 'PLAYING' ? p.winResult?.line ?? [] : []);
      const tileW = currentCellPitch - (p.gridSize === 3 ? 0.15 : p.gridSize === 6 ? 0.09 : 0.062);

      // Remove pieces no longer on board (reset or undo)
      for (const [idx, item] of activePieces.entries()) {
        if (effectiveBoard[idx] !== item.mark) {
          piecesGroup.remove(item.group);
          activePieces.delete(idx);
        }
      }

      // Add new pieces with spring drop-in animation
      for (let idx = 0; idx < effectiveBoard.length; idx++) {
        const mark = effectiveBoard[idx];
        if (!mark) continue;

        const existing = activePieces.get(idx);
        if (existing) {
          existing.isWinning = winSet.has(idx);
          continue;
        }

        const center = cellCenters[idx];
        if (!center) continue;

        const meshGroup =
          mark === 'X'
            ? buildPlasticXMesh(piecePack, xPlasticMat, xCapMat, footPadMat, tileW, !isSoftwareGl)
            : buildPlasticOMesh(piecePack, oPlasticMat, oCollarMat, footPadMat, !isSoftwareGl);

        const isDemo = p.screen !== 'PLAYING';
        const startY = isDemo ? TILE_TOP_Y : TILE_TOP_Y + 1.25;
        meshGroup.position.set(center.x, startY, center.z);
        meshGroup.scale.setScalar(isDemo ? 1 : 0.72);
        piecesGroup.add(meshGroup);

        activePieces.set(idx, {
          group: meshGroup,
          mark,
          baseY: TILE_TOP_Y,
          y: startY,
          vy: 0,
          scale: isDemo ? 1 : 0.72,
          vScale: 0,
          isWinning: winSet.has(idx),
        });
      }

      updateTileVisuals();
    }

    function updateTileVisuals() {
      const p = propsRef.current;
      const winSet = new Set(p.screen === 'PLAYING' ? p.winResult?.line ?? [] : []);
      const lastIdx = p.screen === 'PLAYING' ? p.lastMoveIndex : null;
      const effectiveBoard = getEffectiveBoard();

      const activeGrid = currentBuiltGrid ?? p.gridSize;

      for (let i = 0; i < tileMaterials.length; i++) {
        const mat = tileMaterials[i];
        const row = Math.floor(i / activeGrid);
        const col = i % activeGrid;
        const isLightSquare = (row + col) % 2 === 0;
        const baseHex = isLightSquare ? p.theme.tileLightColor : p.theme.tileDarkColor;

        const isWin = winSet.has(i);
        const isHovered =
          p.screen === 'PLAYING' &&
          !p.isLocked &&
          hoveredIndex === i &&
          effectiveBoard[i] === null;
        const isLast = lastIdx === i && !p.winResult;

        if (isWin) {
          const winHex = p.winResult?.winner === 'X' ? p.theme.xPlastic : p.theme.oPlastic;
          _tmpColorA.set(baseHex);
          _tmpColorB.set(winHex);
          mat.color.copy(_tmpColorA).lerp(_tmpColorB, 0.56);
          mat.emissive.set(winHex);
          mat.emissiveIntensity = 0.28;
        } else if (isHovered) {
          const markHex = p.currentTurn === 'X' ? p.theme.xPlastic : p.theme.oPlastic;
          _tmpColorA.set(baseHex);
          _tmpColorB.set(markHex);
          mat.color.copy(_tmpColorA).lerp(_tmpColorB, 0.3);
          mat.emissive.set(markHex);
          mat.emissiveIntensity = 0.18;
        } else if (isLast) {
          _tmpColorA.set(baseHex);
          _tmpColorB.set(p.theme.accentColor);
          mat.color.copy(_tmpColorA).lerp(_tmpColorB, 0.22);
          mat.emissive.set(p.theme.accentColor);
          mat.emissiveIntensity = 0.14;
        } else {
          mat.color.set(baseHex);
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0;
        }
      }

      // Position translucent ghost piece over hovered empty square
      if (ghostX && ghostO) {
        const showGhost =
          p.screen === 'PLAYING' &&
          !p.isLocked &&
          hoveredIndex !== null &&
          effectiveBoard[hoveredIndex] === null;

        if (showGhost && hoveredIndex !== null && cellCenters[hoveredIndex]) {
          const pos = cellCenters[hoveredIndex];
          const activeGhost = p.currentTurn === 'X' ? ghostX : ghostO;
          const otherGhost = p.currentTurn === 'X' ? ghostO : ghostX;
          otherGhost.visible = false;
          activeGhost.visible = true;
          activeGhost.position.set(pos.x, TILE_TOP_Y + 0.08, pos.z);
        } else {
          ghostX.visible = false;
          ghostO.visible = false;
        }
      }
    }

    function spawnVictoryConfetti() {
      const p = propsRef.current;
      const palette = [p.theme.xPlastic, p.theme.oPlastic, p.theme.accentColor, '#F8FAFC'];
      for (let i = 0; i < 36; i++) {
        const mat = new THREE.MeshPhysicalMaterial({
          color: palette[i % palette.length],
          roughness: 0.18,
          metalness: 0.0,
          clearcoat: 0.9,
        });
        const chip = new THREE.Mesh(confettiGeo, mat);
        chip.position.set(
          (Math.random() - 0.5) * 2.2,
          0.9 + Math.random() * 0.5,
          (Math.random() - 0.5) * 2.2
        );
        fxGroup.add(chip);
        confettiChips.push({
          mesh: chip,
          vx: (Math.random() - 0.5) * 4.5,
          vy: 3.4 + Math.random() * 3.2,
          vz: (Math.random() - 0.5) * 4.5,
          rx: (Math.random() - 0.5) * 9,
          ry: (Math.random() - 0.5) * 9,
          rz: (Math.random() - 0.5) * 9,
          life: 3.2,
        });
      }
    }

    function syncWinLine() {
      const p = propsRef.current;
      if (winRodMesh) {
        fxGroup.remove(winRodMesh);
        winRodMesh.geometry.dispose();
        (winRodMesh.material as THREE.Material).dispose();
        winRodMesh = null;
      }

      if (p.screen !== 'PLAYING' || !p.winResult || p.winResult.line.length < 2) {
        return;
      }

      const firstIdx = p.winResult.line[0];
      const lastIdx = p.winResult.line[p.winResult.line.length - 1];
      const start = cellCenters[firstIdx];
      const end = cellCenters[lastIdx];
      if (!start || !end) return;

      const rodY = TILE_TOP_Y + (piecePack ? piecePack.pieceHeight * 0.65 : 0.28) + 0.14;
      _vecA.set(start.x, rodY, start.z);
      _vecB.set(end.x, rodY, end.z);
      _dir.subVectors(_vecB, _vecA);
      winRodTargetLength = _dir.length() + currentCellPitch * 0.45;
      winRodCurrentScale = 0.01;

      const winColor = p.winResult.winner === 'X' ? p.theme.xPlastic : p.theme.oPlastic;
      const rodRadius = p.gridSize === 3 ? 0.085 : p.gridSize === 6 ? 0.055 : 0.04;
      const rodGeo = new THREE.CapsuleGeometry(rodRadius, Math.max(0.1, winRodTargetLength - rodRadius * 2), 8, 16);
      const rodMat = new THREE.MeshPhysicalMaterial({
        color: winColor,
        roughness: 0.14,
        metalness: 0.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        emissive: new THREE.Color(winColor),
        emissiveIntensity: 0.45,
      });

      winRodMesh = new THREE.Mesh(rodGeo, rodMat);
      winRodMesh.position.copy(_vecA).add(_vecB).multiplyScalar(0.5);
      _dir.normalize();
      winRodMesh.quaternion.setFromUnitVectors(_up, _dir);
      winRodMesh.scale.set(1, 0.01, 1);
      fxGroup.add(winRodMesh);

      spawnVictoryConfetti();
    }

    function syncTheme() {
      const t = propsRef.current.theme;
      frameMat.color.set(t.frameColor);
      trayMat.color.set(t.trayColor);
      accentTrimMat.color.set(t.accentColor);
      accentTrimMat.emissive.set(t.accentColor);

      xPlasticMat.color.set(t.xPlastic).multiplyScalar(0.44);
      xCapMat.color.set(t.xPlastic).multiplyScalar(0.48);
      oPlasticMat.color.set(t.oPlastic);
      oCollarMat.color.set(t.oPlastic).offsetHSL(0, 0.05, 0.09);
      ghostXMat.color.set(t.xPlastic);
      ghostOMat.color.set(t.oPlastic);

      updateTileVisuals();
    }

    function syncCamera() {
      const w = container?.clientWidth || window.innerWidth;
      const h = Math.max(1, container?.clientHeight || window.innerHeight);
      const [pos, target] = getCameraGoal(
        propsRef.current.cameraPreset,
        propsRef.current.screen,
        w / h,
        window.innerHeight > window.innerWidth
      );
      _targetCamPos.copy(pos);
      _targetLookAt.copy(target);
      camTransitionActive = true;
    }

    syncHooksRef.current = {
      syncGrid: () => {
        rebuildGrid(propsRef.current.gridSize);
        syncPieces();
      },
      syncPieces,
      syncTheme,
      syncCamera,
      syncWinLine,
    };

    // Initial build
    rebuildGrid(propsRef.current.gridSize);
    syncPieces();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // --- Pointer Raycasting with Drag Threshold (so camera orbit never triggers accidental moves) ---
    const raycaster = new THREE.Raycaster();
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastMoveRaycast = 0;

    function pickCellIndex(clientX: number, clientY: number): number | null {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      if (hits.length > 0 && typeof hits[0].object.userData.cellIndex === 'number') {
        return hits[0].object.userData.cellIndex as number;
      }
      return null;
    }

    const onPointerMove = (e: PointerEvent) => {
      const p = propsRef.current;
      if (p.screen !== 'PLAYING' || p.isLocked) {
        if (hoveredIndex !== null) {
          hoveredIndex = null;
          renderer.domElement.style.cursor = 'grab';
          updateTileVisuals();
        }
        return;
      }

      const now = performance.now();
      if (now - lastMoveRaycast < 28) return;
      lastMoveRaycast = now;

      const idx = pickCellIndex(e.clientX, e.clientY);
      if (idx !== hoveredIndex) {
        hoveredIndex = idx;
        const canPlace = idx !== null && p.board[idx] === null;
        renderer.domElement.style.cursor = canPlace ? 'pointer' : 'grab';
        updateTileVisuals();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const p = propsRef.current;
      if (p.screen !== 'PLAYING' || p.isLocked) return;

      const dx = e.clientX - pointerDownX;
      const dy = e.clientY - pointerDownY;
      if (Math.hypot(dx, dy) > 7) return; // Was a camera orbit drag, not a tile click

      const idx = pickCellIndex(e.clientX, e.clientY);
      if (idx !== null && p.board[idx] === null) {
        hoveredIndex = null;
        p.onCellClick(idx);
      }
    };

    const onPointerLeave = () => {
      if (hoveredIndex !== null) {
        hoveredIndex = null;
        renderer.domElement.style.cursor = 'default';
        updateTileVisuals();
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      const nextAspect = w / h;
      camera.aspect = nextAspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const [pos, target] = getCameraGoal(
        propsRef.current.cameraPreset,
        propsRef.current.screen,
        nextAspect,
        window.innerHeight > window.innerWidth
      );
      _targetCamPos.copy(pos);
      _targetLookAt.copy(target);
      camTransitionActive = true;
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // --- Animation Loop with Proper Software-WebGL Pacing ---
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();
      const p = propsRef.current;

      // Gentle turntable presentation in TITLE_MENU on GPU
      if (p.screen === 'TITLE_MENU' && !isSoftwareGl) {
        boardRoot.rotation.y = Math.sin(elapsed * 0.25) * 0.16;
      } else {
        boardRoot.rotation.y = THREE.MathUtils.damp(boardRoot.rotation.y, 0, 7, dt);
      }

      // Smooth damped camera transitions
      if (camTransitionActive) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 6.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 6.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 6.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLookAt.x, 6.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLookAt.y, 6.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLookAt.z, 6.5, dt);
        if (
          camera.position.distanceToSquared(_targetCamPos) < 0.001 &&
          controls.target.distanceToSquared(_targetLookAt) < 0.001
        ) {
          camTransitionActive = false;
        }
      }

      // Spring kinematics for plastic X and O pieces
      activePieces.forEach((piece) => {
        const targetY = piece.isWinning
          ? piece.baseY + 0.14 + Math.sin(elapsed * 4.5) * 0.045
          : piece.baseY;
        const stiffness = 240;
        const damping = 18;
        const forceY = (targetY - piece.y) * stiffness;
        piece.vy += (forceY - piece.vy * damping) * dt;
        piece.y += piece.vy * dt;
        if (piece.y < piece.baseY && !piece.isWinning) {
          piece.y = piece.baseY;
          piece.vy = Math.abs(piece.vy) * 0.22;
        }

        const forceS = (1 - piece.scale) * 260;
        piece.vScale += (forceS - piece.vScale * 18) * dt;
        piece.scale += piece.vScale * dt;

        piece.group.position.y = piece.y;
        piece.group.scale.setScalar(Math.max(0.05, piece.scale));
      });

      // Subtle hover float for ghost preview piece
      if (ghostX && ghostX.visible) {
        ghostX.position.y = TILE_TOP_Y + 0.09 + Math.sin(elapsed * 5) * 0.025;
      }
      if (ghostO && ghostO.visible) {
        ghostO.position.y = TILE_TOP_Y + 0.09 + Math.sin(elapsed * 5) * 0.025;
      }

      // Smooth winning rod growth
      if (winRodMesh && winRodCurrentScale < 1) {
        winRodCurrentScale = THREE.MathUtils.damp(winRodCurrentScale, 1, 9, dt);
        winRodMesh.scale.set(1, winRodCurrentScale, 1);
      }

      // 3D Plastic Confetti Physics
      if (confettiChips.length > 0) {
        for (let i = confettiChips.length - 1; i >= 0; i--) {
          const c = confettiChips[i];
          c.life -= dt;
          c.vy -= 11.5 * dt;
          c.mesh.position.x += c.vx * dt;
          c.mesh.position.y += c.vy * dt;
          c.mesh.position.z += c.vz * dt;
          c.mesh.rotation.x += c.rx * dt;
          c.mesh.rotation.y += c.ry * dt;
          c.mesh.rotation.z += c.rz * dt;

          if (c.mesh.position.y < 0.02) {
            c.mesh.position.y = 0.02;
            c.vy = Math.abs(c.vy) * 0.35;
            c.vx *= 0.8;
            c.vz *= 0.8;
          }

          if (c.life <= 0) {
            fxGroup.remove(c.mesh);
            (c.mesh.material as THREE.Material).dispose();
            confettiChips.splice(i, 1);
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      controls.dispose();
      clearPiecesAndFx();
      clearGhost();
      tileMaterials.forEach((m) => m.dispose());
      if (tileGeo) tileGeo.dispose();
      if (hitProxyGeo) hitProxyGeo.dispose();
      if (piecePack) piecePack.dispose();
      chassisGeo.dispose();
      trayGeo.dispose();
      trimBarGeo.dispose();
      cornerPinGeo.dispose();
      contactShadowGeo.dispose();
      confettiGeo.dispose();

      contactShadowMat.dispose();
      frameMat.dispose();
      trayMat.dispose();
      bumperMat.dispose();
      accentTrimMat.dispose();
      xPlasticMat.dispose();
      xCapMat.dispose();
      oPlasticMat.dispose();
      oCollarMat.dispose();
      footPadMat.dispose();
      ghostXMat.dispose();
      ghostOMat.dispose();
      hitProxyMat.dispose();

      grainTex.dispose();
      contactShadowTex.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, []);

  // React prop synchronization into the persistent WebGL scene
  useEffect(() => {
    syncHooksRef.current.syncGrid?.();
  }, [gridSize]);

  useEffect(() => {
    syncHooksRef.current.syncPieces?.();
  }, [board, screen, lastMoveIndex, winResult, isLocked, currentTurn]);

  useEffect(() => {
    syncHooksRef.current.syncWinLine?.();
  }, [winResult, screen]);

  useEffect(() => {
    syncHooksRef.current.syncTheme?.();
  }, [theme]);

  useEffect(() => {
    syncHooksRef.current.syncCamera?.();
  }, [cameraPreset, screen, cameraResetSignal]);

  if (webglError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#070D1C] text-slate-300 p-6 text-center">
        <div className="max-w-sm space-y-2">
          <div className="font-display font-bold text-lg text-white">3D WebGL Unavailable</div>
          <p className="text-sm text-slate-400">
            Please enable hardware acceleration or use a WebGL-compatible browser to view the 3D board.
          </p>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full relative" />;
};
