// Orthographic atlas. +x is anatomical left, +y caudal, +z anterior.
// Each draw range is also a pickable mesh. The translucent envelope never wins a hit.
export function bodyRead(entry, state) {
  for (const b of entry.bindings) {
    if (b.source && state?.source?.id !== b.source) continue
    const o = state?.organs?.find(o => o.id === b.organ)
    if (!['partial', 'live'].includes(o?.status)) continue
    const m = o.metrics?.find(m => m.key === b.field && Number.isFinite(m.value))
    if (m) return { binding:b, value:m.value, unit:m.unit || '', label:m.label || m.key,
      sampled:m.updated_at || o.updated_at, snapshot:state.generated_at }
  }
  return null
}

export function bodyGeometry(entries) {
  const vertices = [], indices = [], meshes = []
  const pi = Math.PI, {sin,cos} = Math
  const sub = (a,b) => a.map((v,i) => v-b[i])
  const cross = ([x,y,z],[u,v,w]) => [y*w-z*v,z*u-x*w,x*v-y*u]
  const norm = a => a.map(x => x/(Math.hypot(...a)||1))
  function surface(point, rows=20, cols=28) {
    const base = vertices.length/6
    for (let j=0;j<=rows;j++) for (let k=0;k<cols;k++) {
      const t=j/rows, a=k*2*pi/cols, d=.001
      const n=norm(cross(sub(point(t,a+d),point(t,a-d)),sub(point(t+d,a),point(t-d,a))))
      vertices.push(...point(t,a),...n)
      const i=base+j*cols+k, next=k===cols-1?i-cols+1:i+1
      if (j<rows) indices.push(i,next,i+cols,next,next+cols,i+cols)
    }
  }
  function oval(x,y,z,w,h,r,tilt=0,warp) {
    surface((t,a)=>{
      const v=-cos(t*pi), u=sin(t*pi)*cos(a), b=sin(t*pi)*sin(a)
      const [X,Y,Z]=warp?warp(u,v,b,a):[u,v,b]
      return [x+w*X*cos(tilt)-h*Y*sin(tilt),y+w*X*sin(tilt)+h*Y*cos(tilt),z+r*Z]
    },warp?32:w<1.5?7:12,warp?44:w<1.5?10:16)
  }
  // Catmull-Rom sections. Loft controls are [height, width, depth, x, z].
  function spline(p,t) {
    const s=Math.max(0,Math.min(.999999,t))*(p.length-1), i=Math.floor(s), f=s-i
    return p[i].map((b,k)=>{
      const a=p[Math.max(i-1,0)][k], c=p[i+1][k], d=p[Math.min(i+2,p.length-1)][k]
      return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
    })
  }
  function loft(p,side=1) {
    surface((t,a)=>{
      const [y,w,r,x,z]=spline(p,t)
      return [side*x+w*cos(a),y,z+r*sin(a)]
    },p.length*4,36)
  }
  // Paths here are predominantly vertical or transverse. Use a stable reference
  // axis perpendicular to the path plane to transport each circular section.
  function tube(r,p,axis=[0,0,1]) {
    surface((t,a)=>{
      const q=spline(p,t), v=norm(sub(spline(p,t+.001),spline(p,t-.001)))
      const u=norm(cross(v,axis)), w=cross(v,u)
      return q.map((x,i)=>x+r*(u[i]*cos(a)+w[i]*sin(a)))
    },p.length*5,12)
    for (const q of [p[0],p.at(-1)]) oval(...q,r,r,r)
  }
  function envelope() {
    loft([[0,.2,.2,0,0],[1,4,5,0,0],[4,7,8,0,0],[10,8,9,0,0],[15,7.4,8,0,.6],
      [19,6,6.7,0,1.8],[22,3.5,4,0,4],[22.5,.1,.1,0,5]])
    loft([[16,4.7,5,0,-1],[25,5,5,0,-1],[28,7,6,0,-1],[32,17,8,0,0],[36,20,9,0,0],
      [44,17.6,11,0,0],[51,16.5,11,0,0],[60,14,9,0,0],[68,13,9,0,0],
      [78,15,10,0,0],[86,16,11,0,-1],[92,14,9,0,-1],[97,6,5,0,0],[98,.1,.1,0,0]])
    oval(0,14,9,1.35,2.4,1.6)
    for (const s of [-1,1]) {
      oval(s*7.6,13,0,1.3,2.8,1.7)
      loft([[31,.2,.2,17,0],[33,4.4,5,18,0],[39,5.3,5.8,19.6,0],[49,4,4.8,22,-1],
        [60,3.2,3.7,24,-2],[66,3.6,4,25,-1],[79,2,2.4,28,1],[83,2,2,29,2],
        [88,3,1.9,30,2],[92,2.8,1.5,31,2],[94,.2,.2,31,2]],s)
      for(let i=0;i<4;i++) tube(.59,[[s*(29+i*1.32),91,2],[s*(30+i*1.48),96,2.4],[s*(30.6+i*1.52),100-[1,0,.6,2][i],2]])
      tube(.85,[[s*28.4,87,2],[s*27,91,3],[s*26.8,94,3.4]])
      loft([[81,.1,.1,8,0],[87,7.5,9,8,-1],[96,7.9,9,8.4,0],[109,6.4,7.8,8.6,1],
        [122,4.6,5,9,1],[128,4.8,5.2,9,1],[132,4.4,4.6,9,0],[141,5.2,6,9.4,-1],
        [151,4.1,4.8,10,-1],[166,2.5,3,10,0],[171,3,3.4,10,0],[175,3.6,8,10.6,4],
        [178,4.1,11,11,6],[180,.2,.2,11,6]],s)
    }
  }
  function organ(kind,s) {
    switch(kind) {
      case 'brain':
        for(const d of [-1,1]) oval(3.25*d,7.6,-.3,3.37,5.65,7.5,0,(u,v,b,a)=>{
          const scale=1+.046*sin(a*10+3*sin(8*v))*cos(v*18)+.035*sin(29*v+4*b)
          return [u*scale,v*scale,b*scale]
        })
        break
      case 'cerebellum':
        for(const d of [-1,1]) oval(d*2.2,13.4,-4,2.6,2.3,3,0,(u,v,b)=>[u*(1+.06*cos(32*v)),v,b])
        break
      case 'pineal': oval(0,10.4,-2,.7,.65,.95); break
      case 'stem': tube(1.65,[[0,11,0],[0,15,-1],[0,19,-3]]); break
      case 'cord': tube(.93,[[0,19,-3],[0,28,-4],[0,45,-8],[0,56,-7],[0,67,-5],[0,76,-6]]); break
      case 'eye': oval(s*3.25,12.7,7.4,1.55,1.55,1.55); oval(s*3.25,12.7,8.84,.74,.74,.26); break
      case 'thyroid':
        for(const d of [-1,1]) oval(1.55*d,27,3,1,2.4,1,d*.26)
        oval(0,27.6,3.2,1.6,.65,.5); break
      case 'lung':
        loft([[32,.2,.2,8,0],[35,3.2,4,8,0],[41,5.6,7,9,0],[48,5.6,8,10,0],
          [54,5.4,6,9.5,-.5],[57,3,4,10,-2],[58,.1,.1,11,-3]],s)
        break
      case 'trachea':
        tube(1.2,[[0,23,1],[0,33,1],[0,39,0]])
        for(const d of [-1,1]) tube(.83,[[0,39,0],[d*4,41,0],[d*7,43,-1]])
        break
      case 'heart':
        oval(1.8,47,6,5.1,6.7,4,-.47,(u,v,b)=>[u*(1-.43*v),v,b*(1-.24*v)])
        oval(-1.6,43,5,2.85,2.6,2.7); oval(4.4,43,4,2.8,2.6,2.7)
        tube(1.04,[[0,44,7],[-.8,41,7],[-.8,39,5],[1.5,37,3],[3.3,39,-1]])
        tube(.87,[[1,44,7],[1.5,41,7],[4.2,40,5],[6,40,4]])
        tube(.21,[[-2,45,9],[.6,46,10],[1.4,49,9.7],[4,52,8]])
        tube(.13,[[.6,46,10],[3,45,10],[5.3,44,8.6]])
        tube(.12,[[1.4,49,9.7],[3.6,48,9.8],[5.8,48,8.8]])
        tube(.11,[[1,47.8,10],[-1.1,47.5,9.5],[-2.6,48,8]])
        break
      case 'aorta':
        tube(1.17,[[3.3,39,-1],[2,46,-4],[1.4,64,-4],[1,80,-4]])
        for(const d of [-1,1]) tube(.69,[[1,80,-4],[d*5,85,-3],[d*7,92,-1]])
        break
      case 'cava': tube(1.12,[[-2,46,3],[-2,55,-2],[-1.6,67,-4],[-1,81,-4]]); break
      case 'diaphragm': oval(0,57,0,14.5,1.1,8,0,(u,v,b)=>[u,v+3*(u*u+b*b)-1,b]); break
      case 'esophagus': tube(.87,[[0,21,-1],[0,36,-2],[-1,46,-2],[0,55,-1],[3,61,1]]); break
      case 'liver': oval(-5.1,61,4,8.8,5,5,-.21,(u,v,b)=>[u,v*(1-.47*u),b]); break
      case 'stomach':
        loft([[57,.1,.1,6,3],[59,3.4,3,6,3],[63,4,4,6,3],[67,4,3,4,3],[68,3,2,2,3],[69,.1,.1,2,3]])
        tube(1.2,[[3,67,3],[0,66,3],[-2,68,3]])
        break
      case 'gall': oval(-4.5,65,5.9,1.2,2.65,1,.58); break
      case 'pancreas': oval(2,66,-.6,7.5,1.7,1.9,-.24,(u,v,b)=>[u,v*(1-.46*u+.09*cos(31*u)),b]); break
      case 'spleen': oval(11,61,-1,2.6,4.8,3.3,-.34); break
      case 'kidney': oval(s*7,s>0?66:68,-4.7,3.45,5.3,2.9,-s*.17,(u,v,b)=>[u+s*.46*Math.exp(-12*v*v)*Math.max(0,-s*u),v,b]); break
      case 'adrenal': oval(s*6,s>0?60:62,-4.6,2.4,1.45,1.7,.35*s,(u,v,b)=>[u,v+.55*u*u,b]); break
      case 'ureter': tube(.47,[[s*5,67,-4],[s*4,74,-3],[s*5,82,-2],[s*2,90,1]]); break
      case 'bladder': oval(0,90,4,4.3,3.8,3,0,(u,v,b)=>[u*(1-.25*v),v,b]); break
      case 'small': {
        const p=[]
        for(let i=0;i<=100;i++) p.push([6.1*sin(i*.156),73+i*.115+.8*cos(i*.31),3+1.4*sin(i*.29)])
        tube(1.27,p); break
      }
      case 'colon':
        tube(1.88,[[-9,82,2],[-10,76,3],[-9,69,4],[-3,70,5],[3,71,5],[10,69,4],[10,79,3],[8,85,2],[3,85,1],[0,87,0]])
        break
      case 'rectum': tube(1.46,[[0,87,0],[-1,90,-2],[0,95,-1]]); break
      case 'arm':
        oval(s*20,39,1,4,6,4,-s*.18)
        for(const d of [-1,1]) oval(s*22,49,d*1.9-1,2.8,10,2,-s*.21)
        for(const d of [-1,1]) oval(s*26+d*1.25,70,0,1.55,10,2.55,-s*.2)
        break
      case 'leg':
        for(const d of [-1,1]) {
          oval(s*8.7+d*2.7,105,3,3.35,17,4,-s*.045+d*.09)
          oval(s*9.4+d*1.78,143,-3,2.25,12.5,3,-s*.065+d*.07)
        }
        oval(s*8.6,104,-4,4.5,16,3.5)
        oval(s*10,148,1.6,2,15,1.8,-s*.043)
        break
    }
  }
  for(const entry of [...entries,{meshId:'shell'}]) {
    const start=indices.length, min=[Infinity,Infinity,Infinity], max=min.map(x=>-x)
    const first=vertices.length
    if(entry.kind) organ(entry.kind,entry.side==='L'?1:-1)
    else envelope()
    for(let i=first;i<vertices.length;i+=6) for(let j=0;j<3;j++) {
      min[j]=Math.min(min[j],vertices[i+j]); max[j]=Math.max(max[j],vertices[i+j])
    }
    meshes.push({...entry,start,count:indices.length-start,center:min.map((v,i)=>(v+max[i])/2),span:Math.max(...min.map((v,i)=>max[i]-v))})
  }
  if(vertices.length/6>65536) throw Error('Atlas exceeds 16-bit vertex budget')
  return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices),meshes}
}

const bodyGroups = [
  ['神经与感觉','Neural & sensory','#efbf90'],['内分泌','Endocrine','#ffc562'],
  ['循环','Circulatory','#ff786e'],['呼吸','Respiratory','#64c9f1'],
  ['消化','Digestive','#ff9d83'],['淋巴','Lymphatic','#e49beb'],
  ['泌尿','Urinary','#ad9cff'],['肌群','Muscles','#4996bd']
]

// Projected triangle intersection with an orthographic ray. z grows towards the viewer.
export function bodyHit(geo, meshes, points, x, y) {
  let nearest=-Infinity, hit=null
  const ids=geo.indices
  for(const m of meshes) {
    if(!m.kind) continue
    for(let i=m.start;i<m.start+m.count;i+=3) {
      const a=ids[i]*3,b=ids[i+1]*3,c=ids[i+2]*3
      const X=x-points[a], Y=y-points[a+1]
      const u=points[b]-points[a],v=points[b+1]-points[a+1]
      const w=points[c]-points[a],h=points[c+1]-points[a+1], det=u*h-w*v
      if(Math.abs(det)<1e-7) continue
      const p=(X*h-Y*w)/det, q=(Y*u-X*v)/det
      if(p<0||q<0||p+q>1) continue
      const z=points[a+2]*(1-p-q)+points[b+2]*p+points[c+2]*q
      if(z>nearest) { nearest=z; hit=m }
    }
  }
  return hit
}

function bodyGL(gl,geo) {
  const program=gl.createProgram(), buffers=[], shaders=[]
  function dispose() {
    buffers.forEach(b=>gl.deleteBuffer(b))
    shaders.forEach(s=>gl.deleteShader(s))
    gl.deleteProgram(program)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
  try {
    function shader(type,code) {
      const s=gl.createShader(type)
      shaders.push(s)
      gl.shaderSource(s,code)
      gl.compileShader(s)
      gl.attachShader(program,s)
    }
    shader(gl.VERTEX_SHADER,`
      attribute vec3 pos, normal;
      uniform vec3 center;
      uniform vec2 scale, rot;
      varying vec3 n, local;
      vec3 turn(vec3 p){return vec3(dot(p.xz,rot),p.y,p.z*rot.x-p.x*rot.y);}
      void main(){
        local=pos;
        vec3 q=turn(pos-center);
        gl_Position=vec4(q.xy*scale,-q.z*.012,1.);
        n=turn(normal);
      }`)
    shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec3 n,local;
      uniform vec3 tint;
      uniform float shell, focus;
      void main(){
        vec3 N=normalize(n);
        if(N.z<0.) N=-N;
        float rim=pow(1.-max(0.,N.z),2.);
        float light=max(0.,dot(N,normalize(vec3(-.5,-.65,.72))));
        float spec=pow(max(0.,dot(N,normalize(vec3(-.3,-.38,1.)))),19.);
        float line=pow(.5+.5*cos(local.y*5.),8.);
        vec3 color=tint*(.38+.59*light)+vec3(.23,.45,.56)*rim+.16*spec;
        if(shell>.5){
          gl_FragColor=vec4(vec3(.33,.81,1.),.055+.62*rim+.026*line+.047*light);
        }else{
          gl_FragColor=vec4(color+focus*(.035+.18*rim)+.015*line,1.);
        }
      }`)
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error('atlas shader')
    gl.useProgram(program)
    for(const [target,data] of [[gl.ARRAY_BUFFER,geo.vertices],[gl.ELEMENT_ARRAY_BUFFER,geo.indices]]) {
      const b=gl.createBuffer()
      buffers.push(b)
      gl.bindBuffer(target,b)
      gl.bufferData(target,data,gl.STATIC_DRAW)
    }
    for(const [name,offset] of [['pos',0],['normal',12]]) {
      const i=gl.getAttribLocation(program,name)
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,offset)
    }
    const loc=name=>gl.getUniformLocation(program,name)
    const center=loc('center'),scale=loc('scale'),rot=loc('rot'),shell=loc('shell'),focus=loc('focus'),tint=loc('tint')
    gl.enable(gl.DEPTH_TEST)
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
    return {dispose,draw(list,v) {
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniform2f(scale,2*v.k/v.width,-2*v.k/v.height)
      gl.uniform2f(rot,v.c,v.s)
      gl.uniform3fv(center,v.center)
      for(const m of list) {
        if(!m.kind) gl.enable(gl.BLEND)
        gl.uniform1f(shell,m.kind?0:1)
        gl.uniform1f(focus,m===v.selected?1:0)
        const rgb=m.kind?parseInt(bodyGroups[m.group][2].slice(1),16):0
        gl.uniform3f(tint,(rgb>>16)/255,((rgb>>8)&255)/255,(rgb&255)/255)
        gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,m.start*2)
      }
      gl.disable(gl.BLEND)
      if(gl.getError()!==gl.NO_ERROR) throw Error('atlas draw')
    }}
  } catch(e) { dispose(); throw e }
}

function mountBody(root,geo,pick,flat,labels) {
  let canvas,renderer,ctx,view,frame=0,drag,disposed=false
  let flatOrder=[]
  const points=new Float32Array(geo.vertices.length/2)
  const ro=new ResizeObserver(schedule)
  function makeCanvas() {
    const el=document.createElement('canvas')
    el.setAttribute('aria-hidden','true')
    root.prepend(el)
    return el
  }
  function fallback(e) {
    e?.preventDefault()
    if(disposed||ctx) return
    canvas.removeEventListener('webglcontextlost',fallback)
    renderer?.dispose()
    renderer=null
    canvas.remove()
    canvas=makeCanvas()
    ctx=canvas.getContext('2d')
    flat(true)
    schedule()
  }
  canvas=makeCanvas()
  canvas.addEventListener('webglcontextlost',fallback)
  try { renderer=bodyGL(canvas.getContext('webgl',{alpha:true,antialias:true}),geo) }
  catch { fallback() }
  function schedule() {
    if(!disposed&&!frame&&!document.hidden&&view) frame=requestAnimationFrame(draw)
  }
  function draw() {
    frame=0
    const width=root.clientWidth,height=root.clientHeight
    if(!width||!height) return
    const ratio=Math.min(devicePixelRatio||1,1.65,2200/Math.max(width,height))
    if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)) {
      canvas.width=Math.round(width*ratio)
      canvas.height=Math.round(height*ratio)
    }
    const {angle,zoom,selected,list}=view
    const c=Math.cos(angle),s=Math.sin(angle), k=Math.min(height/194,width/84)*zoom
    const center=selected?.center||[0,90,0]
    function project(x,y,z) {
      return [width/2+k*((x-center[0])*c+(z-center[2])*s),height/2+k*(y-center[1])]
    }
    for(let i=0,j=0;i<geo.vertices.length;i+=6,j+=3) {
      const x=geo.vertices[i],y=geo.vertices[i+1],z=geo.vertices[i+2]
      points[j]=width/2+k*((x-center[0])*c+(z-center[2])*s)
      points[j+1]=height/2+k*(y-center[1])
      points[j+2]=z*c-x*s
    }
    if(renderer) {
      try { renderer.draw(list,{width,height,k,c,s,center,selected}) }
      catch { fallback(); return }
    } else if(ctx) {
      ctx.setTransform(ratio,0,0,ratio,0,0)
      ctx.clearRect(0,0,width,height)
      const depth=m=>m.center[2]*c-m.center[0]*s
      flatOrder=[...list].sort((a,b)=>!a.kind?-1:!b.kind?1:depth(a)-depth(b))
      for(const m of flatOrder) {
        ctx.fillStyle=m.kind?bodyGroups[m.group][2]:'#539ec860'
        ctx.beginPath()
        for(let i=m.start;i<m.start+m.count;i+=3) {
          const a=geo.indices[i]*3,b=geo.indices[i+1]*3,d=geo.indices[i+2]*3
          if((points[b]-points[a])*(points[d+1]-points[a+1])<(points[b+1]-points[a+1])*(points[d]-points[a])) continue
          ctx.moveTo(points[a],points[a+1]); ctx.lineTo(points[b],points[b+1]); ctx.lineTo(points[d],points[d+1])
          ctx.closePath()
        }
        ctx.fill()
      }
    }
    for(const el of labels.current.children) {
      const m=list.find(m=>m.meshId===el.dataset.pin)
      if(!m) continue
      const [x,y]=project(...m.center), left=el.dataset.align==='left'
      const end=left?el.offsetLeft+el.offsetWidth:el.offsetLeft, top=el.offsetTop+el.offsetHeight/2
      const line=el.firstChild
      line.style.width=Math.hypot(x-end,y-top)+'px'
      line.style.transform='rotate('+Math.atan2(y-top,x-end)+'rad)'
    }
  }
  ro.observe(root)
  document.addEventListener('visibilitychange',schedule)
  return {
    update(v){view=v; schedule()},
    down(e){
      if(e.target!==canvas||e.button!==0) return
      root.setPointerCapture(e.pointerId)
      drag={x:e.clientX,y:e.clientY,angle:view.angle,id:e.pointerId}
    },
    move(e,rotate){
      if(drag?.id!==e.pointerId) return
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4) drag.moved=true
      if(drag.moved) rotate(drag.angle+(e.clientX-drag.x)*.013)
    },
    up(e){
      if(drag?.id!==e.pointerId) return
      if(!drag.moved&&e.type==='pointerup') {
        const rect=root.getBoundingClientRect()
        const x=(e.clientX-rect.left)*root.clientWidth/rect.width
        const y=(e.clientY-rect.top)*root.clientHeight/rect.height
        // Canvas uses painter order, so take the last painted silhouette.
        const m=ctx?flatOrder.findLast(item=>bodyHit(geo,[item],points,x,y)):bodyHit(geo,view.list,points,x,y)
        if(m) pick(m)
      }
      drag=null
    },
    dispose(){
      disposed=true
      ro.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',schedule)
      canvas.removeEventListener('webglcontextlost',fallback)
      renderer?.dispose()
      canvas.remove()
    }
  }
}

export function bodyAvailable(entries,state,newborn) {
  return !!state && (!!newborn || entries.some(e=>bodyRead(e,state)))
}

function BodyAtlas({state,isZh,close,brain}) {
  const tr=(zh,en)=>isZh?zh:en
  const dialog=useRef(null), root=useRef(null), scene=useRef(null), labels=useRef(null), pane=useRef(null)
  const geo=useMemo(()=>bodyGeometry(BODY_ATLAS.entries),[])
  const [selected,select]=useState(null), [angle,rotate]=useState(0), [zoom,setZoom]=useState(1)
  const [group,filter]=useState(-1), [layer,slice]=useState(1), [solo,isolate]=useState(false), [flat,setFlat]=useState(false)
  const name=m=>(m.side==='single'?'':m.side==='L'?tr('左','Left '):tr('右','Right '))+(isZh?m.zh:m.en)
  const title=g=>bodyGroups[g][isZh?0:1]
  const items=geo.meshes.filter(m=>m.kind&&(group<0||m.group===group)&&m.layer>=layer)
  const list=useMemo(()=>geo.meshes.filter(m=>!m.kind||(solo?m===selected:
    (group<0||m.group===group)&&m.layer>=layer)),[geo,solo,selected,group,layer])
  const adjust=f=>setZoom(z=>Math.max(.75,Math.min(12,z*f)))
  function pick(m) {
    select(m); isolate(true)
    setZoom(Math.min(10,118/m.span))
    pane.current.scrollTop=0
  }
  function reset() {
    select(null); isolate(false); setZoom(1)
  }
  React.useLayoutEffect(()=>{
    const el=dialog.current, host=root.current
    el.showModal()
    const view=mountBody(host,geo,pick,setFlat,labels)
    scene.current=view
    function wheel(e) { e.preventDefault(); adjust(e.deltaY>0 ? .88 : 1.14) }
    host.addEventListener('wheel',wheel,{passive:false})
    return ()=>{
      host.removeEventListener('wheel',wheel)
      view.dispose()
      el.close()
    }
  },[])
  React.useLayoutEffect(()=>scene.current.update({angle,zoom,list,selected}),[angle,zoom,list,selected,isZh])
  const btn=(text,action,props={})=>h('button',{type:'button',onClick:action,...props},text)
  const reasons={
    brain:tr('S4 工作空间记录鱼的注意状态，不代表脑电活动。','S4 reports attention in the workspace, not neural activity.'),
    pineal:tr('用睡眠与清醒状态类比昼夜节律，不推断褪黑素水平。','Sleep and wake states illustrate rhythm without estimating melatonin.'),
    heart:tr('用唤醒程度类比心脏活动，不换算心率。','Arousal is an analogy for activation. No heart rate is inferred.'),
    stomach:tr('用进食需求类比胃部信号，不推断胃容量。','Feeding demand is a metaphor for digestive signals.'),
    adrenal:tr('用应激信号类比肾上腺反应，不推断激素水平。','Stress illustrates a response without estimating hormone levels.')
  }
  const reading=selected&&bodyRead(selected,state)
  const relation=m=>({direct:tr('直接读取','Direct'),analogy:tr('机制类比','Analogy'),structure:tr('结构示意','Structure')})[m.relation]
  const kinds=new Set(items.map(m=>m.kind)).size
  const bound=new Set(items.filter(m=>bodyRead(m,state)).map(m=>m.kind)).size
  const pins=Math.cos(angle)<0?
    [['cerebellum',9],['lungL',22],['adrenalL',34],['kidneyL',44],['legL',73],
     ['cord',14],['lungR',25],['kidneyR',38],['ureterR',50],['armR',62]]:
    [['brain',8],['lungR',24],['liver',37],['colon',52],['legR',73],
     ['thyroid',15],['heart',29],['stomach',41],['bladder',56],['armL',68]]
  const orientation=Math.round(angle*180/Math.PI%360+360)%360
  return h('dialog',{ref:dialog,className:'bl ba','aria-modal':true,'aria-label':tr('全身图谱','Body atlas'),
    onCancel:e=>{e.preventDefault(); selected?reset():close()}},
    h('div',{className:'bl-top'},btn('← ABYSS',close,{className:'bl-exit'}),
      h('strong',null,tr('全身图谱','Body atlas')),
      h('span',null,state.source.kind.toUpperCase()+'  /  '+state.source.label),
      btn(tr('脑镜 ↗','Brain lens ↗'),brain,{className:'bl-lock'})),
    h('div',{className:'ba-stage'},
      h('div',{className:'ba-meta'},flat?tr('二维降级 · 分层图','2D fallback'): '3D  /  '+String(orientation).padStart(3,'0')+'°',
        h('small',null,tr('非临床解剖示意','Illustrative anatomy'))),
      h('div',{className:'ba-view',ref:root,onPointerDown:e=>scene.current.down(e),onPointerMove:e=>scene.current.move(e,rotate),
        onPointerUp:e=>scene.current.up(e),onPointerCancel:e=>scene.current.up(e)},
        h('div',{ref:labels,className:'ba-labels'},!selected&&zoom===1&&pins.map(([id,y],i)=>{
          const m=list.find(m=>m.meshId===id)
          return m&&btn([h('i',{key:'line'}),name(m)],()=>pick(m),{key:id,'data-pin':id,'data-align':i<5?'left':'right',
            style:{top:y+'%','--tone':bodyGroups[m.group][2]}})
        }))),
      h('div',{className:'ba-tools'},
        btn(tr('正面','Front'),()=>rotate(0),{'aria-pressed':orientation===0}),
        btn(tr('背面','Back'),()=>rotate(Math.PI),{'aria-pressed':orientation===180}),
        btn('↶',()=>rotate(angle-.4),{'aria-label':tr('向左转','Turn left')}),
        btn('↷',()=>rotate(angle+.4),{'aria-label':tr('向右转','Turn right')}),
        btn('−',()=>adjust(.8),{'aria-label':tr('缩小','Zoom out')}),
        btn('+',()=>adjust(1.25),{'aria-label':tr('放大','Zoom in')}),
        btn(tr('全身','Reset'),()=>{reset();filter(-1);slice(1);rotate(0)}))),
    h('aside',{className:'ba-pane',ref:pane},
      h('div',{className:'ba-info','aria-live':'polite'},
        selected?h(React.Fragment,null,
          h('small',null,title(selected.group)+'   /   '+relation(selected)+'   /   '+
            [tr('浅层','Surface'),tr('中层','Middle'),tr('深层','Deep')][selected.layer-1]),
          h('h2',null,name(selected)),
          h('p',null,reasons[selected.kind]||tr('仅示意解剖位置，未绑定测量。','Anatomical location only. No measurement.')),
          reading?h('div',{className:'ba-reading'},
            h('b',null,reading.label+'  '+reading.value+' '+reading.unit),
            h('small',null,reading.binding.moduleId+' · '+reading.binding.organ+'.'+reading.binding.field),
            h('small',null,reading.sampled?tr('来源更新时间 ','Source update ')+reading.sampled:tr('采样时间未知','Sample time unknown')),
            Date.parse(reading.sampled)<Date.parse(reading.snapshot)&&h('small',null,tr('早于快照','Older than snapshot')),
            h('small',null,tr('快照 ','Snapshot ')+reading.snapshot)):
            selected.bindings.length>0&&h('small',null,selected.bindings[0].moduleId+' · '+selected.bindings[0].field+tr(' · 缺测，未提供有效读数',' · No reading supplied')),
          btn(tr('← 返回全身','← Overview'),reset),
          btn(tr('隔离','Solo'),()=>isolate(!solo),{'aria-pressed':solo})):
          h(React.Fragment,null,h('small',null,'FISHARIUM   /   SOMATIC ATLAS'),
            h('h2',null,tr(kinds+' 类结构',kinds+' structures')),
            h('p',null,tr('其中 '+bound+' 类有鱼状态读数。颜色区分系统，不表示活性。','Fish readings for '+bound+' categories. Colors indicate systems.')),
            h('small',null,tr('拖动旋转 · 滚轮缩放 · 点选聚焦','Drag to orbit · Scroll to zoom · Select to focus')))),
      h('div',{className:'ba-filters'},
        h('select',{'aria-label':tr('按系统隔离','Filter system'),value:group,onChange:e=>{reset();filter(+e.target.value);slice(1)}},
          h('option',{value:-1},tr('全部系统','All systems')),bodyGroups.map((g,i)=>h('option',{key:i,value:i},title(i)))),
        h('label',null,[tr('全部','All'),tr('中深层','Mid+'),tr('深层','Deep')][layer-1],
          h('input',{type:'range',min:1,max:3,value:layer,'aria-label':tr('剖层','Depth'),onChange:e=>{reset();slice(+e.target.value)}}))),
      h('div',{className:'ba-list'},items.map(m=>btn([h('i',{key:'dot',style:{background:bodyGroups[m.group][2]}}),name(m),
        h('small',{key:'tag'},relation(m))],()=>pick(m),{key:m.meshId,'data-mesh':m.meshId,'aria-pressed':m===selected}))),
      !items.length&&h('p',null,tr('本系统在此层无结构，请调回全部。','No structures at this depth. Choose All.'))))
}
