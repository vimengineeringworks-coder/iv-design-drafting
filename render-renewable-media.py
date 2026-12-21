"""Render illustrative 3D solar and wind scenes for the website gallery."""
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
import imageio_ffmpeg

OUT = Path(__file__).parent / "assets"
W, H, FPS, FRAMES = 960, 540, 18, 144
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()

def render(kind, frame):
    t = frame / FRAMES
    angle = -0.80 + 0.60 * math.sin(t * math.tau)
    elevation = 0.60 + 0.10 * math.cos(t * math.tau)
    right = np.array([math.cos(angle), math.sin(angle), 0])
    forward = np.array([-math.sin(angle)*math.cos(elevation),
                        math.cos(angle)*math.cos(elevation), math.sin(elevation)])
    up = np.cross(right, forward)
    scale = 2.55 if kind == "solar" else 2.25
    origin = np.array([W*.50, H*.54 if kind == "solar" else H*.64])
    def project(p):
        p = np.asarray(p)
        return (float(origin[0]+scale*np.dot(p,right)),
                float(origin[1]-scale*np.dot(p,up)))
    def depth(p):
        return float(np.dot(p,forward))
    im = Image.new("RGB",(W,H))
    d = ImageDraw.Draw(im)
    for y in range(H):
        q = y/H
        d.line([(0,y),(W,y)], fill=(int(218-43*q),int(237-30*q),int(242-22*q)))
    objects = []
    def face(points, color, outline=None):
        objects.append((depth(np.mean(points,axis=0)), points, color, outline))
    def box(x,y,z,a,b,c,top,side):
        p=[(x,y,z),(x+a,y,z),(x+a,y+b,z),(x,y+b,z),
           (x,y,z+c),(x+a,y,z+c),(x+a,y+b,z+c),(x,y+b,z+c)]
        for ids,col in [([0,1,5,4],side),([1,2,6,5],side),
                        ([2,3,7,6],side),([3,0,4,7],side),([4,5,6,7],top)]:
            face([p[i] for i in ids],col)
    def ground(x,y):
        return 1.5*math.sin(x/43)*math.cos(y/37) if kind=="wind" else 0
    # Ground is drawn first so panels and towers remain visible above it.
    ground_faces=[]
    for x in range(-144,144,12):
        for y in range(-108,108,12):
            pts=[(x,y,ground(x,y)),(x+12,y,ground(x+12,y)),
                 (x+12,y+12,ground(x+12,y+12)),(x,y+12,ground(x,y+12))]
            k=int(5*math.sin(x/29)+4*math.cos(y/25))
            ground_faces.append((depth(np.mean(pts,axis=0)),pts,(119+k,153+k,100+k)))
    for _,pts,col in sorted(ground_faces,key=lambda a:a[0]):
        d.polygon([project(p) for p in pts],fill=col)
    if kind=="solar":
        for x in (-120,-40,40,120):
            face([(x-1.5,-94,.12),(x+1.5,-94,.12),(x+1.5,94,.12),(x-1.5,94,.12)],(183,168,137))
        for y in (-94,0,94):
            face([(-128,y-1.5,.14),(128,y-1.5,.14),(128,y+1.5,.14),(-128,y+1.5,.14)],(183,168,137))
        for x0 in (-115,-35,45):
            for y in range(-87,87,7):
                for x in range(x0,x0+68,9):
                    box(x+.5,y+.5,.1,.18,.18,1.1,(115,120,116),(85,91,88))
                    # Each table contains six individually outlined modules.
                    for j in range(3):
                        for k in range(2):
                            xx=x+j*2.7; yy=y+k*2.1
                            pts=[(xx,yy,1.1+k*.58),(xx+2.57,yy,1.1+k*.58),
                                 (xx+2.57,yy+2.0,1.65+k*.58),(xx,yy+2.0,1.65+k*.58)]
                            face(pts,(24,62,112),(111,164,202))
        box(123,42,.1,10,13,3,(210,216,211),(145,155,151))
    else:
        positions=[(-88,-56),(-8,-58),(72,-56),(-48,33),(45,40)]
        for x,y in positions:
            z=ground(x,y)
            face([(x-12,y-8,z+.18),(x+12,y-8,z+.18),(x+12,y+8,z+.18),(x-12,y+8,z+.18)],(182,169,139))
            for i in range(12):
                a=i*math.tau/12; b=(i+1)*math.tau/12
                pts=[(x+2*math.cos(a),y+2*math.sin(a),z),
                     (x+2*math.cos(b),y+2*math.sin(b),z),
                     (x+.85*math.cos(b),y+.85*math.sin(b),z+52),
                     (x+.85*math.cos(a),y+.85*math.sin(a),z+52)]
                v=int(200+29*math.cos(a-.7))
                face(pts,(v,v+5,v+4))
            box(x-1.5,y-2,z+51,3,7,2.7,(238,242,239),(172,186,183))
            hub=np.array([x,y-2.6,z+52.4])
            for blade in range(3):
                a=t*math.tau*3+blade*math.tau/3
                radial=np.array([math.sin(a),0,math.cos(a)])
                tangent=np.array([math.cos(a),0,-math.sin(a)])
                pts=[hub+radial*1,hub+radial*7+tangent*1.8,
                     hub+radial*24+tangent*.35,hub+radial*25-tangent*.1,
                     hub+radial*7-tangent*.65]
                face(pts,(232,239,235),(172,188,183))
    for _,pts,col,outline in sorted(objects,key=lambda a:a[0]):
        d.polygon([project(p) for p in pts],fill=col,outline=outline)
    return im

def main():
    OUT.mkdir(exist_ok=True)
    for kind in ("solar","wind"):
        writer=imageio_ffmpeg.write_frames(str(OUT/f"{kind}-3d.mp4"),(W,H),
            fps=FPS,codec="libx264",pix_fmt_out="yuv420p",
            output_params=["-movflags","+faststart","-crf","23"])
        writer.send(None)
        for frame in range(FRAMES):
            im=render(kind,frame)
            if frame==0: im.save(OUT/f"{kind}-3d-poster.png",optimize=True)
            writer.send(im.tobytes())
        writer.close()

if __name__=="__main__":
    main()
