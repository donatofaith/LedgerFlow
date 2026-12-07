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
 test.setTimeout(120000);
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
 await page.locator('select[name=country]').selectOption('Nigeria');
 await page.locator('select[name=currency]').selectOption('NGN');
 await page.getByRole('button',{name:'Create business',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Test Studio',exact:true})).toBeVisible();
 await expect(page.locator('.workspace-business-current')).toContainText('Test Studio');
 const first=new URL(page.url()).searchParams.get('business');
 await page.locator('.workspace-nav').getByRole('link',{name:'Customers',exact:true}).click();
 await page.getByLabel('Customer name').fill('Test Customer');
 await page.getByRole('button',{name:'Save customer'}).click();
 await expect(page.getByText('Test Customer',{exact:true})).toBeVisible();

 await page.locator('.workspace-nav').getByRole('link',{name:'Invoices & payments',exact:true}).click();
 await page.locator('select[name=customer]').selectOption({label:'Test Customer'});
 await page.getByLabel('Description',{exact:true}).fill('Design services');
 await page.getByLabel('Unit price',{exact:true}).fill('1000');
 await page.getByRole('button',{name:'Save draft',exact:true}).click();
 await expect(page.getByRole('button',{name:'Issue invoice',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Issue invoice',exact:true}).click();
 await expect(page.getByRole('link',{name:'Download PDF',exact:true})).toBeVisible();
 const invoicePdf=await page.request.get((await page.getByRole('link',{name:'Download PDF',exact:true}).getAttribute('href'))!);
 expect(invoicePdf.status()).toBe(200);
 expect(invoicePdf.headers()['content-type']).toContain('application/pdf');
 await page.locator('input[name=amount]').fill('400');
 await page.locator('select[name=method]').selectOption('cash');
 await page.getByRole('button',{name:'Record payment',exact:true}).click();
 await expect(page.getByRole('link',{name:'View receipt'})).toBeVisible();
 await page.getByRole('link',{name:'View receipt'}).click();
 await expect(page.getByText('PAYMENT RECEIPT',{exact:true})).toBeVisible();
 const receiptPdf=await page.request.get((await page.getByRole('link',{name:'Download PDF',exact:true}).getAttribute('href'))!);
 expect(receiptPdf.status()).toBe(200);
 expect(receiptPdf.headers()['content-type']).toContain('application/pdf');
 await page.locator('.workspace-nav').getByRole('link',{name:'Employees',exact:true}).click();
 await page.getByRole('link',{name:'Add employee',exact:true}).click();
 await page.getByLabel('Full name',{exact:true}).fill('Test Employee');
 await page.getByLabel('Staff ID',{exact:true}).fill('EMP-TEST-1');
 await page.getByLabel('Basic salary',{exact:true}).fill('5000');
 await page.getByRole('button',{name:'Save employee',exact:true}).click();
 await page.locator('.workspace-nav').getByRole('link',{name:'Payroll',exact:true}).click();
 await page.getByRole('link',{name:'New payslip',exact:true}).click();
 await page.getByRole('button',{name:'Save draft',exact:true}).click();
 await expect(page.getByRole('button',{name:'Issue payslip',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Issue payslip',exact:true}).click();
 await expect(page.getByRole('link',{name:'Download PDF',exact:true})).toBeVisible();
 const payslipPdf=await page.request.get((await page.getByRole('link',{name:'Download PDF',exact:true}).getAttribute('href'))!);
 expect(payslipPdf.status()).toBe(200);
 expect(payslipPdf.headers()['content-type']).toContain('application/pdf');
 await page.locator('.workspace-nav').getByRole('link',{name:'Manage businesses'}).click();
 await page.getByRole('link',{name:'Add business',exact:true}).click();
 await page.getByLabel('Business name').fill('Second Studio');
 await page.locator('select[name=country]').selectOption('United Kingdom');
 await page.locator('select[name=currency]').selectOption('GBP');
 await page.getByRole('button',{name:'Create business',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Second Studio',exact:true})).toBeVisible();
 await expect(page.getByLabel('Switch business')).toBeVisible();
 await page.getByLabel('Switch business').selectOption(first!);
 await expect(page.getByRole('heading',{name:'Test Studio',exact:true})).toBeVisible();
});

for(const width of [390,1440]){test('landing pricing and responsive layout '+width,async({page})=>{await page.setViewportSize({width,height:900});await page.goto('/');await expect(page.getByRole('heading',{name:/Good work deserves/})).toBeVisible();await expect(page.locator('#how-it-works')).toBeVisible();await page.getByRole('button',{name:'Yearly',exact:true}).click();await expect(page.locator('#pricing')).toContainText('$60');await page.getByRole('button',{name:'Monthly',exact:true}).click();await expect(page.locator('#pricing')).toContainText('$5');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy()})}

test('pricing currency selector converts from USD',async({page})=>{await page.route('**/api/pricing',route=>route.fulfill({json:{available:true,professional:700000,business:2100000,professionalYear:8400000,businessYear:25200000,updated:Math.floor(Date.now()/1000)}}));await page.goto('/');await page.getByRole('button',{name:'NGN',exact:true}).click();await expect(page.locator('#pricing')).toContainText('7,000');await page.getByRole('button',{name:'Yearly',exact:true}).click();await expect(page.locator('#pricing')).toContainText('84,000');await page.getByRole('button',{name:'USDT',exact:true}).click();await expect(page.locator('#pricing')).toContainText('60 USDT');await page.getByRole('button',{name:'USD',exact:true}).click();await expect(page.locator('#pricing')).toContainText('$60')});
