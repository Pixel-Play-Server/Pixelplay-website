import names from "./biomes.json";
import overview from "./overview.webp";
import detail from "./pixel-play.webp";

export const limit=15000;
export const side=limit*2;
export type Tile={name:string;field:string;x:number;z:number;w:number;h:number};
export type Index={checked:number;tiles:Tile[]};
export type Sample={id:number; y:number; live:boolean; rgb:number};
type Raster={img:HTMLImageElement;data?:Uint8ClampedArray;loaded:boolean;failed:boolean};
export const biome=(id:number)=>(names as Record<number,string>)[id]??"Bioma sin identificar";
export const inside=(x:number,z:number)=>x>=-limit&&x<limit&&z>=-limit&&z<limit;
const key=(x:number,z:number)=>Math.floor(x/512)+60*Math.floor(z/512);

function pixels(img:HTMLImageElement){
  const canvas=document.createElement("canvas");
  canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
  const ctx=canvas.getContext("2d",{willReadFrequently:true})!;
  ctx.drawImage(img,0,0);
  return ctx.getImageData(0,0,canvas.width,canvas.height).data;
}
const water=new Set([0,7,10,11,24,44,45,46,48,49,50]);

export class Atlas {
  tiles=new Map<number,Tile>();
  cache=new Map<string,Raster>();
  revision=0;
  destroyed=false;
  constructor(private notify:()=>void){}
  setIndex(index:Index){
    this.tiles.clear();
    for(const t of index.tiles)this.tiles.set(key(t.x-limit,t.z-limit),t);
    for(const [url,item] of this.cache)if(item.failed)this.cache.delete(url);
  }
  get(url:string,read=false){
    let r=this.cache.get(url);
    if(!r){
      const img=new Image();
      const entry:Raster={img,loaded:false,failed:false};
      this.cache.set(url,entry);
      img.onload=()=>{
        if(this.destroyed)return;
        entry.loaded=true;this.revision++;this.notify();
      };
      img.onerror=()=>{entry.failed=true;if(!this.destroyed)this.notify();};
      img.src=url;r=entry;
    }
    if(!r.loaded)return;
    if(read&&!r.data)r.data=pixels(r.img);
    return r;
  }
  // Keep only visible rasters and a small margin, especially on mobile.
  prepare(x:number,z:number,w:number,h:number,scale:number,mode3d:boolean){
    const keep=new Set([overview.src,detail.src,"/relieve-v1/biomas.png"]);
    this.get(overview.src);this.get("/relieve-v1/biomas.png",true);
    if(scale*side>800||mode3d)this.get(detail.src);
    const x1=Math.max(-limit,x-w/2),x2=Math.min(limit-1,x+w/2);
    const z1=Math.max(-limit,z-h/2),z2=Math.min(limit-1,z+h/2);
    if(mode3d||scale>=.28){
      for(let i=Math.floor((x1+limit)/2000);i<=Math.floor((x2+limit)/2000);i++)
        for(let j=Math.floor((z1+limit)/2000);j<=Math.floor((z2+limit)/2000);j++){
          const url=`/relieve-v1/${i}-${j}.png`;keep.add(url);this.get(url,true);
        }
    }
    const visible:Tile[]=[];
    for(const t of this.tiles.values()){
      if(t.x-limit+t.w<=x1||t.x-limit>x2||t.z-limit+t.h<=z1||t.z-limit>z2)continue;
      visible.push(t);
    }
    if(visible.length>36)visible.length=0;
    for(const t of visible){
      const c="/api/terreno/"+t.name, f="/api/terreno/"+t.field;
      keep.add(c);this.get(c,mode3d);
      if(scale>.15||mode3d){keep.add(f);this.get(f,true);}
    }
    if(this.cache.size>46){
      for(const [url,r] of this.cache){
        if(keep.has(url))continue;
        r.img.onload=r.img.onerror=null;this.cache.delete(url);
      }
    }
    return visible;
  }
  get pending(){return [...this.cache.values()].some(t=>!t.failed&&!t.loaded);}
  get failed(){return [...this.cache.values()].some(t=>t.failed);}
  dispose(){
    this.destroyed=true;
    for(const r of this.cache.values())r.img.onload=r.img.onerror=null;
    this.cache.clear();
  }
  backdrop(){return this.cache.get(detail.src)?.loaded?this.cache.get(detail.src)?.img:this.cache.get(overview.src)?.img;}
  // One sample per saved block. Beyond generated chunks fall back to the 4-block climate grid.
  sample(x:number,z:number,withColor=false):Sample|undefined{
    x=Math.floor(x);z=Math.floor(z);
    if(!inside(x,z))return;
    const u=x+limit,v=z+limit;
    const t=this.tiles.get(key(x,z));
    let id=255,y=-100,live=false,rgb=-1;
    if(t){
      const a=this.cache.get("/api/terreno/"+t.field)?.data;
      const i=4*((v-t.z)*t.w+u-t.x);
      if(a&&(a[i+1]||a[i+2])){
        id=a[i];y=a[i+1]+256*a[i+2]-65;live=true;
        if(withColor){
          const c=this.cache.get("/api/terreno/"+t.name)?.data;
          if(c)rgb=(c[i]<<16)|(c[i+1]<<8)|c[i+2];
        }
      }
    }
    if(id===255||!live){
      const b=this.cache.get(`/relieve-v1/${Math.floor(u/2000)}-${Math.floor(v/2000)}.png`)?.data;
      const j=4*(Math.floor(v%2000/4)*500+Math.floor(u%2000/4));
      const fallback=this.cache.get("/relieve-v1/biomas.png")?.data;
      if(id===255)id=b?.[j]??fallback?.[4*(Math.floor(v/16)*1875+Math.floor(u/16))]??255;
      if(!live)y=water.has(id)?63:b?Math.max(62,b[j+1]+256*b[j+2]-65):64;
    }
    return {id,y,live,rgb};
  }
  // Fetch precision under the pointer without downloading the whole world at overview zoom.
  probe(x:number,z:number){
    if(!inside(x,z))return;
    const t=this.tiles.get(key(x,z));
    if(t)this.get("/api/terreno/"+t.field,true);
    this.get(`/relieve-v1/${Math.floor((x+limit)/2000)}-${Math.floor((z+limit)/2000)}.png`,true);
  }
}
