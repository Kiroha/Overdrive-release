const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname, '../../main/assets/web/local/index.html'), 'utf8');
const between = (from, to) => {
    const start = html.indexOf(from), end = html.indexOf(to, start);
    assert.ok(start >= 0 && end > start, from);
    return html.slice(start, end);
};
// The buttons of the page, as a tap runs them.
const grid = between('<div class="dash-command-grid dash-command-grid-main">', '<div class="dash-pills"');
const taps = [...grid.matchAll(/onclick="([^"]+)"/g)].map(m => m[1]);
assert.equal(taps.length, 6);
const tap = part => taps.find(t => t.includes(part));
const asked = [], sent = [];
let loaded = true, guards = 0;
let answer;
const unlockButton = { classList: { contains: () => false } };
const BYD = { i18n: { t: key => loaded ? 't:' + key : null }, utils: { confirmDialog: o => { asked.push(o); return Promise.resolve(answer); } } };
const context = vm.createContext({ BYD, Date, window: {}, setTimeout() {},
    document: { addEventListener: (type, fn, capture) => { if (type === 'click' && capture) guards++; }, removeEventListener() {}, getElementById: id => id === 'dashCmdUnlock' ? unlockButton : null } });
BYD.dashboard = vm.runInContext('({' + between('            ignoreTapsBriefly: function(', '            refreshVehicleState: function(') + '})', context);
BYD.dashboard.command = (btn, url, payload) => sent.push([url, payload && payload.action]);
BYD.dashboard.glance = vm.runInContext('({' + between('                handleLockGlyphTap: function(', '                update: function(data, lockText') + '})', context);
const run = async (code, btn) => {
    asked.length = sent.length = guards = 0;
    vm.runInContext('(function(){' + code + '})', context).call(btn || { classList: { contains: () => false } });
    await new Promise(resolve => setImmediate(resolve));
};
(async () => {
    for (const [code, url, action, title, yes, danger, english] of [
        [tap("'unlock'") || tap('/unlock'), '/api/vehicle/unlock', undefined, 'liveview.unlock_confirm', 'dashboard.cmd_unlock', true, 'Unlock the car?'],
        [tap("'trunkOpen'") || tap("'open'"), '/api/vehicle/trunk', 'open', 'liveview.trunk_open_confirm', 'dashboard.cmd_trunk_open', false, 'Open the trunk?'],
        [tap("'trunkClose'") || tap("'close'"), '/api/vehicle/trunk', 'close', 'liveview.trunk_close_confirm', 'dashboard.cmd_trunk_close', true, 'Close the trunk?'],
        ['BYD.dashboard._glanceDoorsOverall = 1; BYD.dashboard.glance.handleLockGlyphTap()', '/api/vehicle/unlock', undefined, 'liveview.unlock_confirm', 'dashboard.cmd_unlock', true, 'Unlock the car?'],
    ]) {
        answer = false;
        await run(code);
        assert.deepEqual(asked.map(o => [o.title, o.body, o.confirmLabel, o.danger]),
            [['t:' + title + '_title', 't:' + title + '_body', 't:' + yes, danger]], code);
        assert.equal(guards, 1, 'a double tap must not answer: ' + code);
        assert.deepEqual(sent, [], 'cancelled: ' + code);
        // A tap before the texts have arrived still says what it is about.
        loaded = false;
        await run(code);
        assert.equal(asked[0].title, english, code);
        assert.ok(asked[0].body && asked[0].confirmLabel && asked[0].cancelLabel, code);
        loaded = true;
        answer = true;
        await run(code);
        assert.deepEqual(sent, [[url, action]], 'confirmed: ' + code);
        await run(code, { classList: { contains: () => true } });
        if (!code.includes('Glyph')) assert.equal(asked.length, 0, 'already on its way: ' + code);
    }
    // Nothing opens the car here: no question.
    for (const part of ['/vehicle/lock', '/flash', '/find-car']) {
        await run(tap(part));
        assert.equal(asked.length, 0, part);
        assert.equal(sent.length, 1, part);
    }
    console.log('dashboard access confirm: OK');
})().catch(e => { console.error(e); process.exit(1); });
