import { PDFDocument } from './vendor/pdf-lib.js';

export async function buildPackage({lang,rows,warning,files}) {
  const pdf = await PDFDocument.create();
  pdf.setTitle('STAYROMAX XPS | Technical review');
  pdf.setAuthor('SPF Company Limited');
  const cover = pdf.addPage([595.28,841.89]);
  const index = [];
  for (const file of files) {
    const response = await fetch('assets/docs/'+file+'.pdf');
    if (!response.ok) throw new Error(file);
    const source = await PDFDocument.load(await response.arrayBuffer());
    const start = pdf.getPageCount()+1;
    for (const page of await pdf.copyPages(source,source.getPageIndices())) pdf.addPage(page);
    index.push([file+'.pdf',start===pdf.getPageCount()?String(start):start+'–'+pdf.getPageCount()]);
  }
  await document.fonts.ready;
  const canvas=document.createElement('canvas');
  canvas.width=1440; canvas.height=2037;
  const ctx=canvas.getContext('2d');
  const rtl=['ar','ur'].includes(lang);
  const font=getComputedStyle(document.body).fontFamily;
  const navy='#113566',blue='#00749d';
  function rect(y,h,color){ctx.fillStyle=color;ctx.fillRect(0,y,1440,h);}
  function line(text,y,size,color=navy,weight=500,end=false,right=rtl) {
    ctx.font=weight+' '+size+'px '+font;
    ctx.fillStyle=color;
    ctx.direction=right?'rtl':'ltr';
    const align=end?!rtl:rtl;
    ctx.textAlign=align?'right':'left';
    ctx.fillText(text,align?1330:110,y,1220);
  }
  rect(0,2037,'white');rect(0,310,navy);rect(310,12,'#3eb4de');
  line('STAYROMAX   /   XPS',110,39,'white',700,false,false);
  line({en:'Technical review',ar:'ملف المراجعة الفنية',hi:'तकनीकी समीक्षा',ur:'تکنیکی جائزہ'}[lang],240,79,'white',700);
  line(new Date().toISOString().slice(0,10),414,30,blue,600,false,false);
  rows.forEach(([label,value],i)=>{
    const y=535+i*115;
    line(label,y,36,blue);
    line(value,y,40,navy,700,true,!/^[A-Z0-9]/.test(value)&&rtl);
    rect(y+40,2,'#dee9f1');
  });
  line({en:'Included documents',ar:'الوثائق المرفقة',hi:'संलग्न दस्तावेज़',ur:'منسلک دستاویزات'}[lang],1080,46,navy,700);
  index.forEach(([file,pages],i)=>{
    line(file,1170+75*i,33,navy,500,false,false);
    line(pages,1170+75*i,33,blue,700,true,false);
  });
  rect(1430,360,'#edf6fb');
  let text='',y=1510;
  for (const word of warning.split(' ')) {
    ctx.font='500 34px '+font;
    if(ctx.measureText(text+' '+word).width>1200){
      line(text,y,34); text=''; y+=62;
    }
    text+=(text?' ':'')+word;
  }
  line(text,y,34);
  line('SPF Company Limited',1895,38,navy,700,false,false);
  line('info@spf-xps.com     /     +966 50 888 6726',1960,31,blue,500,false,false);
  const image=await pdf.embedJpg(canvas.toDataURL('image/jpeg',0.94));
  cover.drawImage(image,{x:0,y:0,width:cover.getWidth(),height:cover.getHeight()});
  const url=URL.createObjectURL(new Blob([await pdf.save()],{type:'application/pdf'}));
  const a=document.createElement('a');
  a.href=url; a.download='stayromax-review-'+lang+'.pdf'; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
