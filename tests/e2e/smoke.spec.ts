import { expect, test } from "@playwright/test";

const routes=["/","/projects","/about","/resume","/uses","/blog","/projects/knowmessenger","/projects/token-holder","/projects/mass-lead-connect","/projects/yachttransport-ai","/projects/beat-the-odds","/projects/clawnoly","/projects/tml-cli","/projects/milestorm","/projects/home-team-education","/projects/mecca-gateway","/projects/blah3","/projects/mergereel","/projects/git-tracker","/projects/bto-arcade","/projects/bto-media-kit","/projects/ai-voice-receptionist"];
const privateContact=/(?:mailto:|tel:|[\w.+-]+@[\w.-]+\.[a-z]{2,}|737[\s().-]*346[\s.-]*4569)/i;
const retiredClaim=/Anthony Franzese|Kubernetes|Terraform|\bGo\b|C\+\+|\d+[mh] ago|\[ STREAMING \]|pace most teams|under 100 users|50\s?%\s*(reduction|less)|30\s?%\s*(increase|more)|ACQUIRING SIGNAL|SPECIMEN|trusted by/i;

test("claim and contact guards reject their negative controls",()=>{
  expect(privateContact.test("mailto:person@example.com")).toBe(true);
  expect(privateContact.test("(737) 346-4569")).toBe(true);
  expect(retiredClaim.test("50% reduction")).toBe(true);
  expect(retiredClaim.test("10m ago")).toBe(true);
  expect(retiredClaim.test("LOADING SPECIMEN WALL")).toBe(true);
  expect(retiredClaim.test("Repository activity: 1,400+ commits")).toBe(false);
  expect(privateContact.test("Mali Franzese / TypeScript")).toBe(false);
  expect(retiredClaim.test("B.S. in progress, expected Dec 2026")).toBe(false);
});

test("all public pages render with canonical metadata and no private contact or retired claims",async({page})=>{
  for(const path of routes){
    const response=await page.goto(path);
    expect(response?.status(),path).toBe(200);
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.getByRole('heading',{level:1})).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href',`https://anomali007.com${path==="/"?"":path}`);
    const html=await response!.text();
    expect(html,path).not.toMatch(privateContact);
    expect(await page.locator('body').innerText(),path).not.toMatch(retiredClaim);
    expect(await page.locator('body').innerText(),path).not.toContain('\u2014');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path).toBe(true);
  }
});

test("first screen identifies Mali, roles, resume, and contact",async({page})=>{
  await page.goto('/');
  await expect(page.getByRole('heading',{level:1})).toHaveText('Mali Franzese.');
  const intro=page.locator('.intro');
  await expect(intro.getByRole('link',{name:"Let's talk on LinkedIn"})).toBeInViewport();
  await expect(intro.getByRole('link',{name:'Resume',exact:true})).toBeInViewport();
  await expect(intro.getByText('Open to SF & remote roles')).toBeInViewport();
  expect(await page.locator('#selected-work').evaluate(e=>e.getBoundingClientRect().top)).toBeLessThan(page.viewportSize()!.height);
});

test("navigation, filters, and source details are usable",async({page})=>{
  await page.goto('/');
  if(page.viewportSize()!.width<700){
    await page.getByRole('button',{name:'Open menu'}).click();
    await expect(page.getByRole('button',{name:'Close menu'})).toHaveAttribute('aria-expanded','true');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button',{name:'Open menu'})).toBeFocused();
    await page.getByRole('button',{name:'Open menu'}).click();
    await page.getByRole('navigation',{name:'Mobile navigation'}).getByRole('link',{name:'Work',exact:true}).click();
  }else{await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Work',exact:true}).click();}
  await expect(page).toHaveURL(/\/projects$/);
  await page.getByRole('navigation',{name:'Filter projects'}).getByRole('link',{name:'Client work',exact:true}).click();
  await expect(page.locator('.directory-row')).toHaveCount(3);
  await page.goto('/projects/knowmessenger');
  await page.locator('summary').click();
  await expect(page.getByText('src/lib/account/stores.ts',{exact:true})).toBeVisible();
});

test("education is pending and the resume is downloadable",async({page,request})=>{
  await page.goto('/resume');
  await expect(page.locator('main')).toContainText('in progress, expected Dec 2026');
  await expect(page.getByRole('link',{name:'Download PDF'})).toHaveAttribute('href','/Mali-Franzese-Resume.pdf');
  await expect(page.locator('main')).not.toContainText(/B\.S\.[^.]*\b(conferred|graduated|completed)\b/i);
  const response=await request.get('/Mali-Franzese-Resume.pdf');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/pdf');
  expect((await response.body()).subarray(0,4).toString()).toBe('%PDF');
});

test("primary images load without browser exceptions",async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  for(const image of await page.locator('main img').all()){
    await image.scrollIntoViewIfNeeded();
    await expect.poll(()=>image.evaluate((e:HTMLImageElement)=>e.complete&&e.naturalWidth>0)).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("primary content remains visible without JavaScript",async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  await page.goto(process.env.BASE_URL||'http://localhost:3001');
  await expect(page.getByRole('heading',{name:'KnowMessenger',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Mali Franzese.',exact:true})).toBeVisible();
  await context.close();
  const mobile=await browser.newContext({javaScriptEnabled:false,viewport:{width:400,height:860}});
  const mobilePage=await mobile.newPage();
  await mobilePage.goto(process.env.BASE_URL||'http://localhost:3001');
  for(const name of ['Work','About','Resume']){
    await expect(mobilePage.locator('header').getByRole('link',{name,exact:true})).toBeVisible();
  }
  await mobile.close();
});

test("unknown projects are real 404s",async({page})=>{
 const response=await page.goto('/projects/does-not-exist');
 expect(response?.status()).toBe(404);
 await expect(page.getByRole('heading',{name:'Page not found.'})).toBeVisible();
});

test("retired essays forward to their relevant current pages",async({page})=>{
 await page.goto('/blog/token-holder-trust-fabric');
 await expect(page).toHaveURL(/\/projects\/token-holder$/);
});
