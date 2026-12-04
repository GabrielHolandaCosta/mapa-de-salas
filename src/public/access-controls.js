export function accessMarkup(user) {
  const admin = user.role === 'ADMIN';
  const checked = value => value ? 'checked' : '';
  return `<div class="access-card" data-access-card>
    <div class="access-card-head"><span>ACESSO POR UNIDADE</span><small>${admin?'Acesso completo':'Personalize as áreas'}</small></div>
    <label class="access-unit"><input type="checkbox" data-access="accessMangabeiras" ${checked(admin||user.accessMangabeiras)} ${admin?'disabled':''}><span>Mangabeiras</span></label>
    <div class="access-children"><label class="access-area"><input type="checkbox" data-access="accessReception12" ${checked(admin||user.accessReception12)} ${admin||!user.accessMangabeiras?'disabled':''}><span>Recepção 1/2<small>Salas 01–17 e serviços especiais</small></span></label></div>
    <label class="access-unit"><input type="checkbox" data-access="accessGruta" ${checked(admin||user.accessGruta)} ${admin?'disabled':''}><span>Gruta<small>Sem áreas disponíveis por enquanto</small></span></label>
  </div>`;
}

export function setupNewAccess() {
  const group=document.querySelector('.unit-permissions');
  group.innerHTML='<legend>Acesso por unidade</legend><label><input id="newMangabeiras" type="checkbox" checked> Mangabeiras</label><label class="new-area"><input id="newReception12" type="checkbox" checked> Recepção 1/2</label><label><input id="newGruta" type="checkbox"> Gruta <small>Sem áreas disponíveis</small></label>';
  const unit=group.querySelector('#newMangabeiras'), area=group.querySelector('#newReception12');
  unit.addEventListener('change',()=>{area.disabled=!unit.checked});
}

export function bindAccess(row, save, refresh, notify) {
  row.querySelectorAll('[data-access]').forEach(input=>input.addEventListener('change',async()=>{
    const card=row.querySelector('[data-access-card]');
    const controls=[...card.querySelectorAll('input')];controls.forEach(control=>control.disabled=true);
    try { await save(row.dataset.user,{[input.dataset.access]:input.checked});notify('Acesso atualizado'); }
    catch(error) { notify(error.message); }
    finally { await refresh(); }
  }));
}
