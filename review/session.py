import os;
if os.path.exists('/tmp/fc.conf'):os.environ['FONTCONFIG_FILE']='/tmp/fc.conf'
from playwright.sync_api import sync_playwright
import threading,http.server
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/'%server.server_port
pw=sync_playwright().start()
b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/ch/chromium' if os.path.exists('/tmp/ch/chromium') else None),proxy={'server':os.environ['HTTPS_PROXY'],'bypass':'localhost,127.0.0.1'} if os.getenv('HTTPS_PROXY') else None,args=['--disable-dev-shm-usage','--no-sandbox','--enable-unsafe-swiftshader','--ignore-certificate-errors'])
def browser(w,h):
 p=b.new_page(viewport=dict(width=w,height=h))
 p.set_default_timeout(90000)
 p.on('pageerror',lambda e:print('ERROR',e,flush=True))
 return p
if __name__=='__main__':
 p=browser(800,500)
 p.route('https://**',lambda r:r.abort());p.goto(url+'?real&lq&shot&norender')
 p.wait_for_function('!!window.__room')
 p.click('#enter-quiet')
 p.evaluate('''()=>{const r=window.__room;r.renderer.shadowMap.needsUpdate=true;r.renderer.render(r.scene,r.camera)}''')
 p.wait_for_timeout(1000)
 p.screenshot(path='review/baseline.jpg')
 b.close()
