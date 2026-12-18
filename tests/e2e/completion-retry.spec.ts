import { test, expect } from '@playwright/test';
import { initialState } from '../../src/state/storage';

test.use({timezoneId:'Europe/Copenhagen'});

test('failed completion keeps the last step and retry saves exactly once', async ({page})=>{
 await page.setViewportSize({width:320,height:568});
 const s=initialState(); s.onboarding.completed=true; s.progress.current={id:'name',step:3};
 await page.addInitScript(s=>{if(!localStorage.getItem('asta.local.v1'))localStorage.setItem('asta.local.v1',JSON.stringify(s));},s);
 await page.goto('/content/name');
 await page.evaluate(()=>{
  const original=Storage.prototype.setItem;
  Storage.prototype.setItem=function(key,value){Storage.prototype.setItem=original;throw new DOMException('test full','QuotaExceededError');};
 });
 await page.getByRole('button',{name:'Afslut',exact:true}).click();
 await expect(page.getByRole('alert')).toContainText('Afslutningen blev ikke gemt. Jeres sidste trin er bevaret.');
 await expect(page.getByText('Trin 4 af 4',{exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:/Godt klaret/})).toHaveCount(0);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('asta.local.v1')!))).toEqual(s);
 await page.screenshot({path:'reviews/completion-retry-320.png'});
 await page.getByRole('button',{name:'Afslut',exact:true}).click();
 await expect(page.getByRole('heading',{name:/Godt klaret/})).toBeVisible();
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('asta.local.v1')!));
 expect(saved.progress.current).toBeNull(); expect(saved.progress.completed).toEqual(['name']);
 expect(saved.activity).toHaveLength(1);
});

test('repeating the whole exercise counts once per local day and preserves course progress',async({page})=>{
 await page.clock.install({time:new Date('2026-09-16T10:00:00Z')});
 const s=initialState(); s.onboarding.completed=true; s.progress.selectedCourse='puppy';
 await page.addInitScript(s=>{if(!localStorage.getItem('asta.local.v1'))localStorage.setItem('asta.local.v1',JSON.stringify(s));},s);
 for(let run=0;run<3;run++){
  if(run===2)await page.clock.fastForward(24*60*60*1000);
  await page.goto('/content/name');
  await page.getByRole('button',{name:run?'Gentag øvelsen':'Start øvelsen',exact:true}).click();
  for(let step=0;step<3;step++)await page.getByRole('button',{name:'Næste trin',exact:true}).click();
  await page.getByRole('button',{name:'Afslut',exact:true}).click();
  await expect(page.getByRole('heading',{name:/Godt klaret/})).toBeVisible();
  if(run>0) await expect(page.getByText(run===1?'Allerede talt med i dag. Kursusprocenten er uændret.':'Talt med i dagens aktivitet. Kursusprocenten er uændret.',{exact:true})).toBeVisible();
  if(run===1)await page.screenshot({path:'reviews/repeat-note-390.png'});
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('asta.local.v1')!));
  expect(saved.progress.completed).toEqual(['name']);
  expect(saved.activity.map((e:any)=>e.localDate)).toEqual(run===2?['2026-09-16','2026-09-17']:['2026-09-16']);
  await page.goto('/journey');
  await expect(page.getByText('17% gennemført',{exact:true})).toBeVisible();
  await expect(page.getByText('Dagens aktiviteter 1/3',{exact:true})).toBeVisible();
 }
});
