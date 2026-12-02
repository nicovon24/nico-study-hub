// Original vector miniatures. Three faces, height and projected shadow make each component a physical game token.
globalThis.mini = (kind, tone) => {
  const face = 'color-mix(in srgb,'+tone+' 72%,#17283d)';
  const dark = 'color-mix(in srgb,'+tone+' 42%,#101f37)';
  const shine = 'color-mix(in srgb,'+tone+' 82%,white)';
  const base = '<path d="M14 75 62 51 109 75 62 99Z" fill="#102d3c" stroke="#527e87"/><path d="M14 75 62 99 62 106 14 82Z" fill="#123144"/><path d="M62 99 109 75 109 82 62 106Z" fill="#071d2b"/><path d="M20 75 62 54 103 75 62 96Z" fill="none" stroke="'+tone+'" opacity=".65" stroke-width="1.5"/>';
  const box = (x,y,w,h,d) => '<path d="M'+(x-w)+' '+(y-d)+' '+x+' '+(y-2*d)+' '+(x+w)+' '+(y-d)+' '+x+' '+y+'Z" fill="'+shine+'"/><path d="M'+(x-w)+' '+(y-d)+' '+x+' '+y+' '+x+' '+(y+h)+' '+(x-w)+' '+(y+h-d)+'Z" fill="'+face+'"/><path d="M'+x+' '+y+' '+(x+w)+' '+(y-d)+' '+(x+w)+' '+(y+h-d)+' '+x+' '+(y+h)+'Z" fill="'+dark+'"/>';
  let art='';
  if(kind==='compute'||kind==='queue'){
    art=box(62,35,29,43,15);
    for(let i=0;i<3;i++){const y=43+i*12;art+='<path d="M38 '+(y-12)+' 57 '+(y-2)+' 57 '+(y+5)+' 38 '+(y-5)+'Z" fill="#142639"/><path d="M41 '+(y-8)+' 47 '+(y-5)+'" stroke="'+tone+'" stroke-width="2"/><circle cx="53" cy="'+(y-1)+'" r="1.6" fill="#c6ffb7"/>';}
    art+='<path d="M68 41 84 33M68 46 84 38M68 51 84 43" stroke="#b5c7d2" opacity=".6"/>';
  } else if(kind==='data'){
    for(let i=2;i>=0;i--){const y=24+i*18;art+='<path d="M32 '+y+'v15c0 8 13 15 30 15s30-7 30-15V'+y+'Z" fill="'+face+'" stroke="'+dark+'"/><path d="M62 '+(y+15)+'v15c17 0 30-7 30-15V'+y+'Z" fill="'+dark+'"/><ellipse cx="62" cy="'+y+'" rx="30" ry="14" fill="'+shine+'" stroke="'+dark+'"/><ellipse cx="62" cy="'+y+'" rx="19" ry="8" fill="none" stroke="'+face+'" stroke-width="2"/><circle cx="42" cy="'+(y+17)+'" r="2" fill="#e2ffce"/>';}
  } else if(kind==='client'){
    art=box(62,61,30,10,15)+'<path d="M58 55v13l12 6 8-4-12-6V51Z" fill="#708ba2"/><path d="M30 20 89 36 89 67 30 51Z" fill="#102c42" stroke="'+shine+'" stroke-width="3"/><path d="M30 20 38 15 96 31 89 36Z" fill="'+shine+'"/><path d="M89 36 96 31 96 63 89 67Z" fill="'+dark+'"/><path d="M37 30 59 36M37 35 57 41M37 40 48 43" stroke="'+tone+'" stroke-width="2"/><path d="M67 43 82 47 82 57 67 53Z" fill="'+tone+'" opacity=".65"/>';
  } else if(kind==='balance'){
    art=box(62,58,30,19,16)+'<path d="M62 47V22M62 45 42 56M62 45 83 56" stroke="'+tone+'" stroke-width="5" stroke-linecap="round"/><circle cx="62" cy="19" r="12" fill="'+shine+'" stroke="'+dark+'" stroke-width="3"/><circle cx="40" cy="58" r="10" fill="'+face+'" stroke="'+shine+'" stroke-width="2"/><circle cx="84" cy="58" r="10" fill="'+face+'" stroke="'+shine+'" stroke-width="2"/><circle cx="62" cy="18" r="4" fill="#fff" opacity=".8"/>';
  } else {
    art=box(62,36,28,41,15)+'<path d="M39 36 62 48 62 71 39 59Z" fill="#10283a" stroke="'+shine+'" stroke-width="1.5"/><svg x="43" y="44" width="17" height="19" viewBox="0 0 24 24" fill="none" stroke="'+tone+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[kind]+'</svg><path d="M69 46 84 38M69 52 84 44M69 58 84 50" stroke="'+shine+'" stroke-width="2" opacity=".55"/>';
  }
  return '<svg class="model" viewBox="0 0 124 113" aria-hidden="true">'+base+art+'</svg>';
};
