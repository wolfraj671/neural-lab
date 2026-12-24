// Run node verify.js after rebuilding models.
const fs=require('fs')
const {models,predict}=new Function(fs.readFileSync('models.js','utf8')+fs.readFileSync('inference.js','utf8')+';return {models,predict}')()
for(const m of Object.values(models)){
 for(const [x,y,expected] of m.cases){
  const scores=predict(m,x)
  if(scores.indexOf(Math.max(...scores))!==expected)throw Error('Export mismatch')
 }
 console.log(m.cases.length,'examples agree with sklearn')
}
