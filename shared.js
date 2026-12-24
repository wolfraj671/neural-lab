const menuToggle=document.querySelector('.sitehead .menu')
const siteLinks=document.querySelector('.sitehead .links')
function toggleNav(on){
 menuToggle.setAttribute('aria-expanded',String(on))
 menuToggle.textContent=on?'Close':'Menu'
 siteLinks.classList.toggle('open',on)
}
menuToggle.onclick=()=>toggleNav(!siteLinks.classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&siteLinks.classList.contains('open')){toggleNav(false);menuToggle.focus()}})
document.addEventListener('click',e=>{if(!menuToggle.contains(e.target))toggleNav(false)})
const answers=document.querySelectorAll('.answers button')
answers.forEach((b,i)=>b.onclick=()=>{
 answers.forEach(a=>a.setAttribute('aria-pressed',String(a===b)))
 document.querySelector('.feedback').textContent=[
 'That guide is archived. The active Pro policy gives 14 days. Try a conflicting update in Relay to see when to stop.',
 'Correct. Only the 14-day policy is active for Pro. Add a second active policy with a different value and Relay asks for review.',
 'There is one active Pro policy, so Relay can answer 14 days. Review is needed when two active values disagree.'
 ][i]
})
