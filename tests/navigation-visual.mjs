import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
try {
  for (const units of [['MANGABEIRAS','GRUTA'],['GRUTA'],['MANGABEIRAS']]) for (const width of [390,1440]) {
    const page=await browser.newPage({viewport:{width,height:850}});
    await page.route('**/*',async route=>{
      const url=new URL(route.request().url());
      if(url.pathname.startsWith('/api/')){
        if(url.pathname==='/api/auth/me')return route.fulfill({json:{user:{id:'1',name:'Teste',username:'teste',role:'VIEWER',units,helpSeen:true},instanceId:'test'}});
        if(url.pathname==='/api/assignments')return route.fulfill({json:{rows:[]}});
        return route.fulfill({json:{rows:[],instanceId:'test'}});
      }
      try{const file=path.resolve('src/public',url.pathname==='/'?'index.html':'.'+url.pathname);const body=await readFile(file);return route.fulfill({body,contentType:({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'})[path.extname(file)]||'application/octet-stream'})}catch{return route.fulfill({status:404})}
    });
    await page.goto('http://mock.local/');await page.locator('#workspace:not([hidden])').waitFor();
    assert.equal(await page.locator('[data-unit]').count(),units.length);
    assert.equal(await page.locator('.area-switch').isVisible(),false);
    if(units.includes('MANGABEIRAS')){
      if(units[0]!=='MANGABEIRAS')await page.locator('[data-unit="MANGABEIRAS"]').click();
      assert.equal(await page.getByRole('button',{name:'Recepção 1/2'}).isVisible(),true);
      await page.getByRole('button',{name:'Recepção 1/2'}).click();
      assert.equal(await page.locator('.area-switch').isVisible(),true);
      assert.equal(await page.locator('[data-area="SERVICES"]').isVisible(),true);
    }
    if(units.includes('GRUTA')){
      await page.locator('[data-unit="GRUTA"]').click();
      assert.equal(await page.locator('.area-switch').isVisible(),false);
      assert.equal(await page.locator('.unit-empty').isVisible(),true);
      assert.equal(await page.getByRole('button',{name:'Recepção 1/2'}).count(),0);
    }
    await page.close();
  }
  console.log('Navegação e acesso por unidade verificados em desktop e celular.');
} finally { await browser.close(); }
