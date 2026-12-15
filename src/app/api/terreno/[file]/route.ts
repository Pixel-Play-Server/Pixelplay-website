const origin = "https://ptero-pixel.tail857bf1.ts.net/pixel-map/";
const tileName = /^[a-f0-9]{20}\.webp$/;
const fieldName = /^[a-f0-9]{20}\.png$/;
const offline = () => new Response(null, {status:503,headers:{"Cache-Control":"no-store"}});

export async function GET(_: Request, context: { params: Promise<{file:string}> }) {
  const {file} = await context.params;
  const index = file === "map.json";
  const fieldFile=fieldName.test(file);
  if (!index && !fieldFile && !tileName.test(file)) return new Response(null,{status:404});
  try {
    const result = await fetch(origin + file, {
      cache:"no-store", redirect:"error", signal:AbortSignal.timeout(9000),
    });
    if (!result.ok) return offline();
    if (index) {
      const data = await result.json();
      if (!Number.isSafeInteger(data.checked) || !Array.isArray(data.tiles) || data.tiles.length > 3600) return offline();
      const tiles = data.tiles.map(({name,field,x,z,w,h}:{name:string;field:string;x:number;z:number;w:number;h:number}) => {
        if (!tileName.test(name) || !fieldName.test(field) || ![x,z,w,h].every(Number.isInteger) || x<0 || z<0 || w<1 || h<1 ||
            w>512 || h>512 || x+w>30000 || z+h>30000) throw Error("Invalid bounds");
        return {name,field,x,z,w,h};
      });
      return Response.json({checked:data.checked,tiles}, {headers:{
        "Cache-Control":"public, max-age=0, must-revalidate",
        "Vercel-CDN-Cache-Control":"public, s-maxage=15, stale-while-revalidate=15",
      }});
    }
    const bytes = await result.arrayBuffer();
    if (bytes.byteLength > 1500000 || (fieldFile ? new DataView(bytes).getUint32(0)!==0x89504e47 : new TextDecoder().decode(bytes.slice(8,12)) !== "WEBP")) return offline();
    return new Response(bytes,{headers:{"Content-Type":fieldFile?"image/png":"image/webp","Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff"}});
  } catch { return offline(); }
}
