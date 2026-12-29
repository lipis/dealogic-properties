/**
 * The city: one small building for each ad, on a plate for each zone. The
 * plates only follow the compass loosely, it isn't a map.
 */
import * as THREE from 'three';
import type { Kind, Zone } from './listings';

export interface Plot {
  id: string;
  kind: Kind;
  zone: Zone;
  price: number;
  rent: boolean;
}

const STEP = 1.5;
/** Where each plate starts, and how many buildings fit in a row. */
const plates: Record<Zone, { x: number; z: number; columns: number }> = {
  kilkis: { x: -7.2, z: -10.6, columns: 2 },
  west: { x: -10.2, z: -5.9, columns: 4 },
  center: { x: -3, z: -5.9, columns: 5 },
  suburbs: { x: -3, z: -10.6, columns: 7 },
  east: { x: 5.7, z: -5.9, columns: 3 },
  halkidiki: { x: 1.2, z: 4.6, columns: 6 },
};

const colors = {
  plate: '#2b3578',
  edge: '#1d2559',
  wall: ['#5462b8', '#4a58ab', '#6170c6', '#4e5fb8'],
  roof: '#7482d6',
  tiles: '#8c5a78',
  grass: '#2f6b62',
  tree: '#3f8a75',
  dark: new THREE.Color('#1c2354'),
  light: new THREE.Color('#ffd43b'),
};

/** The same "random" numbers for the same ad, every time. */
const dice = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

/** Collects flat windows in one geometry. */
class Windows {
  points: number[] = [];
  shades: number[] = [];
  add(
    [x, y, z]: number[],
    [ax, ay, az]: number[],
    height: number,
    shade: number,
  ) {
    const corner = (s: number, t: number) => [
      x + ax * s,
      y + ay * s + height * t,
      z + az * s,
    ];
    const [a, b, c, d] = [
      corner(-0.5, -0.5),
      corner(0.5, -0.5),
      corner(0.5, 0.5),
      corner(-0.5, 0.5),
    ];
    this.points.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (let i = 0; i < 6; i++) this.shades.push(shade, shade, shade);
  }
  /** Rows of windows on the four sides of a box. */
  box(
    w: number,
    h: number,
    d: number,
    rows: number,
    columns: number,
    size: [number, number],
    random: () => number,
    base = 0,
    [cx, cz]: number[] = [0, 0],
  ) {
    for (let row = 0; row < rows; row++) {
      const y = base + ((row + 0.55) * h) / rows;
      for (let i = 0; i < columns; i++) {
        const t = (i + 0.5) / columns - 0.5;
        const wide = size[0] / columns;
        const tall = (size[1] * h) / rows;
        const e = 0.012;
        const shade = () => (random() < 0.24 ? 0.16 : 0.72 + random() * 0.28);
        this.add(
          [cx + t * w, y, cz + d / 2 + e],
          [wide * w, 0, 0],
          tall,
          shade(),
        );
        this.add(
          [cx + t * w, y, cz - d / 2 - e],
          [-wide * w, 0, 0],
          tall,
          shade(),
        );
        this.add(
          [cx + w / 2 + e, y, cz + t * d],
          [0, 0, -wide * d],
          tall,
          shade(),
        );
        this.add(
          [cx - w / 2 - e, y, cz + t * d],
          [0, 0, wide * d],
          tall,
          shade(),
        );
      }
    }
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(this.points, 3),
    );
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.shades, 3));
    return g;
  }
}

/** A roof with two slopes. */
const gable = (w: number, h: number, d: number) => {
  const shape = new THREE.Shape([
    new THREE.Vector2(-w / 2, 0),
    new THREE.Vector2(w / 2, 0),
    new THREE.Vector2(0, h),
  ]);
  return new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: false,
  }).translate(0, 0, -d / 2);
};

const lambert = (color: string) => new THREE.MeshLambertMaterial({ color });
const shared = {
  walls: colors.wall.map(lambert),
  roof: lambert(colors.roof),
  tiles: lambert(colors.tiles),
  grass: lambert(colors.grass),
  tree: lambert(colors.tree),
};

function build(plot: Plot) {
  const group = new THREE.Group();
  const random = dice(Number(plot.id) || 1);
  const windows = new Windows();
  const wall = shared.walls[Math.floor(random() * shared.walls.length)];
  // A rent is compared with the price it would be about 200 months of.
  const worth = Math.log10((plot.price * (plot.rent ? 200 : 1)) / 25000);
  const part = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
  ) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.userData.id = plot.id;
    group.add(mesh);
  };
  const box = (w: number, h: number, d: number) =>
    new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);

  switch (plot.kind) {
    case 'flat':
    case 'building':
    case 'office': {
      const tall = { flat: 1, building: 1.35, office: 0.95 }[plot.kind];
      const floors = Math.max(2, Math.round((1.7 + worth * 1.7) * tall));
      const h = floors * 0.36;
      const w = plot.kind === 'flat' ? 0.82 : 0.98;
      part(box(w, h, w), wall);
      part(box(w + 0.08, 0.07, w + 0.08), shared.roof, 0, h);
      if (random() < 0.7)
        part(box(0.28, 0.2, 0.28), wall, random() * 0.3 - 0.15, h + 0.07);
      if (plot.kind === 'office')
        windows.box(w, h, w, floors, 1, [0.86, 0.55], random);
      else windows.box(w, h, w, floors, 3, [0.56, 0.52], random);
      break;
    }
    case 'house': {
      const h = 0.5 + worth * 0.12;
      const d = 0.74;
      part(box(0.86, h, d), wall);
      part(gable(1, 0.42, d + 0.12), shared.tiles, 0, h);
      part(box(0.12, 0.34, 0.12), wall, 0.24, h + 0.08, 0.12);
      windows.box(0.86, h, d, 1, 2, [0.5, 0.5], random);
      break;
    }
    case 'shop': {
      const h = 0.6;
      part(box(1, h, 0.84), wall);
      part(box(1.08, 0.08, 0.92), shared.roof, 0, h);
      part(box(1, 0.05, 0.26), shared.tiles, 0, 0.44, 0.52);
      windows.box(1, 0.44, 0.84, 1, 1, [0.84, 0.7], random);
      break;
    }
    case 'industrial': {
      const h = 0.5;
      part(box(1.2, h, 1), wall);
      for (const x of [-0.4, 0, 0.4])
        part(gable(0.4, 0.26, 1), shared.roof, x, h);
      windows.box(1.2, h, 1, 1, 4, [0.6, 0.42], random);
      break;
    }
    case 'land': {
      part(box(1.16, 0.07, 1.16), shared.grass);
      for (let i = 0; i < 3; i++) {
        const [x, z] = [
          [-0.32, -0.3],
          [0.34, -0.1],
          [-0.18, 0.34],
        ][i];
        const size = 0.3 + random() * 0.18;
        part(new THREE.ConeGeometry(size / 2, size * 1.6, 7), shared.tree, x, size * 0.8 + 0.06, z); // prettier-ignore
      }
      // Two lamps, so that a field can have its lights on too.
      for (const at of [
        [0.3, 0.36],
        [-0.42, 0.06],
      ])
        windows.box(0.12, 0.14, 0.12, 1, 1, [1, 1], () => 0.9, 0.32, at);
      break;
    }
  }

  const lights = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    color: colors.dark,
  });
  const panes = new THREE.Mesh(windows.geometry(), lights);
  panes.userData.id = plot.id;
  group.add(panes);
  return { group, lights };
}

/** A soft round light for the ground. */
function glowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const fade = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
  fade.addColorStop(0, 'rgba(255,150,20,.8)');
  fade.addColorStop(0.5, 'rgba(255,130,10,.25)');
  fade.addColorStop(1, 'rgba(255,130,10,0)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

export function createCity(
  canvas: HTMLCanvasElement,
  plots: Plot[],
  labels: Map<Zone, HTMLElement>,
  still: boolean,
) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -60, 120);
  scene.add(new THREE.HemisphereLight('#b9c4ff', '#1a1f4a', 1.9));
  const moon = new THREE.DirectionalLight('#dfe5ff', 1.7);
  moon.position.set(-6, 9, 4);
  scene.add(moon);

  const zones = new Map<Zone, THREE.Box3>();
  const houses = new Map<
    string,
    {
      group: THREE.Group;
      lights: THREE.MeshBasicMaterial;
      glow: THREE.MeshBasicMaterial;
      on: number;
      goal: number;
      wait: number;
    }
  >();
  const glow = glowTexture();
  const everything = new THREE.Box3();

  for (const [zone, { x, z, columns }] of Object.entries(plates) as [
    Zone,
    (typeof plates)[Zone],
  ][]) {
    const here = plots.filter((plot) => plot.zone === zone);
    const rows = Math.ceil(here.length / columns);
    const w = columns * STEP;
    const d = rows * STEP;
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.2, 0.3, d + 0.2),
      [colors.edge, colors.edge, colors.plate, colors.edge, colors.edge, colors.edge].map(lambert), // prettier-ignore
    );
    plate.position.set(x + w / 2, -0.15, z + d / 2);
    scene.add(plate);
    const area = new THREE.Box3(
      new THREE.Vector3(x, 0, z),
      new THREE.Vector3(x + w, 1.6, z + d),
    );
    zones.set(zone, area);
    everything.union(area);
    // Mix the kinds, so that the tall ones aren't all together.
    [...here]
      .sort((a, b) => dice(Number(a.id))() - dice(Number(b.id))())
      .forEach((plot, i) => {
        const { group, lights } = build(plot);
        group.position.set(
          x + ((i % columns) + 0.5) * STEP,
          0,
          z + (Math.floor(i / columns) + 0.5) * STEP,
        );
        const light = new THREE.MeshBasicMaterial({
          map: glow,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.5), light);
        pool.rotation.x = -Math.PI / 2;
        pool.position.y = 0.02;
        group.add(pool);
        scene.add(group);
        houses.set(plot.id, { group, lights, glow: light, on: 0, goal: 0, wait: 0 }); // prettier-ignore
      });
  }

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.05, 8, 40).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: '#fff' }),
  );
  ring.visible = false;
  scene.add(ring);

  const START = Math.PI / 4;
  let turn = START;
  let turnGoal = START;
  const target = everything.getCenter(new THREE.Vector3());
  const targetGoal = target.clone();
  let zoom = 1;
  let zoomGoal = 1;
  let focus: Zone | undefined;
  let frame = 0;
  let last = 0;
  const point = new THREE.Vector3();

  const place = (angle: number) => {
    camera.position.set(
      target.x + Math.sin(angle) * 20,
      17,
      target.z + Math.cos(angle) * 20,
    );
    camera.lookAt(target.x, 0, target.z);
    camera.updateMatrixWorld();
  };

  /** How much of the city fits: everything, or one zone. */
  function fit() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const area = focus ? zones.get(focus)! : everything;
    const size = area.getSize(new THREE.Vector3());
    // Round, so that nothing is cut when the city turns.
    const across = focus
      ? Math.hypot(size.x, size.z) + 1.5
      : Math.hypot(size.x, size.z) * 0.96;
    const up = across * 0.66 + 2.6;
    zoomGoal = 1 / Math.max(across, (up * w) / h);
    area.getCenter(targetGoal);
    camera.left = -0.5;
    camera.right = 0.5;
    camera.top = h / w / 2;
    camera.bottom = -h / w / 2;
  }

  function draw(now: number) {
    frame = 0;
    const step = still ? 1 : Math.min((now - last) / 1000, 0.05);
    last = now;
    let busy = false;
    const ease = (value: number, goal: number, speed: number) => {
      if (still || Math.abs(goal - value) < 0.0004) return goal;
      busy = true;
      return value + (goal - value) * (1 - Math.exp(-step * speed));
    };
    turn = ease(turn, turnGoal, 7);
    zoom = ease(zoom * 20, zoomGoal * 20, 4) / 20;
    target.x = ease(target.x, targetGoal.x, 4);
    target.z = ease(target.z, targetGoal.z, 4);
    for (const house of houses.values()) {
      if (house.on === house.goal) continue;
      if (house.wait > 0 && !still) {
        house.wait -= step;
        busy = true;
        continue;
      }
      house.on = ease(house.on, house.goal, 9);
      house.lights.color.lerpColors(colors.dark, colors.light, house.on);
      house.glow.opacity = house.on * 0.75;
    }
    camera.zoom = zoom;
    place(turn);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    const { clientWidth: w, clientHeight: h } = canvas;
    for (const [zone, label] of labels) {
      const area = zones.get(zone)!;
      // The corner of the plate that is nearest to the camera.
      let low = Infinity;
      let x = 0;
      for (const px of [area.min.x, area.max.x])
        for (const pz of [area.min.z, area.max.z]) {
          point.set(px, -0.3, pz).project(camera);
          if (point.y < low) [low, x] = [point.y, point.x];
        }
      label.style.transform = `translate(${((x + 1) / 2) * w}px, ${((1 - low) / 2) * h}px) translate(-50%, 2px)`;
    }
    if (busy) ask();
  }
  function ask() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    fit();
    if (!last) zoom = zoomGoal;
    ask();
  }).observe(canvas);

  const ray = new THREE.Raycaster();
  return {
    /** Turns the lights on for these ads and off for the rest. */
    light(ids: Set<string>, zone?: Zone) {
      let i = 0;
      for (const [id, house] of houses) {
        house.goal = ids.has(id) ? 1 : 0;
        house.wait = house.goal > house.on ? (i++ % 30) * 0.03 : 0;
      }
      focus = zone;
      fit();
      ask();
    },
    /** The ad under a point of the screen. */
    at(x: number, y: number) {
      const box = canvas.getBoundingClientRect();
      ray.setFromCamera(
        new THREE.Vector2(
          ((x - box.left) / box.width) * 2 - 1,
          1 - ((y - box.top) / box.height) * 2,
        ),
        camera,
      );
      return ray
        .intersectObjects(scene.children)
        .find((hit) => hit.object.userData.id)?.object.userData.id as
        string | undefined;
    },
    mark(id?: string) {
      ring.visible = !!id;
      if (id) {
        ring.position.copy(houses.get(id)!.group.position);
        ring.position.y = 0.06;
      }
      ask();
    },
    spin(by: number) {
      turnGoal += by;
      ask();
    },
  };
}
