import * as THREE from './node_modules/three/build/three.module.js';

// Original procedural miniature world. The DOM remains the authoritative accessible editor.
const host=document.getElementById('canvas');
const scene=new THREE.Scene();
const camera=new THREE.OrthographicCamera(-10,10,5,-5,.1,100);
let renderer,angle=0,models=[],data=null,ground=null,frame=0,lastKey="";
try{
 renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
 renderer.setClearColor(0x000000,0);
 renderer.domElement.className='world3d';
 renderer.domElement.setAttribute('aria-hidden','true');
 host.prepend(renderer.domElement);
}catch(error){console.info('3D no disponible; se conserva el tablero isométrico.',error);}
if(renderer){
 scene.add(new THREE.HemisphereLight(0xd8efff,0x213344,2.0));
 const sun=new THREE.DirectionalLight(0xffdfae,3.2);sun.position.set(-6,10,7);scene.add(sun);
 const rim=new THREE.DirectionalLight(0x4facff,1.8);rim.position.set(6,3,-5);scene.add(rim);
 const material=(color,metalness=.13)=>new THREE.MeshStandardMaterial({color,roughness:.55,metalness});
 const mainMat=material(0x173b50),edgeMat=material(0x244e63),dark=material(0x102338),light=material(0xb9f2ff),green=material(0x5bddac);
 const plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),ray=new THREE.Raycaster();
 function mesh(parent,geometry,mat,x,y,z){const item=new THREE.Mesh(geometry,mat);item.position.set(x,y,z);parent.add(item);return item;}
 const box=(p,w,h,d,mat,x,y,z)=>mesh(p,new THREE.BoxGeometry(w,h,d),mat,x,y,z);
 const cyl=(p,r,h,mat,x,y,z)=>mesh(p,new THREE.CylinderGeometry(r,r,h,28),mat,x,y,z);
 function anchor(x,y){ray.setFromCamera(new THREE.Vector2(x/50-1,1-y/50),camera);return ray.ray.intersectPlane(plane,new THREE.Vector3())||new THREE.Vector3();}
 function makeModel(kind,tone){
  const group=new THREE.Group(),mat=material(tone),shade=material(new THREE.Color(tone).multiplyScalar(.55)),bright=material(new THREE.Color(tone).lerp(new THREE.Color('white'),.3));
  box(group,1.48,.15,1.32,mainMat,0,.075,0);
  box(group,1.35,.06,1.19,shade,0,.18,0);
  if(kind==='compute'||kind==='queue'){
   box(group,.87,1.25,.84,mat,0,.84,0);box(group,.92,.09,.89,bright,0,1.49,0);
   for(let i=0;i<3;i++){box(group,.72,.22,.035,dark,0,.49+i*.32,.43);box(group,.32,.035,.04,shade,-.16,.49+i*.32,.46);box(group,.055,.055,.05,green,.27,.49+i*.32,.46);}
  }else if(kind==='data'){
   for(let i=0;i<3;i++){cyl(group,.48,.27,mat,0,.36+i*.31,0);cyl(group,.49,.045,bright,0,.51+i*.31,0);}
   cyl(group,.33,.025,shade,0,1.155,0);
  }else if(kind==='balance'){
   box(group,.78,.36,.78,mat,0,.39,0);box(group,.15,.68,.15,shade,0,.9,0);
   for(const [x,z] of [[-.46,0],[.46,0],[0,-.38]])mesh(group,new THREE.SphereGeometry(.23,16,12),mat,x,.78,z);
   mesh(group,new THREE.SphereGeometry(.34,20,14),bright,0,1.3,0);
  }else if(kind==='client'){
   box(group,.18,.44,.17,shade,0,.4,0);box(group,1.05,.65,.12,bright,0,.95,0);box(group,.91,.51,.025,dark,0,.95,.075);box(group,.65,.036,.035,light,0,1.03,.1);box(group,.43,.035,.035,light,-.1,.9,.1);
  }else{
   box(group,.93,1.04,.93,mat,0,.72,0);box(group,.69,.7,.05,dark,0,.79,.49);
   for(let i=0;i<3;i++)box(group,.50,.05,.06,bright,0,.60+i*.18,.53);
   box(group,.97,.09,.97,bright,0,1.26,0);
  }
  const slotHeight=Number.parseFloat(getComputedStyle(host).getPropertyValue('--projected-height'))||54;group.scale.setScalar(Math.min(host.clientWidth<500?1.05:1.75,Math.max(.4,slotHeight/70)));return group;
 }
 function dispose(object){object.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&!([mainMat,edgeMat,dark,light,green].includes(o.material)))o.material.dispose();});scene.remove(object);}
 function arrange(){
  if(!data||host.clientWidth===0)return;
  const w=host.clientWidth,h=host.clientHeight,scale=5.6;
  const key=JSON.stringify([w,h,angle,data.slots,data.nodes.map(n=>[n.id,n.kind,data.type(n).tone]),data.failed]);if(key===lastKey)return;lastKey=key;
  renderer.setSize(w,h,false);camera.left=-scale*w/h;camera.right=scale*w/h;camera.top=scale;camera.bottom=-scale;
  camera.position.set(angle?7:-5,11,14);camera.lookAt(0,0,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  for(const item of models)dispose(item);models=[];
  if(ground)dispose(ground);ground=new THREE.Group();
  const points=[anchor(7,20),anchor(90,9),anchor(97,91),anchor(3,94)];
  const surface=(a,b,c,d,mat)=>{const g=new THREE.BufferGeometry().setFromPoints([a,b,c,a,c,d]);g.computeVertexNormals();const mesh=new THREE.Mesh(g,mat);ground.add(mesh);};
  const lower=points.map(p=>p.clone().add(new THREE.Vector3(0,-.35,0)));
  mainMat.side=THREE.DoubleSide;edgeMat.side=THREE.DoubleSide;
  surface(points[0],points[1],points[2],points[3],mainMat);
  for(let i=0;i<4;i++){const j=(i+1)%4;surface(points[i],points[j],lower[j],lower[i],edgeMat);}
  const lines=[];
  const raised=p=>p.clone().add(new THREE.Vector3(0,.012,0));
  for(let i=0;i<=20;i++){const t=i/20;lines.push(raised(points[0].clone().lerp(points[1],t)),raised(points[3].clone().lerp(points[2],t)));lines.push(raised(points[0].clone().lerp(points[3],t)),raised(points[1].clone().lerp(points[2],t)));}
  ground.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lines),new THREE.LineBasicMaterial({color:0x527487,transparent:true,opacity:.62})));
  for(const p of points){box(ground,.25,.19,.25,edgeMat,p.x,.095,p.z);box(ground,.14,.04,.14,light,p.x,.21,p.z);}
  scene.add(ground);
  for(const slot of data.slots){
   const node=data.nodes.find(n=>n.id===slot.id);if(!node)continue;
   const t=data.type(node),model=makeModel(t.icon,data.failed===node.id?'#bb354a':t.tone);
   model.position.copy(anchor(slot.x,slot.y+Math.min(4,(Number.parseFloat(getComputedStyle(host).getPropertyValue('--projected-height'))||54)/host.clientHeight*40)));if(data.failed===node.id)model.rotation.z=.12;
   scene.add(model);models.push(model);
  }
  renderer.render(scene,camera);
 }
 window.redScene={update(slots,nodes,type,failed){data={slots,nodes,type,failed};arrange();},rotate(){angle=1-angle;arrange();},refresh:arrange};
 host.classList.add('webgl-ready');document.getElementById('rotateView').classList.toggle('hidden',!host.classList.contains('scene'));
 new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(arrange);}).observe(host);
 window.dispatchEvent(new Event('red-scene-ready'));
}
