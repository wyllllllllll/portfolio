// All textures on the instruments are drawn locally. No project imagery enters WebGL.
function buildInstruments(T, scene) {
  const { PI } = Math;
  const tau = PI * 2;
  const V = T.Vector3;
  let scan, measure, nearest;
  const shapeCache = new Map();
  function group(parent, x = 0, y = 0, z = 0) {
    const obj = new T.Group();
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function mesh(parent, geometry, mat, x, y, z, shadow = true) {
    const obj = new T.Mesh(geometry, mat);
    obj.position.set(x, y, z);
    obj.castShadow = obj.receiveShadow = shadow;
    parent.add(obj);
    return obj;
  }
  // Clamp a subdivided box to its inner core, then expand each normal by the bevel radius.
  function round(w, h, d, radius) {
    const key = [w, h, d, radius].join('/');
    if (shapeCache.has(key)) return shapeCache.get(key);
    const r = Math.min(radius, w / 2, h / 2, d / 2);
    const cuts = r > 0.04 ? 8 : r ? 4 : 1;
    const geo = new T.BoxGeometry(w, h, d, cuts, cuts, cuts);
    if (r) {
      const pos = geo.attributes.position, normal = geo.attributes.normal;
      const v = new V(), core = new V(), n = new V(), half = new V(w / 2 - r, h / 2 - r, d / 2 - r);
      const low = half.clone().negate();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        for (const k of ['x', 'y', 'z']) {
          const f = v[k] / (half[k] + r);
          v[k] = Math.sign(f) * (Math.abs(f) < .001 ? 0 : half[k] + r * Math.abs(f));
        }
        core.copy(v).clamp(low, half);
        n.copy(v).sub(core).normalize();
        v.copy(core).addScaledVector(n, r);
        pos.setXYZ(i, v.x, v.y, v.z);
        normal.setXYZ(i, n.x, n.y, n.z);
      }
    }
    shapeCache.set(key, geo);
    return geo;
  }
  function box(p, mat, x, y, z, w, h, d, r = .025) {
    return mesh(p, round(w, h, d, r), mat, x, y, z);
  }
  function cylinder(p, mat, x, y, z, r, h, front = false) {
    const geo = new T.CylinderGeometry(r, r, h, r > .12 ? 48 : 14);
    const obj = mesh(p, geo, mat, x, y, z);
    if (front) obj.rotation.x = PI / 2;
    return obj;
  }
  function hoop(p, mat, x, y, z, r, width) {
    return mesh(p, new T.TorusGeometry(r, width, 12, 80), mat, x, y, z);
  }
  function canvas(w, h, paint) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    paint(c.getContext('2d'), w, h);
    return c;
  }
  function texture(c) {
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  function plane(p, c, x, y, z, w, h, top = false, alpha = false) {
    const mat = new T.MeshBasicMaterial({map: texture(c), transparent: alpha, depthWrite: !alpha});
    const o = mesh(p, new T.PlaneGeometry(w, h), mat, x, y, z, false);
    if (top) o.rotation.x = -PI / 2;
    return o;
  }
  const env = new T.CubeTexture(Array.from({length: 6}, (_, i) => canvas(128, 128, (c, w, h) => {
    c.fillStyle = ['#485155','#253b42','#939c9f','#0d1214','#334143','#15191b'][i];
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#f5f7f7';
    c.fillRect(10, 0, i === 2 ? 75 : 23, 85);
    c.fillStyle = '#b4e2e1';
    c.fillRect(83, 22, 10, 100);
    c.fillStyle = '#111517';
    c.fillRect(0, 92, 128, 13);
  })));
  env.colorSpace = T.SRGBColorSpace;
  env.needsUpdate = true;
  const paint = (color, shine = 35, reflect = 0) => new T.MeshPhongMaterial({
    color, shininess: shine, specular: 0x343638, envMap: reflect ? env : null,
    combine:T.MixOperation, reflectivity: reflect
  });
  const lit = color => new T.MeshBasicMaterial({color});
  const ivory = paint(0xe7e4d5, 40, .08), ink = paint(0x12191c, 30, .09);
  const graphite = paint(0x283033, 34, .14), silver = paint(0xa6abad, 76, .52);
  const rubber = paint(0x0b1011, 8), orange = paint(0xff8326, 45, .08);
  const aqua = lit(0x6cffe0), honey = lit(0xffb43e), white = lit(0xfff8e0);
  const mintGlass = paint(0x39c5a1, 38, .2);
  mintGlass.emissive.set(0x0a423a);
  const shade = canvas(256, 256, (c, w, h) => {
    const g = c.createRadialGradient(128, 128, 20, 128, 128, 128);
    g.addColorStop(0, '#000f'); g.addColorStop(.38, '#000b'); g.addColorStop(1, '#0000');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  function footShadow(p, x, y, z, w, d) {
    plane(p, shade, x, y, z, w, d, true, true);
  }
  function screw(p, x, y, z) {
    cylinder(p, silver, x, y, z, .046, .025, true);
    box(p, ink, x, y, z + .014, .054, .009, .005, 0).rotation.z = .6;
  }
  function dial(p, x, y, z, r, accent) {
    cylinder(p, rubber, x, y, z, r * 1.24, .038);
    cylinder(p, silver, x, y + .04, z, r * 1.1, .045);
    cylinder(p, accent ? orange : graphite, x, y + .135, z, r, .17);
    cylinder(p, accent ? orange : ink, x, y + .23, z, r * .92, .03);
    box(p, white, x, y + .25, z - r * .6, .023, .009, r * .66, 0);
  }
  function base(p, id) {
    footShadow(p, 0, .006, 0, 7.9, 5.2);
    footShadow(p, 0, .008, .22, 6.9, 4.4);
    for (const x of [-1.94, 1.94]) for (const z of [-.93, .93]) {
      cylinder(p, rubber, x, .09, z, .26, .17);
      footShadow(p, x, .01, z, 1.5, 1.3);
    }
    box(p, ink, 0, .205, 0, 4.82, .22, 2.68, .105);
    box(p, graphite, 0, .325, 0, 4.96, .19, 2.8, .085);
    box(p, ivory, 0, .515, 0, 4.98, .31, 2.82, .12);
    box(p, ink, 0, .682, -.25, 4.44, .06, 1.64, .03);
    box(p, graphite, -1.35, .524, 1.404, 1.76, .205, .018, .008);
    const idPlate = canvas(640, 72, (c, w, h) => {
      c.fillStyle = '#152023'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#72efd1'; c.font = 'bold 52px Consolas, monospace';
      c.fillText('0' + id, 19, 53);
      c.fillStyle = '#efefe3'; c.font = 'bold 44px Consolas, monospace';
      c.fillText(id === 1 ? 'IMAGE INSPECTOR' : 'RISK CALIBRATOR', 119, 51);
    });
    plane(p, idPlate, -1.35, .525, 1.416, 1.72, .192);
    for (let i = 0; i < 9; i++) box(p, ink, 1.15 + i * .115, .53, 1.41, .038, .115, .015, .006);
    for (let i = 0; i < 3; i++) {
      cylinder(p, graphite, .04 + .21 * i, .526, 1.41, .054, .015, true);
      cylinder(p, i ? (i === 1 ? aqua : honey) : rubber, .04 + .21 * i, .526, 1.424, .035, .02, true);
    }
    dial(p, 1.96, .681, .904, .212, true);
    dial(p, 1.38, .681, .904, .17, false);
    for (let i = 0; i < 3; i++) {
      box(p, ink, -1.98 + i * .33, .703, .91, .295, .06, .39);
      box(p, i === 0 ? mintGlass : graphite, -1.98 + i * .33, .768, .91, .245, .107, .312, .032);
    }
    box(p, graphite, -.07, .693, .93, 1.98, .06, .47);
    const dialFace = index => canvas(768, 154, (c,w,h) => {
      c.fillStyle = '#0a1519'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#8fffdc'; c.font = 'bold 86px Consolas, monospace';
      c.fillText(id === 1 ? '2.0x' : pct(bins[index].actual), 30, 110);
      if (id === 2) {
        c.fillStyle = '#ffb43e';
        c.fillText('#' + two(index + 1), 554, 110);
      } else for (let i = 0; i < 17; i++) {
        c.fillStyle = i < 12 ? '#82eac6' : i < 14 ? '#ffab43' : '#405858';
        c.fillRect(400 + i * 20, 100 - 3 * i, 12, 16 + 3 * i);
      }
    });
    const display = plane(p, dialFace(9), -.07, .727, .93, 1.89, .39, true);
    const faces = new Map([[9, display.material.map]]);
    return i => {
      if (!faces.has(i)) faces.set(i, texture(dialFace(i)));
      display.material.map = faces.get(i);
    };
  }
  function landscape(c, w, h) {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#256d85'); sky.addColorStop(.32, '#91d8c9');
    sky.addColorStop(.66, '#fff1ae'); sky.addColorStop(.7, '#96e7db'); sky.addColorStop(1, '#177481');
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffb145';
    c.beginPath(); c.arc(373, 253, 128, 0, tau); c.fill();
    const poly = (color, points) => {
      c.beginPath();
      points.forEach(([x, y]) => c.lineTo(x, y));
      c.closePath(); c.fillStyle = color; c.fill();
    };
    poly('#76b4ab', [[0,275],[170,202],[280,318],[320,298],[490,420],[0,420]]);
    poly('#578c91', [[350,414],[760,160],[1002,309],[1120,175],[1200,115],[1200,467],[200,467]]);
    poly('#235469', [[430,450],[510,335],[674,148],[753,235],[795,223],[996,452]]);
    poly('#327e82', [[200,460],[398,335],[449,344],[561,229],[674,148],[630,245],[640,273],[570,355],[520,460]]);
    poly('#fbf3da', [[486,304],[559,227],[674,148],[753,235],[805,263],[726,238],[696,250],[651,205],[625,255],[589,251],[530,316],[563,267]]);
    poly('#144052', [[0,220],[75,254],[179,339],[244,344],[430,469],[0,469]]);
    poly('#0d3948', [[800,460],[972,360],[1050,351],[1200,250],[1200,472],[797,472]]);
    poly('#195361', [[0,466],[322,451],[673,431],[1200,458],[1200,492],[0,482]]);
    poly('#126572', [[0,512],[702,472],[1200,492],[1200,507],[197,498],[498,545],[0,580]]);
    poly('#0b3441', [[0,521],[242,579],[423,583],[0,683]]);
    poly('#0a303e', [[1200,517],[938,568],[789,597],[612,612],[454,661],[1200,694]]);
    for (let i = 0; i < 49; i++) {
      c.fillStyle = i % 4 === 0 ? '#ffe59c' : '#aff6ed';
      c.fillRect(60 + (i * 193) % 860, 490 + (i * 37) % 144, 16 + (i * 71) % 96, 2);
    }
    for (let i = 0; i < 17; i++) {
      const x = 8 + (i * 73) % 238, y = 541 + x * .19;
      const s = (27 + i * 17 % 83) * (1.7 - x / 195);
      for (let j = 0; j < 3; j++) {
        const b = y - j * s * .26;
        poly('#0a2e37', [[x - s * .18, b],[x, b - .52 * s],[x + s * .18, b]]);
      }
    }
    c.strokeStyle = '#fffefa'; c.lineWidth = 6;
    for (const x of [42, w - 42]) for (const y of [42, h - 42]) {
      c.beginPath(); c.moveTo(x + (x === 42 ? 56 : -56), y); c.lineTo(x,y);
      c.lineTo(x,y + (y === 42 ? 56 : -56)); c.stroke();
    }
    c.fillStyle = '#eefffb'; c.font = 'bold 28px Consolas, monospace'; c.fillText('A / 01', 125, 67);
  }
  function inspector(p) {
    base(p, 1);
    const bezel = group(p, -.17, .68, -.2);
    bezel.rotation.x = -.13;
    box(bezel, graphite, 0, 1.41, -.18, 4.1, 2.73, .34, .14);
    box(bezel, ivory, 0, 1.44, -.05, 4.15, 2.72, .27, .12);
    box(bezel, rubber, 0, 1.44, .095, 3.91, 2.44, .105, .047);
    box(bezel, graphite, 0, 1.44, .141, 3.81, 2.34, .054, .025);
    const picture = canvas(1200, 680, landscape);
    plane(bezel, picture, 0, 1.44, .17, 3.69, 2.19);
    for (const x of [-1.96, 1.96]) for (const y of [.21, 2.68]) screw(bezel, x, y, .086);
    box(bezel, ink, -.93, 2.814, -.07, .83, .06, .16);
    box(bezel, aqua, -.93, 2.84, -.073, .62, .031, .079);
    box(bezel, orange, 1.36, 2.83, -.06, .51, .086, .15);
    // The loupe shows the same artwork at twice the linear scale.
    const lens = group(p, .49, 2.17, .48);
    lens.rotation.x = -.15;
    const inset = texture(picture);
    inset.repeat.set(237/1200, 225/680);
    scan = (dx=0, dy=0) => {
      lens.position.set(.49 + dx, 2.17 + dy, .48);
      inset.offset.set(588/1200 + dx/3.69, 1 - 369/680 + dy/2.19);
    };
    scan();
    const shine = texture(canvas(640, 640, (c,w,h) => {
      const glass = c.createLinearGradient(335, 128, 80, 585);
      glass.addColorStop(0, '#f2fff82b'); glass.addColorStop(.40, '#fcffed44');
      glass.addColorStop(.41, '#fff0'); glass.addColorStop(1, '#67fff423');
      c.fillStyle = glass;c.fillRect(0, 0, w, h);
      c.strokeStyle = '#ffffffab';c.lineWidth = 16;c.beginPath();c.arc(325,332,273,3.26,4.45);c.stroke();
      c.strokeStyle = '#ebfffb';c.lineWidth = 3;
      c.beginPath(); c.moveTo(287,320);c.lineTo(353,320);c.moveTo(320,287);c.lineTo(320,353);c.stroke();
    }));
    cylinder(lens, graphite, 0, 0, -.027, .862, .21, true);
    mesh(lens, new T.CircleGeometry(.744, 80), new T.MeshBasicMaterial({map: inset}), 0, 0, .094, false);
    mesh(lens, new T.CircleGeometry(.744, 80), new T.MeshBasicMaterial({map:shine,transparent:true,depthWrite:false}),0,0,.096,false);
    hoop(lens, silver, 0, 0, .056, .819, .06);
    hoop(lens, ink, 0, 0, .095, .778, .05);
    hoop(lens, aqua, 0, 0, .114, .749, .011);
    const handle = group(lens);
    handle.rotation.z = .87;
    cylinder(handle, silver, 0, -.968, 0, .103, .39);
    cylinder(handle, rubber, 0, -1.477, 0, .149, .85);
    for (let i = 0; i < 11; i++) cylinder(handle, graphite, 0, -1.25 - .052 * i, 0, .153, .03);
    cylinder(handle, orange, 0, -1.137, 0, .164, .115);
    cylinder(handle, silver, 0, -1.89, 0, .15, .08);
  }
  function calibrator(p) {
    const display = base(p, 2);
    const rig = group(p, 0, .69, -.54);
    box(rig, graphite, 0, 1.29, -.15, 4.18, 2.63, .29, .115);
    box(rig, ivory, 0, 1.32, -.07, 4.29, 2.66, .22, .1);
    box(rig, ink, 0, 1.315, .028, 4.03, 2.42, .12, .055);
    for (const x of [-2.01, 2.01]) for (const y of [.12, 2.53]) screw(rig, x, y, .05);
    const grid = canvas(1200, 720, (c,w,h) => {
      c.fillStyle = '#122124'; c.fillRect(0, 0, w, h);
      c.font = 'bold 32px Consolas, monospace';
      for (let i = 0; i <= 25; i++) {
        const y = 658 - i * 23.4;
        c.fillStyle = i % 5 === 0 ? '#ccded2' : '#5e8682';
        c.fillRect(118, y - 2, i % 5 === 0 ? 25 : 12, 4);
        if (i % 5 === 0) c.fillText((i * 2) + '%', 26, y + 9);
        c.fillStyle = i % 5 === 0 ? '#426360' : '#213436';
        c.fillRect(152, y, 1010, 2);
      }
      for (let i = 0; i < 10; i++) {
        c.fillStyle = '#35504c'; c.fillRect(205 + 100 * i, 48, 2, 614);
      }
    });
    plane(rig, grid, 0, 1.315, .09, 3.91, 2.33);
    box(rig, silver, 0, .117, .426, 3.95, .158, .66, .048);
    box(rig, ink, 0, .207, .453, 3.91, .087, .62);
    const pts = [];
    bins.forEach((r, i) => {
      const x = -1.295 + i * .325;
      const h = r.pred[0] * 3.8;
      box(rig, mintGlass, x, .26 + h / 2, .406, .231, h, .285, .018);
      box(rig, aqua, x, .26 + h, .406, .235, .032, .295, .009);
      box(rig, aqua, x - .088, .26 + h / 2, .553, .012, h - .021, .006, 0);
      const y = .26 + r.actual * 3.8;
      const pt = new V(x, y, .731);
      pts.push(pt);
      mesh(rig, new T.SphereGeometry(.069,16,10), honey, x, y, .731);
      cylinder(rig, white, x, y, .795, .032, .015, true);
    });
    for (let i = 1; i < pts.length; i++) {
      const link = new T.LineCurve3(pts[i - 1], pts[i]);
      mesh(rig, new T.TubeGeometry(link, 1, .023, 8), honey, 0, 0, 0, false);
    }
    const probe = group(rig, 1.63, 0, .33);
    cylinder(probe, silver, 0, 1.29, 0, .047, 2.58);
    cylinder(probe, orange, 0, 2.63, 0, .098, .205);
    const cursor = group(probe);
    box(cursor, orange, 0, 0, .015, .196, .135, .153);
    box(cursor, honey, -.22, 0, -.077, .5, .023, .035, 0);
    measure = (index=9) => {
      probe.position.x = pts[index].x;
      cursor.position.y = pts[index].y;
      display(index);
    };
    // Compare the pointer with projected data points, not equally spaced CSS slots.
    nearest = (camera, ndcX) => {
      const screen = pts.map(pt => pt.clone().applyMatrix4(rig.matrixWorld).project(camera).x);
      return screen.reduce((best, x, i) => Math.abs(x - ndcX) < Math.abs(screen[best] - ndcX) ? i : best, 0);
    };
    measure();
    box(rig, graphite, -1.24, 2.666, -.05, .89, .075, .17);
    box(rig, aqua, -1.24, 2.705, -.05, .69, .022, .086);
  }
  const left = group(scene), right = group(scene);
  inspector(left);
  calibrator(right);
  return {models:[left,right], scan, measure, nearest};
}
