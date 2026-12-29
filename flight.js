// Stylized twinjet. Coordinates: +Z nose, +X port, +Y up. No imported aircraft assets.
function makeJet(T) {
  const jet = new T.Group();
  const paint = (color, shininess = 54) => new T.MeshPhongMaterial({color, shininess, specular:0x424142, side:T.DoubleSide});
  const ceramic = paint(0xf5f6ef), silver = paint(0x9eaeb1), blue = paint(0x123f4b);
  const rubber = paint(0x102026), glass = paint(0x102936,110), copper = paint(0xff7834);
  const mint = paint(0x49d9bc), bone = paint(0xd7dcd5);
  function part(geo,mat,x=0,y=0,z=0,parent=jet) {
    const m = new T.Mesh(geo,mat);
    m.position.set(x,y,z);
    m.castShadow=true;
    m.receiveShadow=true;
    parent.add(m);
    return m;
  }
  function tube(x,y,z,r1,r2,len,mat) {
    const m=part(new T.CylinderGeometry(r1,r2,len,48,1,true),mat,x,y,z);
    m.rotation.x=Math.PI/2;
    return m;
  }
  function stripe(points, radius, mat, parent=jet) {
    const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return part(new T.TubeGeometry(line,Math.max(6,points.length*3),radius,6,false),mat,0,0,0,parent);
  }
  // Ring sections allow the nose and tail to rise independently.
  const rings=[[-3.19,.028,.165],[-3.08,.064,.16],[-2.91,.088,.152],[-2.66,.135,.128],[-2.29,.209,.075],[-1.93,.258,.034],[-1.54,.292,.009],[-1.16,.3,0],[1.93,.3,0],[2.25,.296,-.003],[2.39,.282,-.012],[2.53,.253,-.028],[2.66,.207,-.059],[2.81,.153,-.09],[2.91,.103,-.105],[2.957,.056,-.106],[2.975,0,-.107]];
  function skin(a,b,material,extra=0) {
    const pos=[],idx=[];
    rings.forEach(([z,r,y],j)=>{
      for(let i=0;i<=48;i++){
        const t=a+(b-a)*i/48, k=j*49+i;
        pos.push((r+extra)*Math.cos(t),y+(r+extra)*Math.sin(t),z);
        if(i && j)idx.push(k-50,k-49,k,k-50,k,k-1);
      }
    });
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setIndex(idx);g.computeVertexNormals();part(g,material);
  }
  skin(-.56,Math.PI+.56,ceramic);
  skin(Math.PI+.56,Math.PI*2-.56,blue);
  skin(Math.PI+.43,Math.PI+.52,mint,.001);
  skin(-.52,-.43,mint,.001);
  const sphere = new T.SphereGeometry(1,16,12);
  function spot(x,y,z,sx,sy,sz,mat) {
    const s=part(sphere,mat,x,y,z);s.scale.set(sx,sy,sz);return s;
  }
  function panel(coords,mat,thick=0.018,parent=jet) {
    const arr=[],ind=[],n=coords.length;
    for(const d of [-thick,thick]) for(const [x,y,z] of coords) arr.push(x,y+d,z);
    for(let i=1;i<n-1;i++)ind.push(0,i,i+1,n,n+i+1,n+i);
    for(let i=0;i<n;i++){const j=(i+1)%n;ind.push(i,j,j+n,i,j+n,i+n)}
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.setIndex(ind);
    const flat=g.toNonIndexed();flat.computeVertexNormals();part(flat,mat,0,0,0,parent);
  }
  // Cabin windows, exit seams, control surfaces and fan blades.
  for(const sign of [-1,1]) {
    const wing=new T.Group();jet.add(wing);wing.scale.x=sign;
    for(let i=0;i<35;i++){
      const z=1.902-i*.099;
      if(i===17||i===18)continue;
      spot(sign*(.298-Math.max(0,-z-1.16)*.027),.041,z,.009,.039,.026,glass);
    }
    for(const z of [-1.64,.164,2.087]){
      const wide=z<0?.285:.302;
      const pts=[[-.071,-.098],[-.076,.094],[-.063,.13],[.067,.13],[.076,.101],[.076,-.095],[.06,-.113],[-.05,-.113],[-.071,-.098]];
      stripe(pts.map(([u,v])=>[Math.sqrt(wide*wide-v*v)+.001,v,z+u]),.0045,silver,wing);
      spot(sign*(wide-.005),.056,z,.01,.032,.021,glass);
    }
    const cabin=[[.01,.151,2.68],[.14,.121,2.625],[.225,.092,2.522],[.256,.081,2.404],[.273,.004,2.404],[.228,.015,2.548],[.148,.032,2.705],[.012,.052,2.798]];
    for(let j=0;j<3;j++){
      const pts=[cabin[j],cabin[j+1],cabin[6-j],cabin[7-j]].map(
        ([x,y,z])=>[x*1.05,y+.016,z+.033]);
      panel(pts,rubber,.014,wing);
      stripe([pts[0],pts[3]],.005,silver,wing);
    }
    panel([[.14,-.098,.66],[1.22,-.028,.056],[3.02,.245,-1.19],[3.07,.262,-1.42],[1.01,-.068,-.819],[.16,-.106,-.86]],bone,.034,wing);
    panel([[.19,-.058,.64],[1.23,.009,.055],[3.034,.284,-1.20],[2.97,.276,-1.29],[1.21,.006,-.058],[.18,-.061,.474]],ceramic,.007,wing);
    panel([[3.011,.245,-1.17],[3.22,.636,-1.483],[3.245,.655,-1.615],[3.06,.241,-1.43]],blue,.024,wing);
    panel([[3.16,.515,-1.39],[3.229,.651,-1.484],[3.25,.66,-1.62],[3.204,.521,-1.55]],mint,.027,wing);
    stripe([[.35,-.06,-.525],[1.044,-.015,-.598],[2.9,.288,-1.331]],.004,silver,wing);
    for(const x of [.79,1.3,1.84,2.33]){
      spot(x*sign,(x-1)*.15-.115,-.62-x*.28,.034,.041,.195,ceramic);
    }
    panel([[.04,.095,-2.24],[1.19,.238,-2.98],[1.21,.24,-3.16],[.06,.129,-2.889]],bone,.022,wing);
    const x=1.057*sign;
    panel([[.99,-.189,.55],[1.116,-.189,.55],[1.113,-.073,-.397],[.997,-.073,-.397]],silver,.091,wing);
    tube(x,-.362,.228,.257,.202,.655,ceramic);
    tube(x,-.362,.571,.255,.258,.064,silver);
    tube(x,-.362,.54,.234,.193,.12,rubber);
    tube(x,-.362,-.167,.172,.126,.189,blue);
    tube(x,-.362,-.279,.12,.098,.12,silver);
    part(new T.TorusGeometry(.245,.015,10,48),silver,x,-.362,.598);
    spot(x,-.362,.484,.209,.209,.026,rubber);
    for(let j=0;j<18;j++){
      const a=j*Math.PI/9;
      const blade=part(new T.BoxGeometry(.021,.157,.014),blue,x-.123*Math.sin(a),-.362+.123*Math.cos(a),.517);
      blade.rotation.z=a+.25;
    }
    spot(x,-.362,.54,.057,.057,.07,silver);
    spot(3.058*sign,.263,-1.23,.041,.029,.034,sign===1?copper:mint);
  }
  const tail=new T.Group();jet.add(tail);tail.rotation.z=Math.PI/2;
  panel([[.21,0,-1.773],[.4,0,-2.134],[1.193,0,-2.909],[1.194,0,-3.259],[.243,0,-2.911]],blue,.029,tail);
  for(const s of [-1,1]){
    panel([[.37,s*.032,-2.276],[.928,s*.032,-2.712],[1.136,s*.032,-3.119],[.535,s*.032,-2.668]],mint,.002,tail);
    panel([[.58,s*.033,-2.84],[.951,s*.033,-3.038],[1.13,s*.033,-3.18],[.602,s*.033,-2.949]],copper,.002,tail);
  }
  spot(0,.3,.24,.04,.023,.04,copper);
  return jet;
}
