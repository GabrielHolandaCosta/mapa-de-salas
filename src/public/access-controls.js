const expanded = new Set();

function unitRow(name, input, content, key) {
  const open = expanded.has(key);
  return `<div class="access-unit-group"><div class="access-unit-row"><label class="access-unit">${input}<span>${name}</span></label><button type="button" class="access-toggle" data-expand="${key}" aria-expanded="${open}" aria-label="${open?'Recolher':'Expandir'} áreas de ${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button></div><div class="access-children" ${open?'':'hidden'}>${content}</div></div>`;
}

function bindExpansion(container) {
  container.querySelectorAll('[data-expand]').forEach(button=>button.addEventListener('click',()=>{
    const key=button.dataset.expand, open=button.getAttribute('aria-expanded')!=='true';
    if(open)expanded.add(key);else expanded.delete(key);
    button.setAttribute('aria-expanded',String(open));
    button.setAttribute('aria-label',`${open?'Recolher':'Expandir'} áreas de ${key.endsWith(':gruta')?'Gruta':'Mangabeiras'}`);
    button.closest('.access-unit-group').querySelector('.access-children').hidden=!open;
  }));
}

export function accessMarkup(user) {
  const admin = user.role === 'ADMIN';
  const checked = value => value ? 'checked' : '';
  return `<div class="access-card" data-access-card>
    <div class="access-card-head"><span>ACESSO POR UNIDADE</span><small>${admin?'Acesso completo':'Personalize as áreas'}</small></div>
    ${unitRow('Mangabeiras',`<input type="checkbox" data-access="accessMangabeiras" ${checked(admin||user.accessMangabeiras)} ${admin?'disabled':''}>`,`<label class="access-area"><input type="checkbox" data-access="accessReception12" ${checked(admin||user.accessReception12)} ${admin||!user.accessMangabeiras?'disabled':''}><span>Recepção 1/2 · 3º piso<small>Salas 01–17 e serviços especiais</small></span></label>`,`${user.id}:mangabeiras`)}
    ${unitRow('Gruta',`<input type="checkbox" data-access="accessGruta" ${checked(admin||user.accessGruta)} ${admin?'disabled':''}>`,'<p class="access-empty">Sem áreas disponíveis por enquanto</p>',`${user.id}:gruta`)}
  </div>`;
}

export function setupNewAccess() {
  const group=document.querySelector('.unit-permissions');
  group.innerHTML='<legend>Acesso por unidade</legend>'+unitRow('Mangabeiras','<input id="newMangabeiras" type="checkbox" checked>','<label class="access-area"><input id="newReception12" type="checkbox" checked><span>Recepção 1/2 · 3º piso</span></label>','new:mangabeiras')+unitRow('Gruta','<input id="newGruta" type="checkbox">','<p class="access-empty">Sem áreas disponíveis por enquanto</p>','new:gruta');
  bindExpansion(group);
  const unit=group.querySelector('#newMangabeiras'), area=group.querySelector('#newReception12');
  unit.addEventListener('change',()=>{area.disabled=!unit.checked});
}

export function bindAccess(row, save, refresh, notify) {
  bindExpansion(row);
  row.querySelectorAll('[data-access]').forEach(input=>input.addEventListener('change',async()=>{
    const card=row.querySelector('[data-access-card]');
    const controls=[...card.querySelectorAll('input')];controls.forEach(control=>control.disabled=true);
    try { await save(row.dataset.user,{[input.dataset.access]:input.checked});notify('Acesso atualizado'); }
    catch(error) { notify(error.message); }
    finally { await refresh(); }
  }));
}
