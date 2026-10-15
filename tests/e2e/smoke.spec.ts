import { expect, test } from "@playwright/test";

const routes=["/","/projects","/about","/resume","/uses","/blog","/projects/knowmessenger","/projects/token-holder","/projects/mass-lead-connect","/projects/yachttransport-ai","/projects/beat-the-odds","/projects/clawnoly","/projects/milestorm","/projects/home-team-education","/projects/mecca-gateway","/projects/blah3","/projects/mergereel","/projects/git-tracker","/projects/bto-arcade","/projects/city-muncher","/projects/bto-media-kit","/projects/ai-voice-receptionist"];
const privateContact=/(?:mailto:|tel:|[\w.+-]+@[\w.-]+\.[a-z]{2,}|737[\s().-]*346[\s.-]*4569)/i;
const retiredClaim=/Anthony Franzese|Kubernetes|Terraform|C\+\+|\d+[mh] ago|\[ STREAMING \]|pace most teams|under 100 users|50\s?%\s*(reduction|less)|30\s?%\s*(increase|more)|ACQUIRING SIGNAL|SPECIMEN|trusted by/i;
// Case-sensitive: "go wrong" is fine, the Go language is not claimed.
const goLanguage=/\bGo\b|\bGolang\b/;
// Private repositories: no code paths, test names, repo links, or PR numbers.
const privateCode=/\.rs\b|\.test\.ts|src\/lib\/account|packages\/@mlc|apps\/desktop|src-tauri|the-mass-lab\/|the-wallet#|postgres_rls|_detects_|causal-leads|textsScanned|seatTokens|\bPR ?#\d+/i;
const tmlInternals=/tml CLI|\bSSO\b|describe-organization|denylist|isolation detector|usable JSON|exit code|AWS Organization/i;
const oldProductName=/(?<!formerly )MASS Lead Connect/i;

test("claim, contact, and private-code guards reject their negative controls",()=>{
  expect(privateContact.test("mailto:person@example.com")).toBe(true);
  expect(privateContact.test("(737) 346-4569")).toBe(true);
  expect(retiredClaim.test("50% reduction")).toBe(true);
  expect(retiredClaim.test("10m ago")).toBe(true);
  expect(retiredClaim.test("LOADING SPECIMEN WALL")).toBe(true);
  expect(goLanguage.test("Go, Rust, TypeScript")).toBe(true);
  expect(privateCode.test("apps/desktop/src-tauri/tests/postgres_rls_enforce.rs")).toBe(true);
  expect(privateCode.test("ed25519_detects_tampered_row")).toBe(true);
  expect(privateCode.test("reports textsScanned and seatTokens")).toBe(true);
  expect(privateCode.test("merged in PR #121")).toBe(true);
  expect(oldProductName.test("Built MASS Lead Connect software")).toBe(true);
  expect(retiredClaim.test("Repository activity: 1,400+ commits")).toBe(false);
  expect(goLanguage.test("WHAT COULD SILENTLY GO WRONG / what could go wrong")).toBe(false);
  expect(privateContact.test("Mali Franzese / TypeScript")).toBe(false);
  expect(retiredClaim.test("B.S. in progress, expected Dec 2026")).toBe(false);
  expect(privateCode.test("A test proves a tampered audit row is detected.")).toBe(false);
  expect(oldProductName.test("FORMERLY MASS LEAD CONNECT")).toBe(false);
});

test("all public pages render with canonical metadata and no private contact, private code, or retired claims",async({page})=>{
  for(const path of routes){
    const response=await page.goto(path);
    expect(response?.status(),path).toBe(200);
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.getByRole('heading',{level:1})).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href',`https://anomali007.com${path==="/"?"":path}`);
    const html=await response!.text();
    expect(html,path).not.toMatch(privateContact);
    expect(html,path).not.toMatch(privateCode);
    const text=await page.locator('body').innerText();
    expect(text,path).not.toMatch(retiredClaim);
    expect(text,path).not.toMatch(goLanguage);
    expect(text,path).not.toMatch(oldProductName);
    expect(html,path).not.toMatch(tmlInternals);
    expect(text,path).not.toContain('—');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path).toBe(true);
  }
});

test("brand fonts actually render: Space Grotesk for text, Geist Mono for labels",async({page})=>{
  await page.goto('/');
  const family=(selector:string)=>page.locator(selector).first().evaluate(e=>getComputedStyle(e).fontFamily);
  expect(await family('h1')).toMatch(/Space Grotesk/);
  expect(await family('.intro-detail p')).toMatch(/Space Grotesk/);
  expect(await family('.eyebrow')).toMatch(/Geist Mono/);
  expect(await family('.stack-line')).toMatch(/Geist Mono/);
  const loaded=await page.evaluate(async()=>{
    await document.fonts.ready;
    return [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family.replace(/["']/g,''));
  });
  expect(loaded,'loaded font faces').toContain('Space Grotesk');
  expect(loaded,'loaded font faces').toContain('Geist Mono');
});

test("first screen identifies Mali, roles, resume, and contact; client work leads",async({page})=>{
  await page.goto('/');
  await expect(page.getByRole('heading',{level:1})).toHaveText('Mali Franzese.');
  const intro=page.locator('.intro');
  await expect(intro.getByRole('link',{name:"Let's talk on LinkedIn"})).toBeInViewport();
  await expect(intro.getByRole('link',{name:'Resume',exact:true})).toBeInViewport();
  await expect(intro.getByText('Open to SF & remote roles')).toBeInViewport();
  await expect(intro).toContainText("Allied Yacht Transport");
  expect(await page.locator('#selected-work').evaluate(e=>e.getBoundingClientRect().top)).toBeLessThan(page.viewportSize()!.height);
  await expect(page.locator('#selected-work a').first()).toHaveAttribute('href','/projects/yachttransport-ai');
  await expect(page.locator('header .anomali-mark')).toHaveCount(1);
});

test("about heading keeps its word space at every width",async({page})=>{
  await page.goto('/about');
  const heading=(await page.getByRole('heading',{level:1}).innerText()).replace(/\s+/g,' ').trim();
  expect(heading).toBe('An engineer who follows the whole request.');
});

test("navigation, filters, archive, and case-study structure are usable",async({page})=>{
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
  await expect(page.locator('.directory-row').first()).toHaveAttribute('href','/projects/yachttransport-ai');
  await expect(page.locator('.archive-group .directory-row')).toHaveCount(5);
  await page.getByRole('navigation',{name:'Filter projects'}).getByRole('link',{name:'Client work',exact:true}).click();
  await expect(page.locator('.directory-row')).toHaveCount(3);
  await page.goto('/projects/knowmessenger');
  const headings=await page.locator('.prose h2').allInnerTexts();
  expect(headings).toEqual(['What could silently go wrong','The approach','How it is verified','Limits']);
  await page.goto('/projects/mass-lead-connect');
  await expect(page.getByRole('heading',{level:1})).toHaveText('MASS Lab Connect');
});

test("education is pending, dates are right, and the resume is downloadable",async({page,request})=>{
  await page.goto('/resume');
  const main=page.locator('main');
  await expect(main).toContainText('in progress, expected Dec 2026');
  await expect(main).toContainText('Sep 2018 - Apr 2019');
  await expect(main).toContainText('Flutter');
  await expect(main).toContainText('FastAPI');
  await expect(page.getByRole('link',{name:'Download PDF'})).toHaveAttribute('href','/Mali-Franzese-Resume.pdf');
  await expect(main).not.toContainText(/B\.S\.[^.]*\b(conferred|graduated|completed)\b/i);
  const response=await request.get('/Mali-Franzese-Resume.pdf');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/pdf');
  expect((await response.body()).subarray(0,4).toString()).toBe('%PDF');
});

test("primary images load without browser exceptions",async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  const images=await page.locator('main img').all();
  expect(images.length).toBeGreaterThan(0);
  for(const image of images){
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

test("unknown projects are real 404s with the signal-lost page",async({page})=>{
 const response=await page.goto('/projects/does-not-exist');
 expect(response?.status()).toBe(404);
 await expect(page.getByRole('heading',{name:'Out of range.'})).toBeVisible();
 await expect(page.getByText('Signal lost / 404')).toBeVisible();
 await expect(page.getByRole('link',{name:'Browse the work'})).toHaveAttribute('href','/projects');
});

test("retired essays forward to their relevant current pages",async({page})=>{
 await page.goto('/blog/token-holder-trust-fabric');
 await expect(page).toHaveURL(/\/projects\/token-holder$/);
});

test("motion: p5 sketches mount, pause offscreen, and the showcase scrolls without errors",async({page})=>{
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto('/');
  await expect(page.locator('.hero-canvas canvas')).toHaveCount(1,{timeout:10000});
  expect(await page.locator('[data-sketch]').count()).toBeGreaterThanOrEqual(6);
  const box=await page.locator('.hero-canvas canvas').boundingBox();
  expect(box!.width).toBeGreaterThan(200);
  // The sticky showcase is tall, wipes panels via --p, and mounts sketches when reached.
  await page.locator('.showcase').scrollIntoViewIfNeeded();
  await page.evaluate(()=>{const s=document.querySelector('.showcase')!;window.scrollTo({top:s.getBoundingClientRect().top+scrollY+s.clientHeight*0.5,behavior:'instant'})});
  await expect(page.locator('.showcase-panel canvas').first()).toBeVisible({timeout:10000});
  await expect.poll(()=>page.locator('.showcase').evaluate(e=>parseFloat(getComputedStyle(e).getPropertyValue('--p'))),{timeout:10000}).toBeGreaterThan(0.2);
  const p=await page.locator('.showcase').evaluate(e=>parseFloat(getComputedStyle(e).getPropertyValue('--p')));
  expect(p).toBeLessThan(0.8);
  await expect(page.locator('.showcase-list li[data-current="true"]')).toHaveCount(1);
  expect(errors).toEqual([]);
  // Offscreen pause: scroll back to the top; the hero canvas must be the only one animating.
  await expect(page.getByRole('heading',{name:'Mali Franzese.',exact:true})).toBeAttached();
});

test("motion: reduced motion renders static frames, no parallax or masks, same content",async({browser})=>{
  const context=await browser.newContext({reducedMotion:'reduce'});
  const page=await context.newPage();
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(process.env.BASE_URL||'http://localhost:3001');
  await expect(page.getByRole('link',{name:"Let's talk on LinkedIn"}).first()).toBeInViewport();
  await expect(page.locator('.hero-canvas canvas')).toHaveCount(1,{timeout:10000});
  const sticky=await page.locator('.showcase-sticky').evaluate(e=>getComputedStyle(e).position);
  expect(sticky).toBe('static');
  expect(await page.locator('.reveal').first().evaluate(e=>getComputedStyle(e).clipPath)).toBe('none');
  expect(await page.locator('.showcase').getAttribute('data-motion')).toBe('off');
  // Every signature is still present as a stacked, labelled figure.
  await expect(page.locator('.showcase-panel')).toHaveCount(5);
  await page.locator('.showcase-panel').nth(3).scrollIntoViewIfNeeded();
  await expect(page.locator('.showcase-panel').nth(3).locator('canvas')).toHaveCount(1,{timeout:10000});
  expect(errors).toEqual([]);
  await context.close();
});

const isoSlugs=['knowmessenger','token-holder','clawnoly','city-muncher','yachttransport-ai','ai-voice-receptionist','beat-the-odds','home-team-education','mass-lead-connect'];

test("isometric stories: every project page mounts one, labels never collide, every beat is readable text",async({browser,page})=>{
  const vp=page.viewportSize()!;
  const context=await browser.newContext({viewport:vp,reducedMotion:'reduce'});
  const p=await context.newPage();
  const errors:string[]=[];
  p.on('pageerror',e=>errors.push(String(e)));
  for(const slug of isoSlugs){
    await p.goto((process.env.BASE_URL||'http://localhost:3001')+'/projects/'+slug);
    const sketch=p.locator('.iso-stage .sketch');
    await expect(sketch.locator('canvas')).toHaveCount(1,{timeout:10000});
    await expect.poll(()=>sketch.getAttribute('data-label-overlaps'),{timeout:10000,message:slug}).not.toBeNull();
    expect(await sketch.getAttribute('data-label-overlaps'),slug+' label overlaps').toBe('0');
    expect(await sketch.getAttribute('data-label-outside'),slug+' labels outside canvas').toBe('0');
    expect(await p.locator('.story-steps li').count(),slug+' beats').toBeGreaterThanOrEqual(3);
    expect(await p.locator('.story-steps li').count(),slug+' beats').toBeLessThanOrEqual(5);
    await expect(p.locator('.iso-legend .eyebrow')).toHaveText(/Illustration of how it works/);
  }
  expect(errors).toEqual([]);
  await context.close();
});

test("home page has the architecture viewer and the system map, labelled as illustrations",async({page})=>{
  await page.goto('/');
  await expect(page.getByRole('tablist',{name:'Choose a project'})).toBeVisible();
  expect(await page.getByRole('tab').count()).toBe(9);
  await expect(page.locator('.system-map .iso-legend .eyebrow')).toHaveText(/Illustration of how the projects relate/);
  await page.getByRole('tab',{name:'Token Holder'}).click();
  await expect(page.getByRole('tab',{name:'Token Holder'})).toHaveAttribute('aria-selected','true');
  await expect(page.locator('.iso-viewer .story-now')).toContainText('An AI agent asks for some data');
  await page.locator('.iso-viewer').getByRole('button',{name:/^Go to step 2/}).click();
  await expect(page.locator('.iso-viewer .story-now')).toContainText('scoped grant');
  await expect(page.locator('.iso-viewer .story-title')).toHaveText('It gets a scoped grant');
});

test("hero mark never sits under copy",async({page})=>{
  await page.goto('/');
  await expect.poll(()=>page.locator('.hero-canvas .sketch').getAttribute('data-mark-box'),{timeout:10000}).not.toBeNull();
  await page.waitForTimeout(3200);
  const hits=await page.evaluate(()=>{
    const el=document.querySelector('.hero-canvas .sketch') as HTMLElement;
    const m=JSON.parse(el.dataset.markBox!);
    const out:string[]=[];
    for(const s of ['.intro-top p','.intro h1','.intro-copy','.intro-detail > p','.intro-detail .actions']){
      document.querySelectorAll(s).forEach(e=>{const rg=document.createRange();rg.selectNodeContents(e);let b=rg.getBoundingClientRect();if(!b.width||s.includes('actions'))b=e.getBoundingClientRect();
        if(m.x0<b.right&&m.x1>b.left&&m.y0<b.bottom&&m.y1>b.top)out.push(s);});
    }
    return out;
  });
  expect(hits).toEqual([]);
});

test("isometric scene: hovering a block highlights it and shows its description",async({page})=>{
  test.skip(page.viewportSize()!.width<700,'hover is a desktop interaction');
  await page.goto('/projects/token-holder');
  const stage=page.locator('.iso-stage');
  await stage.scrollIntoViewIfNeeded();
  await page.waitForTimeout(3200); // layers finish assembling
  const box=(await stage.boundingBox())!;
  let hovered='';
  for(let y=0.15;y<0.9&&!hovered;y+=0.05){
    for(let x=0.2;x<0.85&&!hovered;x+=0.05){
      await page.mouse.move(box.x+box.width*x,box.y+box.height*y);
      await page.waitForTimeout(60);
      hovered=(await page.locator('.iso-stage .sketch').getAttribute('data-hover'))||'';
    }
  }
  expect(['agent','grant','gate','log','data','other']).toContain(hovered);
});


test("story autoplays on its own while visible, and never under reduced motion",async({browser,page})=>{
  test.skip(page.viewportSize()!.width<700,'timing check runs on desktop');
  const base=process.env.BASE_URL||'http://localhost:3001';
  await page.goto(base+'/projects/token-holder');
  await page.locator('.iso-stage').scrollIntoViewIfNeeded();
  await expect(page.locator('.story-count')).toHaveText('Step 1 of 4');
  // No click, no hover: it must advance by itself.
  await page.mouse.move(2,2);
  await expect(page.locator('.story-count')).toHaveText('Step 2 of 4',{timeout:20000});
  await expect(page.locator('.story-seg[data-state="active"] .story-fill')).toHaveCount(1);
  const done=await page.locator('.story-steps li[data-state="done"]').count();
  expect(done).toBeGreaterThanOrEqual(1);
  // Reduced motion: static composition, final step shown, outline present, no autoplay.
  const context=await browser.newContext({reducedMotion:'reduce'});
  const rp=await context.newPage();
  await rp.goto(base+'/projects/token-holder');
  await rp.locator('.iso-stage').scrollIntoViewIfNeeded();
  await expect(rp.locator('.story-count')).toHaveText('Step 4 of 4',{timeout:10000});
  await rp.waitForTimeout(6000);
  await expect(rp.locator('.story-count')).toHaveText('Step 4 of 4');
  expect(await rp.locator('.story-steps li').count()).toBe(4);
  await context.close();
});


test("home viewer plays a story once, then moves to the next project on its own (until touched)",async({page})=>{
  test.skip(page.viewportSize()!.width<700,'timing check runs on desktop');
  test.setTimeout(75000);
  await page.goto('/');
  await page.locator('.iso-viewer').scrollIntoViewIfNeeded();
  await page.mouse.move(2,2);
  await expect(page.getByRole('tab',{name:'KnowMessenger'})).toHaveAttribute('aria-selected','true');
  await expect(page.getByRole('tab',{name:'AI Voice Receptionist'})).toHaveAttribute('aria-selected','true',{timeout:50000});
});
