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
      assert.equal(await page.getByRole('button',{name:'Recepção 1/2'}).isVisible(),true);
      await page.getByRole('button',{name:'Recepção 1/2'}).click();
      assert.equal(await page.locator('.area-switch').isVisible(),true);
      assert.equal(await page.locator('[data-area="SERVICES"]').isVisible(),true);
    }
    if(units.includes('MANGABEIRAS') && !reception12){
      assert.equal(await page.getByRole('button',{name:'Recepção 1/2'}).count(),0);
      assert.equal(await page.locator('.unit-empty').isVisible(),true);
    }
    if(units.includes('GRUTA')){
      await page.locator('[data-unit="GRUTA"]').click();
      assert.equal(await page.locator('.area-switch').isVisible(),false);
      assert.equal(await page.locator('.unit-empty').isVisible(),true);
      assert.equal(await page.getByRole('button',{name:'Recepção 1/2'}).count(),0);
    }
    await page.close();
  }
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.pathname==='/api/auth/me')return route.fulfill({json:{user:{id:'admin',name:'Admin',username:'admin',role:'ADMIN',units:['MANGABEIRAS','GRUTA'],reception12:true,helpSeen:true},instanceId:'test'}});
    if(url.pathname==='/api/users')return route.fulfill({json:{rows:[{id:'rafaela',name:'Rafaela',username:'rafaela',role:'EDITOR',active:true,accessMangabeiras:true,accessGruta:false,accessReception12:true},{id:'waleska',name:'Waleska',username:'waleska',role:'EDITOR',active:true,accessMangabeiras:true,accessGruta:true,accessReception12:true}]}});
    if(url.pathname.startsWith('/api/'))return route.fulfill({json:{rows:[],instanceId:'test'}});
    try{const file=path.resolve('src/public',url.pathname==='/'?'index.html':'.'+url.pathname);const body=await readFile(file);return route.fulfill({body,contentType:({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'})[path.extname(file)]||'application/octet-stream'})}catch{return route.fulfill({status:404})}
  });
  await page.goto('http://mock.local/');await page.locator('#adminPage:not([hidden])').waitFor();
  await page.locator('[data-user="rafaela"] [data-expand="rafaela:mangabeiras"]').waitFor();
  assert.equal(await page.locator('[data-user="rafaela"] [data-access="accessReception12"]').isVisible(),false);
  await page.locator('[data-user="rafaela"] [data-expand="rafaela:mangabeiras"]').click();
  assert.equal(await page.locator('[data-user="rafaela"] [data-access="accessReception12"]').isVisible(),true);
  await page.locator('[data-user="rafaela"] [data-expand="rafaela:mangabeiras"]').click();
  assert.equal(await page.locator('[data-user="rafaela"] [data-access="accessReception12"]').isVisible(),false);
  await page.locator('[data-expand="new:mangabeiras"]').click();
  assert.equal(await page.locator('#newReception12').isVisible(),true);
  await page.locator('[data-expand="new:gruta"]').click();
  assert.equal(await page.locator('.unit-permissions .access-empty').isVisible(),true);
  assert.equal(await page.locator('[data-user="rafaela"] [data-access="accessGruta"]').isChecked(),false);
  assert.equal(await page.locator('[data-user="waleska"] [data-access="accessGruta"]').isChecked(),true);
  assert.equal(await page.locator('[data-user="waleska"] [data-access="accessReception12"]').isChecked(),true);
  if(process.env.MAPA_SCREENSHOT)await page.screenshot({path:process.env.MAPA_SCREENSHOT,fullPage:true});
  await page.close();
  console.log('Navegação e permissões verificadas em desktop e celular.');
} finally { await browser.close(); }
