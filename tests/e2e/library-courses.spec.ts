import { test, expect } from '@playwright/test';
import { initialState } from '../../src/state/storage';
import { courses } from '../../src/content';

test('library exposes every course while preserving profile and paused progress',async({page})=>{
 await page.setViewportSize({width:320,height:568});
 const s=initialState();s.onboarding.completed=true;s.dog.estimatedMonths=48;
 s.progress.selectedCourse='adult';s.progress.current={id:'adult-mat',step:2};s.progress.completed=['routine'];
 await page.addInitScript(s=>{if(!localStorage.getItem('asta.local.v1'))localStorage.setItem('asta.local.v1',JSON.stringify(s));},s);
 await page.goto('/library');
 for(const course of courses)await expect(page.getByRole('button',{name:course.title,exact:true})).toHaveCount(1);
 await page.getByRole('button',{name:'Se alle forløb',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Forløb',exact:true})).toBeInViewport();
 await page.screenshot({path:'reviews/library-courses-320.png'});
 await page.getByRole('button',{name:'En god start i et nyt hjem',exact:true}).click();
 await expect(page).toHaveURL(/journey/);
 await expect(page.getByRole('button',{name:'Skift forløb: En god start i et nyt hjem',exact:true})).toBeVisible();
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('asta.local.v1')!));
 expect(saved.progress.selectedCourse).toBe('new-home');
 expect(saved.progress.current).toEqual(s.progress.current);
 expect(saved.progress.completed).toEqual(s.progress.completed);
 expect(saved.dog).toEqual(s.dog);
 await page.goto('/library?query=umuligtsøgeord');
 await expect(page.getByRole('heading',{name:'Ingen resultater',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Forløb',exact:true})).toHaveCount(0);
});
