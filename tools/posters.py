"""Create share posters and episode metadata from the CI-rendered master."""
import io, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

video = Path(sys.argv[1] if len(sys.argv) > 1 else 'renders/earth-stopped-for-one-second.mp4')
out = video.parent
font_path = Path(__file__).resolve().parents[1] / 'fonts' / 'Inter-Black.otf'
font = lambda size: ImageFont.truetype(str(font_path), size)

def frame(seconds):
    raw = subprocess.check_output(['ffmpeg','-v','error','-ss',str(seconds),'-i',str(video),'-frames:v','1','-f','image2pipe','-vcodec','mjpeg','-q:v','2','pipe:1'])
    return Image.open(io.BytesIO(raw)).convert('RGB')

def gradient(im, top, bottom):
    im=im.convert('RGBA'); ov=Image.new('RGBA',im.size); pix=ov.load(); h=im.height
    for y in range(h):
        a=max(0,min(205, int(top*(1-y/max(1,h*.36)) if y<h*.36 else bottom*((y-h*.72)/max(1,h*.28)) if y>h*.72 else 0)))
        if a:
            for x in range(im.width): pix[x,y]=(2,7,15,a)
    return Image.alpha_composite(im,ov).convert('RGB')

def centered(draw, text, y, f, fill, stroke=8):
    box=draw.textbbox((0,0),text,font=f,stroke_width=stroke); x=(1080-(box[2]-box[0]))//2
    draw.text((x,y),text,font=f,fill=fill,stroke_width=stroke,stroke_fill=(9,14,24))

still=frame(67.5)
still.save(out/'earth-stopped-for-one-second-thumb.jpg',quality=94,subsampling=0)
# Purpose-composed vertical cover: closer Earth, contrast scrim, two-tone hook, clock emblem.
cover=frame(67.4).crop((0,260,1080,1640)).resize((1080,1920),Image.Resampling.LANCZOS)
cover=gradient(cover,210,190); d=ImageDraw.Draw(cover)
centered(d,'1 SECOND',145,font(126),(245,208,118))
centered(d,'TO STOP',290,font(104),(255,253,247))
centered(d,'EARTH?',410,font(136),(255,253,247))
# Minimal clock badge visually links the headline to the frozen-second idea.
d.ellipse((840,545,1008,713),fill=(7,15,27,235),outline=(245,208,118),width=11)
d.ellipse((920,625,928,633),fill=(255,253,247))
d.line((924,628,924,570),fill=(255,253,247),width=8)
d.line((924,628,970,650),fill=(245,208,118),width=8)
d.text((540,1740),'WHAT IF?',font=font(48),anchor='mm',fill=(255,253,247),stroke_width=4,stroke_fill=(9,14,24))
cover.save(out/'earth-stopped-for-one-second-cover.jpg',quality=95,subsampling=0)
cover.resize((180,320),Image.Resampling.LANCZOS).save(out/'earth-stopped-for-one-second-cover-shelf.jpg',quality=92)
# Native widescreen composition: globe on the left, title and clock contrast on the right.
wide=Image.new('RGB',(1280,720),(4,9,17)); globe=frame(67.4).crop((0,400,1080,1500)).resize((480,720),Image.Resampling.LANCZOS)
wide.paste(globe,(38,0)); wide=gradient(wide,125,120); d=ImageDraw.Draw(wide)
d.text((590,190),'1 SECOND',font=font(76),fill=(245,208,118),stroke_width=5,stroke_fill=(9,14,24))
d.text((590,285),'TO STOP',font=font(72),fill=(255,253,247),stroke_width=5,stroke_fill=(9,14,24))
d.text((590,380),'EARTH?',font=font(88),fill=(255,253,247),stroke_width=5,stroke_fill=(9,14,24))
wide.save(out/'earth-stopped-for-one-second-thumb-16x9.jpg',quality=94,subsampling=0)
(out/'earth-stopped-for-one-second-metadata.md').write_text('''# What If Earth Stopped Spinning for Just One Second?\n\n**Description**\n\nWhat would happen if Earth suddenly stopped spinning for just one second? At the equator, the surface moves about 1,670 km/h, so the atmosphere, oceans, and anything not held to the ground would retain momentum. This is an extreme thought experiment: no known force can stop and restart Earth this way, and there is no reliable global casualty estimate.\n\nSources: NASA Earth rotation explainer; NASA Earth Fact Sheet; NASA GSFC rotation thought experiment; NOAA JetStream atmospheric circulation.\n\n#shorts\n\n**Tags:** Earth, science, what if, physics, rotation, disaster science, space\n\n**Files:** `earth-stopped-for-one-second.mp4`, `earth-stopped-for-one-second-thumb.jpg`, `earth-stopped-for-one-second-thumb-16x9.jpg`, `earth-stopped-for-one-second-cover.jpg`, `earth-stopped-for-one-second-cover-shelf.jpg`\n''')
print('Created vertical thumb, 16:9 thumb, purpose-composed cover, shelf cover, and metadata')
