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

test('authenticated onboarding, business switching and customer creation',async({page,request})=>{
 // Only on the disposable CI database. No external email or live credentials.
 const pg=await import('pg');
 const url=process.env.DATABASE_URL;
 if(!url||new URL(url).hostname!=='127.0.0.1'||new URL(url).pathname!=='/ledgerflow_test')throw Error('Local disposable database required');
 const email='browser-onboarding@example.invalid',password='LocalTestPassword123!';
 const signup=await request.post('/api/auth/sign-up/email',{data:{name:'Workspace Test',email,password},headers:{origin:'http://127.0.0.1:3000'}});
 expect(signup.ok()).toBeTruthy();
 const db=new pg.Client({connectionString:url});await db.connect();
 try{await db.query('update "user" set "emailVerified"=true where email=$1',[email])}finally{await db.end()}
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/auth');
 await page.getByPlaceholder('you@company.com').fill(email);
 await page.getByPlaceholder('Your password',{exact:true}).fill(password);
 await page.getByRole('button',{name:'Sign in',exact:true}).last().click();
 await expect(page).toHaveURL(/\/workspace/);
 await expect(page.locator('.workspace-nav').getByRole('link',{name:'Create your first business'})).toBeVisible();
 await expect(page.locator('.workspace-nav').getByText('No business yet')).toHaveCount(0);
 await page.locator('.workspace-nav').getByRole('link',{name:'Create your first business'}).click();
 await page.getByLabel('Business name').fill('Test Studio');
 await page.getByLabel('Country',{exact:true}).selectOption('Nigeria');
 await page.getByLabel('Default currency').selectOption('NGN');
 await page.getByRole('button',{name:'Create business',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Test Studio',exact:true})).toBeVisible();
 await expect(page.locator('.workspace-business-current')).toContainText('Test Studio');
 const first=new URL(page.url()).searchParams.get('business');
 await page.locator('.workspace-nav').getByRole('link',{name:'Customers',exact:true}).click();
 await page.getByLabel('Customer name').fill('Test Customer');
 await page.getByRole('button',{name:'Save customer'}).click();
 await expect(page.getByText('Test Customer',{exact:true})).toBeVisible();
 await page.locator('.workspace-nav').getByRole('link',{name:'Manage businesses'}).click();
 await page.getByRole('link',{name:'Add business',exact:true}).click();
 await page.getByLabel('Business name').fill('Second Studio');
 await page.getByLabel('Country',{exact:true}).selectOption('United Kingdom');
 await page.getByLabel('Default currency').selectOption('GBP');
 await page.getByRole('button',{name:'Create business',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Second Studio',exact:true})).toBeVisible();
 await expect(page.getByLabel('Switch business')).toBeVisible();
 await page.getByLabel('Switch business').selectOption(first!);
 await expect(page.getByRole('heading',{name:'Test Studio',exact:true})).toBeVisible();
});
