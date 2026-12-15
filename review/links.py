from session import *
p=browser(900,560)
p.on('requestfailed',lambda r:print(r.failure, r.url[:90]) if r.resource_type=='document' else None)
for site in ['https://nba-edge-finder-five.vercel.app/#props','https://sokoresult.com','https://soko-stock.vercel.app','https://kerryobai-s6pz7zp6e-kerrys-projects-57de1e92.vercel.app']:
 try:
  res=p.goto(site,wait_until='domcontentloaded',timeout=16000)
  print(res.status,p.title()[:80],res.headers.get('x-frame-options'))
 except Exception as e:print(str(e)[:105])
b.close()
