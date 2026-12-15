from session import *
p=browser(960,540)
p.goto(url)
assert p.locator('#career').is_visible() and not p.locator('#gl').count()
p.keyboard.press('Tab')
assert p.evaluate('document.activeElement.hash')=='#projects'
p.keyboard.press('Enter')
p.wait_for_url('**/#projects')
for k in ['about','contact']:
 p.locator('nav a[href="#'+k+'"]').focus()
 p.keyboard.press('Enter')
 p.wait_for_url('**/#'+k)
p.evaluate('HTMLCanvasElement.prototype.getContext=()=>null')
p.click('#visit')
assert p.locator('#visit').is_disabled()
assert p.locator('#career').is_visible()
p.reload()
# Exercise skip in isolation. No movie is supplied.
p.evaluate('document.querySelector("#skip").hidden=false')
p.click('#skip')
assert p.locator('#career').is_visible() and p.locator('#skip').is_hidden()
print('PASS keyboard, no WebGL and skip handler')
b.close()
