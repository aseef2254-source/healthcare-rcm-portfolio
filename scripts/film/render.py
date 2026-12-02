"""Original, deterministic optical-geometry film. No footage or external artwork.

Pillow/NumPy are authoring-only dependencies. The browser renderer implements the
same geometry, camera, chapter envelopes and connection paths in Canvas 2D.
"""
from __future__ import annotations
import argparse, io, json, math, os, subprocess, sys, time
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'assets' / 'film'
TAU = math.tau
N = 17
CHAPTERS = ['Fragmentation', 'Investigation', 'Intelligence', 'Resolution', 'Prevention', 'Identity']

def clamp(x, lo=0., hi=1.): return min(hi, max(lo, x))
def smooth(a, b, x):
    v = clamp((x-a)/(b-a)); return v*v*(3-2*v)
def mix(a, b, x): return a + (b-a)*x
def hash01(i): return (math.sin(i*127.1+311.7)*43758.5453)%1
def lerp(a,b,t): return tuple(mix(x,y,t) for x,y in zip(a,b))
def add(a,b): return tuple(x+y for x,y in zip(a,b))
def curve(a,b,c,d,t):
    v=1-t
    return tuple(v**3*a[k]+3*v*v*t*b[k]+3*v*t*t*c[k]+t**3*d[k] for k in range(3))

def scene_state(t):
    ordered = smooth(7.6,15.4,t)
    identity = smooth(19.4,22.8,t)
    yaw = .33 + .22*math.sin(t*.12-.3) - .32*smooth(19.5,24,t)
    pitch = .22 + .06*math.sin(t*.11)
    distance = 6.6 + 1.4*smooth(0,16,t) + .45*identity
    nodes=[]
    for i in range(N):
        theta=i/N*TAU-.4
        radius=2.45+(hash01(i)-.5)*1.3
        initial=(math.cos(theta)*radius,math.sin(theta)*radius*.8,(hash01(i+30)-.5)*2.5)
        ring=(math.cos(theta)*2.25,math.sin(theta)*2.25,.18*math.sin(theta*3))
        center=lerp(initial,ring,ordered)
        drift=(1-ordered)*.055*math.sin(t*.5+i)
        center=(center[0],center[1]+drift,center[2])
        roll=mix(theta+(hash01(i+60)-.5)*1.6,theta,ordered)
        tilt=mix((hash01(i+100)-.5)*1.1,.08*math.sin(theta),ordered)
        nodes.append(dict(center=center,roll=roll,tilt=tilt,theta=theta,index=i))
    return dict(nodes=nodes,ordered=ordered,identity=identity,yaw=yaw,pitch=pitch,distance=distance)

class Renderer:
    def __init__(self,width=1280,height=720,scale=1.5):
        self.width,self.height=width,height
        self.scale=scale
        self.w,self.h=int(width*scale),int(height*scale)
        x,y=np.meshgrid(np.linspace(0,1,self.w),np.linspace(0,1,self.h))
        wash=np.exp(-(((x-.57)/.44)**2+((y-.43)/.65)**2)*2)
        rim=np.exp(-(((x-.79)/.25)**2+((y-.15)/.3)**2)*3)
        arr=np.zeros((self.h,self.w,3),dtype=np.float32)
        for i,(base,lift,champ) in enumerate([(5,12,5),(15,31,8),(15,25,5)]):
            arr[:,:,i]=base+wash*lift+rim*champ
        # Fixed, sub-visible texture prevents large-area banding without particles.
        grain=(np.sin(x*2417+y*937)*np.sin(y*2143-x*719))*.42
        arr+=grain[:,:,None]
        self.background=Image.fromarray(np.uint8(np.clip(arr,0,255)),'RGB').convert('RGBA')

    def project(self,p):
        x,y,z=p; st=self.state
        cy,sy=math.cos(st['yaw']),math.sin(st['yaw'])
        x,z=x*cy+z*sy,-x*sy+z*cy
        cp,sp=math.cos(st['pitch']),math.sin(st['pitch'])
        y,z=y*cp-z*sp,y*sp+z*cp
        focal=self.h*1.06/(st['distance']+z)
        return self.w*.55+x*focal,self.h*.49-y*focal,z

    def polyline(self,draw,points,fill,width=1):
        pts=[self.project(p)[:2] for p in points]
        if len(pts)>1: draw.line(pts,fill=fill,width=max(1,round(width*self.scale)),joint='curve')

    def local(self,node,x,y,z):
        ct,st=math.cos(node['tilt']),math.sin(node['tilt'])
        x,z=x*ct+z*st,-x*st+z*ct
        cr,sr=math.cos(node['roll']),math.sin(node['roll'])
        return add(node['center'],(x*cr-y*sr,x*sr+y*cr,z))

    def render(self,t):
        self.state=scene_state(t); st=self.state
        image=self.background.copy()
        floor=Image.new('RGBA',image.size);base=ImageDraw.Draw(floor,'RGBA')
        glow=Image.new('RGBA',image.size); gd=ImageDraw.Draw(glow,'RGBA')
        ink=Image.new('RGBA',image.size); d=ImageDraw.Draw(ink,'RGBA')
        # Architectural floor and shadow are deliberately subdued.
        for x in [-5,-3,-1,1,3,5]:
            self.polyline(base,[(x,-2.85,z) for z in np.linspace(-2,9,25)],(72,112,99,14),.6)
        for z in [-1,1,3,5,7,9]:
            self.polyline(base,[(-6,-2.85,z),(6,-2.85,z)],(72,112,99,13),.6)
        cx,cy,_=self.project((0,-2.75,0)); rx,ry=self.w*.22,self.h*.028
        gd.ellipse((cx-rx,cy-ry,cx+rx,cy+ry),fill=(0,4,5,160))

        # A set of interrupted operational pathways becomes a complete ring.
        for i,node in enumerate(st['nodes']):
            nxt=st['nodes'][(i+1)%N]
            a=node['center']; end=nxt['center']
            c1=lerp(a,(0,0,-.35),.28); c2=lerp(end,(0,0,-.35),.28)
            connected=smooth(7.8+i*.12,12.8+i*.12,t)
            limit=mix(.34,1,connected)
            for lane in range(3):
                dz=(lane-1)*.055
                points=[]
                for u in np.linspace(0,limit,20):
                    p=curve(a,c1,c2,end,float(u));points.append((p[0],p[1],p[2]+dz))
                alpha=int(mix(42,125,connected))
                self.polyline(gd,points,(20,160,123,alpha),3.2)
                self.polyline(d,points,(83,206,162,alpha+30),.75)
            # Information is a short moving filament, never free-floating particles.
            if t>9:
                phase=(t*.13+i*.137)%1
                pts=[curve(a,c1,c2,end,float(u)) for u in np.linspace(phase,min(1,phase+.07),7)]
                self.polyline(gd,pts,(151,239,196,210),3.4)
                self.polyline(d,pts,(202,255,222,225),1.25)

        # Connections from alternating stages to a central intelligence lens.
        hub=smooth(8.1,13.5,t)
        for i in range(0,N,2):
            node=st['nodes'][i];a=node['center'];theta=node['theta']
            end=(math.cos(theta)*1.08,math.sin(theta)*1.08,.04)
            c1=(a[0]*.8,a[1]*.8,-.38);c2=(end[0]*1.1,end[1]*1.1,.25)
            points=[curve(a,c1,c2,end,float(u)) for u in np.linspace(0,hub,26)]
            self.polyline(gd,points,(29,148,113,int(hub*95)),3)
            self.polyline(d,points,(93,178,143,int(hub*130)),.65)

        # Coaxial optical lens: beveled metallic rims + transparent aperture.
        reveal=.35+.65*smooth(5,13,t)
        for j in range(96):
            a=j/96*TAU;b=(j+1)/96*TAU
            shine=(math.cos(a-.9)+1)*.5
            corners=[(math.cos(a)*1.13,math.sin(a)*1.13,.16),(math.cos(b)*1.13,math.sin(b)*1.13,.16),(math.cos(b)*1.01,math.sin(b)*1.01,-.14),(math.cos(a)*1.01,math.sin(a)*1.01,-.14)]
            pts=[self.project(p)[:2] for p in corners]
            d.polygon(pts,fill=(int(27+shine*82),int(69+shine*76),int(57+shine*67),int((70+shine*70)*reveal)))
        for radius,z,alpha,col in [(1.13,.16,170,(121,176,157)),(1.09,.12,100,(182,201,181)),(1.01,-.14,110,(35,103,86)),(.98,-.16,65,(133,194,166))]:
            pts=[(math.cos(u)*radius,math.sin(u)*radius,z) for u in np.linspace(0,TAU,150)]
            self.polyline(d,pts,(*col,int(alpha*reveal)),1.1)
        # Reflections occupy a short angular segment, not an indiscriminate glow.
        for offset,radius in [(0,1.13),(.06,1.08)]:
            pts=[(math.cos(u)*radius,math.sin(u)*radius,.16) for u in np.linspace(.45+offset,1.75+offset,55)]
            self.polyline(gd,pts,(164,189,148,int(100*reveal)),3)
            self.polyline(d,pts,(218,223,183,int(195*reveal)),1.4)

        # The claim is an optical core: one object becomes legible as its pathways
        # connect. It opens into the identity ligature in the last chapter.
        core_alpha=1-smooth(19.5,21.3,t)
        if core_alpha>0:
            angle=.48+.10*math.sin(t*.15)
            crystal=[]
            for x,y,z in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]:
                x,y,z=x*.43,y*.43,z*.43
                x,z=x*math.cos(angle)+z*math.sin(angle),-x*math.sin(angle)+z*math.cos(angle)
                x,y=x*.866-y*.5,x*.5+y*.866
                crystal.append(self.project((x,y,z)))
            faces=[(0,1,2,3),(4,7,6,5),(0,4,5,1),(3,2,6,7),(0,3,7,4),(1,5,6,2)]
            for face in sorted(faces,key=lambda f:sum(crystal[k][2] for k in f)/4,reverse=True):
                light={(3,2,6,7):(183,215,183,160),(0,3,7,4):(58,135,109,160),(1,5,6,2):(13,56,46,190)}.get(face,(83,156,129,100))
                pts=[crystal[k][:2] for k in face]
                d.polygon(pts,fill=(*light[:3],int(light[3]*core_alpha)))
                d.line(pts+[pts[0]],fill=(205,236,207,int(185*core_alpha)),width=max(1,round(self.scale)),joint='curve')
            glint=[crystal[k][:2] for k in [3,7,6]]
            gd.line(glint,fill=(135,229,176,int(155*core_alpha)),width=round(5*self.scale),joint='curve')

        # Optical plates are sorted far-to-near and drawn as six genuine 3D faces.
        sorted_nodes=sorted(st['nodes'],key=lambda n:self.project(n['center'])[2],reverse=True)
        for node in sorted_nodes:
            i=node['index'];anomaly=i in (2,8,13)
            scan=smooth(4,4.5,t)*(1-smooth(7.5,8,t))
            scan_idx=(t-4)/4*N
            spotlight=math.exp(-((i-scan_idx)/1.2)**2)*scan
            unresolved=(1-smooth(12+i*.09,14.8+i*.06,t))*anomaly
            pulse=spotlight*.8+unresolved*.4
            width=.49;height=.81;depth=.17
            corners=[self.local(node,x*width/2,y*height/2,z*depth/2) for x,y,z in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
            projected=[self.project(p) for p in corners]
            faces=[(0,1,2,3),(4,7,6,5),(0,4,5,1),(3,2,6,7),(0,3,7,4),(1,5,6,2)]
            faces=sorted(faces,key=lambda face:sum(projected[k][2] for k in face)/4,reverse=True)
            for face in faces:
                front=face==(4,7,6,5)
                color=(68,121,104,137) if front else (23,62,55,160)
                if face==(3,2,6,7):color=(198,205,167,190)
                if face==(0,3,7,4):color=(86,153,123,210)
                if face==(1,5,6,2):color=(14,39,37,210)
                pts=[projected[k][:2] for k in face]
                d.polygon(pts,fill=color)
                d.line(pts+[pts[0]],fill=(185,219,194,int(95+40*spotlight)),width=max(1,round(.65*self.scale)),joint='curve')
            # The face's beveled inset and etchings give optical material detail.
            bands=[(-.24,-.212,(221,228,199,150)),(-.211,-.197,(146,216,181,85)),(.183,.20,(176,202,169,50))]
            for x1,x2,col in bands:
                pts=[self.project(self.local(node,x,y,depth*.54))[:2] for x,y in [(x1,-.385),(x2,-.385),(x2,.385),(x1,.385)]]
                d.polygon(pts,fill=col)
            # Softbox reflection across the face of the transparent plate.
            pts=[self.project(self.local(node,x,y,depth*.55))[:2] for x,y in [(-.18,.38),(-.08,.38),(.17,-.38),(.13,-.38)]]
            d.polygon(pts,fill=(183,218,190,33))
            inset=[self.local(node,x*width*.41,y*height*.43,depth*.53) for x,y in [(-1,-1),(1,-1),(1,1),(-1,1),(-1,-1)]]
            self.polyline(d,inset,(186,216,187,115),.55)
            for y,length in [(.2,.25),(.10,.19),(-.02,.26),(-.13,.15)]:
                pts=[self.local(node,-.13,y,depth*.55),self.local(node,-.13+length,y,depth*.55)]
                self.polyline(d,pts,(186,219,192,110),.7)
            # A highlighted exception turns into a continuous emerald edge.
            edge=[self.local(node,-width*.5,-height*.5,depth*.56),self.local(node,-width*.5,height*.5,depth*.56)]
            color=(211,178,114) if pulse>.18 else (87,205,156)
            self.polyline(gd,edge,(*color,int(125+spotlight*80)),4.5)
            self.polyline(d,edge,(*color,int(170+spotlight*80)),1.15)

        # Analytical scanning plane traverses the actual structure during chapter 2.
        scan=smooth(4,4.4,t)*(1-smooth(7.5,8,t))
        if scan>0:
            x=mix(-3,3,clamp((t-4)/4))
            scan_pts=[(x,-2.8,-.6),(x,2.8,-.6)]
            self.polyline(gd,scan_pts,(194,185,132,int(scan*110)),5)
            self.polyline(d,scan_pts,(232,219,169,int(scan*160)),.8)
            for y in [-2.5,2.5]:self.polyline(d,[(x-.11,y,-.6),(x+.11,y,-.6)],(232,219,169,int(scan*160)),1)

        # A geometric AS ligature is revealed within the stabilized lens.
        monogram=smooth(19.5,21.7,t)
        if monogram>0:
            letter_paths=[ [(-.58,-.38,0),(-.25,.43,0),(.08,-.38,0)], [(-.44,-.08,0),(-.06,-.08,0)],[(.55,.38,0),(.30,.43,0),(.12,.29,0),(.16,.10,0),(.47,-.04,0),(.55,-.23,0),(.40,-.40,0),(.12,-.36,0)] ]
            for points in letter_paths:
                count=max(2,math.ceil(len(points)*monogram))
                self.polyline(gd,points[:count],(141,220,177,int(monogram*155)),6)
                self.polyline(d,points[:count],(229,233,205,int(monogram*240)),2.1)

        image=Image.alpha_composite(image,floor)
        image=Image.alpha_composite(image,glow.filter(ImageFilter.GaussianBlur(5*self.scale)))
        image=Image.alpha_composite(image,ink)
        if self.scale!=1:image=image.resize((self.width,self.height),Image.Resampling.LANCZOS)
        return image.convert('RGB')

def main():
    parser=argparse.ArgumentParser();parser.add_argument('--video',action='store_true');parser.add_argument('--ffmpeg');parser.add_argument('--scale',type=float,default=1.5);args=parser.parse_args()
    OUT.mkdir(parents=True,exist_ok=True)
    renderer=Renderer(scale=args.scale)
    for i,name in enumerate(CHAPTERS):
        renderer.render(i*4+2).save(OUT/f'chapter-{i+1}.jpg',quality=87,optimize=True,progressive=True)
    renderer.render(18.4).save(OUT/'poster.jpg',quality=92,optimize=True,progressive=True)
    print('Poster and six chapter frames written.',flush=True)
    if not args.video:return
    if args.ffmpeg: ffmpeg=args.ffmpeg
    else:
        import imageio_ffmpeg
        ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
    mp4=OUT/'complexity-to-clarity.mp4';webm=OUT/'complexity-to-clarity.webm'
    cmd=[ffmpeg,'-hide_banner','-loglevel','error','-y','-f','rawvideo','-vcodec','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','24','-i','-','-an','-c:v','libx264','-preset','slow','-crf','27','-maxrate','700k','-bufsize','1400k','-pix_fmt','yuv420p','-movflags','+faststart',str(mp4)]
    process=subprocess.Popen(cmd,stdin=subprocess.PIPE,stderr=subprocess.PIPE)
    started=time.time()
    try:
        for frame in range(576):
            process.stdin.write(renderer.render(frame/24).tobytes())
            if frame%96==0:print(f'Rendered {frame}/576 frames ({time.time()-started:.1f}s)',flush=True)
        process.stdin.close();log=process.stderr.read().decode('utf8','replace');code=process.wait()
        if code:raise RuntimeError(log[-4000:])
    except Exception:
        process.kill();raise
    print('Encoding WebM.',flush=True)
    subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-y','-i',str(mp4),'-an','-c:v','libvpx-vp9','-b:v','0','-crf','36','-deadline','good','-cpu-used','2','-row-mt','1','-pix_fmt','yuv420p',str(webm)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
    sizes={p.name:p.stat().st_size for p in OUT.iterdir() if p.suffix in ('.jpg','.mp4','.webm')}
    (OUT/'media-manifest.json').write_text(json.dumps(dict(title='From Complexity to Clarity',duration=24,width=1280,height=720,frameRate=24,chapters=[dict(name=n,start=i*4,end=(i+1)*4) for i,n in enumerate(CHAPTERS)],files=sizes),indent=2)+'\n')
    print(json.dumps(sizes),flush=True)

if __name__=='__main__':main()
