import { doubleBills, films, opening, evaluate, reelPath } from "@/lib/reel";

export const dynamic = "force-static";
export function GET(){
  return Response.json({
    version:1, path:reelPath, type:"simulation", doubleBills,
    scenes:films.map((film,id)=>{
      const describe=(locale:"zh"|"en")=>{
        const [title,question,assumptions,challenge,heading,commentary,source]=film[locale];
        return {title,question,assumptions,challenge,heading,commentary,source,initial:evaluate(opening(id),locale)};
      };
      return {id,slug:film.slug,path:film.path,a:film.a,b:film.b,zh:describe("zh"),en:describe("en")};
    })
  });
}
