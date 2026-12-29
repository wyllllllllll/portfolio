// The public model uses teaching values only. Historical measurements stay in lab.html.
const two = n => String(n).padStart(2,'0');
const pct = n => Math.round(n*100)+'%';
const bins = [.07,.12,.13,.15,.19,.23,.25,.29,.34,.4].map((actual,i) =>
  ({actual,pred:[[.09,.1,.12,.16,.2,.21,.23,.27,.29,.32][i]]}));
const studio = (() => {
  let surface, scene, camera, renderer, rig, hardware, sky, sun, rim, jet;
  let lamp = 0, model = '', dx = 0, dy = 0, start, frame, slow=0;
  const quiet = matchMedia('(prefers-reduced-motion:reduce)');
  const mobile = matchMedia('(max-width:760px)');
  let pending, failed=false;
  const T=()=>window.THREE;
  function setup(canvas,context) {
    const G=T();
    renderer=new G.WebGLRenderer({canvas,context,alpha:true,antialias:true});
    renderer.setClearColor(0x101612,0);
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=G.PCFShadowMap;
    scene=new G.Scene();
    camera=new G.PerspectiveCamera(26,1,.1,80);
    sky=new G.HemisphereLight(0xf1ffff,0x889ca4,1.75);
    sun=new G.DirectionalLight(0xfff9df,2.1);
    sun.position.set(-4,7,4);sun.castShadow=true;
    Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.1,far:25});
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.mapSize.set(1024,1024);
    sun.shadow.normalBias=.009;
    sun.shadow.bias=-.0002;
    rim=new G.DirectionalLight(0xa1f8ee,2.13);
    rim.position.set(3,6,-5);
    scene.add(sky,sun,rim);
    rig=new G.Group();scene.add(rig);
    const floor=new G.Mesh(new G.PlaneGeometry(56,56),new G.ShadowMaterial({opacity:.37}));
    floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
    scene.add(floor);
    jet=makeJet(G);jet.position.y=1.6;rig.add(jet);
    canvas.addEventListener('webglcontextlost',fallback,{once:true});
  }
  function lighting(i) {
    lamp=i;
    const target=surface||document.querySelector('.surface');
    if(target)target.dataset.light=i;
    if(!renderer||failed)return;
    sun.color.set([0xfff6eb,0xf3fbff,0xffb474][i]);
    sun.position.set(...[[-4,7,4],[1,8,1],[6,2,-1]][i]);
    sun.intensity=[2.26,1.37,3.21][i];
    sky.intensity=[1.6,2.2,1.04][i];
    rim.color.set([0xa1f8ee,0xc2cfe4,0xffb06a][i]);
    draw();
  }
  function draw() {
    if(failed||!renderer||!surface?.isConnected||document.hidden)return;
    const now=performance.now();
    rig.rotation.y=(model==='aviation'?-.96:-.31)+dx;
    if(model==='aviation')jet.rotation.z=.075+dy*.23;
    camera.position.set(0,model==='aviation'?7.6+dy*4:6.6+dy*4,14);
    camera.lookAt(0,model==='aviation'?1.66:1.62,0);
    renderer.render(scene,camera);
    slow=performance.now()-now>135?slow+1:0;
    if(slow>=3)fallback();
  }
  function size() {
    if(!renderer||!surface?.isConnected||failed)return;
    const w=surface.clientWidth, h=surface.clientHeight;
    if (!w||!h)return;
    const aspect=w/h;
    camera.aspect=aspect;
    const near=model==='aviation';
    const span=Math.max(near?5.02:4.98,(near?7.57:6.9)/aspect);
    camera.fov=2*Math.atan(span/(near?30.3:29.7))*180/Math.PI;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1,1920/w));
    renderer.setSize(w,h,false);
    draw();
  }
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(size):null;
  function reset() {
    dx=dy=0;
    if(model==='pair')hardware?.scan();
    if(model==='calibration')hardware?.measure();
    draw();
  }
  function detach() {
    observer?.disconnect();
    cancelAnimationFrame(frame);
    frame=0;start=null;
    surface?.classList.remove('ready');
    renderer?.domElement.remove();
    surface=null;
  }
  function fallback() {
    failed=true;
    detach();
    document.querySelector('.modes')?.remove();
  }
  function load() {
    if(T())return Promise.resolve();
    if(!pending)pending=new Promise((resolve,reject)=>{
      const el=document.createElement('script');
      el.src='vendor/three.min.js';el.onload=resolve;el.onerror=reject;
      document.head.appendChild(el);
    });
    return pending;
  }
  async function mount(el,id,flat) {
    detach();
    if(!el)return;
    surface=el;model=id;dx=dy=0;
    if(!observer)return fallback();
    if(failed||mobile.matches||flat)return;
    try {
      await load();
      if(el!==surface)return;
      if(!renderer){
        const canvas=document.createElement('canvas');
        const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});
        if(!gl)return fallback();
        const ext=gl.getExtension('WEBGL_debug_renderer_info');
        if(ext&&/SwiftShader|llvmpipe|software rasterizer/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)))return fallback();
        setup(canvas,gl);
      }
      if(id!=='aviation'&&!hardware)hardware=buildInstruments(T(),rig);
      rig.position.x=id==='aviation'?-.43:0;
      jet.visible=id==='aviation';
      hardware?.models.forEach((obj,i)=>obj.visible=id===(i?'calibration':'pair'));
      hardware?.scan();hardware?.measure();
      el.appendChild(renderer.domElement);
      size();
      if(failed)return;
      lighting(0);
      el.classList.add('ready');
      observer.observe(el);
      el.onpointerdown=e=>{
        if(e.button!==0)return;
        el.setPointerCapture(e.pointerId);
        start=[e.clientX,e.clientY,dx,dy];
      };
      el.onpointermove=e=>{
        if(el!==surface||frame||(!start&&quiet.matches))return;
        const r=el.getBoundingClientRect();
        frame=requestAnimationFrame(()=>{
          frame=0;
          if(start){
            dx=start[2]+(e.clientX-start[0])*.009;
            dy=Math.min(1,Math.max(-.9,start[3]+(e.clientY-start[1])*.005));
          } else if(e.pointerType==='mouse'){
            const u=(e.clientX-r.left)/r.width-.5;
            if(id==='aviation')dx=u*.45;
            if(id==='pair')hardware.scan(Math.max(-1.47,Math.min(.24,u*4-.42)),0);
            if(id==='calibration')hardware.measure(Math.max(0,Math.min(9,Math.floor(u*15+5))));
          }
          draw();
        });
      };
      el.onlostpointercapture=()=>{start=null};
      el.onpointerleave=()=>{if(!start&&!quiet.matches)reset()};
      el.ondblclick=reset;
    } catch { fallback(); }
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)size()});
  return {mount,lighting,mobile,reset,get failed(){return failed}};
})();
