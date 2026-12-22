const c = document.querySelector('canvas'), main = c.getContext('2d');
let x = main;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W, H, R, mx = 0, my = 0, px = 0, py = 0;

// round soft dot, drawn once and reused
function dot(rgb) {
	const s = document.createElement('canvas'); s.width = s.height = 32;
	const g = s.getContext('2d'), f = g.createRadialGradient(16, 16, 0, 16, 16, 16);
	f.addColorStop(0, `rgba(${rgb},1)`); f.addColorStop(.3, `rgba(${rgb},.4)`); f.addColorStop(1, `rgba(${rgb},0)`);
	g.fillStyle = f; g.fillRect(0, 0, 32, 32); return s;
}

// Natural Andromeda-inspired palette
const coreGold = dot('245,214,152'); // softer warm yellow-cream core
const corePeach = dot('228,180,128'); // soft pale gold inner disc
const armViolet = dot('178,128,176'); // dusty lavender-pink arm haze
const armMagenta = dot('196,98,158');  // subtle H-II pink-magenta knots
const armBlue = dot('92,152,226');  // bright cool outer spiral arms
const rimBlue = dot('48,96,178');   // deep outer wispy blue
const dustBrown = dot('48,26,24');    // natural dark reddish-brown dust lanes
const dustDeep = dot('10,16,32');    // deep outer silhouette dust
const starWarm = dot('242,216,168'); // warm white-gold star
const starWhite = dot('222,232,248'); // crisp cool starlight
const starBlue = dot('166,204,250'); // blue giant star
const starRed = dot('218,118,88');  // rare distant warm star

// muted, solid cloud colours: painted over the sky instead of added as light
const solid = new Map([[corePeach, dot('192,138,112')], [armViolet, dot('146,96,156')],
[armBlue, dot('62,110,186')], [rimBlue, dot('34,70,138')]]);
// dust lanes sit on the same orbits as the stars, so stars drawn later cover them
function addDust() {
	for (let i = 0; i < 3800; i++) {
		const r = .15 + Math.random() * .7;
		const s = star(r, r < .5 ? dustBrown : dustDeep, 3.5 + Math.random() * 8.5, r < .5 ? .22 : .16);
		s.t = (i % 2) * Math.PI + gauss() * 1.5; s.speed = 0; s.dust = true; stars.push(s);
	}
}
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

function star(r, sprite, size, alpha) {
	return {
		r, sprite, size, alpha, t: Math.random() * Math.PI * 2,
		speed: .014 / (r + .25), ox: gauss() * .025, oy: gauss() * .025
	};
}

const stars = [];
// soft gas clouds transitioning naturally from warm gold -> lavender -> blue
for (let i = 0; i < 5400; i++) {
	const r = .08 + Math.random() * .88;
	const sprite = r < .32 ? corePeach : r < .58 ? armViolet : (i % 2 ? armBlue : rimBlue);
	const fade = Math.max(.22, 1 - r * .72);
	const coreDim = r < .22 ? .58 : 1;
	const s = star(r, solid.get(sprite), 58 + Math.random() * 100, .09 * fade * coreDim);
	s.dust = true;
	s.ox *= 2; s.oy *= 2; stars.push(s);
}
// main disc stars following the color gradient
for (let i = 0; i < 32000; i++) {
	if (i === 5000) addDust();
	const r = Math.pow(Math.random(), 1.3);
	const fade = Math.max(.26, 1 - r * .75);
	const coreDim = r < .2 ? .65 : 1;
	const sprite = r < .26 ? coreGold : r < .48 ? (Math.random() < .6 ? starWarm : starWhite) : (Math.random() < .55 ? starBlue : starWhite);
	stars.push(star(r, sprite, 1.1 + Math.random() ** 4 * 3.4, .062 * fade * coreDim));
}
// toned-down soft yellow-cream core cluster
for (let i = 0; i < 3000; i++) {
	stars.push(star(Math.abs(gauss()) * .24, i % 3 ? coreGold : corePeach, 2.0, .012));
}
// delicate pink/magenta star-forming regions in the middle arms
for (let i = 0; i < 900; i++) {
	const r = .24 + Math.random() * .56;
	stars.push(star(r, armMagenta, 5 + Math.random() * 9.5, .07));
}
// subtle blue glow patches along outer arms
for (let i = 0; i < 460; i++) {
	stars.push(star(.42 + Math.random() * .52, armBlue, 36, .026));
}
// puffy clouds that break up the outer edge
for (let i = 0; i < 2600; i++) {
	const s = star(.62 + Math.random() * .4, solid.get(i % 5 === 0 ? armViolet : i % 2 ? armBlue : rimBlue), 30 + Math.random() * 75, .11);
	s.ox *= 4; s.oy *= 4; s.speed = 0; s.dust = true; stars.push(s);
}
// irregular splodges of cloud and star dust
for (let n = 0; n < 45; n++) {
	const r = .4 + Math.random() * .55, t = Math.random() * Math.PI * 2, ox = gauss() * .12, oy = gauss() * .12;
	const colour = solid.get([armViolet, armBlue, rimBlue][n % 3]), spread = .03 + Math.random() * .07;
	for (let i = 0; i < 70; i++) {
		const cloud = i < 25;
		const s = star(r, cloud ? colour : n % 2 ? starBlue : starWarm, cloud ? 16 + Math.random() * 46 : 1.2 + Math.random() * 3, cloud ? .12 : .3);
		s.t = t; s.speed = 0; s.dust = cloud; s.ox = ox + gauss() * spread * 2; s.oy = oy + gauss() * spread; stars.push(s);
	}
}
// denser outer arms with a light blue glow
const lightBlue = dot('80,165,240');
for (let i = 0; i < 9000; i++) {
	const glow = i % 10 === 0;
	const s = star(.58 + Math.random() * .38, glow ? lightBlue : lightBlue,
		glow ? 30 + Math.random() * 50 : 1.2 + Math.random() ** 4 * 4, glow ? .03 : .12 + Math.random() * .14);
	s.t = (i % 2) * Math.PI + gauss() * 1.6; s.speed = 0; stars.push(s);
}
// cool blue wisps around the outer rim
for (let i = 0; i < 2400; i++) {
	const dark = i % 2 === 0;
	const s = star(.78 + Math.random() * .36, dark ? dustDeep : armBlue, 20 + Math.random() * 40, dark ? .1 : .042);
	s.t = (i % 4 < 2 ? 0 : Math.PI) + gauss() * 1.4; s.speed = 0; s.dust = dark; stars.push(s);
}

const sky = Array.from({ length: 2800 }, () => [Math.random(), Math.random(), Math.random()]);
const bright = Array.from({ length: 14 }, () => [Math.random(), Math.random(), Math.random()]);

// stars circling the galaxy in 3D
const orbiters = Array.from({ length: 60 }, (_, i) => ({
	r: .35 + Math.random() * .6, t: Math.random() * Math.PI * 2, h: gauss() * .35,
	speed: .0025 + Math.random() * .005, size: 1.8 + Math.random() ** 2 * 2.2,
	sprite: i % 4 === 0 ? starBlue : i % 5 === 0 ? starWarm : starWhite
}));
const wrap = (v, max) => ((v % max) + max) % max;

function drawOrbiters(front, time, cx, cy, u) {
	for (const o of orbiters) {
		const t = o.t + time * o.speed, z = o.r * Math.sin(t);
		if ((z > 0) !== front) continue;
		const f = 1.6 / (1.6 - z);
		const size = o.size * Math.max(u, .8) * Math.min(f, 1.5);
		const sx = cx + o.r * Math.cos(t) * R * f - px * W * .02 * f;
		const sy = cy + (z * .3 + o.h) * R * f - py * H * .02 * f;
		x.globalAlpha = Math.min(.62, .18 + f * .2);
		x.drawImage(o.sprite, sx - size / 2, sy - size / 2, size, size);
	}
}

const back = document.createElement('canvas'), disc = document.createElement('canvas');
// crisp natural starlight sparkles matched to the galaxy's color zones
const makeSpark = rgb => {
	const cv = document.createElement('canvas'); cv.width = cv.height = 32;
	const g = cv.getContext('2d'), f = g.createRadialGradient(16, 16, 0, 16, 16, 16);
	f.addColorStop(0, 'rgba(255,252,245,.92)'); f.addColorStop(.12, `rgba(${rgb},.75)`); f.addColorStop(.38, `rgba(${rgb},.14)`); f.addColorStop(1, `rgba(${rgb},0)`);
	g.fillStyle = f; g.fillRect(0, 0, 32, 32);
	g.fillStyle = `rgba(${rgb},.32)`; g.fillRect(4, 15.6, 24, .8); g.fillRect(15.6, 4, .8, 24);
	return cv;
};
const sparksCore = ['248,220,162', '240,204,142', '236,194,148'].map(makeSpark);
const sparksMid = ['224,162,204', '206,142,212', '242,226,238'].map(makeSpark);
const sparksOuter = ['162,204,255', '132,182,248', '220,236,255'].map(makeSpark);

const sparkle = () => {
	const r = .1 + Math.random() * .82;
	const pool = r < .32 ? sparksCore : r < .6 ? sparksMid : sparksOuter;
	const fade = Math.max(.26, 1 - r * .72);
	const coreDim = r < .22 ? .65 : 1;
	return star(r, pool[Math.floor(Math.random() * pool.length)], 2.6 + Math.random() ** 3 * 8, (.24 + Math.random() * .26) * fade * coreDim);
};
const fixed = Array.from({ length: 2600 }, sparkle);
const movers = Array.from({ length: 650 }, sparkle);

// bright sparklers scattered through the disc, a few twinkling at a time
const glints = Array.from({ length: 110 }, () => {
	const r = .14 + Math.random() * .7, pool = r < .32 ? sparksCore : r < .6 ? sparksMid : sparksOuter;
	return star(r, pool[Math.floor(Math.random() * pool.length)], 7 + Math.random() * 7, .95);
});

// uneven outline: pushes some directions out and pulls others in, mostly near the rim
function lump(gx, gy) {
	const a = Math.atan2(gy, gx), d = Math.min(1, Math.hypot(gx, gy) * 1.6);
	return 1 + d * (.07 * Math.sin(2 * a + .7) + .05 * Math.sin(3 * a + 2.1) + .045 * Math.sin(5 * a + .4) + .03 * Math.sin(11 * a + 4));
}

// speckled streaks: short broken arcs of tiny grains following the spiral
function grain(cx, cy, u, tilt, ca, sa) {
	const hues = ['#4a2033', '#603045', '#141c4a', '#241440'];
	x.globalCompositeOperation = 'source-over';
	for (let n = 0; n < 520; n++) {
		const r = .3 + Math.sqrt(Math.random()) * .58, t0 = (n % 2) * Math.PI + gauss() * 1.9, w = r * 7;
		const outer = r > .64, red = !outer && (r < .42 || n % 4 < 2);
		x.fillStyle = outer ? (n % 2 ? '#6fa8dc' : '#4f86c4') : hues[r < .42 ? n % 2 : n % 4];
		for (let i = 0; i < 16; i++) {
			const t = t0 + i * .018 + gauss() * .02, rr = r + gauss() * .014;
			const ex = rr * Math.cos(t), ey = rr * .78 * Math.sin(t);
			const gx = ex * Math.cos(w) - ey * Math.sin(w), gy = (ex * Math.sin(w) + ey * Math.cos(w)) * tilt;
			const k = R * lump(gx, gy / tilt), d = (.7 + Math.random() * 1.7) * Math.max(u, .8) * (red ? 1.5 : 1);
			x.globalAlpha = (.12 + Math.random() * .22) * (red ? .65 : 1);
			x.fillRect(cx + (gx * ca - gy * sa) * k, cy + (gx * sa + gy * ca) * k, d, d);
		}
	}
	x.globalCompositeOperation = 'lighter';
}

function place(s, time, cx, cy, u, tilt, ca, sa, alpha) {
	const t = s.t + time * s.speed, w = s.r * 7;
	const ex = s.r * Math.cos(t), ey = s.r * .78 * Math.sin(t);
	const gx = ex * Math.cos(w) - ey * Math.sin(w) + s.ox * 2, gy = (ex * Math.sin(w) + ey * Math.cos(w) + s.oy * 2) * tilt;
	const size = s.size * Math.max(u, .8) * 1.6;
	x.globalAlpha = alpha;
	const k = lump(gx, gy / tilt);
	x.drawImage(s.sprite, cx + (gx * ca - gy * sa) * R * k - size / 2, cy + (gx * sa + gy * ca) * R * k - size / 2, size, size);
}
// crisp white points; about 1 in 14 is bigger, with a faint glow
const sharp = Array.from({ length: 1900 }, (_, i) => ({
	a: Math.random(), b: Math.random(),
	z: Math.random() ** 1.8, r: i % 90 === 0 ? 1.45 + Math.random() * .5 : .35 + Math.random() * .45
}));
const farStars = sharp.filter(s => s.z < .65), nearStars = sharp.filter(s => s.z >= .65 && s.z < .9), frontStars = sharp.filter(s => s.z >= .9);
function specks(list) {
	for (const s of list) {
		const k = .003 + s.z * s.z * .045; // nearer stars shift further
		const sx = wrap(s.a * W - px * W * k, W), sy = wrap(s.b * H - py * H * k, H), r = s.r * (.75 + s.z * .6);
		if (s.r > 1.4) { x.globalAlpha = .35; x.drawImage(starWhite, sx - r * 5, sy - r * 5, r * 10, r * 10); }
		x.globalAlpha = .5 + s.z * .45; x.fillStyle = '#fff';
		x.fillRect(sx - r, sy - r, r * 1.8, r * 1.8);
	}
}
function layer(cv) { cv.width = W; cv.height = H; x = cv.getContext('2d'); }

function build() {
	const time = 0, u = R / 900, cx = W / 2, cy = H / 2, tilt = .33, ca = Math.cos(-.22), sa = Math.sin(-.22);
	layer(back);
	// deep natural blue space gradient
	const bg = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) / 2);
	bg.addColorStop(0, '#23509c'); bg.addColorStop(.5, '#102a5a'); bg.addColorStop(1, '#030816');
	x.fillStyle = bg; x.fillRect(0, 0, W, H);
	// soft blue nebula wisps in the background
	for (const [bx, by, br, al] of [[.12, .72, .38, .3], [.25, .85, .32, .25], [.82, .22, .3, .22], [.88, .55, .34, .24], [.52, .52, .55, .16], [.08, .35, .26, .18], [.68, .9, .26, .16], [.42, .12, .22, .14]]) {
		const r = br * Math.max(W, H), sp = x.createRadialGradient(bx * W, by * H, 0, bx * W, by * H, r);
		sp.addColorStop(0, `rgba(38,98,176,${al})`); sp.addColorStop(.6, `rgba(22,64,126,${al * .45})`); sp.addColorStop(1, 'rgba(12,34,76,0)');
		x.fillStyle = sp; x.fillRect(0, 0, W, H);
	}
	x.globalCompositeOperation = 'lighter';
	// background starfield
	for (const [a, b, m] of sky) {
		x.globalAlpha = .45 + m * .55;
		const k = .02 + m * .05;
		const sz = .8 + m * m * 1.8 * u;
		x.drawImage(m > .7 ? starBlue : starWhite, wrap(a * W - px * W * k, W), wrap(b * H - py * H * k, H), sz, sz);
	}
	// wide faint halo so the galaxy fades into the sky
	x.save(); x.translate(cx, cy); x.rotate(-.22); x.scale(1, .55); x.globalAlpha = 1;
	const halo = x.createRadialGradient(0, 0, 0, 0, 0, R * 1.35);
	halo.addColorStop(0, 'rgba(120,95,165,.2)'); halo.addColorStop(.45, 'rgba(65,100,175,.17)'); halo.addColorStop(1, 'rgba(30,60,120,0)');
	x.fillStyle = halo; x.fillRect(-R * 1.4, -R * 1.4, R * 2.8, R * 2.8); x.restore();
	layer(disc);
	// natural disc haze: softer yellow-cream core -> lavender mid -> soft blue rim
	x.save(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
	x.translate(cx, cy); x.rotate(-.22); x.scale(1, tilt);
	const haze = x.createRadialGradient(0, 0, 0, 0, 0, R * .68);
	haze.addColorStop(0, 'rgba(242,208,148,.55)');
	haze.addColorStop(.26, 'rgba(212,162,136,.34)');
	haze.addColorStop(.52, 'rgba(148,108,156,.18)');
	haze.addColorStop(.78, 'rgba(68,118,188,.16)');
	haze.addColorStop(1, 'rgba(16,32,68,0)');
	x.fillStyle = haze; x.fillRect(-R, -R, R * 2, R * 2); x.restore();
	x.globalCompositeOperation = 'lighter';
	for (const s of stars) {
		const a = s.r, b = s.r * (s.r < .12 ? .95 : .78), w = s.r * 7;
		const t = s.t + time * s.speed;
		const ex = a * Math.cos(t), ey = b * Math.sin(t);
		const gx = ex * Math.cos(w) - ey * Math.sin(w) + s.ox;
		const gy = (ex * Math.sin(w) + ey * Math.cos(w) + s.oy) * tilt;
		const size = s.size * u * 1.6;
		x.globalCompositeOperation = s.dust ? 'source-over' : 'lighter';
		x.globalAlpha = s.alpha;
		const k = lump(gx, gy / tilt);
		x.drawImage(s.sprite, cx + (gx * ca - gy * sa) * R * k - size / 2, cy + (gx * sa + gy * ca) * R * k - size / 2, size, size);
	}
	// gentle yellow-cream galactic core glow
	x.globalCompositeOperation = 'lighter';
	x.globalAlpha = 1;
	const g = x.createRadialGradient(cx, cy, 0, cx, cy, R * .3);
	g.addColorStop(0, 'rgba(248,224,174,.22)');
	g.addColorStop(.18, 'rgba(232,188,128,.11)');
	g.addColorStop(.45, 'rgba(182,126,124,.025)');
	g.addColorStop(1, 'rgba(110,92,140,0)');
	x.fillStyle = g; x.fillRect(cx - R, cy - R, R * 2, R * 2);
	// denser cloud in the centre, then streaks over it
	for (let i = 0; i < 260; i++) {
		const size = (25 + Math.random() * 60) * u * 1.6, ox = gauss() * R * .2, oy = gauss() * R * .08;
		x.globalAlpha = .06;
		x.drawImage(i % 2 ? coreGold : corePeach, cx + ox * ca - oy * sa - size / 2, cy + ox * sa + oy * ca - size / 2, size, size);
	}
	// light blue ring of glow around the outside
	x.save(); x.translate(cx, cy); x.rotate(-.22); x.scale(1, tilt); x.globalAlpha = 1;
	const ring = x.createRadialGradient(0, 0, R * .45, 0, 0, R * 1.05);
	ring.addColorStop(0, 'rgba(60,145,230,0)'); ring.addColorStop(.55, 'rgba(65,155,235,.11)'); ring.addColorStop(1, 'rgba(45,125,220,0)');
	x.fillStyle = ring; x.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2); x.restore();
	grain(cx, cy, u, tilt, ca, sa);
	for (const f of fixed) place(f, 0, cx, cy, u, tilt, ca, sa, f.alpha);
	x = main;
}

const shade = document.createElement('canvas'); shade.width = shade.height = 256;
{
	const g = shade.getContext('2d'), v = g.createRadialGradient(128, 128, 45, 128, 128, 181);
	v.addColorStop(0, 'rgba(0,1,6,0)'); v.addColorStop(.5, 'rgba(0,1,6,.42)'); v.addColorStop(1, 'rgba(0,1,6,.94)');
	g.fillStyle = v; g.fillRect(0, 0, 256, 256);
}

function resize() {
	W = c.width = innerWidth; H = c.height = innerHeight;
	R = Math.max(W, H) * .46;
	build();
	if (still) draw(0);
}

let last = 0;
function draw(ms) {
	if (!still) requestAnimationFrame(draw);
	if (ms && ms - last < 32) return; // about 30 frames a second
	last = ms;
	const time = ms / 1000, u = R / 900;
	px += (mx - px) * .12; py += (my - py) * .12;
	const cx = W / 2 + px * 12, cy = H / 2 + py * 12, tilt = .33, ca = Math.cos(-.22), sa = Math.sin(-.22);
	x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
	x.drawImage(back, -W * .03 - px * W * .015, -H * .03 - py * H * .015, W * 1.06, H * 1.06);
	x.globalCompositeOperation = 'lighter';
	// larger twinkling stars with a soft, natural halo
	bright.forEach(([a, b, m], i) => {
		const size = (8 + m * m * 20) * Math.max(u, .6);
		x.globalAlpha = .6 + .15 * Math.sin(time * (.3 + m * .5) + i);
		const sx = wrap(a * W - px * W * (.012 + m * .02), W), sy = wrap(b * H - py * H * (.012 + m * .02), H);
		x.drawImage(i % 12 === 0 ? starRed : i % 3 === 0 ? starBlue : starWhite, sx - size / 2, sy - size / 2, size, size);
		x.drawImage(starWhite, sx - size / 7, sy - size / 7, size / 3.5, size / 3.5);
	});
	specks(farStars);
	drawOrbiters(false, time, cx, cy, u);
	specks(nearStars);
	x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
	// a gentle shift and a very slight tip with the mouse, no spinning
	x.save();
	x.translate(cx, cy); x.rotate(-.22); x.scale(1, 1 + py * .06);
	x.rotate(.22); x.translate(-W / 2, -H / 2);
	x.drawImage(disc, 0, 0);
	{
		const cx = W / 2, cy = H / 2;
		x.globalCompositeOperation = 'lighter';
		movers.forEach((s, i) => place(s, time, cx, cy, u, tilt, ca, sa, s.alpha * (.75 + .15 * Math.sin(time * .7 + i))));
		glints.forEach((s, i) => place(s, time, cx, cy, u, tilt, ca, sa, s.alpha * (.65 + .35 * Math.sin(time * (.8 + i % 5 * .25) + i))));
	}
	x.restore();
	drawOrbiters(true, time, cx, cy, u);
	specks(frontStars);
	x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
	x.drawImage(shade, 0, 0, W, H);
}

addEventListener('resize', resize);
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
c.addEventListener('click', () => {
	if (document.fullscreenElement) document.exitFullscreen();
	else document.documentElement.requestFullscreen?.()?.catch(() => { });
});
resize();
if (!still) requestAnimationFrame(draw);