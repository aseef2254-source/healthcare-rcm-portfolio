import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PORTFOLIO_PLAYWRIGHT_MODULE?pathToFileURL(process.env.PORTFOLIO_PLAYWRIGHT_MODULE).href:'playwright');
const base=process.env.PORTFOLIO_QA_URL||'http://127.0.0.1:4173/healthcare-rcm-portfolio/';
const out=process.env.PORTFOLIO_QA_OUTPUT||'./qa';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.PORTFOLIO_CHROME?{executablePath:process.env.PORTFOLIO_CHROME}:{channel:'chrome'})});
const results=[];
for(const mobile of [false,true])for(let run=1;run<=3;run++){
 const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900}});const page=await context.newPage();
 await page.addInitScript(()=>{window.__metrics={lcp:0,cls:0,longTasks:0,lcpElement:''};new PerformanceObserver(list=>{for(const entry of list.getEntries()){window.__metrics.lcp=entry.startTime;window.__metrics.lcpElement=entry.element?.outerHTML.slice(0,200)||'';}}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(list=>{for(const entry of list.getEntries())if(!entry.hadRecentInput)window.__metrics.cls+=entry.value;}).observe({type:'layout-shift',buffered:true});new PerformanceObserver(list=>{window.__metrics.longTasks+=list.getEntries().length;}).observe({type:'longtask',buffered:true});});
 if(mobile){const cdp=await context.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:196608,uploadThroughput:98304});await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});}
 await page.goto(base,{waitUntil:'networkidle'});await page.waitForTimeout(2500);const result={device:mobile?'mobile':'desktop',run,...await page.evaluate(()=>({...window.__metrics,bytes:performance.getEntriesByType('resource').reduce((sum,r)=>sum+r.transferSize,0)+performance.getEntriesByType('navigation')[0].transferSize,overflow:document.documentElement.scrollWidth>innerWidth+1}))};results.push(result);console.log(result);await context.close();
}
const page=await browser.newPage({reducedMotion:'reduce'});for(const [width,height] of [[1920,1080],[1440,900],[1280,800],[768,1024],[390,844],[360,800]]){await page.setViewportSize({width,height});await page.goto(base,{waitUntil:'networkidle'});await page.screenshot({path:path.join(out,`home-${width}x${height}.jpg`),quality:88});if(width===1440)await page.screenshot({path:path.join(out,'home-full.jpg'),quality:83,fullPage:true});}
await browser.close();await fs.writeFile(path.join(out,'performance-final.json'),JSON.stringify({testedAt:new Date().toISOString(),method:'Three fresh Chrome contexts per profile. Mobile CDP throttle: 150ms latency, 196608 bytes/sec download, 98304 bytes/sec upload, 4x CPU. Uncompressed localhost HTTP. No Lighthouse or field INP score.',results},null,2)+'\n');
