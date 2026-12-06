(function () {
  'use strict';

  /* ---------- Icons: one 24px grid, one stroke weight (set in CSS) ---------- */
  var ICONS = {
    home: '<path d="M3.5 10.5 12 4l8.5 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-4v-6h-6v6H5A1.5 1.5 0 0 1 3.5 19z"/>',
    live: '<rect x="2.5" y="6" width="13" height="12" rx="3"/><path d="M15.5 10.5l6-3.5v10l-6-3.5"/>',
    rec: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>',
    car: '<path d="M3.5 16.5V13l2-5a2 2 0 0 1 1.9-1.3h9.2A2 2 0 0 1 18.5 8l2 5v3.5"/><path d="M3.5 13h17M3.5 16.5h17"/><path d="M6 16.5V19M18 16.5V19"/>',
    settings: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.8"/>',
    lights: '<path d="M14 6c4 0 7 2.7 7 6s-3 6-7 6c-1.5 0-2-2.7-2-6s.5-6 2-6z"/><path d="M3 8h6M3 12h6M3 16h6"/>',
    climate: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 11v6"/>',
    trunk: '<path d="M4 17.5V14l2-5.2A2 2 0 0 1 7.9 7.5h8.2a2 2 0 0 1 1.9 1.3l2 5.2v3.5z"/><path d="M8.5 7.5 10 3.5h4l1.5 4"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    back: '<path d="M15 6l-6 6 6 6"/>',
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    more: '<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    warn: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2h.01"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/>',
    shieldok: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    sd: '<path d="M8 3h8.5L19 5.5V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6z"/><path d="M9 7v3M12 7v3M15 7v3"/>',
    person: '<circle cx="12" cy="7" r="3.2"/><path d="M5.5 20.5c.6-4 3.2-6.5 6.5-6.5s5.9 2.5 6.5 6.5"/>',
    near: '<path d="M4.5 17a10 10 0 0 1 15 0M7.8 13.6a5.5 5.5 0 0 1 8.4 0"/><circle cx="12" cy="17.5" r="1.5"/>',
    star: '<path d="M12 3.8l2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8z"/>',
    full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    rewind: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4v4h4"/><path d="M12 8.5V12l2.5 1.5"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    horn: '<path d="M4 10v4h3l6 4V6L7 10z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>',
    plug: '<path d="M9 3v5M15 3v5M6.5 8h11v3a5.5 5.5 0 0 1-11 0zM12 16.5V21"/>',
    route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8"/>',
    seat: '<path d="M8 4h3.5l1.3 8H18a1.5 1.5 0 0 1 1.4 2l-1 3H8.5z"/><path d="M9 17v3.5M17 17v3.5"/>',
    phonekey: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><circle cx="12" cy="9" r="2"/><path d="M12 11v4M11 18.5h2"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    tyre: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5h4"/>',
    account: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.5 18.5c1.2-2.3 3.2-3.5 5.5-3.5s4.3 1.2 5.5 3.5"/>',
    widgets: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    wrench: '<path d="M14.5 4.5a4.5 4.5 0 0 0-4.3 5.8L4 16.5 7.5 20l6.2-6.2a4.5 4.5 0 0 0 5.8-4.3l-2.7 2.7-3-3z"/>',
    theme: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M12 8l4-4M12 13l7-7M12 18l7.5-7.5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>',
    server: '<rect x="4" y="4" width="16" height="6.5" rx="2"/><rect x="4" y="13.5" width="16" height="6.5" rx="2"/><path d="M8 7.25h.01M8 16.75h.01"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z"/>',
    hub: '<path d="M4 11 12 4.5l8 6.5"/><path d="M6 9.5V20h12V9.5"/><circle cx="12" cy="14.5" r="2"/>',
    zap: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
    wheel: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/><path d="M3.8 10.5c5.4 1 11 1 16.4 0M12 14v6.5"/>',
    pulse: '<path d="M3 12h4l2.5-6 5 12 2.5-6h4"/>',
    gauge: '<path d="M4.5 17a8.5 8.5 0 1 1 15 0"/><path d="M12 13l4-4"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    minus: '<path d="M6 12h12"/>',
    plus: '<path d="M12 6v12M6 12h12"/>',
    zones: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><rect x="9" y="9" width="6" height="6" rx="1"/>',
    sliders: '<path d="M6 4v6M6 14v6M12 4v2M12 10v10M18 4v10M18 18v2"/><circle cx="6" cy="12" r="2"/><circle cx="12" cy="8" r="2"/><circle cx="18" cy="16" r="2"/>'
  };
  function I(n, c) {
    return '<svg class="i' + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + '</svg>';
  }
  var MARK = '<svg class="mark" viewBox="220 344 746 210" aria-hidden="true">' +
    '<path d="M599.5,440.1c-2.2-24.3-14-46.6-32.8-62-31.2-25.8-63.1-26.1-101.3-26.1h-103.6c-9.5,0-21.5-.3-30.9.3v.2c-31.3,2.6-61.4,12.8-82.3,37.4-15.8,18.5-23.4,42.5-21.2,66.7,5,56.9,57.4,87.6,109.8,88.5h133.4c7.9.1,18.4.6,26.2-.2,32.1-3,61.6-13.5,82.7-38.9,15.1-18.5,22.4-42.2,20-65.9ZM492.2,506.9c-5.6.6-18.8.2-24.7.2h-103.7c-27.6,0-50.2,1.8-73.8-16.3-24-18-28.2-52.6-9-75.8,13.9-16.8,32.5-22.7,53.3-24.8h.1c7.7-.9,20-.2,28-.2h103.3c11.5,0,27.2-.7,38.3,1.5,78.3,15.8,69.5,110.5-11.8,115.4Z"/>' +
    '<path d="M418.9,483.6c-19.5,2.8-37.6-10.7-40.4-30.1-2.9-19.5,10.6-37.6,30.1-40.5s37.7,10.6,40.5,30.1c2.9,19.5-10.7,37.7-30.2,40.5Z"/>' +
    '<path d="M722,545.3v-38.1l67.3-.3h41.3c27.5,0,52.3.8,73.7-20.4,10.4-10.1,16.2-23.9,16.2-38.3s-6.1-28.4-16.2-38.2c-21.1-20.5-46.6-20.1-73.7-20.1h-190.6c0,.1,0-37.9,0-37.9h.2c0,.1.7.1.7.1h188.2c17.7,0,33.9-.7,51.3,3.1,20.7,4.6,40.1,13.2,55.3,28.3,17.1,17.2,26.7,40.4,26.8,64.7,0,24.4-9.7,47.9-27.1,65-37.5,37.4-89.8,31.8-138.1,31.8"/></svg>';

  /* ---------- Synthetic camera scenes ---------- */
  var uid = 0;
  function grad(id, c) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient>';
  }
  function scene(o) {
    var id = 'sc' + (++uid), day = o.t === 'day', dusk = o.t === 'dusk', s = o.s;
    var sky = day ? ['#93a9b4', '#cad3d3'] : dusk ? ['#1b2834', '#4a4a4f'] : ['#071013', '#152226'];
    var gnd = day ? ['#7f8581', '#5f6461'] : ['#1b2220', '#0d1211'];
    var out = '<svg class="scene" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
      grad(id + 'a', sky) + grad(id + 'b', gnd) +
      '<radialGradient id="' + id + 'c"><stop offset="0" stop-color="#ffd59a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd59a" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="320" height="180" fill="url(#' + id + 'a)"/>' +
      '<path fill="' + (day ? '#73838a' : dusk ? '#141c21' : '#0a1215') + '" d="M0 108V64h26V50h30v22h18V44h40v64zM128 108V70h20V58h44v50zM206 108V48h34v18h22V56h58v52z"/>' +
      (day ? '' : '<g fill="#ffd59a" opacity=".3"><rect x="38" y="62" width="5" height="7"/><rect x="84" y="54" width="5" height="7"/><rect x="98" y="68" width="5" height="7"/><rect x="216" y="60" width="5" height="7"/><rect x="292" y="70" width="5" height="7"/></g>') +
      '<rect y="108" width="320" height="72" fill="url(#' + id + 'b)"/>' +
      '<path d="M0 117H320" stroke="' + (day ? '#a3a9a5' : '#28302e') + '" stroke-width="2"/>' +
      (day ? '' : '<circle cx="250" cy="44" r="76" fill="url(#' + id + 'c)"/><path d="M250 44v66M241 44h18" stroke="#34403f" stroke-width="3" stroke-linecap="round"/>');
    if (s === 'road') out += '<path fill="' + (day ? '#4d5350' : '#111715') + '" d="M128 108h64l128 72H0z"/><path d="M160 112V180" stroke="#d9d3b9" stroke-width="3" stroke-dasharray="9 12" opacity=".65"/>';
    if (s === 'car') out += '<path fill="' + (day ? '#34434b' : '#26313a') + '" d="M44 146v-9c0-6 4-10 10-11l24-4 20-15c4-3 9-5 14-5h52c6 0 11 2 15 6l14 14 22 3c6 1 10 5 10 11v10z"/><g fill="#0b0f10"><circle cx="84" cy="147" r="11"/><circle cx="196" cy="147" r="11"/></g>' + (day ? '' : '<circle cx="232" cy="134" r="4" fill="#ffe7c2"/>');
    if (s === 'close') out += '<path fill="#1d262b" d="M62 180v-36c0-10 6-18 14-22l18-30c4-6 10-9 17-9h98c7 0 13 3 17 9l18 30c8 4 14 12 14 22v36z"/><path fill="#2c3a40" d="M104 96h112l12 22H92z"/><g fill="#fff1d6"><ellipse cx="96" cy="140" rx="16" ry="7"/><ellipse cx="224" cy="140" rx="16" ry="7"/></g>';
    if (s === 'person') out += '<g fill="' + (day ? '#39423f' : '#56635f') + '"><circle cx="196" cy="74" r="10"/><path d="M182 150v-48a14 14 0 0 1 28 0v48z"/><path d="M186 148h9v32h-9zM197 148h9v32h-9z"/></g>';
    if (s === 'person' || s === 'hood') out += '<path fill="#040706" d="M0 180v-12q160-26 320 0v12z"/>';
    return out + '</svg>';
  }

  /* ---------- Synthetic data ---------- */
  var CLIPS = [
    { id: 'c1', day: 'Today', time: '6:42 PM', what: 'Person came close', place: 'Home', kind: 'parked', close: true, who: 'person', detail: 'very close', len: '0:42', cam: 'Front', sc: { t: 'night', s: 'person' }, file: 'SENTRY_20261205_184211.mp4', size: '42 MB' },
    { id: 'c2', day: 'Today', time: '5:05 PM', what: 'Close approach', place: 'Home', kind: 'parked', close: true, who: 'vehicle', detail: 'a car stopped 40 cm away', len: '0:36', cam: 'Rear', sc: { t: 'dusk', s: 'close' }, file: 'PROXIMITY_20261205_170512.mp4', size: '35 MB' },
    { id: 'c3', day: 'Today', time: '12:31 PM', what: 'Vehicle passed', place: 'Home', kind: 'parked', who: 'vehicle', detail: 'did not stop', len: '0:20', cam: 'Left', sc: { t: 'day', s: 'car' }, file: 'SENTRY_20261205_123107.mp4', size: '19 MB' },
    { id: 'c4', day: 'Today', time: '8:31 AM', what: 'Drive home', place: 'School to Home', kind: 'driving', detail: '19 min, 9 km', len: '19:04', cam: 'Front', sc: { t: 'day', s: 'road' }, file: 'DRIVE_20261205_083112.mp4', size: '1.1 GB' },
    { id: 'c5', day: 'Yesterday', time: '9:14 PM', what: 'Vehicle passed', place: 'Home', kind: 'parked', who: 'vehicle', detail: 'did not stop', len: '0:18', cam: 'Front', sc: { t: 'night', s: 'car' }, file: 'SENTRY_20261204_211402.mp4', size: '17 MB' },
    { id: 'c6', day: 'Yesterday', time: '6:10 PM', what: 'Hard braking', place: 'Ring road', kind: 'driving', saved: true, detail: 'saved automatically', len: '1:00', cam: 'Front', sc: { t: 'dusk', s: 'road' }, file: 'EVENT_20261204_181033.mp4', size: '58 MB' },
    { id: 'c7', day: 'Yesterday', time: '7:52 AM', what: 'Drive to work', place: 'Home to Work', kind: 'driving', detail: '28 min, 17 km', len: '28:10', cam: 'Front', sc: { t: 'day', s: 'road' }, file: 'DRIVE_20261204_075208.mp4', size: '1.6 GB' }
  ];
  var KIND = { parked: 'Parked', driving: 'Driving' };
  var CAMS = { front: ['Front', { t: 'night', s: 'hood' }], rear: ['Rear', { t: 'night', s: 'car' }], left: ['Left', { t: 'night', s: 'none' }], right: ['Right', { t: 'dusk', s: 'none' }] };
  var ROUTES = ['home', 'live', 'recordings', 'recordings/clip', 'car', 'settings', 'settings/sentry'];
  var TITLES = { home: 'Home', live: 'Live', recordings: 'Recordings', 'recordings/clip': 'Recordings', car: 'Car', settings: 'Settings', 'settings/sentry': 'Sentry' };
  var NAV = [['home', 'Home', 'home'], ['live', 'Live', 'live'], ['recordings', 'Recordings', 'rec'], ['car', 'Car', 'car'], ['settings', 'Settings', 'settings']];
  var DEFAULTS = { start: 'lock', record: 'people', alerts: 'important', cutoff: 20, home: true, deter: 'flash',
    opmode: 'onoff', parked: 'smart', keep: 'short', quality: '1080', awake: false,
    climate: 'warm', timer: '20', windows: 'closed', limit: 80, night: true };
  var CUSTOM = { parked: 'continuous', keep: 'long', awake: true };
  var ADVKEYS = ['opmode', 'parked', 'keep', 'quality', 'awake'];

  /* ---------- State, all drivable from the URL ---------- */
  var q = new URLSearchParams(location.search);
  function pick(v, list, d) { return list.indexOf(v) >= 0 ? v : d; }
  var S = {
    device: pick(q.get('device'), ['car', 'phone'], 'car'),
    theme: pick(q.get('theme'), ['dark', 'light'], 'dark'),
    mode: pick(q.get('mode'), ['simple', 'advanced'], 'simple'),
    scenario: pick(q.get('scenario'), ['events', 'quiet', 'dashcam-off', 'not-ready', 'custom'], 'events'),
    shot: q.get('shot') === '1',
    clip: 'c1', kind: 'all', who: '', cam: 'front', quality: 'auto', gone: {},
    listen: false, sheet: false, menu: false, confirm: false, tryHidden: false, clipState: 'ready', playing: false
  };
  function reset() {
    var s = S.scenario;
    S.f = { events: s !== 'quiet', dashcam: s !== 'dashcam-off', storage: s !== 'not-ready', sentry: true, locked: true };
    S.v = Object.assign({}, DEFAULTS, s === 'custom' ? CUSTOM : {});
    S.showCustom = false;
  }
  function route() { var r = location.hash.slice(1); return ROUTES.indexOf(r) >= 0 ? r : 'home'; }
  function car() { return S.device === 'car'; }
  function adv() { return S.mode === 'advanced'; }
  function findClip(id) { for (var i = 0; i < CLIPS.length; i++) if (CLIPS[i].id === id) return CLIPS[i]; return CLIPS[0]; }
  function changed() { return ADVKEYS.filter(function (k) { return S.v[k] !== DEFAULTS[k]; }); }

  /* ---------- Small builders ---------- */
  function A(a, v, k) {
    return 'data-act="' + a + '"' + (v != null ? ' data-v="' + v + '"' : '') + (k ? ' data-key="' + k + '"' : '') +
      ' data-k="' + a + '.' + (k || '') + '.' + (v == null ? '' : v) + '"';
  }
  var ADV = '<span class="adv">Advanced</span>';
  // The badge stays on the line of the title's last word, so it never sits alone.
  function advTitle(t) { return t.replace(/(\S+)$/, '<span class="nw">$1' + ADV + '</span>'); }
  var SYNTH = '<p class="synth">Synthetic data</p>';
  function seg(act, opts, cur, key, label) {
    return '<div class="seg" role="group" aria-label="' + label + '">' + opts.map(function (o) {
      var on = o[0] === cur;
      return '<button class="seg-b' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" ' + A(act, o[0], key) + '>' + (on ? I('check', 'ck') : '') + '<span>' + o[1] + '</span></button>';
    }).join('') + '</div>';
  }
  function chip(act, v, label, on, icon) {
    return '<button class="chip' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" ' + A(act, v) + '>' + (on ? I('check', 'ck') : icon ? I(icon) : '') + label + '</button>';
  }
  function sw(on, act, v, key, label, big) {
    return '<button class="sw' + (big ? ' sw-lg' : '') + (on ? ' is-on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="' + label + '" ' + A(act, v, key) + '><span class="sw-t"><span class="sw-k">' + (on ? I('check') : '') + '</span></span></button>';
  }
  function pill(text, tone) {
    return '<span class="pill-st is-' + tone + '">' + (tone === 'live' ? '<i class="dot live"></i>' : tone === 'warn' ? I('warn') : tone === 'ok' ? I('check') : '<i class="dot off"></i>') + text + '</span>';
  }
  function okItem(text, warn) {
    return '<span class="okit' + (warn ? ' is-warn' : '') + '">' + I(warn ? 'warn' : 'check') + '<span>' + text + '</span></span>';
  }
  function head(icon, title, right) {
    return '<div class="t-head"><span class="t-ic">' + I(icon) + '</span><h2>' + title + '</h2>' + (right || '') + '</div>';
  }

  /* ---------- Home ---------- */
  function homeCar() {
    var f = S.f, s, sub, body;
    if (!f.events) {
      s = 'Nothing happened while you were away <span class="soft">(10 h at home)</span>.';
      sub = 'Sentry watched from 8:50 AM to 6:52 PM. No one came close and nothing touched the car.';
    } else if (!f.dashcam) {
      s = '3 moments while you were away. <span class="warn-t">Dashcam is off.</span>';
      sub = 'Parked at home for 10 h. This drive is not being recorded.';
    } else {
      s = 'While you were away <span class="soft">(10 h at home)</span>: 3 moments.';
      sub = f.storage ? 'Sentry watched from 8:50 AM to 6:52 PM.' : 'Sentry watched from 8:50 AM to 6:52 PM. Before your next park, free up space on the SD card.';
    }
    if (f.events) {
      body = '<div class="recap-body">' +
        '<a class="lead-th" href="#recordings/clip" ' + A('clip', 'c1') + ' aria-label="Watch: person came close at 6:42 PM">' + scene(findClip('c1').sc) + '<span class="th-play">' + I('play') + '</span></a>' +
        '<div class="lead-tx"><h3>Person came close <span class="num">· 6:42 PM</span></h3><p>Home · very close</p>' +
        '<div class="lead-acts"><a class="btn ' + (f.dashcam && f.storage ? 'btn-primary' : 'btn-tonal') + '" href="#recordings/clip" ' + A('clip', 'c1') + '>' + I('play') + 'Watch</a><a class="btn btn-ghost" href="#recordings">All recordings' + I('chev', 'trail') + '</a></div></div>' +
        '<div class="moments"><h3>2 more moments</h3>' +
        '<a class="chip chip-link" href="#recordings/clip" ' + A('clip', 'c3') + '>' + I('car') + '<span class="num">12:31 PM</span>&nbsp;· Vehicle passed</a>' +
        '<a class="chip chip-link" href="#recordings/clip" ' + A('clip', 'c2') + '>' + I('near') + '<span class="num">5:05 PM</span>&nbsp;· Close approach</a></div></div>';
    } else {
      body = '<div class="recap-body is-quiet"><span class="calm-ic">' + I('shieldok') + '</span>' +
        '<div class="calm-tx"><h3>All quiet</h3><p>The last moment was yesterday at <span class="num">9:14 PM</span>: a vehicle passed.</p></div>' +
        '<a class="btn btn-tonal" href="#recordings">Open recordings' + I('chev', 'trail') + '</a></div>';
    }
    // Both tiles share one shape: headline, one line, then evidence or the fix pinned at the bottom.
    function stTile(k, icon, title, status, big, sub, foot, warn) {
      return '<section class="tile st' + (warn ? ' is-warn' : '') + '" data-swap="' + k + '">' + head(icon, title, status) +
        '<p class="st-big">' + big + '</p><p class="st-sub">' + sub + '</p><div class="st-foot">' + foot + '</div></section>';
    }
    var dash = f.dashcam
      ? stTile('dash', 'rec', 'Dashcam', pill('Recording', 'live'), 'SD card: about <span class="num">' + (f.storage ? '6 h' : '40 min') + '</span> left',
        'Older drive clips make room on their own.', okItem('Last clip <span class="num">1 min</span> ago') + okItem('Saved clips are kept'))
      : stTile('dash', 'rec', 'Dashcam', pill('Off', 'off'), 'Drives are not being recorded', 'Turn it on to record this drive and the next ones.',
        '<button class="btn btn-primary" ' + A('dashOn') + '>' + I('rec') + 'Turn on</button>', true);
    var park = f.storage
      ? stTile('park', 'shield', 'Next park', pill('Ready', 'ok'), 'Sentry starts ' + (S.v.start === 'lock' ? 'when you lock' : 'when you switch off'),
        (S.v.record === 'people' ? 'Records people and vehicles' : 'Records everything that moves') + ', alerts your phone.',
        okItem('Storage OK') + okItem('Stops below <span class="num">' + S.v.cutoff + '%</span> battery'))
      : stTile('park', 'shield', 'Next park', pill('Needs attention', 'warn'), 'SD card almost full', 'Sentry may stop early at your next park.',
        '<button class="btn btn-primary" ' + A('fixStorage') + '>' + I('sd') + 'Free up space</button>', true);
    return '<div class="hc">' +
      '<section class="tile recap' + (f.dashcam ? ' glow' : '') + '" data-swap="recap"><h2 class="sentence">' + s + '</h2><p class="recap-sub">' + sub + '</p>' + body + '</section>' +
      '<div class="hrow">' + dash + park + '</div></div>' + '<p class="synth is-abs">Synthetic data</p>';
  }

  function homePhone() {
    var f = S.f, s, since;
    if (!f.locked) s = 'Your Seal is unlocked. <span class="soft">' + (f.sentry ? 'Sentry starts when you lock it.' : 'Sentry is off.') + '</span>';
    else if (!f.sentry) s = 'Your Seal is locked. <span class="soft">Sentry is off.</span>';
    else if (!f.storage) s = 'Your Seal is locked. <span class="warn-t">Sentry may stop early.</span>';
    else s = 'Your Seal is locked and <em class="on">protected</em>.';
    since = !f.sentry ? 'Not watching' : f.locked ? 'Watching since 8:50 AM' : 'Waiting for you to lock';
    var note = '';
    if (!f.storage) note = '<div class="callout is-warn" data-swap="note">' + I('warn') + '<div><b>SD card almost full</b><p>Sentry may stop recording before you are back.</p></div><button class="btn btn-tonal" ' + A('fixStorage') + '>Free up space</button></div>';
    else if (!f.dashcam) note = '<div class="callout" data-swap="note">' + I('rec') + '<div><b>Dashcam is off</b><p>Your next drive will not be recorded.</p></div><button class="btn btn-tonal" ' + A('dashOn') + '>Turn on</button></div>';
    var ev = f.events
      ? '<section class="tile ph-ev"><a class="ph-ev-th" href="#recordings/clip" ' + A('clip', 'c1') + ' aria-label="Watch: person came close at 6:42 PM">' + scene(findClip('c1').sc) + '<span class="th-play">' + I('play') + '</span></a>' +
        '<div class="ph-ev-tx"><h3>Person came close</h3><p><span class="num">6:42 PM</span> · very close</p><p>2 more moments today</p></div>' +
        '<div class="ph-ev-acts"><a class="btn btn-tonal" href="#recordings/clip" ' + A('clip', 'c1') + '>' + I('play') + 'Watch</a><a class="btn btn-ghost" href="#recordings">All recordings</a></div></section>'
      : '<section class="tile ph-ev is-quiet"><span class="calm-ic">' + I('shieldok') + '</span><div class="ph-ev-tx"><h3>Nothing happened since you parked</h3><p>Sentry has been watching for 10 h.</p></div><a class="btn btn-ghost" href="#recordings">Recordings</a></section>';
    return '<section class="tile ph-hero' + (f.sentry && f.locked ? ' glow' : '') + '" data-swap="ph">' +
      '<h2 class="sentence">' + s + '</h2><p class="ph-sub num">78% · 412 km · parked at home for 10 h</p>' +
      '<div class="ph-sentry"><span class="ph-sentry-tx"><b>Sentry</b><small>' + since + '</small></span>' + sw(f.sentry, 'flag', 'sentry', '', 'Sentry', true) + '</div></section>' +
      note +
      '<div class="acts4">' +
      '<button class="qc ' + (f.locked ? 'is-locked' : 'is-open') + '" ' + A('flag', 'locked') + '><span class="qc-ic">' + I(f.locked ? 'lock' : 'unlock') + '</span><span class="qc-tx"><b>' + (f.locked ? 'Locked' : 'Unlocked') + '</b><small>' + (f.locked ? 'Tap to unlock' : 'Tap to lock') + '</small></span></button>' +
      '<button class="qc" ' + A('toast', 'Flashing the lights for 10 seconds.') + '><span class="qc-ic">' + I('lights') + '</span><span class="qc-tx"><b>Find car</b><small>Flash lights</small></span></button>' +
      '<button class="qc" ' + A('toast', 'Warming up to 21 °C for 20 minutes.') + '><span class="qc-ic">' + I('climate') + '</span><span class="qc-tx"><b>Climate</b><small>Warm up now</small></span></button>' +
      '<button class="qc" ' + A('toast', 'Opening the trunk.') + '><span class="qc-ic">' + I('trunk') + '</span><span class="qc-tx"><b>Trunk</b><small>Closed</small></span></button>' +
      '</div>' + ev +
      '<p class="loc">' + I('pin') + 'Parked at Home · updated 1 min ago</p>' + SYNTH;
  }

  /* ---------- Live ---------- */
  /* Top-down car, front at the top: shared by the camera picker and the tyres tile. */
  function carTop(cls) {
    return '<svg class="cartop ' + cls + '" viewBox="0 0 92 176" aria-hidden="true">' +
      '<g class="ct-w"><rect x="2" y="30" width="9" height="30" rx="3"/><rect x="81" y="30" width="9" height="30" rx="3"/><rect x="2" y="116" width="9" height="30" rx="3"/><rect x="81" y="116" width="9" height="30" rx="3"/></g>' +
      '<rect class="ct-b" x="8" y="4" width="76" height="168" rx="28"/>' +
      '<path class="ct-g" d="M18 56q28-12 56 0l-5 22q-23-7-46 0zM20 130q26 9 52 0l-4-15q-22 5-44 0z"/></svg>';
  }
  function picker() {
    function b(v, cls) {
      var on = S.cam === v, name = v === 'all' ? 'All cameras' : CAMS[v][0];
      return '<button class="chip ' + cls + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" ' + A('cam', v) + '>' + (on ? I('check', 'ck') : '') + name + '</button>';
    }
    return '<div role="group" aria-label="Camera"><div class="picker">' + carTop('picker-car') +
      b('front', 'pk pk-front') + b('left', 'pk pk-left') + b('right', 'pk pk-right') + b('rear', 'pk pk-rear') + '</div>' +
      '<div class="pk-allrow">' + b('all', '') + '</div></div>';
  }
  function live() {
    var all = S.cam === 'all', name = all ? 'All cameras' : CAMS[S.cam][0];
    var img = all
      ? '<div class="grid4">' + ['front', 'rear', 'left', 'right'].map(function (c) { return '<div class="cell">' + scene(CAMS[c][1]) + '<span class="vpill vp-cell">' + CAMS[c][0] + '</span></div>'; }).join('') + '</div>'
      : scene(CAMS[S.cam][1]);
    var stage = '<div class="stage">' + img +
      '<span class="vpill vp-live"><i class="dot live"></i>Live · ' + name + '</span>' +
      '<span class="vpill vp-syn">Synthetic camera image</span>' +
      '<button class="vbtn" ' + A('toast', 'Fullscreen opens here.') + ' aria-label="Fullscreen">' + I('full') + '</button></div>';
    var quality = '<div class="field"><p class="field-l">Quality</p>' + seg('quality', [['auto', 'Auto'], ['saver', 'Data saver'], ['best', 'Best']], S.quality, '', 'Quality') + '</div>';
    var rewind = '<button class="btn btn-tonal" ' + A('toast', 'Showing the last minute.') + '>' + I('rewind') + 'Rewind 1 min</button>';
    if (car()) {
      return '<div class="lv">' + stage + '<aside class="lv-side"><div class="tile">' + picker() + '</div>' +
        '<div class="lv-acts">' + rewind + '</div>' + quality + '</aside></div>';
    }
    return '<div class="lv">' + stage +
      '<div class="lv-acts">' + rewind +
      '<button class="btn ' + (S.listen ? 'btn-secondary is-active' : 'btn-tonal') + '" aria-pressed="' + S.listen + '" ' + A('listen') + '>' + I('mic') + (S.listen ? 'Listening' : 'Listen to cabin') + '</button></div>' +
      '<div class="tile">' + picker() + '</div>' + quality + '</div>' + SYNTH;
  }
  function sheet() {
    var l = S.f.locked;
    return '<div class="scrim is-sheet" ' + A('sheet', '0') + '><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t" data-stop="1">' +
      '<span class="handle"></span><h2 id="sh-t">Car actions</h2><div class="sheet-acts">' +
      '<button class="qc qc-v ' + (l ? 'is-locked' : 'is-open') + '" ' + A('flag', 'locked') + '><span class="qc-ic">' + I(l ? 'lock' : 'unlock') + '</span><b>' + (l ? 'Unlock' : 'Lock') + '</b></button>' +
      '<button class="qc qc-v" ' + A('toast', 'Flashing the lights.') + '><span class="qc-ic">' + I('lights') + '</span><b>Flash lights</b></button>' +
      '<button class="qc qc-v" ' + A('toast', 'Sounding the horn for 3 seconds.') + '><span class="qc-ic">' + I('horn') + '</span><b>Horn</b></button>' +
      '</div><button class="btn btn-ghost sheet-close" ' + A('sheet', '0') + '>Close</button></div></div>';
  }

  /* ---------- Recordings ---------- */
  function match(c) {
    var k = S.kind;
    if (k === 'parked' || k === 'driving') { if (c.kind !== k) return false; }
    if (k === 'close' && !c.close) return false;
    if (k === 'saved' && !c.saved) return false;
    if (S.who && c.who !== S.who) return false;
    return !S.gone[c.id];
  }
  function tagKind(c) {
    if (c.close) return '<span class="tagp"><i class="cat cat-near"></i>Close approach</span>';
    return '<span class="tagp"><i class="cat cat-' + c.kind + '"></i>' + KIND[c.kind] + '</span>';
  }
  function clipCard(c) {
    return '<a class="clip" href="#recordings/clip" ' + A('clip', c.id) + '>' +
      '<span class="clip-th">' + scene(c.sc) + '<span class="vpill vp-len num">' + c.len + '</span></span>' +
      '<span class="clip-tx"><span class="clip-what">' + c.what + '</span>' +
      '<span class="clip-meta"><span class="num">' + c.time + '</span> · ' + c.place + '</span>' +
      '<span class="clip-tags">' + tagKind(c) + (c.who === 'person' ? '<span class="tagp">' + I('person') + 'Person</span>' : '') + (c.saved ? '<span class="tagp">' + I('star') + 'Saved</span>' : '') + '</span>' +
      (adv() ? '<span class="clip-file"><span class="mono">' + c.file + '</span><span class="num">&nbsp;· ' + c.size + '</span></span>' : '') +
      '</span></a>';
  }
  function recordings() {
    var list = CLIPS.filter(match);
    var f = '<div class="filters" role="group" aria-label="Filter clips">' +
      [['all', 'All'], ['parked', 'Parked'], ['driving', 'Driving'], ['close', 'Close approach'], ['saved', 'Saved clips']].map(function (k) { return chip('kind', k[0], k[1], S.kind === k[0]); }).join('') +
      '<span class="fsep" aria-hidden="true"></span>' + chip('who', 'person', 'Person', S.who === 'person', 'person') + chip('who', 'vehicle', 'Vehicle', S.who === 'vehicle', 'car') + '</div>';
    var store = adv() ? '<p class="store">' + I('sd') + '<span>SD card · <span class="num">41 of 128 GB used</span> · <span class="mono">/storage/sdcard1/OverDrive</span> · file names and sizes shown</span>' + ADV + '</p>' : '';
    var days = ['Today', 'Yesterday'].map(function (d) {
      var items = list.filter(function (c) { return c.day === d; });
      if (!items.length) return '';
      return '<section class="day"><h2>' + d + '<span>' + items.length + (items.length === 1 ? ' clip' : ' clips') + '</span></h2><div class="clips">' + items.map(clipCard).join('') + '</div></section>';
    }).join('');
    if (!list.length) days = '<div class="empty">' + I('rec') + '<h2>No clips match</h2><p>Try another filter. Clips stay on the car until the SD card needs room.</p><button class="btn btn-primary" ' + A('kind', 'all') + '>Show all clips</button></div>';
    return f + store + days + SYNTH;
  }
  function clipView() {
    var c = findClip(S.clip), loading = S.clipState === 'loading';
    var player = '<div class="player"><div class="stage">' + scene(c.sc) +
      (loading ? '<div class="loading" role="status"><span class="spin"></span>Loading clip…</div>'
        : '<button class="bigplay" ' + A('play') + ' aria-label="' + (S.playing ? 'Pause' : 'Play') + '">' + I(S.playing ? 'pause' : 'play') + '</button>') +
      '<span class="vpill vp-syn">Synthetic camera image</span></div>' +
      '<div class="controls"><button class="ibtn" ' + A('play') + (loading ? ' disabled' : '') + ' aria-label="' + (S.playing ? 'Pause' : 'Play') + '">' + I(S.playing ? 'pause' : 'play') + '</button>' +
      '<span class="t num">0:00</span><span class="track"><span class="fill' + (S.playing ? ' is-run' : '') + '"></span></span><span class="t num">' + c.len + '</span>' +
      '<button class="ibtn" ' + A('toast', 'Fullscreen opens here.') + ' aria-label="Fullscreen">' + I('full') + '</button></div></div>';
    var info = '<div class="clip-info"><h2 class="clip-title">' + c.what + ' <span class="num">· ' + c.time + '</span></h2>' +
      '<p class="clip-place">' + c.place + ' · ' + KIND[c.kind].toLowerCase() + ' · ' + c.detail + '</p>' +
      '<dl class="facts"><dt>Day</dt><dd>' + c.day + '</dd><dt>Camera</dt><dd>' + c.cam + '</dd><dt>Length</dt><dd class="num">' + c.len + '</dd>' +
      (c.saved ? '<dt>Kept</dt><dd>Saved clip, never replaced</dd>' : '') +
      (adv() ? '<dt>File ' + ADV + '</dt><dd><span class="mono">' + c.file + '</span> · <span class="num">' + c.size + '</span></dd>' : '') + '</dl>' +
      '<div class="clip-acts"><button class="btn btn-tonal" ' + A('toast', 'Download started.') + '>' + I('download') + 'Download</button>' +
      '<div class="menu-wrap"><button class="ibtn" aria-haspopup="menu" aria-expanded="' + S.menu + '" aria-label="More options" ' + A('menu') + '>' + I('more') + '</button>' +
      (S.menu ? '<div class="menu" role="menu"><button role="menuitem" ' + A('save') + '>' + I('star') + (c.saved ? 'Remove from saved' : 'Save clip') + '</button>' +
        '<button role="menuitem" class="is-danger" ' + A('ask') + '>' + I('trash') + 'Delete…</button></div>' : '') +
      '</div></div></div>';
    return '<div class="cv">' + player + info + '</div>';
  }
  function dialog() {
    var c = findClip(S.clip);
    return '<div class="scrim"><div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" aria-describedby="dlg-d">' +
      '<h2 id="dlg-t">Delete this clip?</h2><p id="dlg-d">“' + c.what + ' · ' + c.time + '” will be removed from the car. You can’t undo this.</p>' +
      '<div class="dlg-acts"><button class="btn btn-text" ' + A('cancel') + '>Cancel</button><button class="btn btn-danger" ' + A('del') + '>' + I('trash') + 'Delete clip</button></div></div></div>';
  }

  /* ---------- Car ---------- */
  function chargeTile() {
    return '<section class="tile cs-charge">' + head('plug', 'Charging', pill('Not plugged in', 'off')) +
      '<div class="lim"><span>Charge limit</span><b class="num" data-out="limit">' + S.v.limit + '%</b></div>' +
      '<input type="range" min="50" max="100" step="5" value="' + S.v.limit + '" data-range="limit" aria-label="Charge limit" style="--p:' + (S.v.limit - 50) * 2 + '%">' +
      '<div class="srow is-inline"><div class="srow-tx"><div class="row-t">Charge at night</div><div class="row-d num">11:30 PM to 6:30 AM, cheaper hours</div></div>' + sw(S.v.night, 'sw', '', 'night', 'Charge at night') + '</div></section>';
  }
  var TRIPS = [
    ['Today', [['8:12 AM', 'Home to School', '9 km', '19 min'], ['8:31 AM', 'School to Home', '9 km', '19 min']]],
    ['Yesterday', [['7:52 AM', 'Home to Work', '17 km', '28 min'], ['5:58 PM', 'Work to Home', '17 km', '31 min']]]
  ];
  function tripsTile() {
    return '<section class="tile cs-trips">' + head('route', 'Trips') +
      TRIPS.map(function (d) {
        return '<h3 class="trip-day">' + d[0] + '</h3><ul class="trips">' + d[1].map(function (t) {
          return '<li><span class="num">' + t[0] + '</span><b>' + t[1] + '</b><span class="num">' + t[3] + ' · ' + t[2] + '</span></li>';
        }).join('') + '</ul>';
      }).join('') +
      '<div class="trips-foot"><span class="num">Today: 18 km in 38 min</span><button class="btn btn-ghost" ' + A('toast', 'All trips open here.') + '>All trips' + I('chev', 'trail') + '</button></div></section>';
  }
  function seatsTile() {
    return '<section class="tile cs-seats">' + head('seat', 'Seat positions') +
      '<div class="two"><button class="btn btn-tonal" ' + A('toast', 'Moving the seat to Alex’s position.') + '>' + I('person') + 'Alex</button>' +
      '<button class="btn btn-tonal" ' + A('toast', 'Moving the seat to Sam’s position.') + '>' + I('person') + 'Sam</button></div>' +
      '<button class="btn btn-ghost" ' + A('toast', 'Current position saved.') + '>' + I('plus') + 'Save current position</button></section>';
  }
  function tyresTile() {
    return '<section class="tile cs-tyres">' + head('tyre', 'Tyres', pill('All OK', 'ok')) +
      '<div class="tyres"><span class="num">2.5 bar</span>' + carTop('tyre-car') + '<span class="num">2.5 bar</span><span class="num">2.4 bar</span><span class="num">2.4 bar</span></div>' +
      '<p class="st-sub">Last reading <span class="num">2 min</span> ago</p></section>';
  }
  function carScreen() {
    if (car()) {
      return '<div class="cs">' + chargeTile() + seatsTile() + tripsTile() + tyresTile() + '</div>' +
        '<p class="quiet-note">' + I('phone') + 'Remote controls are on your phone.</p>' + '<p class="synth is-abs">Synthetic data</p>';
    }
    var l = S.f.locked;
    return '<div class="stack">' +
      '<section class="tile">' + head(l ? 'lock' : 'unlock', 'Lock & Find', '<span class="t-side">' + (l ? 'Locked' : 'Unlocked') + '</span>') +
      '<p class="st-sub">' + (l ? 'All doors locked, windows closed.' : 'Doors unlocked.') + '</p>' +
      '<div class="two"><button class="btn btn-tonal" ' + A('flag', 'locked') + '>' + I(l ? 'unlock' : 'lock') + (l ? 'Unlock' : 'Lock') + '</button>' +
      '<button class="btn btn-tonal" ' + A('toast', 'Flashing the lights for 10 seconds.') + '>' + I('lights') + 'Find car</button></div></section>' +
      '<section class="tile">' + head('climate', 'Climate', '<span class="t-side num">9 °C outside</span>') +
      seg('seg', [['warm', 'Warm up'], ['cool', 'Cool down']], S.v.climate, 'climate', 'Climate') +
      '<p class="field-l">Run for</p>' + seg('seg', [['10', '10 min'], ['20', '20 min'], ['30', '30 min']], S.v.timer, 'timer', 'Run for') +
      '<button class="btn btn-primary wide" ' + A('toast', (S.v.climate === 'warm' ? 'Warming up' : 'Cooling down') + ' for ' + S.v.timer + ' minutes.') + '>Start</button></section>' +
      '<section class="tile">' + head('car', 'Windows') + seg('seg', [['closed', 'Closed'], ['vent', 'Vent'], ['open', 'Open']], S.v.windows, 'windows', 'Windows') + '</section>' +
      '<section class="tile">' + head('trunk', 'Trunk', '<button class="btn btn-tonal" ' + A('toast', 'Opening the trunk.') + '>Open trunk</button>') + '</section>' +
      chargeTile() +
      '<div class="tile group">' +
      row({ ic: 'route', t: 'Trips', d: 'Today · 2 trips · 18 km' }) +
      row({ ic: 'seat', t: 'Seat positions', d: 'Alex, Sam' }) +
      row({ ic: 'phonekey', t: 'Phone as key', d: 'Unlock the car with this phone' }) +
      '</div></div>' + SYNTH;
  }

  /* ---------- Settings ---------- */
  function row(o) {
    var attrs = o.href ? 'href="' + o.href + '"' : A('toast', 'Not part of this prototype.');
    var tag = o.href ? 'a' : 'button';
    return '<' + tag + ' class="row' + (o.adv ? ' is-adv' : '') + '" ' + attrs + '><span class="row-ic">' + I(o.ic) + '</span>' +
      '<span class="row-tx"><span class="row-t">' + (o.adv ? advTitle(o.t) : o.t) + '</span><span class="row-d">' + o.d + '</span></span>' +
      (o.val ? '<span class="row-v">' + o.val + '</span>' : '') + I('chev', 'row-chev') + '</' + tag + '>';
  }
  function advRow() {
    return '<div class="tile group adv-switch"><div class="row is-static"><span class="row-ic">' + I('sliders') + '</span>' +
      '<span class="row-tx"><span class="row-t" id="adv-l">Show advanced options</span><span class="row-d">Shows every setting. Shared by the car, your phone and your computer.</span></span>' +
      sw(adv(), 'mode', null, '', 'Show advanced options') + '</div></div>';
  }
  function settings() {
    var a = adv(), f = S.f, custom = !a && changed().length;
    function grp(rows) { return '<div class="tile group">' + rows.filter(Boolean).join('') + '</div>'; }
    var try_ = a && S.scenario === 'events' && !S.tryHidden
      ? '<section class="tile try" data-swap="try"><div class="try-tx"><h2>Try Simple mode</h2><p>See only what most drivers need. Every setting stays as it is, and you can switch back here at any time.</p></div>' +
        '<div class="try-acts"><button class="btn btn-primary" ' + A('try') + '>Try Simple mode</button><button class="btn btn-ghost" ' + A('dismissTry') + '>Not now</button></div>' +
        '<button class="ibtn try-x" aria-label="Dismiss" ' + A('dismissTry') + '>' + I('x') + '</button></section>'
      : '';
    var g1 = grp([
      row({ ic: 'shield', t: 'Sentry', d: 'Watches the car when you park', val: custom ? 'Custom settings' : f.sentry ? 'On' : 'Off', href: '#settings/sentry' }),
      row({ ic: 'rec', t: 'Dashcam', d: 'Records your drives', val: f.dashcam ? 'On' : 'Off' }),
      row({ ic: 'sd', t: 'Storage', d: 'SD card and cloud backup', val: f.storage ? 'About 6 h left' : 'Almost full' }),
      row({ ic: 'bell', t: 'Alerts on my phone', d: 'Notifications and Telegram', val: 'Important only' })
    ]);
    var g2 = grp([
      row({ ic: 'phone', t: 'Phone access & security', d: 'Use OverDrive from your phone' }),
      a && row({ ic: 'globe', t: 'Network & tunnels', d: 'Wi-Fi, tunnels and WireGuard', adv: 1 }),
      row({ ic: 'account', t: 'BYD account', d: 'Optional, for some remote controls', val: 'Not connected' })
    ]);
    var g3 = grp([
      row({ ic: 'widgets', t: 'Screen widgets & blind spot', d: 'Widgets and side cameras' }),
      a && row({ ic: 'wheel', t: 'Key mapping', d: 'Steering wheel buttons', adv: 1 }),
      a && row({ ic: 'hub', t: 'MQTT / Home Assistant', d: 'Car data to your home server', adv: 1 }),
      a && row({ ic: 'zap', t: 'Automations', d: 'Rules that run on their own', adv: 1 }),
      row({ ic: 'wrench', t: 'Dealer visit', d: 'Hide OverDrive during a service' })
    ]);
    var g4 = grp([
      row({ ic: 'theme', t: 'Appearance & language', d: (S.theme === 'dark' ? 'Dark' : 'Light') + ' · English' }),
      a && row({ ic: 'server', t: 'Background services', d: 'What keeps running', adv: 1 }),
      a && row({ ic: 'gauge', t: 'Performance', d: 'Processor, memory and heat', adv: 1 }),
      a && row({ ic: 'pulse', t: 'Diagnostics', d: 'Logs and module faults', adv: 1 }),
      row({ ic: 'help', t: 'Help & About', d: 'Guide, community and version' })
    ]);
    return '<div class="set">' + try_ + '<div class="set-col">' + g1 + g2 + '</div><div class="set-col">' + g3 + g4 + advRow() + '</div></div>' + SYNTH;
  }

  function srow(t, d, ctl, o) {
    o = o || {};
    return '<div class="srow' + (o.inline ? ' is-inline' : '') + (o.adv ? ' is-adv' : '') + '"><div class="srow-tx"><div class="row-t">' + (o.adv ? advTitle(t) : t) + '</div>' +
      '<div class="row-d">' + d + (o.changed ? ' <span class="changed">Changed from default</span>' : '') + '</div></div><div class="srow-c">' + ctl + '</div></div>';
  }
  function sentry() {
    var v = S.v, a = adv(), on = S.f.sentry, diff = changed();
    function show(k) { return a || (S.showCustom && diff.indexOf(k) >= 0); }
    function ch(k) { return v[k] !== DEFAULTS[k]; }
    var hero = '<section class="tile shero' + (on ? ' is-on glow' : '') + '" data-swap="shero"><div class="shero-top"><span class="shero-ic">' + I('shield') + '</span>' + sw(on, 'flag', 'sentry', '', 'Sentry') + '</div>' +
      '<h2>' + (on ? 'Sentry is on' : 'Sentry is off') + '</h2><p>' + (on ? (v.start === 'lock' ? 'Starts when you lock the car.' : 'Starts when you switch the car off.') + ' Stops below <span class="num">' + v.cutoff + '%</span> battery.' : 'The car is not watched when you park.') + '</p></section>';
    var notice = !a && diff.length
      ? '<div class="custom-note" data-swap="cn">' + I('info') + '<p><b>Custom settings active</b> · ' + diff.length + ' advanced settings differ from default</p><button class="btn btn-text" aria-expanded="' + S.showCustom + '" ' + A('showCustom') + '>' + (S.showCustom ? 'Hide' : 'Show') + '</button></div>'
      : '';
    var rows = [
      srow('Start watching', 'When Sentry turns on after you park.', seg('seg', [['lock', 'When I lock'], ['off', 'When I switch off']], v.start, 'start', 'Start watching')),
      show('opmode') && srow('Operating mode', 'Whether OverDrive keeps running after the car is turned off.', seg('seg', [['onoff', 'On & Off'], ['on', 'On only']], v.opmode, 'opmode', 'Operating mode'), { adv: 1, changed: ch('opmode') }),
      srow('What to record', 'People and vehicles skips rain, leaves and passing lights.', seg('seg', [['people', 'People and vehicles'], ['all', 'Everything']], v.record, 'record', 'What to record')),
      show('parked') && srow('Parked recording mode', 'Smart records each event. Continuous records the whole time.', seg('seg', [['smart', 'Smart'], ['continuous', 'Continuous']], v.parked, 'parked', 'Parked recording mode'), { adv: 1, changed: ch('parked') }),
      show('keep') && srow('Seconds kept before and after', 'Video kept around each event.', seg('seg', [['short', '10 s / 20 s'], ['long', '30 s / 30 s']], v.keep, 'keep', 'Seconds kept'), { adv: 1, changed: ch('keep') }),
      show('quality') && srow('Video quality', 'Higher quality fills the SD card faster.', seg('seg', [['720', '720p'], ['1080', '1080p']], v.quality, 'quality', 'Video quality'), { adv: 1, changed: ch('quality') }),
      a && srow('Detection zones', 'Parts of the image Sentry watches or ignores.', '<button class="btn btn-tonal" ' + A('toast', 'The zone editor opens here.') + '>' + I('zones') + 'Edit zones</button>', { adv: 1 }),
      srow('Alerts on my phone', 'Important only: someone close or touching the car.', seg('seg', [['important', 'Important only'], ['all', 'Everything']], v.alerts, 'alerts', 'Alerts on my phone')),
      srow('Stop below battery', 'Protects the battery so the car always starts.', '<div class="step"><button class="ibtn" aria-label="Lower" ' + A('step', '-5') + '>' + I('minus') + '</button><b class="num" aria-live="polite">' + v.cutoff + '%</b><button class="ibtn" aria-label="Higher" ' + A('step', '5') + '>' + I('plus') + '</button></div>'),
      show('awake') && srow('Keep USB and mobile data awake', 'Keeps the SD card powered and alerts flowing while parked. Uses more battery.', sw(v.awake, 'sw', '', 'awake', 'Keep USB and mobile data awake'), { inline: 1, adv: 1, changed: ch('awake') }),
      srow('Don’t watch at home', 'Sentry stays off where you usually park at home.', sw(v.home, 'sw', '', 'home', 'Don’t watch at home'), { inline: 1 }),
      srow('Deterrent', 'Warns people who come too close.', seg('seg', [['off', 'Off'], ['flash', 'Flash lights'], ['horn', 'Lights and horn']], v.deter, 'deter', 'Deterrent'))
    ].filter(Boolean).join('');
    return '<div class="ss"><div class="ss-side">' + hero + notice + advRow() + '</div><div class="tile group srows">' + rows + '</div></div>' + SYNTH;
  }

  /* ---------- Frames ---------- */
  var SCREENS = { home: function () { return car() ? homeCar() : homePhone(); }, live: live, recordings: recordings, 'recordings/clip': clipView, car: carScreen, settings: settings, 'settings/sentry': sentry };
  function frame(r) {
    var parent = r.split('/')[0], sub = r.indexOf('/') > 0, body = SCREENS[r]();
    var overlays = (S.confirm ? dialog() : '') + (S.sheet && !car() && r === 'live' ? sheet() : '');
    var back = sub ? '<a class="back" href="#' + parent + '" aria-label="Back">' + I('back') + '</a>' : '';
    if (car()) {
      var status = S.f.dashcam ? '<i class="dot live"></i>Recording' : I('warn') + 'Dashcam off';
      return '<div class="carframe">' +
        '<nav class="rail" aria-label="OverDrive"><div class="rail-mark" aria-label="OverDrive">' + MARK + '</div>' +
        NAV.map(function (n) {
          var on = parent === n[0];
          return '<a class="rail-item' + (on ? ' is-on' : '') + '" href="#' + n[0] + '"' + (on ? ' aria-current="page"' : '') + '><span class="pill">' + I(n[2]) + '</span>' + n[1] + '</a>';
        }).join('') + '</nav>' +
        '<div class="car-main"><header class="nhead">' + back + '<h1>' + TITLES[r] + '</h1><p class="nstatus' + (S.f.dashcam ? '' : ' is-warn') + '">' + status + '</p></header>' +
        '<main class="web scroll r-' + parent + '">' + body + '</main></div>' + overlays + '</div>';
    }
    return '<div class="phoneframe">' +
      '<div class="pstat"><span class="num">9:41</span><svg viewBox="0 0 64 16" width="64" height="16" aria-hidden="true"><g fill="currentColor"><rect x="0" y="10" width="3" height="5" rx="1"/><rect x="5" y="7" width="3" height="8" rx="1"/><rect x="10" y="4" width="3" height="11" rx="1"/><rect x="15" y="1" width="3" height="14" rx="1"/><rect x="38" y="4.5" width="17" height="7" rx="1.5"/></g><rect x="36" y="2.5" width="22" height="11" rx="3" fill="none" stroke="currentColor" stroke-opacity=".5"/></svg></div>' +
      '<header class="ptop">' + (back || '<span class="ptop-mark">' + MARK + '</span>') + '<h1>' + TITLES[r] + '</h1>' +
      (r === 'live' ? '<button class="btn btn-tonal ptop-act" aria-haspopup="dialog" ' + A('sheet', '1') + '>' + I('more') + 'Actions</button>' : '') + '</header>' +
      '<main class="scroll pmain r-' + parent + '">' + body + '</main>' +
      '<nav class="pnav" aria-label="OverDrive">' + NAV.map(function (n) {
        var on = parent === n[0];
        return '<a class="' + (on ? 'is-on' : '') + '" href="#' + n[0] + '"' + (on ? ' aria-current="page"' : '') + '><span class="pill">' + I(n[2]) + '</span>' + n[1] + '</a>';
      }).join('') + '</nav>' + overlays + '</div>';
  }

  var lastRoute = '';
  function render(animate) {
    var r = route(), root = document.documentElement, dev = document.getElementById('device');
    root.setAttribute('data-theme', S.theme);
    if (car()) root.setAttribute('data-android-embed', '1'); else root.removeAttribute('data-android-embed');
    root.classList.toggle('is-shot', S.shot);
    Array.prototype.forEach.call(document.querySelectorAll('.pbar [data-act="set"]'), function (b) {
      b.setAttribute('aria-pressed', String(S[b.getAttribute('data-key')] === b.getAttribute('data-v')));
    });
    var before = {};
    Array.prototype.forEach.call(dev.querySelectorAll('[data-swap]'), function (el) { before[el.getAttribute('data-swap')] = el.innerHTML.replace(/sc\d+/g, ''); });
    var sc = dev.querySelector('.scroll'), top = sc && r === lastRoute ? sc.scrollTop : 0;
    var fk = document.activeElement && document.activeElement.getAttribute('data-k');
    uid = 0;
    dev.className = 'device ' + S.device;
    document.getElementById('screen').innerHTML = frame(r);
    sc = dev.querySelector('.scroll');
    if (sc) sc.scrollTop = top;
    if (animate && r === lastRoute) {
      Array.prototype.forEach.call(dev.querySelectorAll('[data-swap]'), function (el) {
        var k = el.getAttribute('data-swap');
        if (before[k] !== el.innerHTML.replace(/sc\d+/g, '')) el.classList.add('swap');
      });
    }
    var focus = S.confirm ? dev.querySelector('[data-act="cancel"]') : fk && dev.querySelector('[data-k="' + fk.replace(/"/g, '\\"') + '"]');
    if (focus) focus.focus({ preventScroll: true });
    lastRoute = r;
  }

  /* ---------- Actions ---------- */
  var toastTimer, clipTimer;
  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 2600);
  }
  function url() {
    var p = new URLSearchParams(location.search);
    ['device', 'theme', 'mode', 'scenario'].forEach(function (k) { p.set(k, S[k]); });
    try { history.replaceState(null, '', '?' + p.toString() + location.hash); } catch (e) { /* file:// may refuse */ }
  }
  function loadClip() {
    S.clipState = 'loading'; S.playing = false; S.menu = false;
    clearTimeout(clipTimer);
    clipTimer = setTimeout(function () { S.clipState = 'ready'; if (route() === 'recordings/clip') render(); }, 1400);
  }
  var ACT = {
    set: function (v, k) {
      S[k] = v;
      if (k === 'scenario') { reset(); S.tryHidden = false; }
      if (k === 'device') S.sheet = S.menu = S.confirm = false;
      url(); render(k === 'scenario' || k === 'mode');
    },
    mode: function () { S.mode = adv() ? 'simple' : 'advanced'; url(); render(true); },
    flag: function (v) { S.f[v] = !S.f[v]; render(true); },
    dashOn: function () { S.f.dashcam = true; render(true); toast('Dashcam on. Recording this drive.'); },
    fixStorage: function () { S.f.storage = true; render(true); toast('Older drive clips removed. Saved clips kept.'); },
    try: function () { S.mode = 'simple'; S.tryHidden = true; url(); render(true); toast('Simple mode on. Your settings are unchanged.'); },
    dismissTry: function () { S.tryHidden = true; render(true); },
    seg: function (v, k) { S.v[k] = v; render(true); },
    sw: function (v, k) { S.v[k] = !S.v[k]; render(true); },
    step: function (v) { S.v.cutoff = Math.min(50, Math.max(10, S.v.cutoff + Number(v))); render(true); },
    kind: function (v) { S.kind = v; if (v === 'all') S.who = ''; render(); },
    who: function (v) { S.who = S.who === v ? '' : v; render(); },
    cam: function (v) { S.cam = v; render(); },
    quality: function (v) { S.quality = v; render(); },
    listen: function () { S.listen = !S.listen; render(); },
    sheet: function (v) { S.sheet = v === '1'; render(); },
    clip: function (v) { S.clip = v; },
    menu: function () { S.menu = !S.menu; render(); },
    save: function () { var c = findClip(S.clip); c.saved = !c.saved; S.menu = false; render(); toast(c.saved ? 'Saved. This clip will never be replaced.' : 'Removed from saved clips.'); },
    ask: function () { S.menu = false; S.confirm = true; render(); },
    cancel: function () { S.confirm = false; render(); },
    del: function () { S.gone[S.clip] = true; S.confirm = false; location.hash = '#recordings'; toast('Clip deleted.'); },
    play: function () { if (S.clipState === 'ready') { S.playing = !S.playing; render(); } },
    showCustom: function () { S.showCustom = !S.showCustom; render(true); },
    toast: function (v) { toast(v); }
  };
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t) return;
    if (t.classList.contains('scrim') && e.target.closest('[data-stop]')) return;
    var fn = ACT[t.getAttribute('data-act')];
    if (fn) fn(t.getAttribute('data-v'), t.getAttribute('data-key'));
  });
  document.addEventListener('input', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-range');
    if (!k) return;
    S.v[k] = Number(e.target.value);
    e.target.style.setProperty('--p', (S.v[k] - 50) * 2 + '%');
    var out = document.querySelector('[data-out="' + k + '"]');
    if (out) out.textContent = S.v[k] + '%';
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (S.confirm || S.sheet || S.menu) { S.confirm = S.sheet = S.menu = false; render(); }
  });
  window.addEventListener('hashchange', function () {
    S.sheet = S.confirm = false;
    if (route() === 'recordings/clip') loadClip();
    render();
  });

  reset();
  render();
})();
