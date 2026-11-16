(function () {
    'use strict';
    const releases = [
        Object.freeze({
            version: 'Luavex 2.5 — A New Era of Protection',
            status: 'Current',
            groups: Object.freeze({
                'Protection Profiles': Object.freeze([
                    'Choose Balanced for the standard protection profile, or Velocity for the established packed format and standard VM dispatcher.',
                    'Fortress adds payload and metadata integrity checks. Phantom varies constants and VM handler layout between builds.',
                    'Set a preferred profile or edit individual Custom options in the workspace. Completed builds show the profile applied.'
                ]),
                'Protection Engine & Compatibility': Object.freeze([
                    'Bytecode V3 extends the Hybrid VM with build-specific encoding. Balanced, Fortress and Phantom use the new format.',
                    'Custom can vary constants and VM handlers, add integrity checks, or combine supported adjacent instructions.',
                    'Hosted builds continue to use signed delivery. Existing 2.3 and 2.4 hosted formats remain supported.'
                ]),
                'Discord Pilot': Object.freeze([
                    'Attach a Lua or Luau file to /obfuscate and choose a script name and protection preset. The bot reports when your daily allowance resets.',
                    'Browse storage, rename scripts, and confirm deletion. Saved pilot scripts stay in your library until you delete them, subject to storage limits.',
                    'Generate private, short-lived download links that require the same Discord account and can be used once.',
                    'The Discord pilot has a separate script library from the production website.'
                ])
            })
        }),
        Object.freeze({
            version: 'Luavex 2.4 — Performance & Stability Update',
            status: 'Previous',
            groups: Object.freeze({
                'What’s New': Object.freeze([
                    'Refined protected output with clearer version branding.',
                    'Hosted builds now use Luavex 2.4.'
                ])
            })
        }),
        Object.freeze({
            version: 'Luavex 2.3 — The Next Chapter',
            status: 'Previous',
            groups: Object.freeze({
                New: Object.freeze(['Redesigned workspace and interface.', 'Personal script storage.', 'Save and manage protected scripts.', 'Open, rename and download saved scripts.', 'Account details saved across sessions.']),
                Improved: Object.freeze(['Smoother editing and builds.', 'Cleaner navigation and mobile layout.', 'Easier script organization.'])
            })
        }),
        Object.freeze({version:'Luavex 2.2 — Runtime Integrity & Authorization',status:'Previous',groups:Object.freeze({Improved:Object.freeze(["Strengthened server-authorized runtime execution.","Improved invocation and context isolation.","Expanded runtime integrity validation and per-build execution diversity.","Reduced recovered material lifetime through bounded lazy recovery.","Added capability-aware compatibility profiles.","Improved replay and malformed-context resistance.","Runtime consistency, size and performance maintenance."])})}),
        Object.freeze({
            version: 'Luavex 2.1 — Runtime Execution Diversity', status: 'Previous',
            groups: Object.freeze({
                Improved: Object.freeze([
                    'More build-specific variation in protected execution and data handling.',
                    'Broader runtime layout diversity with less structural repetition across builds.',
                    'Continued runtime compatibility and stability improvements.'
                ]),
                Fixed: Object.freeze(['Corrected a continuation-state issue affecting valid scripts.'])
            })
        }),
        Object.freeze({
            version: 'Luavex 2.0 — VM Architecture Redesign', status: 'Previous',
            groups: Object.freeze({
                Improved: Object.freeze([
                    'Redesigned protected runtime with layered loading and execution.',
                    'Greater variation in execution and structure across builds.',
                    'Tighter state isolation and clearer separation between loading and protected execution.',
                    'Runtime performance and compatibility improvements.'
                ]),
                'Website & experience': Object.freeze([
                    'Refreshed website with a consistent landing and workspace design.',
                    'Improved responsive layouts, keyboard navigation and accessibility.',
                    'Refined background motion with reduced-motion support.'
                ])
            })
        }),
        Object.freeze({
            version: 'Version 1.9', status: 'Previous',
            groups: Object.freeze({
                Added: Object.freeze([
                    'Deep Constant Protection.'
                ]),
                Improved: Object.freeze([
                    'Greater variation in protected output across builds.',
                    'More consistent runtime handling of protected data.',
                    'Broader validation across varied build conditions.'
                ])
            })
        }),
        Object.freeze({
            version: 'Version 1.8', status: 'Previous',
            groups: Object.freeze({
                Added: Object.freeze([
                    'Expanded protection for generated scripts.',
                    'Additional safeguards for runtime integrity and ownership attribution.'
                ]),
                Improved: Object.freeze([
                    'Greater diversity in protected output.',
                    'Improved resilience against tampering and compatibility issues.'
                ])
            })
        }),
        Object.freeze({
            version: 'Version 1.7 Beta', status: 'Previous',
            groups: Object.freeze({
                Added: Object.freeze(['Instruction dependency protection', 'Per-invocation prototype activation state', 'Cross-layer integrity binding', 'Structural runtime control-flow diversity']),
                Improved: Object.freeze(['Cross-build and cross-prototype isolation', 'Runtime state diversity across builds', 'Callback and closure integrity integration', 'Tamper resistance for instruction structure and runtime transitions'])
            })
        }),
        Object.freeze({
            version: 'Version 1.6 Beta', status: 'Previous Beta',
            groups: Object.freeze({
                Added: Object.freeze(['Strengthened server-backed runtime validation', 'Replay-resistant request handling', 'Signed runtime responses']),
                Improved: Object.freeze(['Build and session binding', 'Delayed runtime materialization', 'Callback and runtime semantics']),
                Fixed: Object.freeze(['Compatibility and release-path issues'])
            })
        }),
        Object.freeze({
            version: 'Version 1.5 Beta', status: 'Previous Beta',
            groups: Object.freeze({
                Added: Object.freeze(['Build-specific VM layouts', 'Expanded protected runtime representation', 'Data-bearing Unicode payload markers']),
                Improved: Object.freeze(['VM structural diversity', 'Runtime integrity', 'Build-to-build output diversity', 'Protected instruction handling']),
                Fixed: Object.freeze(['Discord OAuth return routing', 'Compatibility and release-path issues'])
            })
        }),
        Object.freeze({
            version: 'Version 1.4 Beta', status: 'Previous Beta',
            groups: Object.freeze({
                Added: Object.freeze(['Static remote Lua protection']),
                Improved: Object.freeze(['Secure resource delivery', 'Larger remote Lua sources', 'Runtime integrity']),
                Fixed: Object.freeze(['Compatibility', 'Workspace UI and editor alignment'])
            })
        }),
        Object.freeze({
            version: 'Version 1.3', status: 'Previous Beta',
            groups: Object.freeze({
                Added: Object.freeze(['Versioned Luavex output signature', 'Unified protection workflow']),
                Improved: Object.freeze(['Protection settings', 'Public service routing', 'Deployment readiness', 'Output consistency']),
                Fixed: Object.freeze(['Outdated engine choices', 'Redundant interface labels', 'Public error feedback'])
            })
        }),
        Object.freeze({
            version: 'Version 1.2', status: 'Previous Beta',
            groups: Object.freeze({
                Added: Object.freeze(['Discord account integration', 'Account-based build history', 'Live build progress']),
                Improved: Object.freeze(['Workspace and menu design', 'Build animation', 'Mobile experience', 'Protection systems', 'Lua/Luau compatibility']),
                Fixed: Object.freeze(['Build stability', 'Protection settings', 'Local development access', 'Error feedback'])
            })
        }),
        Object.freeze({
            version: 'Version 1.1', status: 'Previous Beta',
            groups: Object.freeze({
                Added: Object.freeze(['Progressive build transition preview', 'Clearer workspace status feedback']),
                Improved: Object.freeze(['Workspace navigation', 'Protection settings', 'Lua/Luau script compatibility']),
                Fixed: Object.freeze(['Method and callback compatibility', 'Output validation and build stability'])
            })
        }),
        Object.freeze({
            version: 'Version 1.0', status: 'Archive',
            groups: Object.freeze({
                Added: Object.freeze(['Initial public beta', 'Protection settings', 'Local build history']),
                Improved: Object.freeze(['Build reporting', 'Large-script handling', 'General Lua/Luau compatibility']),
                Fixed: Object.freeze(['Early compatibility and validation issues'])
            })
        })
    ];
    window.SukaRedChangelog = Object.freeze(releases);
})();
