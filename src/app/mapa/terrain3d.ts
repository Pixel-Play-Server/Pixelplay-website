import * as T from "three";
import { Atlas, limit } from "./atlas";

export type CameraView={x:number;z:number;scale:number;angle:number;tilt:number;w:number;h:number};
const clip=(n:number,min:number,max:number)=>Math.min(max,Math.max(min,n));

export class Landscape{
  private renderer:T.WebGLRenderer;
  private scene=new T.Scene();
  private camera=new T.OrthographicCamera();
  private mesh=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  private ray=new T.Raycaster();
  private old="";
  private level=70;
  private cells=new Int16Array(0);
  private left=0;private top=0;private count=0;private step=1;
  constructor(private el:HTMLCanvasElement){
    this.renderer=new T.WebGLRenderer({canvas:el,antialias:true,alpha:false,powerPreference:"high-performance"});
    this.renderer.setClearColor(0x10221e);
    this.renderer.setPixelRatio(Math.min(1.65,window.devicePixelRatio||1));
    this.scene.add(this.mesh);
  }
  dispose(){
    this.mesh.geometry.dispose();this.mesh.material.dispose();this.renderer.dispose();
  }
  pick(px:number,py:number){
    this.ray.setFromCamera(new T.Vector2(2*px/this.el.clientWidth-1,1-2*py/this.el.clientHeight),this.camera);
    const {origin:o,direction:d}=this.ray.ray;
    // Test the same column grid as the mesh, front to back, including vertical faces.
    for(let y=320;y>=-64;y-=.4){
      const k=(y-o.y)/d.y;
      const x=o.x+k*d.x,z=o.z+k*d.z;
      const i=Math.floor((x-this.left)/this.step),j=Math.floor((z-this.top)/this.step);
      if(i<0||j<0||i>=this.count||j>=this.count)continue;
      if(y<=this.cells[j*this.count+i])return {x:Math.floor(x),z:Math.floor(z)};
    }
  }
  draw(a:Atlas,v:CameraView){
    const {x,z,w,h,angle,tilt,scale}=v;
    const span=Math.hypot(w,h/Math.sin(tilt))/scale;
    const step=span>550?4:span>295?2:1;
    const n=Math.min(416,Math.ceil((span+72)/step)+48);
    const cx=Math.round(x/(16*step))*16*step,cz=Math.round(z/(16*step))*16*step;
    const next=[a.revision,cx,cz,n,step].join("/");
    if(next!==this.old){
      this.build(a,cx,cz,n,step);this.old=next;
    }
    const ratio=this.renderer.getPixelRatio();
    if(this.el.width!==Math.floor(w*ratio)||this.el.height!==Math.floor(h*ratio))this.renderer.setSize(w,h,false);
    const cam=this.camera;
    cam.left=-w/(2*scale);cam.right=-cam.left;cam.top=h/(2*scale);cam.bottom=-cam.top;
    cam.near=1;cam.far=3600;
    cam.position.set(x+1400*Math.sin(angle)*Math.cos(tilt),this.level+1400*Math.sin(tilt),z+1400*Math.cos(angle)*Math.cos(tilt));
    cam.lookAt(x,this.level,z);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    this.renderer.render(this.scene,cam);
  }
  private build(atlas:Atlas,cx:number,cz:number,n:number,s:number){
    const x0=cx-Math.floor(n/2)*s,z0=cz-Math.floor(n/2)*s;
    this.left=x0;this.top=z0;this.count=n;this.step=s;
    const ground=this.cells=new Int16Array(n*n).fill(-999);
    const shades=new Uint32Array(n*n);
    const bg=atlas.backdrop(), tex=document.createElement("canvas");
    tex.width=tex.height=n;
    const ctx=tex.getContext("2d")!;
    if(bg&&bg.naturalWidth){
      const f=bg.naturalWidth/(limit*2);
      ctx.drawImage(bg,(x0+limit)*f,(z0+limit)*f,n*s*f,n*s*f,0,0,n,n);
    }
    const base=ctx.getImageData(0,0,n,n).data;
    let sum=0,amount=0,faces=0;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const k=j*n+i;
      const sample=atlas.sample(x0+i*s,z0+j*s,true);
      if(!sample)continue;
      const y=sample.y;
      ground[k]=y;
      if(Math.abs(i-n/2)<10 && Math.abs(j-n/2)<10){sum+=y;amount++;}
      const q=4*k;
      shades[k]=sample.rgb>=0?sample.rgb:(base[q]<<16)|(base[q+1]<<8)|base[q+2];
      faces++;
    }
    this.level=amount?sum/amount:70;
    const height=(i:number,j:number)=>i<0||i>=n||j<0||j>=n?-999:ground[j*n+i];
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const y=height(i,j);if(y===-999)continue;
      if(y>height(i-1,j))faces++;
      if(y>height(i+1,j))faces++;
      if(y>height(i,j-1))faces++;
      if(y>height(i,j+1))faces++;
    }
    const pos=new Float32Array(faces*12),colors=new Uint8Array(faces*12),idx=new Uint32Array(faces*6);
    const linear=Array.from({length:256},(_,i)=>Math.round(new T.Color().setRGB(i/255,0,0,T.SRGBColorSpace).r*255));
    let f=0,r=0,g=0,b=0;
    function quad(l:number,lo:number,t:number,x:number,y:number,z:number,axis:number,shade:number){
      const off=f*12,k=f*4,p=f*6;
      pos[off]=l;pos[off+1]=lo;pos[off+2]=t;
      pos[off+3]=x;pos[off+4]=lo;pos[off+5]=axis===1?z:t;
      pos[off+6]=x;pos[off+7]=y;pos[off+8]=z;
      pos[off+9]=l;pos[off+10]=y;pos[off+11]=axis===1?t:z;
      for(let j=off;j<off+12;j+=3){colors[j]=r*shade;colors[j+1]=g*shade;colors[j+2]=b*shade;}
      idx[p]=idx[p+3]=k;idx[p+1]=k+1;idx[p+2]=idx[p+4]=k+2;idx[p+5]=k+3;f++;
    }
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const k=j*n+i,y=ground[k];if(y===-999)continue;
      const c=shades[k];r=linear[c>>16];g=linear[(c>>8)&255];b=linear[c&255];
      const x=x0+i*s,z=z0+j*s,X=Math.min(x+s,limit),Z=Math.min(z+s,limit);
      const w=height(i-1,j),e=height(i+1,j),north=height(i,j-1),south=height(i,j+1);
      quad(x,y,z,X,y,Z,0,1);
      if(w<y)quad(x,clip(w,-65,y),z,x,y,Z,1,.8);
      if(e<y)quad(X,clip(e,-65,y),z,X,y,Z,1,.48);
      if(north<y)quad(x,clip(north,-65,y),z,X,y,z,2,.72);
      if(south<y)quad(x,clip(south,-65,y),Z,X,y,Z,2,.59);
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute("position",new T.BufferAttribute(pos,3));
    geometry.setAttribute("color",new T.BufferAttribute(colors,3,true));
    geometry.setIndex(new T.BufferAttribute(idx,1));
    this.mesh.geometry.dispose();this.mesh.geometry=geometry;
  }
}
