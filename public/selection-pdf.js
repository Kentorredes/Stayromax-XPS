import { PDFDocument, PDFName, PDFString } from './assets/vendor/pdf-lib.js';
import { QrCode, Ecc } from './assets/vendor/qrcodegen.js';

async function picture(src) {
  const img=new Image();
  img.src=src;
  await img.decode();
  return img;
}

// Browser text shaping preserves Arabic, Urdu and Devanagari in the print layout.
export async function downloadSelection(data) {
  const [logo,board,doc]=await Promise.all([
    picture('Logos/stayromax-vector- SVG.svg'),
    picture('assets/images/xps-board-preview.webp'),PDFDocument.create(),document.fonts.ready
  ]);
  doc.setTitle('STAYROMAX XPS | '+data.title);
  doc.setAuthor('Al-Sharq Polystyrene Factory');
  const qr=QrCode.encodeText(data.url,Ecc.MEDIUM);
  const sheet=document.createElement('canvas');
  sheet.width=1500; sheet.height=2122;
  const ctx=sheet.getContext('2d');
  const rtl=data.rtl;
  const navy='#10336b',ink='#132a3a',grey='#415e70';
  const font=getComputedStyle(document.body).fontFamily;
  const xAt=x=>rtl?1500-x:x;
  function text(value,x,y,size,width,color=ink,bold=false,latin=false) {
    ctx.fillStyle=color;
    ctx.textAlign=rtl?'right':'left';
    ctx.direction=latin?'ltr':rtl?'rtl':'ltr';
    ctx.font=(bold?'700 ':'400 ')+size+'px '+font;
    ctx.fillText(value,xAt(x),y,width);
  }
  function rect(x,y,w,h,color) {
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  function fit(img,x,y,w,h) {
    const scale=Math.min(w/img.width,h/img.height);
    const width=img.width*scale,height=img.height*scale;
    ctx.drawImage(img,rtl?1500-x-width:x,y+(h-height)/2,width,height);
  }
  const cols=[100,510,976];
  const perPage=5;
  const pages=Math.ceil(data.lines.length/perPage);
  for(let page=0;page<pages;page++) {
    rect(0,0,1500,2122,'white');
    rect(0,0,1500,16,navy);
    fit(logo,80,21,310,194);
    text(new Date().toISOString().slice(0,10)+'     /     '+(page+1)+' / '+pages,1070,139,28,330,grey,false,true);
    rect(100,215,1300,2,'#d7e3e9');
    text('STAYROMAX XPS',100,327,32,740,navy,true,true);
    text(data.title,100,420,66,780,ink,true);
    text('1250 × 600 mm',100,495,33,740,grey,false,true);
    fit(board,900,227,500,339);
    rect(0,576,1500,202,navy);
    data.labels.forEach((label,i)=>{
      text(label,cols[i],644,27,390,'#c8eafb');
      text(data.totals[i],cols[i],725,46,400,'white',true,i===2);
    });
    data.lines.slice(page*perPage,(page+1)*perPage).forEach((line,i)=>{
      const y=845+i*168;
      text(String(page*perPage+i+1).padStart(2,'0'),100,y,28,66,navy,true,true);
      text(line.label,194,y,34,1200,ink,true);
      text(line.values[0]+' '+data.labels[0]+'    ·    '+line.values[1]+'    ·    '+'\u2066'+line.values[2]+'\u2069',194,y+55,29,1200,grey);
      if (line.properties) text(line.properties,194,y+103,26,1200,grey);
      rect(100,y+128,1300,2,'#d7e3e9');
    });
    const pitch=Math.floor(344/(qr.size+8));
    const size=pitch*qr.size;
    const left=(rtl?100:1056)+Math.floor((344-size)/2);
    const top=1690+Math.floor((344-size)/2);
    for(let y=0;y<qr.size;y++) for(let x=0;x<qr.size;x++)
      if(qr.getModule(x,y)) rect(left+x*pitch,top+y*pitch,pitch,pitch,'#08182b');
    text(data.open,100,1775,41,880,navy,true);
    text(data.note,100,1852,28,885,grey);
    text(data.contact,100,1962,32,865,navy,true,true);
    rect(100,2054,1300,2,'#d7e3e9');
    const image=await doc.embedJpg(sheet.toDataURL('image/jpeg',.95));
    const paper=doc.addPage([595.28,841.89]);
    paper.drawImage(image,{x:0,y:0,width:paper.getWidth(),height:paper.getHeight()});
    const link=doc.context.obj({Type:'Annot',Subtype:'Link',Rect:[35,104,560,174],Border:[0,0,0],
      A:{Type:'Action',S:'URI',URI:PDFString.of(data.url)}});
    paper.node.set(PDFName.of('Annots'),doc.context.obj([doc.context.register(link)]));
  }
  const blob=new Blob([await doc.save()],{type:'application/pdf'});
  const anchor=document.createElement('a');
  anchor.href=URL.createObjectURL(blob);
  anchor.download='stayromax-xps-selection-'+data.lang+'.pdf';
  anchor.click();
  setTimeout(()=>URL.revokeObjectURL(anchor.href),60000);
}
