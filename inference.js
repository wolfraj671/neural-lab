// Feed-forward prediction using exported sklearn parameters.
function predict(model,input){
 let layer=input
 for(let k=0;k<2;k++){
   const sums=model.bias[k].slice()
   layer.forEach((value,i)=>model.weights[k][i].forEach((w,j)=>sums[j]+=value*w))
   layer=k?sums:sums.map(v=>Math.max(0,v))
 }
 const exp=layer.map(v=>Math.exp(v-Math.max(...layer)))
 return exp.map(v=>v/exp.reduce((a,b)=>a+b))
}
