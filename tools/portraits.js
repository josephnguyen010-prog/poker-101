// The round profile pictures in img/face-*.webp and img/dealer.webp, taken of the same 3D characters that sit at the table.
// Runs in a page that has three.min.js, sculpt.js and models.js. Gives back a canvas for every name.
function drawPortraits(size = 384) {
  const T = THREE, M = Models, SHELL = '#e8edf0', STEEL = '#c3ced5', RUBBER = '#38424c', ACCENT = '#f0873a', LIGHT = '#a4f6ff', Q = Math.PI / 2;
  // You are the robot. At the table you only see its hands, so its head is made here, in the same colours.
  const robot = () => {
    const g = new T.Group(), pair = f => [-1, 1].flatMap(f);
    g.add(M.mesh([
      ['pad', SHELL, 0, 1.12, 0, 1.14, .96, .9], ['pad', STEEL, 0, .72, .02, .84, .2, .8], ['pad', RUBBER, 0, 1.14, .4, .92, .56, .2],
      ...pair(s => [['disc', LIGHT, s * .22, 1.17, .5, .125, .06, .125, Q], ['disc', RUBBER, s * .6, 1.1, 0, .25, .16, .25, 0, 0, Q], ['disc', ACCENT, s * .68, 1.1, 0, .19, .12, .19, 0, 0, Q]]),
      ['box', LIGHT, 0, .96, .505, .22, .035, .03], ['cyl', RUBBER, 0, 1.68, 0, .045, .24, .045], ['ball', ACCENT, 0, 1.84, 0, .1, .1, .1],
      ['cyl', RUBBER, 0, .56, 0, .26, .34, .26], ['cyl', ACCENT, 0, .42, 0, .42, .1, .4], ['pad', SHELL, 0, -.06, 0, 1.36, .92, .8], ['pad', STEEL, 0, .02, .38, .62, .42, .1], ['disc', LIGHT, 0, .08, .45, .085, .05, .085, Q],
      ...pair(s => [['ball', RUBBER, s * .72, .2, 0, .24, .24, .24], ['pad', ACCENT, s * .9, -.1, 0, .32, .5, .44]])
    ])); return g;
  };
  // name: background, how far to turn, middle of the picture (sideways, up), how much of it to show
  const LOOK = {
    owl: ['#41687f', .2, 0, 1.08, 1.74], fox: ['#2d6a5c', .24, 0, 1.12, 1.66], bear: ['#b98436', .2, 0, 1.12, 1.98], hare: ['#85506c', .24, 0, 1.24, 1.78], tortoise: ['#a5562f', -.2, .21, 1.35, 1.7],
    dealer: ['#8c3b2b', .18, 0, .98, 1.72], you: ['#34507a', .24, 0, 1.08, 1.8]
  };
  const R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }), out = {}; R.setSize(size, size, false);
  for (const [id, [back, turn, x, y, span]] of Object.entries(LOOK)) {
    const s = new T.Scene(), sun = new T.DirectionalLight('#ffedd2', 2.1), who = id === 'you' ? robot() : id === 'dealer' ? M.croupier() : M.animal(id);
    s.background = new T.Color(back); sun.position.set(-5, 17, 12); s.add(new T.HemisphereLight('#f3f0ff', '#8c7264', 1.9), sun, who); who.rotation.y = turn;
    if (id !== 'you' && id !== 'dealer') { for (const h of who.userData.hands) for (const part of [h.arm, h.hand, h.low]) if (part) part.visible = false; who.userData.head.rotation.x = .04; }
    const c = new T.PerspectiveCamera(20, 1, .1, 50), far = span / 2 / Math.tan(Math.PI / 18); c.position.set(x, y + far * .12, far); c.lookAt(x, y, 0); R.render(s, c);
    const cv = out[id] = document.createElement('canvas'); cv.width = cv.height = size; cv.getContext('2d').drawImage(R.domElement, 0, 0);
  }
  return out;
}
