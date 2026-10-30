import {materiaIds} from './materia-ids.js?v=0.9.1';
import {materiaIcons} from './materia-icons.js?v=0.9.1';
import {wikiItem} from './gear-model.js?v=0.9.1';
const families={CRT:'武略',DET:'雄略',DHT:'神眼',SPS:'咏唱',SKS:'战技',TEN:'刚柔',PIE:'信力',CMS:'名匠',CRL:'巨匠',CP:'魔匠',GTH:'达识',PCP:'博识',GP:'器识'};
const grades=['壹','贰','叁','肆','伍','陆','柒','捌','玖','拾','拾壹','拾贰'];
export const materiaName=(stat,grade)=>families[stat]+'魔晶石'+grades[grade-1]+'型';
export const materiaLink=(stat,grade)=>wikiItem(materiaIds[stat]?.[grade-1],materiaName(stat,grade));
export const materiaIcon=(stat,grade)=>'https://v2.xivapi.com/api/asset?path=ui/icon/020000/'+String(materiaIcons[stat]?.[grade-1]??20221).padStart(6,'0')+'.tex&format=png';

