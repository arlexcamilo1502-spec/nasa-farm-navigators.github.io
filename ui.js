// ui.js — microinteracciones de la UI (botones de herramientas)
document.querySelectorAll('#tools .btn').forEach(btn=>{
  btn.addEventListener('click', ()=> {
    document.querySelectorAll('#tools .btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const tool = btn.dataset.tool;
    console.log('Herramienta seleccionada:', tool);
    // aquí podrías propagar el tool al módulo 3D / tractor
    if (window.currentTool !== undefined) window.currentTool = tool;
  });
});
