import { test, expect } from '@playwright/test';
import { initialState } from '../../src/state/storage';

test('startup read failure preserves saved data and retry restores the paused exercise', async ({page}) => {
  await page.setViewportSize({width:320,height:568});
  const state=initialState(); state.onboarding.completed=true; state.dog.name='Luna';
  state.progress.current={id:'name',step:2}; state.progress.completed=['routine'];
  await page.addInitScript(s=>{
    localStorage.setItem('asta.local.v1',JSON.stringify(s));
    const original=Storage.prototype.getItem;
    Storage.prototype.getItem=function(key){
      if(key==='asta.local.v1') {
        Storage.prototype.getItem=original;
        throw new DOMException('Test read unavailable','SecurityError');
      }
      return original.call(this,key);
    };
  },state);
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Vi kunne ikke åbne dine data',exact:true})).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('Dine gemte data kunne ikke åbnes');
  const retry=page.getByRole('button',{name:'Prøv igen',exact:true});
  await expect(retry).toBeInViewport({ratio:1});
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('asta.local.v1')!))).toEqual(state);
  await page.screenshot({path:'reviews/storage-recovery-320.png'});
  await retry.click();
  await page.getByRole('button',{name:'Genoptag øvelsen',exact:true}).click();
  await expect(page.getByText('Trin 3 af 4',{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('asta.local.v1')!).progress.completed)).toEqual(['routine']);
});

test('unreadable saved data stays intact through repeated retry', async ({page}) => {
  const raw='{"version":999,"preserve":"original data"}';
  await page.addInitScript(raw=>localStorage.setItem('asta.local.v1',raw),raw);
  await page.goto('/');
  for(let attempt=0;attempt<2;attempt++) {
    await expect(page.getByRole('alert')).toContainText('Dine gemte data kunne ikke åbnes');
    await page.getByRole('button',{name:'Prøv igen',exact:true}).click();
  }
  await expect(page.getByRole('alert')).toContainText('Dine gemte data kunne ikke åbnes');
  expect(await page.evaluate(()=>localStorage.getItem('asta.local.v1'))).toBe(raw);
  await expect(page.getByRole('button',{name:'Kom i gang',exact:true})).toHaveCount(0);
});
