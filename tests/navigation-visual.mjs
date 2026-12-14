import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
try {
  for (const {units,reception12} of [{units:['MANGABEIRAS','GRUTA'],reception12:true},{units:['GRUTA'],reception12:true},{units:['MANGABEIRAS'],reception12:true},{units:['MANGABEIRAS'],reception12:false}]) for (const width of [390,1440]) {
    const page=await browser.newPage({viewport:{width,height:850}});
    await page.route('**/*',async route=>{
      const url=new URL(route.request().url());
      if(url.pathname.startsWith('/api/')){
        if(url.pathname==='/api/auth/me')return route.fulfill({json:{user:{id:'1',name:'Teste',username:'teste',role:'VIEWER',units,reception12,helpSeen:true},instanceId:'test'}});
        if(url.pathname==='/api/assignments')return route.fulfill({json:{rows:[]}});
        return route.fulfill({json:{rows:[],instanceId:'test'}});
      }
      try{const file=path.resolve('src/public',url.pathname==='/'?'index.html':'.'+url.pathname);const body=await readFile(file);return route.fulfill({body,contentType:({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'})[path.extname(file)]||'application/octet-stream'})}catch{return route.fulfill({status:404})}
    });
    await page.goto('http://mock.local/');await page.locator('#workspace:not([hidden])').waitFor();
    assert.equal(await page.locator('[data-unit]').count(),units.length);
    assert.equal(await page.locator('.area-switch').isVisible(),false);
    if(units.includes('MANGABEIRAS') && reception12){
      if(units[0]!=='MANGABEIRAS')await page.locator('[data-unit="MANGABEIRAS"]').click();
      assert.equal(await page.getByRole('button',{name:'Recepção 1/2, 3º piso'}).isVisible(),true);
      await page.getByRole('button',{name:'Recepção 1/2, 3º piso'}).click();
      assert.equal(await page.locator('.area-switch').isVisible(),true);
      assert.equal(await page.locator('[data-area="SERVICES"]').isVisible(),true);
      await page.locator('#helpButton').click();
      assert.equal(await page.locator('.tour-panel').isVisible(),true);
      await page.locator('.tour-highlight').waitFor({state:'visible'});
      assert.equal(await page.locator('.tour-highlight').isVisible(),true);
      assert.match(await page.locator('.tour-shade').evaluate(el=>getComputedStyle(el).clipPath),/evenodd/);
      const total=Number((await page.locator('.tour-count').textContent()).match(/DE (\d+)/)[1]);
      for(let i=1;i<total;i++)await page.locator('.tour-next').click();
      assert.match(await page.locator('.tour-panel h2').textContent(),/tema/i);
      await page.locator('.tour-next').click();
      assert.equal(await page.locator('.tour-panel').isVisible(),false);
    }
    if(units.includes('MANGABEIRAS') && !reception12){
      assert.equal(await page.getByRole('button',{name:'Recepção 1/2, 3º piso'}).count(),0);
      assert.equal(await page.locator('.unit-empty').isVisible(),true);
    }
    if(units.includes('GRUTA')){
      await page.locator('[data-unit="GRUTA"]').click();
      assert.equal(await page.locator('.area-switch').isVisible(),false);
      assert.equal(await page.locator('.unit-empty').isVisible(),true);
      assert.equal(await page.getByRole('button',{name:'Recepção 1/2, 3º piso'}).count(),0);
    }
    await page.close();
  }
  const page=await browser.newPage({viewport:{width:390,height:844}});
  let writeRequests=0;
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.pathname==='/api/assignments'&&route.request().method()==='GET'){const weekday=Number(url.searchParams.get('weekday'));return route.fulfill({json:{rows:Array.from({length:44},(_,i)=>({id:`${weekday}-${i}`,room:Math.floor(i/2)+1,weekday,shift:i%2?'TARDE':'MANHA',status:'LIVRE',version:1}))}})}
    if(url.pathname.startsWith('/api/assignments')&&route.request().method()!=='GET'){writeRequests++;return route.fulfill({json:{}})}
    if(url.pathname==='/api/auth/me')return route.fulfill({json:{user:{id:'admin',name:'Admin',username:'admin',role:'ADMIN',units:['MANGABEIRAS','GRUTA'],reception12:true,helpSeen:true},instanceId:'test'}});
    if(url.pathname==='/api/users')return route.fulfill({json:{rows:[{id:'rafaela',name:'Rafaela',username:'rafaela',role:'EDITOR',active:true,accessMangabeiras:true,accessGruta:false,accessReception12:true},{id:'waleska',name:'Waleska',username:'waleska',role:'EDITOR',active:true,accessMangabeiras:true,accessGruta:true,accessReception12:true}]}});
    if(url.pathname.startsWith('/api/'))return route.fulfill({json:{rows:[],instanceId:'test'}});
    try{const file=path.resolve('src/public',url.pathname==='/'?'index.html':'.'+url.pathname);const body=await readFile(file);return route.fulfill({body,contentType:({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'})[path.extname(file)]||'application/octet-stream'})}catch{return route.fulfill({status:404})}
  });
  await page.goto('http://mock.local/');await page.locator('#adminPage:not([hidden])').waitFor();
  assert.deepEqual(await page.locator('#newRole option').allTextContents(),['Administrador','Editor','Visualizador']);
  assert.equal(await page.locator('#newRole').inputValue(),'VIEWER');
  assert.deepEqual(await page.locator('.unit-permissions .access-unit span').allTextContents(),['Gruta','Mangabeiras']);
  await page.getByRole('button',{name:'Ver mapa'}).click();
  await page.getByRole('button',{name:'Recepção 1/2, 3º piso'}).click();
  assert.ok(await page.locator('#mobileSchedule [data-clear-row]:visible').count()>0);
  assert.equal(await page.locator('#helpButton').isVisible(),true);
  await page.locator('#helpButton').click();
  assert.equal(await page.locator('.tour-panel').isVisible(),true);
  await page.locator('.tour-close').click();
  await page.getByRole('button',{name:'Administração',exact:true}).click();
  await page.locator('[data-user="rafaela"] .user-expand').click();
  assert.deepEqual(await page.locator('[data-user="rafaela"] [data-role] option').allTextContents(),['Administrador','Editor','Visualizador']);
  assert.deepEqual(await page.locator('[data-user="rafaela"] .access-unit span').allTextContents(),['Gruta','Mangabeiras']);
  await page.locator('[data-user="waleska"] .user-expand').click();
  await page.locator('[data-user="rafaela"] [data-expand="rafaela:mangabeiras"]').waitFor();
  assert.equal(await page.locator('[data-user="rafaela"] [data-access="accessReception12"]').isVisible(),false);
  await page.locator('[data-user="rafaela"] [data-expand="rafaela:mangabeiras"]').click();
  assert.equal(await page.locator('[data-user="rafaela"] [data-access="accessReception12"]').isVisible(),true);
  assert.match(await page.locator('[data-user="rafaela"] .access-area').textContent(),/Recepção 1\/2 · 3º piso/);
  await page.locator('[data-user="rafaela"] [data-expand="rafaela:mangabeiras"]').click();
  assert.equal(await page.locator('[data-user="rafaela"] [data-access="accessReception12"]').isVisible(),false);
  await page.locator('[data-expand="new:mangabeiras"]').click();
  assert.equal(await page.locator('#newReception12').isVisible(),true);
  assert.match(await page.locator('#newReception12').locator('..').textContent(),/3º piso/);
  await page.locator('[data-expand="new:gruta"]').click();
  assert.equal(await page.locator('.unit-permissions .access-empty').isVisible(),true);
  assert.equal(await page.locator('[data-user="rafaela"] [data-access="accessGruta"]').isChecked(),false);
  assert.equal(await page.locator('[data-user="waleska"] [data-access="accessGruta"]').isChecked(),true);
  assert.equal(await page.locator('[data-user="waleska"] [data-access="accessReception12"]').isChecked(),true);
  await page.locator('.users-search input').fill('rafa');
  assert.equal(await page.locator('[data-user="rafaela"]').isVisible(),true);
  assert.equal(await page.locator('[data-user="waleska"]').isVisible(),false);
  await page.locator('.users-search input').fill('');
  await page.getByRole('button',{name:'Testar permissões'}).click();
  await page.locator('.preview-form select[name="role"]').selectOption('EDITOR');
  await page.locator('.preview-form button[type="submit"]').click();
  assert.equal(await page.locator('.preview-banner').isVisible(),true);
  assert.equal(await page.locator('[data-unit="GRUTA"]').count(),0);
  await page.getByRole('button',{name:'Recepção 1/2, 3º piso'}).click();
  assert.equal(await page.locator('[data-clear-row]:visible').count(),0);
  await page.locator('#helpButton').click();
  while(!/Veja os detalhes/.test(await page.locator('.tour-panel h2').textContent()))await page.locator('.tour-next').click();
  assert.equal(await page.locator('#cellDialog').evaluate(dialog=>dialog.open),true);
  assert.equal(await page.locator('.tour-panel').isVisible(),true);
  await page.locator('.tour-close').click();
  assert.equal(await page.locator('#cellDialog').evaluate(dialog=>dialog.open),false);
  await page.locator('#mobileSchedule [data-cell]').first().click();
  const mobileSave=await page.locator('#cellForm button[type="submit"]').boundingBox();
  assert.ok(mobileSave && mobileSave.y>=0 && mobileSave.y+mobileSave.height<=844,'Ações devem permanecer visíveis no celular');
  await page.locator('#fieldProfessional').fill('Teste');
  await page.locator('#cellForm button[type="submit"]').click();
  assert.equal(writeRequests,0);
  assert.match(await page.locator('#toast').textContent(),/nenhuma alteração é salva/i);
  await page.locator('#cellDialog [data-close="cellDialog"]').click();
  await page.locator('.preview-banner button').click();
  assert.equal(await page.locator('#adminPage').isVisible(),true);
  assert.equal(await page.locator('.preview-banner').isVisible(),false);
  await page.setViewportSize({width:1366,height:620});
  await page.getByRole('button',{name:'Testar permissões'}).click();
  await page.locator('.preview-form select[name="role"]').selectOption('EDITOR');
  await page.locator('.preview-form button[type="submit"]').click();
  await page.getByRole('button',{name:'Recepção 1/2, 3º piso'}).click();
  await page.locator('#scheduleBody [data-cell]').first().click();
  const desktopLayout=await page.locator('#cellDialog').evaluate(el=>({scroll:el.scrollHeight,client:el.clientHeight}));
  assert.ok(desktopLayout.scroll<=desktopLayout.client+1,'Formulário deve caber em tela baixa de computador');
  await page.locator('#cellDialog [data-close="cellDialog"]').click();
  await page.locator('.preview-banner button').click();
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('button',{name:'Testar permissões'}).click();
  await page.locator('.preview-form select[name="role"]').selectOption('VIEWER');
  await page.locator('.preview-form input[name="mangabeiras"]').uncheck();
  await page.locator('.preview-form input[name="gruta"]').check();
  await page.locator('.preview-form button[type="submit"]').click();
  assert.equal(await page.locator('[data-unit="MANGABEIRAS"]').count(),0);
  assert.equal(await page.locator('[data-unit="GRUTA"]').isVisible(),true);
  await page.locator('.preview-banner button').click();
  assert.equal(await page.locator('#adminPage').isVisible(),true);
  if(process.env.MAPA_SCREENSHOT)await page.screenshot({path:process.env.MAPA_SCREENSHOT,fullPage:true});
  await page.close();
  console.log('Navegação e permissões verificadas em desktop e celular.');
} finally { await browser.close(); }
