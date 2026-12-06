import * as THREE from 'three';

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.12,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.34)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createPlasticMicroGrainTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const imgData = ctx.createImageData(size, size);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const v = 118 + Math.floor(Math.random() * 26);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const r = Math.min(radius, width / 2, height / 2);
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

/**
 * Creates a beveled horizontal slab lying in the XZ plane with bottom at y = 0.
 */
export function createBeveledSlabGeometry(
  width: number,
  depth: number,
  height: number,
  cornerRadius: number,
  bevelSize: number,
  bevelSegments = 3
): THREE.BufferGeometry {
  const innerW = Math.max(0.05, width - bevelSize * 2);
  const innerD = Math.max(0.05, depth - bevelSize * 2);
  const innerH = Math.max(0.02, height - bevelSize * 2);

  const shape = createRoundedRectShape(innerW, innerD, Math.max(0.02, cornerRadius - bevelSize));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerH,
    bevelEnabled: true,
    bevelSegments,
    steps: 1,
    bevelSize,
    bevelThickness: bevelSize,
    curveSegments: 8,
  });

  // Rotate from XY extrusion (+Z) to XZ slab (+Y)
  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  if (geo.boundingBox) {
    const minY = geo.boundingBox.min.y;
    geo.translate(0, -minY, 0);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Shared geometry pack for sculpted injection-molded plastic X and O pieces
 * sized proportionally to a given cell pitch.
 */
export interface PieceGeometryPack {
  xArmGeo: THREE.BufferGeometry;
  xCenterCapGeo: THREE.BufferGeometry;
  xFootGeo: THREE.BufferGeometry;
  oTorusGeo: THREE.BufferGeometry;
  oInnerCollarGeo: THREE.BufferGeometry;
  oFootGeo: THREE.BufferGeometry;
  pieceHeight: number;
  dispose: () => void;
}

export function createPieceGeometryPack(cellSize: number): PieceGeometryPack {
  const s = cellSize;

  // --- Sculpted Plastic X (2 beveled rounded capsule bars + center molded cap + matte base pad) ---
  const armLength = s * 0.78;
  const armWidth = s * 0.21;
  const armHeight = s * 0.22;
  const armBevel = s * 0.042;
  const xArmGeo = createBeveledSlabGeometry(
    armLength,
    armWidth,
    armHeight,
    armWidth * 0.48,
    armBevel,
    4
  );

  const xCenterCapGeo = new THREE.CylinderGeometry(s * 0.13, s * 0.15, s * 0.055, 24);
  const xFootGeo = new THREE.CylinderGeometry(s * 0.26, s * 0.28, s * 0.03, 24);

  // --- Sculpted Plastic O (plump molded torus ring + inner rim collar + matte base pad) ---
  const oMajorR = s * 0.275;
  const oTubeR = s * 0.108;
  const oTorusGeo = new THREE.TorusGeometry(oMajorR, oTubeR, 20, 40);
  oTorusGeo.rotateX(Math.PI / 2);
  // Slight vertical compression for authentic molded board-game token silhouette
  oTorusGeo.scale(1, 0.88, 1);
  oTorusGeo.computeBoundingBox();
  if (oTorusGeo.boundingBox) {
    oTorusGeo.translate(0, -oTorusGeo.boundingBox.min.y + s * 0.02, 0);
  }

  const oInnerCollarGeo = new THREE.TorusGeometry(oMajorR * 0.72, s * 0.024, 12, 32);
  oInnerCollarGeo.rotateX(Math.PI / 2);
  oInnerCollarGeo.translate(0, s * 0.04, 0);

  const oFootGeo = new THREE.TorusGeometry(oMajorR, oTubeR * 0.65, 10, 32);
  oFootGeo.rotateX(Math.PI / 2);
  oFootGeo.scale(1, 0.28, 1);
  oFootGeo.translate(0, s * 0.018, 0);

  const pieceHeight = Math.max(armHeight, oTubeR * 2 * 0.88);

  return {
    xArmGeo,
    xCenterCapGeo,
    xFootGeo,
    oTorusGeo,
    oInnerCollarGeo,
    oFootGeo,
    pieceHeight,
    dispose: () => {
      xArmGeo.dispose();
      xCenterCapGeo.dispose();
      xFootGeo.dispose();
      oTorusGeo.dispose();
      oInnerCollarGeo.dispose();
      oFootGeo.dispose();
    },
  };
}

export function buildPlasticXMesh(
  pack: PieceGeometryPack,
  plasticMat: THREE.Material,
  accentCapMat: THREE.Material,
  footMat: THREE.Material,
  cellSize: number,
  castShadow: boolean
): THREE.Group {
  const group = new THREE.Group();

  const foot = new THREE.Mesh(pack.xFootGeo, footMat);
  foot.position.y = cellSize * 0.015;
  foot.receiveShadow = true;
  group.add(foot);

  const armA = new THREE.Mesh(pack.xArmGeo, plasticMat);
  armA.rotation.y = Math.PI / 4;
  armA.position.y = cellSize * 0.022;
  armA.castShadow = castShadow;
  armA.receiveShadow = true;
  group.add(armA);

  const armB = new THREE.Mesh(pack.xArmGeo, plasticMat);
  armB.rotation.y = -Math.PI / 4;
  armB.position.y = cellSize * 0.022;
  armB.castShadow = castShadow;
  armB.receiveShadow = true;
  group.add(armB);

  const cap = new THREE.Mesh(pack.xCenterCapGeo, accentCapMat);
  cap.position.y = cellSize * 0.24;
  cap.castShadow = castShadow;
  group.add(cap);

  return group;
}

export function buildPlasticOMesh(
  pack: PieceGeometryPack,
  plasticMat: THREE.Material,
  collarMat: THREE.Material,
  footMat: THREE.Material,
  castShadow: boolean
): THREE.Group {
  const group = new THREE.Group();

  const foot = new THREE.Mesh(pack.oFootGeo, footMat);
  foot.receiveShadow = true;
  group.add(foot);

  const ring = new THREE.Mesh(pack.oTorusGeo, plasticMat);
  ring.castShadow = castShadow;
  ring.receiveShadow = true;
  group.add(ring);

  const collar = new THREE.Mesh(pack.oInnerCollarGeo, collarMat);
  group.add(collar);

  return group;
}
