export function createPreviewControls({start, stop}) {
  const button=document.createElement('button');
  button.type='button';button.className='secondary preview-start';button.textContent='Testar permissões';
  document.querySelector('#adminPage .admin-heading').append(button);
  const dialog=document.createElement('dialog');dialog.className='modal preview-dialog';
  dialog.innerHTML=`<form class="preview-form"><div class="modal-head"><div><p class="overline">PRÉVIA SEGURA</p><h2>Testar permissões</h2></div><button type="button" class="close" aria-label="Fechar">×</button></div><p class="preview-description">Veja como o mapa aparece para outra permissão. Sua conta continua administradora e nenhuma alteração no mapa será salva durante o teste.</p><label>Visualizar como<select name="role"><option value="VIEWER">Visualizador</option><option value="EDITOR">Editor</option></select></label><fieldset class="preview-options"><legend>Áreas que deseja testar</legend><label><input type="checkbox" name="mangabeiras" checked> Mangabeiras</label><label class="preview-subarea"><input type="checkbox" name="reception12" checked> Recepção 1/2</label><label><input type="checkbox" name="gruta"> Gruta</label></fieldset><p class="preview-error" role="alert"></p><footer class="modal-actions"><button type="button" class="ghost-button preview-cancel">Cancelar</button><button type="submit" class="primary">Iniciar teste</button></footer></form>`;
  document.body.append(dialog);
  const form=dialog.querySelector('form'), unit=form.elements.mangabeiras, area=form.elements.reception12;
  unit.addEventListener('change',()=>{area.disabled=!unit.checked});
  button.onclick=()=>{form.querySelector('.preview-error').textContent='';dialog.showModal()};
  dialog.querySelector('.close').onclick=dialog.querySelector('.preview-cancel').onclick=()=>dialog.close();
  form.onsubmit=event=>{event.preventDefault();const units=[...(unit.checked?['MANGABEIRAS']:[]),...(form.elements.gruta.checked?['GRUTA']:[])];if(!units.length){form.querySelector('.preview-error').textContent='Selecione pelo menos uma unidade.';return}dialog.close();start({role:form.elements.role.value,units,reception12:unit.checked&&area.checked})};
  const bar=document.createElement('div');bar.className='preview-banner';bar.hidden=true;
  bar.innerHTML='<div><strong>Modo de teste</strong><span>Prévia visual · alterações não serão salvas</span></div><button type="button">Sair do teste</button>';
  document.querySelector('#workspace .topbar').after(bar);
  bar.querySelector('button').onclick=()=>stop();
  return {show(){bar.hidden=false},hide(){bar.hidden=true}};
}
