(function () {
    'use strict';
    // Frontend presentation only; independent of the protected-script banner.
    window.LuavexRelease = Object.freeze({ version: '2.4', upcomingVersion: '2.4', liveVersion: '2.4', name: 'Luavex 2.4', title: 'Luavex 2.4 — Lua & Luau Obfuscator' });
    document.querySelectorAll('[data-release-label]').forEach(node => {
        node.textContent = node.dataset.releaseLabel === 'version'
            ? window.LuavexRelease.version : window.LuavexRelease.name;
    });
})();
