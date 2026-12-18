import { test, expect } from '@playwright/test';
import { initialState } from '../../src/state/storage';
test('course shortcut moves keyboard navigation to the course list',async({page})=>{
 const s=initialState(); s.onboarding.completed=true; s.dog.estimatedMonths=48;
 await page.addInitScript(s=>localStorage.setItem('asta.local.v1',JSON.stringify(s)),s);
 await page.goto('/library');
 const jump=page.getByRole('button',{name:'Se alle forløb',exact:true});
 await jump.focus(); await page.keyboard.press('Enter');
 await expect(page.getByRole('heading',{name:'Forløb',exact:true})).toBeFocused();
 await page.keyboard.press('Tab');
 const first=page.getByRole('button',{name:'Hverdagen med en voksen hund',exact:true});
 await expect(first).toBeFocused();
 await page.keyboard.press('Enter');
 await expect(page).toHaveURL(/journey/);
});
