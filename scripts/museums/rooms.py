"""The small pictures of the rooms on the plan, from the pictures each museum made of itself for its own front page.

    python scripts/museums/rooms.py clay=<its repository> hand-block=<…> stone=<…> metal=<…>      (those that are to be made anew)

Then make the manifests again (make.mjs): a room gets `picture` when its file lies here. A room no museum has a good picture
of gets none.
"""
import io, os, subprocess, sys
from PIL import Image, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
TO = os.path.join(HERE, '..', '..', 'public', 'sutradhar', 'museums', 'rooms')
ROOMS = {
    'clay': {'entrance-court': 'forecourt.jpg', 'annex': 'annex.jpg', 'entry-e': 'entry.jpg', 'ring-a': 'gallery-a.jpg', 'ring-b': 'gallery-b.jpg', 'ring-c': 'gallery-c.jpg', 'hallway-d': 'hallway.jpg', 'inner': 'hero.jpg', 'parikrama-west': 'parikrama.jpg', 'atlas': 'atlas.jpg', 'theatre': 'theatre.jpg', 'library': 'library.jpg', 'shop': 'haat.jpg', 'duplex': 'balcony.jpg', 'sphere-well': 'sphere-well.jpg'},
    'hand-block': {'atrium': 'atrium.jpg', 'passage': 'passage.jpg', 'gallery-b': 'gallery.jpg', 'gallery-d': 'gallery-d.jpg', 'reveal': 'court.jpg', 'courtyard': 'courtyard.jpg', 'theatre': 'theatre.jpg', 'workshop': 'workshop.jpg'},
    'stone': {r: r + '.webp' for r in 'bazaar cleft colossus court frieze hall marble nave rim sanctum star stepwell workshop'.split()},
    'metal': {**{r: r + '.webp' for r in 'copper bronze brass thread iron bidri silver gold round house fire hold'.split()}, 'chain': 'outside.webp', 'lamps': 'lamp.webp', 'dancer': 'crown.webp'},
}
# where the museum lies in a repository that holds more than it
AT = {'metal': 'museum/'}
for museum, repo in (a.split('=', 1) for a in sys.argv[1:]):
    os.makedirs(os.path.join(TO, museum), exist_ok=True)
    for room, name in ROOMS[museum].items():
        raw = subprocess.run(['git', '-C', repo, 'show', f'HEAD:{AT.get(museum, "")}public/brand/landing/{name}'], check=True, capture_output=True).stdout
        im = ImageOps.fit(Image.open(io.BytesIO(raw)).convert('RGB'), (960, 540), Image.LANCZOS)
        for q in range(86, 40, -4):
            out = io.BytesIO()
            im.save(out, 'JPEG', quality=q, optimize=True, progressive=True)
            if out.tell() < 80_000:
                break
        with open(os.path.join(TO, museum, room + '.jpg'), 'wb') as f:
            f.write(out.getvalue())
        print(museum, room, out.tell(), q)
