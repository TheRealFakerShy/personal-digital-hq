// EXD CSVs can contain quoted commas, escaped quotes and multiline descriptions.
export function parseCSV(text){
 const rows=[];let row=[],field='',quoted=false;
 for(let i=0;i<text.length;i++){const ch=text[i];if(ch==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}else if(ch===','&&!quoted){row.push(field);field='';}else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(Boolean))rows.push(row);row=[];field='';}else field+=ch;}
 if(field||row.length){row.push(field);rows.push(row);}const header=rows.shift();return rows.map(row=>Object.fromEntries(header.map((key,i)=>[key,row[i]??''])));
}
