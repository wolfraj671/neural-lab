const el=id=>document.getElementById(id)
const ink=location.search.includes('ink'),m=ink?models.ink:models.helios
const labels=ink?Array.from('0123456789'):['Normal','Heat','Vibration']
el('title').textContent=ink?'Ink / 08':'HELIOS'
document.title=el('title').textContent+' · Ali Hassan'
el('tag').textContent=ink?'Computer vision / Handwriting':'Industrial AI / Motor simulation'
el('intro').textContent=ink?'Draw a single digit or replay a test error. The model sees only the 8 × 8 grid shown beside its prediction.':'Inject a fault and compare the readings with the model’s diagnosis. All sensor data is simulated.'
el('score').textContent=m.correct+' / '+m.test+' correct'
el('evaluation').textContent=(100*m.correct/m.test).toFixed(1)+'% on a stratified random holdout (seed 42). '+m.train+' training examples. '+(ink?'Writers may overlap across splits. Freehand drawings here have a different distribution, so the score does not describe your drawings.':'Training and test readings follow the same synthetic rules. This score measures how well the model recovers those rules. It gives no evidence of real-world reliability.')
el('arch').textContent=ink?'64 pixels → 40 neurons → 10 digits':'3 inputs → 16 neurons → 3 states'
el('method').textContent=(ink?'The pad crops each stroke group, scales it into a centered square and averages pixels.':'Load, temperature and vibration enter the model together. The chart keeps recent readings for inspection. Each prediction uses only the latest reading.')+' Python trains one hidden layer with ReLU. JavaScript runs the saved weights locally. Softmax scores show relative preference and can be overconfident.'
el('matrix').innerHTML='<table><tr><th>↓ / →</th>'+labels.map(l=>'<th>'+l+'</th>').join('')+'</tr>'+m.matrix.map((row,i)=>'<tr><th>'+labels[i]+'</th>'+row.map((v,j)=>'<td style="background:'+(i===j?'#393669':v?'#633543':'transparent')+'">'+v+'</td>').join('')+'</tr>').join('')+'</table>'
el('source').innerHTML=ink?'Adapted 8 × 8 examples from Alpaydin & Kaynak, <a class="text" href="https://doi.org/10.24432/C50P49">UCI Optical Recognition of Handwritten Digits</a>, via scikit-learn · <a class="text" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.':'Educational simulation only. This model classifies current readings and cannot predict remaining machine life or guide equipment operation.'
el('other').href=ink?'?helios':'?ink';el('other').textContent=ink?'Try HELIOS':'Try Ink / 08'
function render(x,caption){
 const ranked=predict(m,x).map((p,i)=>({p,i})).sort((a,b)=>b.p-a.p)
 const name=labels[ranked[0].i]
 el('results').innerHTML='<small>Model output</small><h2>'+name+'</h2><p>'+caption+'</p>'+(ink?'<div class="grid8">'+x.map(v=>'<i style="opacity:'+v+'"></i>').join('')+'</div>':'')+ranked.slice(0,3).map(({p,i})=>'<div class="scoreline">'+labels[i]+'<b>'+((p*100).toFixed(1))+'%</b></div><div class="track"><div style="width:'+p*100+'%"></div></div>').join('')
}
if(ink){
 el('controls').innerHTML='<small>Draw here</small><canvas aria-label="Draw one digit" id="pad" width="256" height="256"></canvas><div class="row"><button id="clear">Clear</button><button id="miss">Replay error</button><button id="sample">Sample</button></div>'
 const pad=el('pad'),ctx=pad.getContext('2d')
 let drawing=false,example=false,err=10,good=0
 function clear(){ctx.clearRect(0,0,256,256);example=false;el('results').innerHTML='<small>Model output</small><h3>Waiting for ink</h3><p>Draw a large 8, or choose Sample to inspect an existing digit.</p>'}
 function infer(){
 const a=ctx.getImageData(0,0,256,256).data
 let l=256,t=256,r=0,b=0
 for(let i=0;i<65536;i++)if(a[4*i+3]>40){let u=i%256,v=i>>8;l=Math.min(u,l);r=Math.max(u,r);t=Math.min(v,t);b=Math.max(v,b)}
 if(r<l)return
 const size=Math.max(b-t+1,r-l+1)*1.06, x=Array(64).fill(0)
 for(let v=t;v<=b;v++)for(let u=l;u<=r;u++){
 const j=Math.floor(4+8*(u-(l+r)/2)/size),i=Math.floor(4+8*(v-(t+b)/2)/size)
 x[i*8+j]+=a[(v*256+u)*4+3]/255*64/(size*size)
 }
 render(x.map(n=>Math.min(1,n*1.35)),'Freehand · 8 × 8 input')
 }
 function draw(e,start){
 const rect=pad.getBoundingClientRect(),x=(e.clientX-rect.left)*256/rect.width,y=(e.clientY-rect.top)*256/rect.height
 if(start){ctx.beginPath();ctx.moveTo(x,y)}
 ctx.strokeStyle='#c2baff';ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=23;ctx.lineTo(x+.001,y);ctx.stroke();infer()
 }
 pad.onpointerdown=e=>{if(example)clear();drawing=true;pad.setPointerCapture(e.pointerId);draw(e,true)}
 pad.onpointermove=e=>{if(drawing)draw(e,false)}
 pad.onlostpointercapture=()=>drawing=false
 function sample(n){
 clear();example=true;const [x,y]=m.cases[n]
 x.forEach((v,i)=>{ctx.fillStyle='rgba(190,180,255,'+v+')';ctx.fillRect(i%8*32,Math.floor(i/8)*32,31,31)})
 render(x,'Test label · '+y+(n>=10?' / Misclassified':' / Sample'))
 }
 el('miss').onclick=()=>{sample(err++);if(err===m.cases.length)err=10}
 el('sample').onclick=()=>sample(good++%10);el('clear').onclick=clear;clear()
}else{
 const names=['Load','Temperature','Vibration'],units=['%',' °C',' mm/s'],max=[100,105,10],initial=[65,57,2.4]
 el('controls').innerHTML='<small>Motor 04 / Simulated sensors</small><div class="row"><button>Baseline</button><button>Overheat</button><button>Imbalance</button></div>'+names.map((n,i)=>'<label>'+n+'<b></b><input type="range" min="'+[15,30,0][i]+'" max="'+max[i]+'" step="'+(i===2?.1:1)+'"></label>').join('')+'<svg viewBox="0 0 360 95" id="chart" aria-label="History of temperature and vibration relative to slider maximum"></svg><div class="legend">Temperature · violet &nbsp; Vibration · mint</div><div class="row"><button id="play">Pause feed</button><button id="fault">Disconnect sensor</button></div>'
 const sliders=[...el("controls").querySelectorAll("input")],hist=[],updateMotor=motorView()
 let lost=false,playing=true,frame=0
 function tick(){
 const x=sliders.map((s,i)=>Math.max(+s.min,Math.min(+s.max,+s.value+(playing&&!lost&&i?[0,1.3,.16][i]*Math.sin(frame*.5+i):0))))
 frame++;updateMotor(x,lost,playing)
 x.forEach((v,i)=>document.querySelectorAll('#controls b')[i].textContent=lost&&i===1?'Missing':v.toFixed(i===2?1:0)+units[i])
 if(lost){el('results').innerHTML='<small>Input check</small><h3>Prediction suspended</h3><p>Temperature is missing. The last reading may be stale. Restore the sensor to resume classification.</p>';return}
 const input=x.map((v,i)=>v/[100,100,10][i])
 hist.push(input);if(hist.length>60)hist.shift()
 el('chart').innerHTML=[1,2].map(i=>'<polyline stroke="'+(i===1?'#b5abff':'#68ebc1')+'" fill="none" stroke-width="2" points="'+hist.map((v,j)=>[j*6,93-89*v[i]*(i===1?100/105:1)].join(',')).join(' ')+'"/>').join('')
 const dt=x[1]-39-28*input[0],dv=x[2]-.7-2.6*input[0]
 render(input,'Compared with the synthetic baseline at this load, temperature differs by '+dt.toFixed(1)+' °C and vibration by '+dv.toFixed(1)+' mm/s.')
 }
 function preset(values){values.forEach((v,i)=>sliders[i].value=v);tick()}
 document.querySelectorAll('#controls .row:first-of-type button').forEach((btn,i)=>btn.onclick=()=>preset([initial,[65,82,3],[65,61,6.9]][i]))
 el('controls').oninput=tick
 el('play').onclick=e=>{playing=!playing;e.target.textContent=playing?'Pause feed':'Resume feed';tick()}
 el('fault').onclick=e=>{lost=!lost;e.target.textContent=lost?'Restore sensor':'Disconnect sensor';sliders[1].disabled=lost;tick()}
 preset(initial);setInterval(()=>{if(playing&&!lost&&!document.hidden)tick()},900)
}
if(ink&&location.hash==='#miss')el('miss').click()
if(!ink&&location.hash==='#offline')el('fault').click()
