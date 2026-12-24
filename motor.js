// Orthographic mesh renderer. X is the shaft axis. Rotating polygons
// are depth-sorted with the stationary housing before each frame.
function motorView(){
 const block=document.createElement('div')
 block.className='motor'
 block.innerHTML='<canvas aria-label="Rotatable simulated electric motor" width="960" height="512"></canvas><div><small>Motor 04 · 3D simulation</small><h3></h3><p></p><label>Camera angle<input type="range" min="-75" max="75" value="34"></label><button>Show rotor</button></div>'
 document.querySelector('.console').before(block)
 const canvas=block.querySelector('canvas'),ctx=canvas.getContext('2d'),control=block.querySelector('input')
 let exposed=false,angle=0,x=[65,57,2.4],lost=false,running=true,last=0,visible=true
 const {cos,sin,PI}=Math
 const polar=(x,r,t)=>[x,r*cos(t),r*sin(t)]
 function paint(){
 const yaw=+control.value*PI/180,cy=cos(yaw),sy=sin(yaw),faces=[]
 const project=([u,v,w])=>{
 const z=u*sy+w*cy
 return [480+146*(u*cy-w*sy),256+146*(v*.937+z*.35),z*.937-v*.35]
 }
 function face(pts,hue,lum,sat=48){
 const a=pts.map(project)
 faces.push({a,z:a.reduce((s,p)=>s+p[2],0)/a.length,color:'hsl('+hue+' '+sat+'% '+lum+'%)'})
 }
 function cylinder(start,end,r,hue,n=42,stripe=false,spin=0){
 const dt=2*PI/n
 for(let i=0;i<n;i++){
 let t=dt*i+spin,f=(u,k)=>polar(u,r,k)
 const light=29+17*cos(t+1.6)+8*sin(2*t)
 face([f(start,t),f(end,t),f(end,t+dt),f(start,t+dt)],hue,stripe&&i%2?light*.44:light)
 for(const u of [start,end])face([[u,0,0],f(u,t),f(u,t+dt)],hue,28+6*sin(3*t))
 }}
 const heat=!lost&&x[1]-39-.28*x[0]>11,vib=x[2]-.7-.026*x[0]>2
 const housing=lost?225:heat?14:245
 cylinder(-2.28,2.28,.19,vib?38:213,14,true,angle)
 if(!exposed)cylinder(-1.18,1.18,1,housing,64,true)
 else cylinder(-1.03,1.03,.61,heat?16:268,28,true,angle)
 for(const side of [-1,1]){
 cylinder(1.2*side,1.36*side,.93,housing)
 cylinder(1.37*side,1.49*side,.65,222)
 cylinder(1.50*side,1.64*side,.38,vib?38:239,22,true,angle)
 for(let i=0;i<8;i++){
 const t=PI*i/4
 face([0,1,2,3,4,5].map(k=>[1.39*side,.8*cos(t)+.05*cos(k*PI/3),.8*sin(t)+.05*sin(k*PI/3)]),211,73)
 }}
 ctx.clearRect(0,0,960,512)
 for(const {a,color} of faces.sort((a,b)=>a.z-b.z)){
 ctx.beginPath();a.forEach(([u,v])=>ctx.lineTo(u,v));ctx.closePath()
 ctx.fillStyle=ctx.strokeStyle=color;ctx.fill();ctx.stroke()
 }
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 function frame(t){if(!visible)return;if(running&&!reduce&&t-last>64){angle+=.035+x[0]/1100;paint();last=t}requestAnimationFrame(frame)}
 new IntersectionObserver(([e])=>{if(!visible&&e.isIntersecting)requestAnimationFrame(frame);visible=e.isIntersecting}).observe(canvas)
 requestAnimationFrame(frame)
 control.oninput=paint
 block.querySelector('button').onclick=e=>{exposed=!exposed;e.target.textContent=exposed?'Show housing':'Show rotor';paint()}
 return (values,missing,play)=>{
 x=values;lost=missing;running=play
 const heat=x[1]-39-.28*x[0]>11,vib=x[2]-.7-.026*x[0]>2
 block.querySelector('h3').textContent=lost?'Sensor offline':heat&&vib?'Two signals elevated':heat?'Heat elevated':vib?'Vibration elevated':'Within display limits'
 block.querySelector('p').textContent=lost?'Waiting for temperature. No prediction.':'Housing turns orange above baseline +11 °C. Bearings turn amber above baseline +2 mm/s. These visual rules are independent of the model below.'
 paint()
 }
}
