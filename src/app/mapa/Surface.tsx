"use client";
import Image from "next/image";
import surface from "./esmeralda-20261215.webp";
import { useEffect, useRef, useState } from "react";
import styles from "./mapa.module.css";

type Point = { x: number; y: number };
const { width, height } = surface;
const clamp = (n: number, limit: number) => Math.max(-limit, Math.min(limit, n));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
function middle([a,b]: Point[]) {
  return b ? {x: (a.x+b.x)/2, y: (a.y+b.y)/2} : a;
}

export function Surface() {
  const frame = useRef<HTMLDivElement>(null);
  const fingers = useRef(new Map<number,Point>());
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState({ x:0, y:0, zoom:1 });
  const fit = Math.min(size.w / width, size.h / height);
  const scale = fit * view.zoom;

  useEffect(() => {
    const element = frame.current!;
    const observer = new ResizeObserver(([entry]) => {
      const {width:w, height:h} = entry.contentRect;
      setSize({w,h});
      setView({x:0, y:0, zoom:Math.max(1, Math.min(w/h*0.95, 1.9))});
    });
    // React delegates wheel events passively. Only capture scrolling after a click.
    const preventPageScroll = (event: WheelEvent) => {
      if (document.activeElement === element && !event.ctrlKey) event.preventDefault();
    };
    element.addEventListener("wheel", preventPageScroll, {passive:false});
    observer.observe(element);
    return () => {
      observer.disconnect();
      element.removeEventListener("wheel", preventPageScroll);
    };
  }, []);

  function move(factor:number, anchor:Point={x:0,y:0}, dx=0, dy=0) {
    setView(prev => {
      const zoom = Math.min(12,Math.max(1,prev.zoom*factor));
      const ratio = zoom/prev.zoom;
      const bound = (length:number, space:number) => Math.max(0, (length*fit*zoom-space)/2);
      return {zoom,
        x:clamp(anchor.x + (prev.x-anchor.x)*ratio + dx, bound(width,size.w)),
        y:clamp(anchor.y + (prev.y-anchor.y)*ratio + dy, bound(height,size.h))};
    });
  }
  function point(e:{clientX:number; clientY:number}) {
    const r=frame.current!.getBoundingClientRect();
    return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2};
  }
  function reset() { setView({x:0,y:0,zoom:1}); }
  const blocks = [200,100,50,25,10,5,2,1].find(n => n*scale<=106) ?? 1;
  return <div className={styles.map}>
    <div className={styles.frame} ref={frame} tabIndex={0} role="region"
      aria-label="Mapa interactivo. Usa las flechas para desplazarte, más y menos para el zoom y la tecla Inicio para ver todo."
      onKeyDown={e => {
        switch(e.key) {
          case "+": case "=": move(1.4); break;
          case "-": move(1/1.4); break;
          case "Home": reset(); break;
          case "Escape": e.currentTarget.blur(); break;
          case "ArrowLeft": move(1,undefined,70,0); break;
          case "ArrowRight": move(1,undefined,-70,0); break;
          case "ArrowUp": move(1,undefined,0,70); break;
          case "ArrowDown": move(1,undefined,0,-70); break;
          default: return;
        }
        e.preventDefault();
      }}
      onDoubleClick={e => move(1.7,point(e))}
      onPointerDown={e=>{
        if(e.button!==0 || fingers.current.size>=2)return;
        e.currentTarget.setPointerCapture(e.pointerId);
        fingers.current.set(e.pointerId,point(e));
      }}
      onLostPointerCapture={e=>fingers.current.delete(e.pointerId)}
      onPointerMove={e=>{
        const fingersNow=fingers.current;
        if(!fingersNow.has(e.pointerId))return;
        const before=[...fingersNow.values()];
        fingersNow.set(e.pointerId,point(e));
        const after=[...fingersNow.values()];
        const a=middle(before), b=middle(after);
        const factor=before.length===2 ? distance(after[0],after[1])/Math.max(1,distance(before[0],before[1])) : 1;
        move(factor,a,b.x-a.x,b.y-a.y);
      }}
      onWheel={e=>{if(!e.ctrlKey && document.activeElement===e.currentTarget)move(Math.exp(-clamp(e.deltaY,140)*0.0025),point(e));}}
      onClick={e=>e.currentTarget.focus({preventScroll:true})}>
      <Image alt="Ríos y lagos al pie de las montañas nevadas de Esmeralda, con bosques al norte y praderas al oeste"
        src={surface} width={width} height={height} draggable={false} unoptimized priority
        style={{width:width*scale,height:height*scale,transform:`translate(-50%, -50%) translate(${view.x}px, ${view.y}px)`}}/>
    </div>
    <div className={styles.compass} aria-label="Norte hacia arriba">N<svg width="21" height="25" viewBox="0 0 22 26" aria-hidden><path fill="#80ff9b" d="M11 1L1 25l10-6z"/><path fill="white" d="M11 1l10 24-10-6z"/></svg></div>
    <div className={styles.controls}>
      <button type="button" aria-label="Acercar" title="Acercar" disabled={view.zoom>=12} onClick={()=>move(1.5)}>+</button>
      <button type="button" aria-label="Alejar" title="Alejar" disabled={view.zoom<=1} onClick={()=>move(1/1.5)}>−</button>
      <button type="button" aria-label="Ver mapa completo" title="Ver mapa completo" onClick={reset}>
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/><circle cx="12" cy="12" r="2"/></svg>
      </button>
    </div>
    <div className={styles.scale}>{blocks} bloques<span style={{width:blocks*scale}}/></div>
  </div>;
}
