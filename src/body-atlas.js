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
    },warp?20:w<3?6:12,warp?26:w<3?8:16)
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
    },p.length*4,10)
    for (const q of [p[0],p.at(-1)]) oval(...q,r,r,r)
  }
  // Chibi shell. Front is +Z. Tail and hair sit behind the organs.
  function envelope() {
    oval(0,55,0,51,44,39)
    tube(1.35,[[0,14,1],[-5,6,1],[-14,4,1],[-21,8,1],[-23,13,1]])
    for(let i=-5;i<=5;i++){
      const a=i*.23
      oval(43*sin(a),56-42*cos(a),14,6,5,4,a)
    }
    loft([[91,16,12,0,0],[102,25,19,0,0],[124,29,22,0,0],
      [142,38,28,0,0],[155,46,32,0,0],[161,32,24,0,0],[162,0,0,0,0]])
    for(const s of [-1,1]) {
      loft([[33,0,0,34,0],[56,13,17,39,-5],[90,11,15,45,-12],
        [118,13,16,49,-16],[137,12,12,54,-19],[147,0,0,42,-21]],s)
      loft([[49,0,0,44,0],[62,11,9,51,0],[69,10,6,56,0],[71,0,0,68,0]],s)
      oval(s*34,116,5,8,21,9,-s*.48)
      oval(s*44,134,9,6,7,6)
      oval(s*14,165,1,10,14,10)
      oval(s*14,176,5,11,6,13)
    }
    tube(5,[[26,148,-18],[47,154,-26],[66,150,-30],[76,138,-28]])
    for(const s of [-1,1]) loft([[112,0,0,76+s*22,-30],[124,7,4,76+s*13,-29],
      [133,8,5,76+s*8,-28],[141,0,0,76,-28]])
  }
  // Keep the thorax open around the heart. Kidneys and cord face the tail.
  function organ(kind,s) {
    switch(kind) {
      case 'brain':
        for(const d of [-1,1]) oval(12*d,42,7,13,16,16,d*.08,(u,v,b,a)=>{
          const f=1+.055*sin(a*7+3*sin(5*v))*cos(v*11)+.033*sin(18*v+4*b)
          return [u*f,v*f,b*f]
        })
        break
      case 'cerebellum':
        for(const d of [-1,1]) oval(6*d,66,-18,7,5,6,0,(u,v,b)=>[u*(1+.06*cos(16*v)),v,b])
        break
      case 'pineal': oval(0,61,1,2.1,2.6,2); break
      case 'stem': tube(3,[[0,69,-9],[0,76,-12],[0,84,-13]]); break
      case 'cord': tube(1.55,[[0,84,-13],[0,103,-16],[0,128,-18],[0,147,-13]]); break
      case 'eye':
        oval(s*21,70,26,6,7,6)
        oval(s*21,70,31,3.5,4.4,2)
        break
      case 'thyroid':
        for(const d of [-1,1]) oval(3*d,92,12,2.1,4,2,d*.35)
        oval(0,93,12,3,1,1); break
      case 'lung':
        loft([[97,0,0,11,3],[99,4,4,12,3],[106,7,8,14,3],[115,7,7,16,3],
          [118,5,4,18,2],[119,0,0,20,2]],s)
        break
      case 'trachea':
        tube(1.6,[[0,90,5],[0,97,5],[0,101,6]])
        for(const d of [-1,1]) tube(1,[[0,101,6],[d*5,103,9],[d*11,107,11]])
        break
      case 'heart':
        oval(1,111,15,6.6,8,5,-.4,(u,v,b)=>[u*(1-.42*v),v,b*(1-.24*v)])
        oval(-3.6,106,14,3.6,3.4,3)
        oval(4,106,14,3.7,3.5,3)
        tube(1.5,[[-2,106,16],[-2,101,15],[1,100,13],[3,103,10]])
        tube(1.1,[[0,106,18],[2,103,17],[7,103,14]])
        tube(.35,[[-4,108,18],[-.5,110,20],[1,114,19],[3,117,17]])
        tube(.24,[[-.5,110,20],[3,109,20],[6,108,18]])
        break
      case 'aorta': tube(1.4,[[3,103,10],[3,109,-5],[3,128,-6],[2,143,-7]]); break
      case 'cava': tube(1.25,[[-3,106,9],[-3,114,-6],[-3,140,-7]]); break
      case 'diaphragm': oval(0,120,4,23,.8,9,0,(u,v,b)=>[u,v+3*u*u,b]); break
      case 'esophagus': tube(1.1,[[0,89,-3],[-2,107,-3],[2,118,0],[9,124,13]]); break
      case 'liver': oval(-10,126,14,14,5.6,6,-.16,(u,v,b)=>[u,v*(1-.54*u),b]); break
      case 'stomach':
        loft([[120,0,0,13,14],[122,4,3,13,14],[127,5,5,14,14],[132,6,4,11,14],
          [134,4,3,8,14],[135,0,0,7,14]])
        tube(1.6,[[8,133,14],[3,131,14],[1,133,14]])
        break
      case 'gall': oval(-12,131,17,1.8,3,2,.62); break
      case 'pancreas': oval(0,134,5,11,2,3,-.13,(u,v,b)=>[u,v*(1-.5*u+.13*cos(19*u)),b]); break
      case 'spleen': oval(22,128,3,3,6,3,-.35); break
      case 'kidney':
        oval(s*15,s>0?130:131,-12,6,8,5,-s*.22,(u,v,b)=>[u+s*.62*Math.exp(-10*v*v)*Math.max(0,-s*u),v,b])
        break
      case 'adrenal': oval(s*15,121,-11,4,2,2,.25*s,(u,v,b)=>[u,v+.6*u*u,b]); break
      case 'ureter': tube(.8,[[s*13,131,-12],[s*9,134,-12],[s*8,146,-10],[s*3,153,6]]); break
      case 'bladder': oval(0,154,8,5.5,4,4,0,(u,v,b)=>[u*(1-.3*v),v,b]); break
      case 'small':
        tube(1.45,[[-10,140,12],[6,140,12],[10,142,12],[7,144,12],[-7,143,12],[-10,146,12],[-5,147,12],[9,147,12]])
        break
      case 'colon':
        tube(2.1,[[-15,148,9],[-16,137,9],[-9,136,9],[3,137,9],[16,136,9],[15,148,9],[6,150,7],[0,150,1]])
        break
      case 'rectum': tube(1.6,[[0,150,1],[-1,154,-6],[0,158,-7]]); break
      case 'arm': case 'leg': {
        const arm=kind==='arm'
        for(const d of [-1,1]) oval(s*(arm?36:14)+d*2,arm?118:168,5,2.2,arm?12:8,3,arm?-s*.45:d*.11)
        break
      }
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
    meshes.push({...entry,radii:max.slice(0,2).map((v,i)=>(v-min[i])/2),start,count:indices.length-start,center:min.map((v,i)=>(v+max[i])/2),span:Math.max(...min.map((v,i)=>max[i]-v))})
  }
  if(vertices.length/6>65536) throw Error('Atlas exceeds 16-bit vertex budget')
  return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices),meshes}
}

const bodyGroups = [
  ['神经与感觉','Neural & sensory','#9beaf1'],['内分泌','Endocrine','#efce94'],
  ['循环','Circulatory','#ffac3e'],['呼吸','Respiratory','#82d7ff'],
  ['消化','Digestive','#78d5c8'],['淋巴','Lymphatic','#bcd6e2'],
  ['泌尿','Urinary','#a6c5ff'],['肌群','Muscles','#557c98']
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
        gl_Position=vec4(q.xy*scale,-q.z*.008,1.);
        n=turn(normal);
      }`)
    shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec3 n,local;
      uniform vec3 tint;
      uniform vec4 bounds;
      uniform float shell, focus;
      void main(){
        vec3 N=normalize(n);
        if(N.z<0.) N=-N;
        float rim=pow(1.-max(0.,N.z),2.);
        float light=max(0.,dot(N,normalize(vec3(-.5,-.65,.72))));
        float line=pow(.5+.5*cos(local.y*2.9),12.);
        if(shell>.5){
          float grid=pow(.5+.5*cos(local.x*.94),32.)+pow(.5+.5*cos(local.y*.94),32.);
          gl_FragColor=vec4(vec3(.25,.7,1.)+rim*.42,.026+.79*rim+.08*line+.09*grid);
        }else{
          vec2 uv=(local.xy-bounds.xy)/bounds.zw;
          vec2 lines=pow(.5+.5*cos(uv*25.),vec2(36.));
          float grid=max(lines.x,lines.y);
          vec3 color=tint*(.24+.46*light+.8*rim+.14*grid+.06*line);
          gl_FragColor=vec4(color+vec3(.19*rim+.14*focus),1.);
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
    const bounds=loc('bounds'),center=loc('center'),scale=loc('scale'),rot=loc('rot'),shell=loc('shell'),focus=loc('focus'),tint=loc('tint')
    gl.enable(gl.DEPTH_TEST)
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
    return {dispose,draw(list,v) {
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniform2f(scale,2*v.k/v.width,-2*v.k/v.height)
      gl.uniform2f(rot,v.c,v.s)
      gl.uniform3fv(center,v.center)
      for(const m of list) {
        if(!m.kind && v.selected) continue
        if(!m.kind) gl.enable(gl.BLEND)
        gl.uniform4f(bounds,m.center[0],m.center[1],...m.radii)
        gl.uniform1f(shell,m.kind?0:1)
        gl.uniform1f(focus,m===v.selected||(!v.selected&&m===v.hover)?1:0)
        const rgb=m.kind?parseInt(bodyGroups[m.group][2].slice(1),16):0
        gl.uniform3f(tint,(rgb>>16)/255,((rgb>>8)&255)/255,(rgb&255)/255)
        gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,m.start*2)
      }
      gl.disable(gl.BLEND)
      if(gl.getError()!==gl.NO_ERROR) throw Error('atlas draw')
    }}
  } catch(e) { dispose(); throw e }
}

function mountBody(root,geo,pick,flat,labels,highlight) {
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
    const {angle,zoom,selected,list,hover}=view
    const c=Math.cos(angle),s=Math.sin(angle), k=Math.min(height/194,width/218)*zoom
    const center=selected?.center||[0,92,0]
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
      try { renderer.draw(list,{width,height,k,c,s,center,selected,hover}) }
      catch { fallback(); return }
    } else if(ctx) {
      ctx.setTransform(ratio,0,0,ratio,0,0)
      ctx.clearRect(0,0,width,height)
      const depth=m=>m.center[2]*c-m.center[0]*s
      flatOrder=[...list].sort((a,b)=>!a.kind?-1:!b.kind?1:depth(a)-depth(b))
      for(const m of flatOrder) {
        if(!m.kind && selected) continue
        ctx.fillStyle=m.kind?'#0b2235':'#539ec839'
        ctx.beginPath()
        for(let i=m.start;i<m.start+m.count;i+=3) {
          const a=geo.indices[i]*3,b=geo.indices[i+1]*3,d=geo.indices[i+2]*3
          if((points[b]-points[a])*(points[d+1]-points[a+1])<(points[b+1]-points[a+1])*(points[d]-points[a])) continue
          ctx.moveTo(points[a],points[a+1]); ctx.lineTo(points[b],points[b+1]); ctx.lineTo(points[d],points[d+1])
          ctx.closePath()
        }
        ctx.fill()
        if(m.kind) {
          const [cx,cy]=project(...m.center)
          const gradient=ctx.createRadialGradient(cx,cy,0,cx,cy,m.span*k*.52)
          const tone=bodyGroups[m.group][2]
          gradient.addColorStop(0,m===selected||(!selected&&m===hover)?'#f1ffff':tone)
          gradient.addColorStop(.8,tone+'77')
          gradient.addColorStop(1,tone)
          ctx.fillStyle=gradient
          ctx.fill()
          ctx.strokeStyle=tone+'42'
          ctx.lineWidth=.45
          ctx.stroke()
        } else {
          ctx.lineWidth=.42
          ctx.strokeStyle='#7bdfff42'
          ctx.stroke()
        }
      }
    }
    for(const el of labels.current.children) {
      const m=list.find(m=>m.meshId===el.dataset.pin)
      if(!m) continue
      const [x,y]=project(...m.center)
      el.hidden=x<0||x>width||y<0||y>height
      if(el.hidden) continue
      el.style.top=Math.max(24,Math.min(height-24,y))+'px'
      const end=el.offsetLeft, top=el.offsetTop+el.offsetHeight/2
      const line=el.firstChild
      line.style.width=Math.hypot(x-end,y-top)+'px'
      line.style.transform='rotate('+Math.atan2(y-top,x-end)+'rad)'
    }
  }
  function hit(e) {
    const rect=root.getBoundingClientRect()
    const x=(e.clientX-rect.left)*root.clientWidth/rect.width
    const y=(e.clientY-rect.top)*root.clientHeight/rect.height
    // Canvas uses painter order, so take the last painted silhouette.
    return ctx?flatOrder.findLast(item=>bodyHit(geo,[item],points,x,y)):bodyHit(geo,view.list,points,x,y)
  }
  ro.observe(root)
  document.addEventListener('visibilitychange',schedule)
  return {
    update(v){view=v; schedule()},
    down(e){
      if(e.target!==canvas||e.button!==0) return
      highlight(null)
      root.setPointerCapture(e.pointerId)
      drag={x:e.clientX,y:e.clientY,angle:view.angle,id:e.pointerId}
    },
    move(e,rotate){
      if(!drag && !view.selected && e.pointerType==='mouse') {
        highlight(e.target===canvas?hit(e):null)
        return
      }
      if(drag?.id!==e.pointerId) return
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4) drag.moved=true
      if(drag.moved) rotate(drag.angle+(e.clientX-drag.x)*.013)
    },
    up(e){
      if(drag?.id!==e.pointerId) return
      if(!drag.moved&&e.type==='pointerup') {
        const m=hit(e)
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
  const [hover,highlight]=useState(null)
  const [selected,select]=useState(null), [angle,rotate]=useState(0), [zoom,setZoom]=useState(1)
  const [group,filter]=useState(-1), [layer,slice]=useState(1), [solo,isolate]=useState(false), [flat,setFlat]=useState(false)
  const name=m=>(m.side==='single'?'':m.side==='L'?tr('左','Left '):tr('右','Right '))+(isZh?m.zh:m.en)
  const title=g=>bodyGroups[g][isZh?0:1]
  const items=geo.meshes.filter(m=>m.kind&&(group<0||m.group===group)&&m.layer>=layer)
  const list=useMemo(()=>geo.meshes.filter(m=>!m.kind||(solo?m===selected:
    (group<0||m.group===group)&&m.layer>=layer)),[geo,solo,selected,group,layer])
  const adjust=f=>setZoom(z=>Math.max(.75,Math.min(12,z*f)))
  function pick(m) {
    highlight(null); select(m); isolate(true)
    setZoom(Math.min(10,118/m.span))
    pane.current.scrollTop=0
  }
  function reset() {
    highlight(null); select(null); isolate(false); setZoom(1)
  }
  React.useLayoutEffect(()=>{
    const el=dialog.current, host=root.current
    el.showModal()
    const view=mountBody(host,geo,pick,setFlat,labels,highlight)
    scene.current=view
    function wheel(e) { e.preventDefault(); adjust(e.deltaY>0 ? .88 : 1.14) }
    host.addEventListener('wheel',wheel,{passive:false})
    return ()=>{
      host.removeEventListener('wheel',wheel)
      view.dispose()
      el.close()
    }
  },[])
  React.useLayoutEffect(()=>scene.current.update({angle,zoom,list,selected,hover}),[angle,zoom,list,selected,hover,isZh])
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
  const orientation=Math.round(angle*180/Math.PI%360+360)%360
  return h('dialog',{ref:dialog,className:'bl ba','aria-modal':true,'aria-label':tr('大肥鱼数字身体','Digital body'),
    onKeyDown:e=>{
      if(e.key==='Escape' && selected) { e.preventDefault(); reset() }
    },
    onCancel:e=>{e.preventDefault(); selected?reset():close()}},
    h('div',{className:'bl-top'},btn('← ABYSS',close,{className:'bl-exit'}),
      h('strong',null,tr('大肥鱼数字身体','Digital body')),
      h('span',null,state.source.kind.toUpperCase()+'  /  '+state.source.label),
      btn(tr('脑镜 ↗','Brain lens ↗'),brain,{className:'bl-lock'})),
    h('div',{className:'ba-stage'},
      h('div',{className:'ba-meta'},flat?tr('二维降级 · 分层图','2D fallback'): '3D  /  '+String(orientation).padStart(3,'0')+'°',
        h('small',null,tr('数字生命映射 · 科技示意，非临床医学解剖','Digital mapping · Non-clinical schematic'))),
      h('div',{className:'ba-view',ref:root,onPointerLeave:()=>highlight(null),onPointerDown:e=>scene.current.down(e),onPointerMove:e=>scene.current.move(e,rotate),
        onPointerUp:e=>scene.current.up(e),onPointerCancel:e=>scene.current.up(e)},
        h('div',{ref:labels,className:'ba-labels'},!selected&&hover&&list.includes(hover)&&
          h('span',{'data-pin':hover.meshId,style:{'--tone':bodyGroups[hover.group][2]}},
            h('i'),name(hover)+' · '+title(hover.group)))),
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
          h(React.Fragment,null,h('small',null,tr('数字生命映射 · 科技示意，非临床医学解剖','Digital mapping · Non-clinical schematic')),
            h('h2',null,tr(kinds+' 类结构',kinds+' structures')),
            h('p',null,tr('其中 '+bound+' 类有鱼状态读数。颜色区分系统，不表示活性。','Fish readings for '+bound+' categories. Colors indicate systems.')),
            h('small',null,tr('拖动旋转 · 滚轮缩放 · 点选聚焦','Drag to orbit · Scroll to zoom · Select to focus')))),
      h('div',{className:'ba-filters'},
        h('select',{'aria-label':tr('按系统隔离','Filter system'),value:group,onChange:e=>{reset();filter(+e.target.value);slice(1)}},
          h('option',{value:-1},tr('全部系统','All systems')),bodyGroups.map((g,i)=>h('option',{key:i,value:i},title(i)))),
        h('label',null,[tr('全部','All'),tr('中深层','Mid+'),tr('深层','Deep')][layer-1],
          h('input',{type:'range',min:1,max:3,value:layer,'aria-label':tr('剖层','Depth'),onChange:e=>{reset();slice(+e.target.value)}}))),
      h('div',{className:'ba-list'},items.map(m=>btn([h('i',{key:'dot',style:{background:bodyGroups[m.group][2]}}),name(m),
        h('small',{key:'tag'},relation(m))],()=>pick(m),{key:m.meshId,'data-mesh':m.meshId,
          onMouseEnter:()=>highlight(m),onMouseLeave:()=>highlight(null),
          onFocus:()=>highlight(m),onBlur:()=>highlight(null),'aria-pressed':m===selected}))),
      !items.length&&h('p',null,tr('本系统在此层无结构，请调回全部。','No structures at this depth. Choose All.'))))
}
