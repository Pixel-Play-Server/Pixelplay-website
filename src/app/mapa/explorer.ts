import {Atlas, biome, inside, limit, side, type Index} from "./atlas";
import type {Landscape} from "./terrain3d";

type Pt={x:number;y:number};
type Mode="2D"|"3D";
type UI={mode:Mode;checked:number;offline:boolean;loading:boolean;error:string;degrees:number;zoomIn:boolean;zoomOut:boolean;scale:number};
const clamp=(v:number,max:number)=>Math.min(max,Math.max(-max,v));
const dist=(a:Pt,b:Pt)=>Math.hypot(a.x-b.x,a.y-b.y);
const middle=([a,b]:Pt[])=>b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2}:a;

export class Explorer{
  private w=0;private h=0;private dpr=1;
  private x=0;private z=0;private zoom=1;private mode:Mode="2D";
  private angle=Math.PI/6;private tilt=0.88;
  private frame=0;private refreshId=0;private probeId=0;private online=false;private checked=0;
  private error="";private loading3d=false;
  private globe?:Landscape;
  private pointer?:Pt;
  private fingers=new Map<number,Pt>();
  private abort=new AbortController();
  private atlas=new Atlas(()=>this.schedule());
  private observer:ResizeObserver;
  private lastUI="";
  private get scale(){return this.zoom*Math.min(this.w,this.h)/side;}
  private get is3d(){return this.mode==="3D";}
  private get minZoom(){return this.is3d?Math.max(60,side*Math.max(this.w/this.h,1)/820):1;}
  private get maxZoom(){return this.is3d?1400:900;}
  constructor(private el:HTMLDivElement,private flat:HTMLCanvasElement,private three:HTMLCanvasElement,private tip:HTMLDivElement,private update:(ui:UI)=>void){
    this.observer=new ResizeObserver(([entry])=>{
      const {width,height}=entry.contentRect;
      this.w=width;this.h=height;this.dpr=Math.min(window.devicePixelRatio||1,2);
      this.flat.width=Math.round(width*this.dpr);this.flat.height=Math.round(height*this.dpr);
      this.constrain();this.schedule();
    });
    this.observer.observe(el);
    const opts={signal:this.abort.signal};
    document.addEventListener("visibilitychange",this.refresh,opts);
    el.addEventListener("pointerdown",e=>{
      if(e.button>2||this.fingers.size>=2)return;
      el.focus({preventScroll:true});el.setPointerCapture(e.pointerId);
      this.fingers.set(e.pointerId,this.point(e));this.hover(this.point(e));
    },opts);
    el.addEventListener("pointermove",e=>{
      const p=this.point(e);
      if(!this.fingers.has(e.pointerId)){this.hover(p);return;}
      const before=[...this.fingers.values()];this.fingers.set(e.pointerId,p);
      const after=[...this.fingers.values()];
      const a=middle(before),b=middle(after);
      if(this.is3d&&(e.shiftKey||e.buttons===2)){
        this.angle-=(b.x-a.x)*.009;this.tilt=Math.max(.48,Math.min(1.44,this.tilt+(b.y-a.y)*.006));this.schedule();
      }else{
        if(before.length===2)this.magnify(dist(after[0],after[1])/Math.max(1,dist(before[0],before[1])),a);
        this.pan(b.x-a.x,b.y-a.y);
      }
      this.hover(p);
    },opts);
    el.addEventListener("lostpointercapture",e=>this.fingers.delete(e.pointerId),opts);
    el.addEventListener("pointerleave",e=>{if(e.pointerType!=="touch"){this.pointer=undefined;this.tip.hidden=true;}},opts);
    el.addEventListener("contextmenu",e=>{if(this.is3d)e.preventDefault();},opts);
    el.addEventListener("dblclick",e=>this.magnify(2,this.point(e)),opts);
    el.addEventListener("wheel",e=>{
      if(e.ctrlKey)return;
      e.preventDefault();this.pointer=this.point(e);
      this.magnify(Math.exp(-clamp(e.deltaY*(e.deltaMode?20:1),150)*.0036),this.pointer);
    },{...opts,passive:false});
    el.addEventListener("keydown",e=>{
      const actions:Record<string,()=>void>={"+":()=>this.magnify(1.7),"=":()=>this.magnify(1.7),"-":()=>this.magnify(1/1.7),
        Home:()=>this.reset(),Escape:()=>el.blur(),ArrowLeft:()=>this.pan(78,0),ArrowRight:()=>this.pan(-78,0),
        ArrowUp:()=>this.pan(0,78),ArrowDown:()=>this.pan(0,-78)};
      if(Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]();}
    },opts);
    this.refreshId=window.setInterval(this.refresh,60000);
    void this.refresh();
  }
  destroy(){
    this.abort.abort();this.observer.disconnect();clearInterval(this.refreshId);clearTimeout(this.probeId);
    cancelAnimationFrame(this.frame);this.atlas.dispose();this.globe?.dispose();
  }
  private refresh=async()=>{
    if(document.hidden)return;
    try{
      const r=await fetch("/api/terreno/map.json",{cache:"no-store",signal:this.abort.signal});
      if(!r.ok)throw Error();
      const data:Index=await r.json();
      this.atlas.setIndex(data);this.checked=data.checked;this.online=Date.now()/1000-this.checked<240;
    }catch{this.online=false;}
    this.schedule();
  };
  private point(e:MouseEvent){const r=this.el.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
  private position(p:Pt){
    if(this.is3d)return this.globe?.pick(p.x,p.y);
    const x=Math.floor(this.x+(p.x-this.w/2)/this.scale),z=Math.floor(this.z+(p.y-this.h/2)/this.scale);
    return inside(x,z)?{x,z}:undefined;
  }
  private hover(p:Pt){
    this.pointer=p;this.showTip();
    clearTimeout(this.probeId);
    this.probeId=window.setTimeout(()=>{
      const loc=this.position(p);if(!loc)return;
      this.atlas.probe(loc.x,loc.z);this.showTip();
    },85);
  }
  private showTip(){
    const p=this.pointer;
    const loc=p&&this.position(p);
    if(!p||!loc||!inside(loc.x,loc.z)){this.tip.hidden=true;return;}
    const sample=this.atlas.sample(loc.x,loc.z);
    if(!sample)return;
    const name=sample.id===255?"Consultando bioma…":biome(sample.id);
    const y=sample.live?"  Y "+sample.y:"";
    this.tip.children[0].textContent=name;
    this.tip.children[1].textContent="X "+loc.x+y+"  Z "+loc.z;
    this.tip.children[2].textContent=sample.live?"Superficie guardada":"Bioma estimado";
    this.tip.hidden=false;
    const dw=this.tip.offsetWidth,dh=this.tip.offsetHeight;
    const left=Math.max(6,Math.min(this.w-dw-6,p.x+dw+20>this.w?p.x-dw-14:p.x+14));
    const top=Math.max(6,Math.min(this.h-dh-6,p.y+dh+22>this.h?p.y-dh-15:p.y+16));
    this.tip.style.transform=`translate(${left}px,${top}px)`;
  }
  private constrain(){
    if(!this.w||!this.h)return;
    this.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.zoom));
    this.x=clamp(this.x,this.is3d?limit-1:Math.max(0,limit-this.w/(2*this.scale)));
    this.z=clamp(this.z,this.is3d?limit-1:Math.max(0,limit-this.h/(2*this.scale)));
  }
  private pan(dx:number,dy:number){
    const a=this.is3d?this.angle:0;
    dy/=this.is3d?Math.sin(this.tilt):1;
    this.x-=(dx*Math.cos(a)+dy*Math.sin(a))/this.scale;
    this.z-=(-dx*Math.sin(a)+dy*Math.cos(a))/this.scale;
    this.constrain();this.schedule();
  }
  magnify(factor:number,p?:Pt){
    if(!this.scale)return;
    const old=this.scale,loc=p&&this.is3d?this.position(p):undefined;
    this.zoom=Math.min(this.maxZoom,Math.max(this.minZoom,this.zoom*factor));
    if(p&&!this.is3d){
      this.x+=(p.x-this.w/2)*(1/old-1/this.scale);
      this.z+=(p.y-this.h/2)*(1/old-1/this.scale);
    }else if(loc){
      this.x+=(loc.x-this.x)*(1-old/this.scale);this.z+=(loc.z-this.z)*(1-old/this.scale);
    }
    this.constrain();this.schedule();
  }
  center(){this.x=this.z=0;this.zoom=this.is3d?245:96;this.constrain();this.schedule();}
  reset(){this.x=this.z=0;this.mode="2D";this.zoom=1;this.error="";this.schedule();}
  rotate(delta:number){this.angle+=delta*Math.PI/4;this.schedule();}
  async change(mode:Mode){
    if(this.loading3d)return;
    this.error="";
    if(mode==="3D"&&!this.globe){
      this.loading3d=true;this.schedule();
      try{
        const {Landscape}=await import("./terrain3d");
        if(this.abort.signal.aborted)return;
        this.globe=new Landscape(this.three);
      }catch{this.error="No se pudo iniciar WebGL 2. Sigue disponible la vista 2D.";return;}
      finally{this.loading3d=false;this.schedule();}
    }
    if(mode==="3D"&&!this.is3d)this.zoom=Math.max(195,this.zoom);
    this.mode=mode;this.constrain();this.schedule();
  }
  private schedule(){
    if(this.frame||this.abort.signal.aborted)return;
    this.frame=requestAnimationFrame(()=>{this.frame=0;this.paint();});
  }
  private paint(){
    if(!this.scale)return;
    const {x,z,w,h,scale,dpr,angle,tilt,atlas}=this;
    const box=Math.hypot(w,h/Math.sin(tilt))/scale+260;
    const tiles=atlas.prepare(x,z,this.is3d?box:w/scale,this.is3d?box:h/scale,scale,this.is3d);
    this.flat.hidden=this.is3d;this.three.hidden=!this.is3d;
    if(this.is3d&&this.globe){
      this.globe.draw(atlas,{x,z,scale,angle,tilt,w,h});
    }else{
      const ctx=this.flat.getContext("2d")!;
      const ox=w/2-(x+limit)*scale,oy=h/2-(z+limit)*scale,s=scale*side;
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.save();
      ctx.beginPath();ctx.rect(ox,oy,s,s);ctx.clip();
      const bg=atlas.backdrop();
      if(bg?.naturalWidth){
        ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";ctx.drawImage(bg,ox,oy,s,s);
      }
      ctx.imageSmoothingEnabled=scale<1;
      for(const t of tiles){
        const img=atlas.cache.get("/api/terreno/"+t.name);
        if(!img?.loaded)continue;
        const x1=Math.round((ox+t.x*scale)*dpr)/dpr,y1=Math.round((oy+t.z*scale)*dpr)/dpr;
        ctx.drawImage(img.img,x1,y1,Math.round((ox+(t.x+t.w)*scale)*dpr)/dpr-x1,Math.round((oy+(t.z+t.h)*scale)*dpr)/dpr-y1);
      }
      if(scale>=10){
        ctx.strokeStyle="#101e2333";ctx.lineWidth=.7;ctx.beginPath();
        for(let u=ox%scale;u<=w;u+=scale){ctx.moveTo(u,0);ctx.lineTo(u,h);}
        for(let v=oy%scale;v<=h;v+=scale){ctx.moveTo(0,v);ctx.lineTo(w,v);}
        ctx.stroke();
      }
      ctx.restore();ctx.strokeStyle="#bcffcc";ctx.lineWidth=1.5;ctx.strokeRect(ox+.75,oy+.75,s-1.5,s-1.5);
    }
    this.showTip();
    const ui={mode:this.mode,checked:this.checked,offline:(!this.online&&!!this.checked)||atlas.failed,loading:this.loading3d||atlas.pending,
      error:this.error,degrees:this.is3d?angle*180/Math.PI:0,zoomIn:this.zoom<this.maxZoom,zoomOut:this.zoom>this.minZoom,scale};
    const value=JSON.stringify(ui);if(value!==this.lastUI){this.lastUI=value;this.update(ui);}
  }
}
export type {UI};
