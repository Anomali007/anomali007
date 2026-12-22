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
  expect(retiredClaim.test("B.S. in progress")).toBe(false);
  expect(privateCode.test("A test proves a tampered audit row is detected.")).toBe(false);
  expect(oldProductName.test("FORMERLY MASS LEAD CONNECT")).toBe(false);
});

const city = /\b(?:San\s+Antonio|San\s+Francisco|Los\s+Angeles|SF)\b/i;
const yacht = '/projects/yachttransport-ai';
const labels = ['Voice demo', 'Quoting', 'Quote sharing', 'Booking', 'Handoff'];

test("all public pages render with canonical metadata and no private contact, private code, or retired claims",async({page})=>{
  for(const path of routes){
    const response=await page.goto(path);
    expect(response?.status(),path).toBe(200);
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.getByRole('heading',{level:1})).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href',`https://malifranzese.com${path==="/"?"":path}`);
    const html=await response!.text();
    expect(html,path).not.toMatch(city);
    await expect(page.locator('header .mf-mark')).toHaveCount(1);
    await expect(page.locator('header .mf-mark path')).toBeVisible();
    await expect(page.locator('footer .mf-mark path')).toBeVisible();
    await expect(page.locator('.anomali-mark, .scroll-mark, [data-sketch="hero"]')).toHaveCount(0);
    await expect(page.locator('header .mf-mark circle')).toHaveCount(0);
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

test("the brand font actually renders, expanded for headings",async({page})=>{
  await page.goto('/');
  for(const selector of ['h1','.intro-copy','.me-copy p','.rest-verb']){
    expect(await page.locator(selector).first().evaluate(e=>getComputedStyle(e).fontFamily),selector).toMatch(/Archivo/);
  }
  expect(parseFloat(await page.locator('h1').evaluate(e=>getComputedStyle(e).fontStretch))).toBeGreaterThan(110);
  const loaded=await page.evaluate(async()=>{
    await document.fonts.ready;
    return [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family.replace(/["']/g,''));
  });
  expect(loaded,'loaded font faces').toContain('Archivo');
});

test("first screen identifies Mali, role, resume, and contact; client work leads",async({page})=>{
  await page.goto('/');
  const intro=page.locator('.intro');
  await expect(intro.getByRole('heading',{level:1})).toHaveText('Mali Franzese');
  await expect(intro.getByText('Full-stack and applied AI engineer.')).toBeInViewport();
  await expect(intro.getByText('I build software from first demo to handoff.')).toBeInViewport();
  await expect(intro.getByRole('link',{name:'LinkedIn',exact:true})).toBeInViewport();
  await expect(intro.getByRole('link',{name:'Resume',exact:true})).toBeInViewport();
  await expect(intro).toContainText('Allied Yacht Transport');
  await expect(intro.getByRole('link',{name:'View handoff'})).toHaveAttribute('href',yacht);
  const bench=page.locator('#selected-work article');
  await expect(bench).toHaveCount(3);
  await expect(bench.first().getByRole('link')).toHaveAttribute('href',yacht);
  await expect(page.locator('.rest li a').first()).toHaveAttribute('href','/projects/ai-voice-receptionist');
  await expect(page.locator('.me img')).toHaveAttribute('alt',/Mali Franzese/);
  // The name must fit its line at every width.
  expect(await page.locator('h1').evaluate(e=>e.getBoundingClientRect().left>=0&&e.scrollWidth<=e.clientWidth+1)).toBe(true);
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
  await expect(main).toContainText('B.S. Computer Science, in progress.');
  await expect(main).not.toContainText(/Cybersecurity/i);
  await expect(main).not.toContainText(/expected\s+\w+\s+20\d\d/i);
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
  await expect(page.getByRole('heading',{name:'Lift the glass on a client delivery',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Mali Franzese',exact:true})).toBeVisible();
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


test("motion: the static home leads to a reversible glass lift without script errors",async({page})=>{
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto('/');
  await expect(page.locator('.hero canvas, .showcase, .hero-canvas')).toHaveCount(0);
  await page.getByRole('link',{name:'View handoff'}).click();
  await expect(page).toHaveURL(/yachttransport-ai$/);
  await expect(page.locator('.model-pieces img')).toHaveCount(7);
  const position = async (p:number) => page.evaluate((p)=>{
    const track=document.querySelector('.lift')!;
    const compact=getComputedStyle(track).getPropertyValue('--compact').trim()==='1';
    const start=track.getBoundingClientRect().top+scrollY;
    const lead=document.querySelector('.model-frame')!.getBoundingClientRect().top+scrollY-start;
    const travel=compact ? Math.min(innerHeight*.25,lead) : track.clientHeight-innerHeight;
    window.scrollTo({top:(compact?0:start)+travel*p,behavior:'instant'});
  },p);
  const offset=(selector:string)=>page.locator(selector).evaluate(e=>{
    const transform=getComputedStyle(e).transform;
    return transform==='none' ? 0 : new DOMMatrix(transform).m42/e.getBoundingClientRect().height;
  });
  const top='.model-plate[src$="voice.webp"]';
  await position(0);
  await expect.poll(()=>offset('.model-hood')).toBeCloseTo(556/1720,2);
  await position(.30);
  await expect.poll(()=>offset('.model-hood')).toBeLessThan(0);
  expect(await offset(top)).toBe(0);
  await position(.94);
  await expect.poll(()=>offset(top)).toBeCloseTo(-870/1720,2);
  expect(await offset('.model-base')).toBe(0);
  const frame=(await page.locator('.model-frame').boundingBox())!;
  const header=(await page.locator('.site-header').boundingBox())!;
  expect(frame.y).toBeGreaterThanOrEqual(header.y+header.height);
  expect(frame.y+frame.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  await expect(page.locator('.model-steps h2')).toHaveText(labels);
  await position(0);
  await expect.poll(()=>offset(top)).toBe(0);
  expect(errors).toEqual([]);
});

test("motion: reduced motion shows the full open still without loading moving assets",async({page})=>{
  const errors:string[]=[];
  const layers:string[]=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('request',r=>{if(r.url().includes('/images/glass/')&&!r.url().endsWith('/open.webp'))layers.push(r.url())});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await expect(page.locator('.intro').getByRole('link',{name:'LinkedIn'})).toBeInViewport();
  await expect(page.locator('.showcase, .reveal, .hero-parallax')).toHaveCount(0);
  layers.length=0;
  await page.goto(yacht);
  await expect(page.locator('.model-poster')).toBeVisible();
  await expect(page.locator('.model-poster')).toHaveAttribute('src','/images/glass/open.webp');
  await expect.poll(()=>page.locator('.model-poster').evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBe(1280);
  await expect(page.locator('.model-steps h2')).toHaveText(labels);
  await expect(page.locator('.lift-layout')).toHaveCSS('position','static');
  await expect(page.locator('.model-controls, .model-pieces')).toHaveCount(0);
  expect(layers).toEqual([]);
  expect(errors).toEqual([]);
});

const isoSlugs=['knowmessenger','token-holder','clawnoly','city-muncher','ai-voice-receptionist','beat-the-odds','home-team-education','mass-lead-connect'];

test("isometric stories: each remaining illustrated page mounts one, labels never collide, every beat is readable text",async({browser,page})=>{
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

test("the agent gate refuses by default, answers when allowed, and states its limit",async({page})=>{
  await page.goto('/');
  await expect(page.locator('.iso-viewer, .system-map')).toHaveCount(0);
  const log=page.locator('.gate-log li');
  await expect(log).toHaveText(['Nothing asked yet.']);
  await page.getByRole('button',{name:'Ask for payroll'}).click();
  await expect(log.first()).toHaveText('Asked for payroll. Got nothing back.');
  await expect(page.locator('.gate-light')).toHaveAttribute('data-through','false');
  const payroll=page.getByRole('switch',{name:'Let the agent read payroll'});
  await payroll.click();
  await expect(payroll).toHaveAttribute('aria-checked','true');
  await page.getByRole('button',{name:'Ask for payroll'}).click();
  await expect(log.first()).toHaveText('Asked for payroll. Got it.');
  await expect(log.nth(1)).toHaveText('Asked for payroll. Got nothing back.');
  const copy=page.locator('#selected-work article').nth(1);
  await expect(copy).toContainText('outside an agent’s grant returned nothing');
  await expect(copy).toContainText('could rewrite it');
  await page.getByRole('link',{name:'Read about Token Holder',exact:true}).click();
  await expect(page.locator('.iso-story .story-now')).toContainText('An AI agent asks for some data');
  await page.getByRole('button',{name:/^Go to step 2/}).click();
  await expect(page.locator('.story-now')).toContainText('scoped grant');
  await expect(page.locator('.story-title')).toHaveText('It gets a scoped grant');
});

test("the lever lifts the glass and separates the layers, and lowers them again",async({page})=>{
  await page.goto('/');
  const lever=page.getByRole('slider',{name:'Lift the glass'});
  const shift=(selector:string)=>page.locator(`.lever-model ${selector}`).first().evaluate(e=>new DOMMatrix(getComputedStyle(e).transform).m42/e.getBoundingClientRect().height);
  await expect(lever).toHaveAttribute('aria-valuetext','Closed');
  const closed=await shift('.model-hood');
  await lever.focus();
  await page.keyboard.press('End');
  await expect(lever).toHaveAttribute('aria-valuetext','5 of 5 layers showing');
  await expect.poll(()=>shift('.model-plate[src$="voice.webp"]')).toBeCloseTo(-870/1720,2);
  expect(await shift('.model-hood')).toBeLessThan(closed);
  await page.keyboard.press('Home');
  await expect.poll(()=>shift('.model-plate[src$="voice.webp"]')).toBeCloseTo(0,2);
  await expect(page.locator('.lever-layers strong')).toHaveText(labels);
});

test("the joystick swallows buildings by keyboard and by tap, and the city can be put back",async({page})=>{
  test.setTimeout(90000); // the toy slows down with the frame rate on a loaded machine
  await page.goto('/');
  const status=page.locator('.city-controls p');
  const eaten=async()=>Number((await status.innerText()).match(/^(\d+) of 94/)?.[1]??NaN);
  expect(await eaten()).toBe(0);
  const stick=page.getByRole('button',{name:/^Joystick/});
  await stick.focus();
  await page.keyboard.down('ArrowRight');
  await expect.poll(eaten,{timeout:30000}).toBeGreaterThan(2);
  await page.keyboard.up('ArrowRight');
  await page.getByRole('button',{name:'Put the city back'}).click();
  expect(await eaten()).toBe(0);
  const canvas=page.locator('.city-toy canvas');
  await canvas.scrollIntoViewIfNeeded();
  const box=(await canvas.boundingBox())!;
  await canvas.click({position:{x:box.width*.6,y:box.height*.6}});
  await expect.poll(eaten,{timeout:30000}).toBeGreaterThan(2);
  // It stops by itself once it reaches the tap.
  let settled=-1;
  await expect.poll(async()=>{const now=await eaten();const same=now===settled;settled=now;return same;},{timeout:30000,intervals:[1500]}).toBe(true);
  await page.waitForTimeout(1200);
  expect(await eaten()).toBe(settled);
});

test("the clips answer byte ranges, which Safari needs to play them",async({request})=>{
  const response=await request.get('/images/glass/case-gate.mp4',{headers:{Range:'bytes=0-1'}});
  expect(response.status()).toBe(206);
  expect(response.headers()['content-range']).toMatch(/^bytes 0-1\/\d+$/);
  expect((await response.body()).length).toBe(2);
});

test("hero art clears the copy and his photo already shows below it",async({page})=>{
  const mobile=page.viewportSize()!.width<700;
  await page.setViewportSize(mobile?{width:390,height:844}:{width:1440,height:900});
  await page.goto('/');
  await page.evaluate(()=>document.fonts.ready);
  const picture=page.locator('.shelf .case[data-slot="0"] img');
  expect(await picture.evaluate((el:HTMLImageElement)=>el.currentSrc)).toContain('case-yacht.webp');
  const image=(await picture.boundingBox())!;
  const copy=(await page.locator('.intro-detail').boundingBox())!;
  expect(mobile?copy.y+copy.height:copy.x+copy.width).toBeLessThanOrEqual((mobile?image.y:image.x)+1);
  await expect(page.locator('.me img')).toBeInViewport({ratio:.1});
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


// 2026-12-20: Mali asked for motion in the hero, so the shelf no longer stays still.
// It shuffles on a timer, and holds for the pause button and for reduced motion.
test("the home shelf shuffles its three cases and the caption follows the one in front",async({page})=>{
  test.setTimeout(60000); // two full hold periods are waited out on purpose
  await page.goto('/');
  const stage=page.locator('.shelf.stage');
  await expect(stage.locator('.case')).toHaveCount(3);
  await expect(stage).toHaveAttribute('data-front','yacht');
  await expect(page.locator('[data-sketch], .iso-viewer, .showcase')).toHaveCount(0);
  await expect(stage).toHaveAttribute('data-front','gate',{timeout:12000});
  await expect(page.locator('.handoff-link')).toContainText('Token Holder');
  await expect(page.locator('.handoff-link a')).toHaveAttribute('href','/projects/token-holder');
  await page.getByRole('button',{name:'Pause the shelf'}).click();
  const held=(await stage.getAttribute('data-front'))!;
  await page.waitForTimeout(8300);
  await expect(stage).toHaveAttribute('data-front',held);
  await stage.locator('.case[data-slot="0"]').click();
  await expect(stage).not.toHaveAttribute('data-front',held);
});

test("the home shelf holds still under reduced motion",async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const stage=page.locator('.shelf.stage');
  await expect(stage).toHaveAttribute('data-front','yacht');
  await page.waitForTimeout(8300);
  await expect(stage).toHaveAttribute('data-front','yacht');
  expect(await stage.evaluate(e=>e.getAnimations({subtree:true}).length)).toBe(0);
  await expect(stage.locator('video')).toHaveCount(0);
});

test("the model in front turns: its clip plays, the ones behind wait, and pause stops it",async({page})=>{
  await page.goto('/');
  const stage=page.locator('.shelf.stage');
  const clip=stage.locator('.case[data-slot="0"] video');
  await expect(clip).toHaveAttribute('data-ready','true',{timeout:15000});
  const t0=await clip.evaluate((v:HTMLVideoElement)=>v.currentTime);
  await expect.poll(()=>clip.evaluate((v:HTMLVideoElement)=>v.currentTime),{timeout:5000}).toBeGreaterThan(t0);
  expect(await stage.locator('.case:not([data-slot="0"]) video').evaluateAll((all:HTMLVideoElement[])=>all.every(v=>v.paused))).toBe(true);
  await page.getByRole('button',{name:'Pause the shelf'}).click();
  await expect.poll(()=>stage.locator('video').evaluateAll((all:HTMLVideoElement[])=>all.every(v=>v.paused))).toBe(true);
});

test("the hero handoff link opens the yacht model",async({page})=>{
  await page.goto('/');
  await page.getByRole('link',{name:'View handoff'}).click();
  await expect(page.locator('.lift')).toHaveAttribute('data-ready','true');
  await expect(page.locator('.model-plate')).toHaveCount(5);
});

test("the server renders all five captions and the open model without JavaScript",async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false});
  const page=await context.newPage();
  await page.goto(yacht);
  await expect(page.locator('.model-poster')).toBeVisible();
  await expect(page.locator('.model-poster')).toHaveAttribute('src','/images/glass/open.webp');
  await expect(page.locator('.model-steps h2')).toHaveText(labels);
  const descriptions=page.locator('.model-steps p');
  await expect(descriptions).toHaveText([
    'A working voice AI demo set the direction.',
    'The platform used pricing data in PostgreSQL to calculate a quote.',
    'The team could share the quote in the same workflow.',
    'I built booking management and separate dashboards for operations and administration.',
    'I documented the workflows and delivered automated checks and automated database migrations.',
  ]);
  for(const paragraph of await descriptions.all()) await expect(paragraph).toBeVisible();
  await expect(page.locator('.model-controls')).toHaveCount(0);
  await context.close();
});

test("keyboard opens and closes the registered model and keeps focus",async({page})=>{
  await page.goto(yacht);
  const open=page.getByRole('button',{name:'Open model'});
  const close=page.getByRole('button',{name:'Close model'});
  await open.focus();
  await page.keyboard.press('Enter');
  await expect(open).toBeFocused();
  const progress=()=>page.locator('.model-pieces').evaluate(e=>Number(getComputedStyle(e).getPropertyValue('--lift')));
  await expect.poll(progress).toBe(1);
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(open).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Space');
  await expect.poll(progress).toBe(0);
  await expect(close).toBeFocused();
  await page.keyboard.press('PageDown');
  await expect(page.locator('.lift')).not.toHaveAttribute('data-choice','closed');
});

test("a missing layer leaves the complete open poster and text",async({page})=>{
  await page.route('**/glass/booking.webp',route=>route.abort());
  const failed=page.waitForEvent('requestfailed',r=>r.url().endsWith('/booking.webp'));
  await page.goto(yacht);
  await failed;
  await expect(page.locator('.model-poster')).toBeVisible();
  await expect(page.locator('.model-pieces, .model-controls')).toHaveCount(0);
  await expect(page.locator('.model-steps h2')).toHaveText(labels);
});

test("location stays regional on the public text file and the 404",async({request})=>{
  for(const path of ['/llms.txt','/projects/does-not-exist']){
    const response=await request.get(path);
    expect(response.status()).toBe(path==='/llms.txt'?200:404);
    const body=await response.text();
    expect(body).not.toMatch(city);
    expect(body).toContain('Central Texas');
  }
  for(const path of ['/sitemap.xml','/robots.txt']){
    const response=await request.get(path);
    expect(response.status()).toBe(200);
    expect(await response.text(),path).not.toMatch(city);
  }
  for(const slug of ['hello-world','builders-workshop-2am','design-in-image-build-in-claude-code','token-holder-trust-fabric','three-thousand-commits','mfa-every-time']){
    const response=await request.get('/blog/'+slug,{maxRedirects:0});
    expect(response.status(),slug).toBe(308);
    expect(response.headers().location,slug).not.toMatch(city);
    expect(await response.text(),slug).not.toMatch(city);
  }
});
