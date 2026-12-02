"""Decode both exports completely and make a six-frame visual review sheet."""
import argparse, json, subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'assets'/'film'
parser=argparse.ArgumentParser();parser.add_argument('--ffmpeg',required=True);args=parser.parse_args()
report={}
for name in ['complexity-to-clarity.mp4','complexity-to-clarity.webm']:
    result=subprocess.run([args.ffmpeg,'-hide_banner','-i',str(OUT/name),'-map','0:v:0','-f','null','-'],capture_output=True,text=True)
    log=result.stderr
    if result.returncode:raise RuntimeError(log)
    if '00:00:24.00' not in log or '1280x720' not in log or '576' not in log:raise RuntimeError('Unexpected metadata: '+log)
    report[name]={'decode':'passed','durationSeconds':24,'frames':576,'width':1280,'height':720,'fps':24,'bytes':(OUT/name).stat().st_size}
expression='+'.join(f'eq(n,{frame})'for frame in [48,144,240,336,432,528])
result=subprocess.run([args.ffmpeg,'-hide_banner','-loglevel','error','-i',str(OUT/'complexity-to-clarity.mp4'),'-vf',f"select='{expression}',scale=640:360",'-fps_mode','vfr','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True)
chunk=640*360*3
if len(result.stdout)!=6*chunk:raise RuntimeError('Unexpected contact-sheet frame count')
sheet=Image.new('RGB',(1920,820),(7,21,20));draw=ImageDraw.Draw(sheet)
try:font=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',20)
except OSError:font=ImageFont.load_default()
names=['Fragmentation','Investigation','Intelligence','Resolution','Prevention','Identity']
for i,name in enumerate(names):
    frame=Image.frombytes('RGB',(640,360),result.stdout[i*chunk:(i+1)*chunk])
    x,y=(i%3)*640,(i//3)*410
    sheet.paste(frame,(x,y));draw.text((x+24,y+373),f'{i*4+2:02d}s  /  {name}',font=font,fill=(202,221,207))
sheet.save(OUT/'frame-contact-sheet.jpg',quality=88,optimize=True,progressive=True)
(OUT/'verification.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report))
