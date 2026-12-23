const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const projects = require('../data/projects.json')
const base = 'http://127.0.0.1:4173/'
async function run() {
  for(const item of projects) assert(fs.existsSync(item.image),item.image)
  const browser = await chromium.launch()
  const errors = []
  try {
    for(const lang of ['id','en']) {
      const page = await browser.newPage({ reducedMotion: 'reduce' })
      page.on('pageerror', e=>errors.push(e.message))
      page.on('response', r=>{if(r.url().startsWith(base)&&r.status()>=400) errors.push(r.url())})
      await page.goto(base+'?lang='+lang,{waitUntil:'domcontentloaded'})
      await page.waitForSelector('#project-list .detail-button')
      await page.waitForSelector('a[download][href*="-'+lang.toUpperCase()+'.pdf"]')
      if(lang==='en') await page.getByText(/Explore 30 Indonesian destinations/).first().waitFor({state:'attached',timeout:10000})
      assert.equal(await page.locator('#project-list article').count(),projects.length)
      const docs = [...new Set(await page.locator('a[download][href^="downloads/"]').evaluateAll(links=>links.map(a=>a.href)))]
      assert.equal(docs.length,2)
      for(const url of docs) {
        assert(url.includes('-'+lang.toUpperCase()+'.pdf'),url)
        assert.equal(new URL(url).origin,new URL(base).origin)
        const response = await page.request.get(url)
        assert.equal((await response.body()).subarray(0,5).toString(),'%PDF-')
      }
      const invalid = await page.locator('nav a[href^="#"]').evaluateAll(links=>links.filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.href))
      assert.deepEqual(invalid,[])
      for(const [width,height] of [[1920,1080],[1366,768],[768,1024],[390,844],[360,800]]) {
        await page.setViewportSize({width,height})
        const cards = page.locator('#project-list article')
        await cards.first().scrollIntoViewIfNeeded()
        await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.querySelectorAll('#project-list img')).map(i=>{i.loading='eager';return i.decode()}))})
        await page.screenshot({path:'captures/'+lang+'-'+width+'.jpg'})
        const overflow = await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
        console.log(lang,width,overflow)
        assert(overflow<=1)
        for(let i=0;i<4;i++) {
          const card=cards.nth(i)
          assert.equal(await card.locator('a').first().getAttribute('href'),projects[i].demo || projects[i].repository)
          await card.locator('button.detail-button').click({timeout:6000})
          await page.locator('#project-dialog[open]').waitFor({timeout:4000})
          assert.equal(await page.locator('#dialog-title').textContent(),projects[i].title)
          assert.equal(await page.locator('#dialog-content a[href="'+projects[i].repository+'"]').count(),1)
          await page.keyboard.press('Escape')
        }
      }
      await page.close()
    }
    assert.deepEqual(errors,[])
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
