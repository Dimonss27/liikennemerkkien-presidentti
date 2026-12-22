"""python3 render.py             -> silent.mp4 (весь ролик)
   python3 render.py 5 12.5 30   -> кадры stills/*.jpg в эти секунды"""
import sys,base64,subprocess,threading,http.server,functools,time,pathlib,os
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).parent;FPS=30
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(R)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
    g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print('LOG',m.text))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html');g.wait_for_function('window.OK||window.ERR',timeout=120000)
    if g.evaluate('window.ERR'):sys.exit(g.evaluate('window.ERR'))
    D=g.evaluate('DUR');print('dur',D,flush=True)
    grab=lambda t:base64.b64decode(g.evaluate("t=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',.92)}",t).split(',')[1])
    if len(sys.argv)>1:
        (R/'stills').mkdir(exist_ok=True)
        for a in sys.argv[1:]:
            s=time.time();(R/'stills'/f'{float(a):05.1f}.jpg').write_bytes(grab(float(a)));print(a,round(time.time()-s,2),flush=True)
    else:
        f=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-c:v','mjpeg','-framerate',str(FPS),'-i','-','-c:v','libx264','-crf','19','-preset','veryfast','-pix_fmt','yuv420p',str(R/'silent.tmp.mp4')],stdin=subprocess.PIPE)
        n=round(D*FPS);s=time.time()
        for i in range(n):
            f.stdin.write(grab(i/FPS))
            if i%60==0:print(i,'/',n,round(time.time()-s),'s',flush=True)
        f.stdin.close()
        if f.wait():sys.exit('ffmpeg failed')
        os.replace(R/'silent.tmp.mp4',R/'silent.mp4')
    b.close()
