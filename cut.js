const navToggle=document.querySelector('#openNav'), mast=document.querySelector('.mast');
function menuState(open){
 navToggle.setAttribute('aria-expanded',String(open));
 mast.classList.toggle('expanded',open);
 if(open) mast.querySelector("nav a").focus({preventScroll:true});
}
document.addEventListener('click',e=>menuState(navToggle.contains(e.target)&&!mast.classList.contains('expanded')));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&mast.classList.contains('expanded')){menuState(false);navToggle.focus()}
});
mast.addEventListener('focusout',e=>{if(!mast.contains(e.relatedTarget))menuState(false)});
