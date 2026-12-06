import {test,expect} from '@playwright/test';
test.use({baseURL:'http://127.0.0.1:3000'});
for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
 test('authentication layout and protected routes '+viewport.width,async({page,request})=>{
 await page.setViewportSize(viewport);
 await page.goto('/auth?mode=register');
 await expect(page.getByPlaceholder('Your name')).toBeVisible();
 await page.getByPlaceholder('Your name').fill('Test User');
 await page.getByPlaceholder('you@company.com').fill('test@example.invalid');
 await page.getByPlaceholder('At least 12 characters').fill('TestPassword123!');
 await page.getByRole('button',{name:'Show',exact:true}).click();
 await expect(page.locator('input[name=password]')).toHaveAttribute('type','text');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();
 await page.goto('/workspace');
 await expect(page).toHaveURL(/\/auth/);
 const denied=await request.get('/api/documents/invoice/11111111-1111-4111-8111-111111111111?business=22222222-2222-4222-8222-222222222222');
 expect(denied.status()).toBe(401);
 });
}
