import { nightPath, windows, lights, skies, sceneFor, ticket } from "@/lib/night-lines";

export const dynamic = "force-static";

export function GET(){
  return Response.json({
    version: 1, fictional: true, lights, skies,
    music: { unit: "semitones above MIDI root", beatsPerBar: 4, bars: 8 },
    lines: windows.map(({stops,...city},i)=>({
      ...city,
      stops: stops.map(([zh,en,zhText,enText,path],j)=>{
        const href=nightPath+"#ride="+ticket(sceneFor(i,j));
        return { zh:{title:zh,text:zhText,href:"/zh"+href,read:"/zh"+path},
          en:{title:en,text:enText,href,read:path} };
      })
    }))
  });
}
