"use client";
import overview from "./overview.webp";
import detail from "./pixel-play.webp";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./mapa.module.css";

type Point = {x:number;y:number};
type Tile = {name:string;x:number;z:number;w:number;h:number};
type Index = {checked:number;tiles:Tile[]};
const SIDE=30000, MAX=256;
const initial={x:0,y:0,zoom:1};
const clamp=(value:number,limit:number)=>Math.max(-limit,Math.min(limit,value));
const length=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
const middle=([a,b]:Point[])=>b ? {x:(a.x+b.x)/2,y:(a.y+b.y)/2} : a;
const clock=new Intl.DateTimeFormat("es-CL",{timeZone:"America/Santiago",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});

export function Surface() {
  const frame=useRef<HTMLCanvasElement>(null);
  const fingers=useRef(new Map<number,Point>());
  const images=useRef(new Map<string,HTMLImageElement>());
  const [version,redraw]=useState(0);
  const [size,setSize]=useState({w:0,h:0,dpr:1});
  const [view,setView]=useState(initial);
  const [index,setIndex]=useState<Index>();
  const [offline,setOffline]=useState(false);
  const [failed,setFailed]=useState(false);
  const side=Math.min(size.w,size.h)*view.zoom;
  const scale=side/SIDE;

  useEffect(()=>{
    const element=frame.current!;
    const observer=new ResizeObserver(([entry])=>{
      const {width:w,height:h}=entry.contentRect;
      setSize({w,h,dpr:Math.min(2,window.devicePixelRatio||1)});
    });
    observer.observe(element);
    const controller=new AbortController();
    async function refresh(){
      if(document.hidden)return;
      try {
        const res=await fetch("/api/terreno/map.json",{signal:controller.signal,cache:"no-store"});
        if(!res.ok)throw Error();
        const data:Index=await res.json();
        if(!Array.isArray(data.tiles))throw Error();
        for(const [key,img] of images.current) {
          if(img.complete && !img.naturalWidth) images.current.delete(key);
        }
        setIndex(data);
        setOffline(Date.now()-data.checked*1000>240000);
        setFailed(false);
      }catch{if(!controller.signal.aborted)setOffline(true);}
    }
    void refresh();
    const timer=setInterval(refresh,60000);
    document.addEventListener("visibilitychange",refresh);
    return ()=>{
      observer.disconnect();controller.abort();clearInterval(timer);
      document.removeEventListener("visibilitychange",refresh);
    };
  },[]);

  // Draw only what fits on screen, even at one block per several pixels.
  useEffect(()=>{
    const canvas=frame.current;
    const ctx=canvas?.getContext("2d");
    if(!canvas||!ctx||!side)return;
    const store=images.current;
    const needed=new Set<string>();
    const load=(src:string)=>{
      needed.add(src);
      let img=store.get(src);
      if(!img){
        img=new Image();
        img.onload=()=>redraw(v=>v+1);
        img.onerror=()=>{setFailed(true);};
        img.src=src;
        store.set(src,img);
      }
      return img.complete && img.naturalWidth ? img : null;
    };
    const {w,h,dpr}=size;
    const ox=(w-side)/2+clamp(view.x,Math.max(0,(side-w)/2));
    const oy=(h-side)/2+clamp(view.y,Math.max(0,(side-h)/2));
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.beginPath();ctx.rect(ox,oy,side,side);ctx.clip();
    const preview=load(overview.src);
    const large=side*dpr>1050 ? load(detail.src) : null;
    const bg=large??preview;
    if(bg){
      ctx.imageSmoothingEnabled=side<bg.naturalWidth*2;
      ctx.imageSmoothingQuality="high";
      ctx.drawImage(bg,ox,oy,side,side);
    }
    if(index && (index.tiles.length<=32 || scale>=0.18)){
      ctx.imageSmoothingEnabled=scale<1;
      for(const tile of index.tiles){
        const x=ox+scale*tile.x, y=oy+scale*tile.z;
        if(x>=w||y>=h||x+tile.w*scale<=0||y+tile.h*scale<=0)continue;
        const src="/api/terreno/"+tile.name;
        const image=load(src);
        if(image){
          const left=Math.round(x*dpr)/dpr,top=Math.round(y*dpr)/dpr;
          ctx.drawImage(image,left,top,Math.round((x+tile.w*scale)*dpr)/dpr-left,Math.round((y+tile.h*scale)*dpr)/dpr-top);
        }
      }
    }
    ctx.restore();
    ctx.strokeStyle="#bcffcc";ctx.lineWidth=1.5;
    ctx.strokeRect(ox+0.75,oy+0.75,side-1.5,side-1.5);
    for(const src of store.keys()){
      if(!needed.has(src)){
        store.delete(src);
      }
    }
  },[index,view,size,scale,side,version]);

  const move=useCallback((factor:number,anchor:Point={x:0,y:0},dx=0,dy=0)=>{
    setView(prev=>{
      const zoom=Math.min(MAX,Math.max(1,prev.zoom*factor));
      const ratio=zoom/prev.zoom;
      const extent=Math.min(size.w,size.h)*zoom;
      return {zoom,
        x:clamp(anchor.x+(prev.x-anchor.x)*ratio+dx,Math.max(0,(extent-size.w)/2)),
        y:clamp(anchor.y+(prev.y-anchor.y)*ratio+dy,Math.max(0,(extent-size.h)/2))};
    });
  },[size]);
  function point(e:{clientX:number;clientY:number}){
    const r=frame.current!.getBoundingClientRect();
    return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2};
  }
  useEffect(()=>{
    const el=frame.current!;
    function wheel(e:WheelEvent){
      if(e.ctrlKey || document.activeElement!==el)return;
      e.preventDefault();
      move(Math.exp(-clamp(e.deltaY,150)*.003),point(e));
    }
    el.addEventListener("wheel",wheel,{passive:false});
    return ()=>el.removeEventListener("wheel",wheel);
  },[move]);
  const blocks=[5000,2000,1000,500,200,100,50,25,10,5,2,1].find(n=>n*scale<=108)??1;
  return <>
    <div className={styles.heading}>
      <h1>Mapa de Pixel Play</h1>
      <span className={styles.stamp} data-ready={Boolean(index && !offline && !failed)}>
        {offline||failed ? "Actualización pendiente" : index ? "Revisado a las "+clock.format(index.checked*1000)+" · Chile" : "Cargando mapa…"}
      </span>
    </div>
    <div className={styles.map}>
      <canvas className={styles.frame} ref={frame} tabIndex={0} role="region"
        width={Math.round(size.w*size.dpr)} height={Math.round(size.h*size.dpr)}
        aria-label="Mapa interactivo de Pixel Play. Usa las flechas para moverte, más y menos para el zoom e Inicio para ver el borde."
        onKeyDown={e=>{
          switch(e.key){
            case "+":case "=":move(1.65);break;
            case "-":move(1/1.65);break;
            case "Home":setView(initial);break;
            case "Escape":e.currentTarget.blur();break;
            case "ArrowLeft":move(1,undefined,75,0);break;
            case "ArrowRight":move(1,undefined,-75,0);break;
            case "ArrowUp":move(1,undefined,0,75);break;
            case "ArrowDown":move(1,undefined,0,-75);break;
            default:return;
          }
          e.preventDefault();
        }}
        onDoubleClick={e=>move(2,point(e))}
        onPointerDown={e=>{
          if(e.button!==0||fingers.current.size>=2)return;
          e.currentTarget.focus({preventScroll:true});
          e.currentTarget.setPointerCapture(e.pointerId);
          fingers.current.set(e.pointerId,point(e));
        }}
        onLostPointerCapture={e=>fingers.current.delete(e.pointerId)}
        onPointerMove={e=>{
          const active=fingers.current;
          if(!active.has(e.pointerId))return;
          const before=[...active.values()];
          active.set(e.pointerId,point(e));
          const after=[...active.values()];
          const a=middle(before),b=middle(after);
          const factor=before.length===2 ? length(after[0],after[1])/Math.max(1,length(before[0],before[1])):1;
          move(factor,a,b.x-a.x,b.y-a.y);
        }}/>
      <div className={styles.compass} aria-label="Norte hacia arriba">N<svg width="21" height="25" viewBox="0 0 22 26" aria-hidden><path fill="#80ff9b" d="M11 1L1 25l10-6z"/><path fill="white" d="M11 1l10 24-10-6z"/></svg></div>
      <div className={styles.controls}>
        <button type="button" aria-label="Acercar" title="Acercar" disabled={view.zoom>=MAX} onClick={()=>move(1.8)}>+</button>
        <button type="button" aria-label="Alejar" title="Alejar" disabled={view.zoom<=1} onClick={()=>move(1/1.8)}>−</button>
        <button type="button" aria-label="Ver mapa completo" title="Ver mapa completo" onClick={()=>setView(initial)}>
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/><circle cx="12" cy="12" r="2"/></svg>
        </button>
      </div>
      <button type="button" className={styles.jump} onClick={()=>setView({x:0,y:0,zoom:96})}>Ver centro</button>
      <div className={styles.scale}>{blocks.toLocaleString("es-CL")} bloques<span style={{width:blocks*scale}}/></div>
    </div>
  </>;
}
