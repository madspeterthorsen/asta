import { test, expect } from '@playwright/test';

test('waiting owner can finish onboarding with unknown details and open preparation', async ({page}) => {
  await page.setViewportSize({width:320,height:568});
  const next=()=>page.getByRole('button',{name:'Fortsæt',exact:true}).click();
  await page.goto('/');
  await page.getByRole('button',{name:'Kom i gang',exact:true}).click();
  await page.getByRole('radio',{name:'Nej, det er mig',exact:true}).click();
  await next();
  await page.getByRole('button',{name:'Har ikke valgt navn endnu',exact:true}).click();
  await next();
  await next(); // unknown background
  await page.getByRole('radio',{name:'Ukendt / endnu ikke født',exact:true}).click();
  await next();
  await next(); // stage explanation
  await page.getByRole('radio',{name:'Nej, jeg venter stadig',exact:true}).click();
  await page.reload();
  await expect(page.getByRole('radio',{name:'Nej, jeg venter stadig',exact:true})).toBeChecked();
  await next();
  await next(); // relationship
  await next(); // unknown sex
  await page.getByRole('button',{name:'Ukendt race',exact:true}).click();
  await next();
  await next(); // short sessions
  await next(); // no household selections
  await next(); // wellbeing
  await page.getByRole('radio',{name:'Nej tak',exact:true}).click();
  await next();
  await next(); // no marketing opt in
  await expect(page.getByText('Vi begynder med forberedelserne, før din hund kommer hjem.',{exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'En god start i et nyt hjem',exact:true})).toBeVisible();
  await expect(page.getByText('Alder ukendt · Race ukendt',{exact:true})).toBeVisible();
  await page.screenshot({path:'reviews/waiting-owner-plan-320.png'});
  await page.getByRole('button',{name:'Se medlemskab',exact:true}).click();
  await page.getByRole('button',{name:'Prøv demoen',exact:true}).click();
  await page.reload();
  await page.getByRole('button',{name:'Åbn næste lektion',exact:true}).click();
  await expect(page).toHaveURL(/content\/prepare/);
  await expect(page.getByRole('button',{name:'Markér som læst',exact:true})).toBeVisible();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('asta.local.v1')!));
  expect(saved.dog).toMatchObject({name:'',birthDate:'',estimatedMonths:null,alreadyHome:false,expectedArrivalDate:'',breed:'Ukendt',household:[]});
  expect(saved.progress.selectedCourse).toBe('new-home');
  expect(saved.preferences).toMatchObject({reminders:false,marketing:false});
  expect(saved.onboarding.completed).toBe(true);
});
