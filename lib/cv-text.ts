import type {Locale} from "@/lib/site";

/** Repair PDF line wrapping for reading/search without changing document wording. */
export function cvReadingBlocks(blocks:readonly string[],language:Locale){
  if(language!=="zh")return blocks;
  return blocks.flatMap(block=>block.split(/\r?\n(?=\s*•)/).map(part=>part
    .replace(/([\p{Script=Han}，。；：、（）])[^\S\r\n]*\r?\n[^\S\r\n]*(?=[\p{Script=Han}，。；：、（）])/gu,"$1")
    .trim()).filter(Boolean));
}
