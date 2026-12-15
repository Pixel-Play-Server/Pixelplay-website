"use client";
import { useEffect, useRef, useState } from "react";
import { Explorer, type UI } from "./explorer";
import styles from "./mapa.module.css";
const clock=new Intl.DateTimeFormat("es-CL",{timeZone:"America/Santiago",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});

export function Surface(){
  const holder=useRef<HTMLDivElement>(null),tip=useRef<HTMLDivElement>(null);
  const flat=useRef<HTMLCanvasElement>(null),three=useRef<HTMLCanvasElement>(null);
  const app=useRef<Explorer|null>(null);
  const [ui,setUI]=useState<UI>({mode:"2D",checked:0,loading:true,offline:false,error:"",degrees:0,zoomIn:true,zoomOut:false,scale:0});
  useEffect(()=>{
    const view=new Explorer(holder.current!,flat.current!,three.current!,tip.current!,setUI);
    app.current=view;
    return ()=>{app.current=null;view.destroy();};
  },[]);
  const blocks=[5000,2000,1000,500,200,100,50,25,10,5,2,1].find(n=>n*ui.scale<=108)??1;
  return <>
    <div className={styles.heading}>
      <h1>Mapa de Pixel Play</h1>
      <span className={styles.stamp} data-ready={!!ui.checked&&!ui.offline}>
        {ui.offline?"Actualización pendiente":ui.loading?"Cargando terreno…":ui.checked?"Revisado a las "+clock.format(ui.checked*1000)+" · Chile":"Conectando…"}
      </span>
    </div>
    <div className={styles.map}>
      <div className={styles.frame} ref={holder} tabIndex={0} role="region" aria-label="Mapa de Pixel Play. Arrastra o usa las flechas para moverte, más y menos para el zoom e Inicio para ver el borde.">
        <canvas ref={flat} aria-label="Vista superior"/>
        <canvas ref={three} hidden aria-label="Vista en relieve"/>
        <div hidden ref={tip} className={styles.tip}><strong/><span/><small/></div>
      </div>
      <div className={styles.tools}>
        <div className={styles.switcher}>{(["2D","3D"] as const).map(m=><button key={m} type="button" aria-pressed={ui.mode===m} onClick={()=>app.current?.change(m)}>{m}</button>)}</div>
        <button type="button" className={styles.jump} onClick={()=>app.current?.center()}>Ver centro</button>
      </div>
      <div className={styles.compass} aria-label="Norte" style={{transform:`rotate(${-ui.degrees}deg)`}}>N<svg width="21" height="25" viewBox="0 0 22 26" aria-hidden><path fill="#80ff9b" d="M11 1L1 25l10-6z"/><path fill="white" d="M11 1l10 24-10-6z"/></svg></div>
      <div className={styles.controls}>
        {ui.mode==="3D"&&<><button type="button" aria-label="Girar a la izquierda" onClick={()=>app.current?.rotate(-1)}>↶</button><button type="button" aria-label="Girar a la derecha" onClick={()=>app.current?.rotate(1)}>↷</button></>}
        <button type="button" aria-label="Acercar" disabled={!ui.zoomIn} onClick={()=>app.current?.magnify(1.8)}>+</button>
        <button type="button" aria-label="Alejar" disabled={!ui.zoomOut} onClick={()=>app.current?.magnify(1/1.8)}>−</button>
        <button type="button" aria-label="Ver mapa completo" title="Ver mapa completo" onClick={()=>app.current?.reset()}>
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/><circle cx="12" cy="12" r="2"/></svg>
        </button>
      </div>
      <div className={styles.scale}>{blocks.toLocaleString("es-CL")} {blocks===1?"bloque":"bloques"}<span style={{width:blocks*ui.scale}}/></div>
    </div>
    {ui.error&&<p role="alert" className={styles.note}>{ui.error}</p>}
    <p className={styles.hint}>{ui.mode==="3D"?"Arrastra para moverte. Usa el botón derecho y arrastra para girar e inclinar la vista.":"Pasa el cursor o toca el mapa para consultar el bioma y las coordenadas."}</p>
  </>;
}
