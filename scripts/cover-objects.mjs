// The one place cover objects are drawn. To add one, add an entry named after
// the post's cover_object, then run scripts/render-covers.mjs.
//
// Grid: 320 x 180. Keep the drawing inside x 60 to 260 and y 20 to 158: the
// share image trims 6 units off the top and bottom.
// Outlines are navy ink by default. Fills: w white, a the stop's colour,
// s the stop's dark shade, k solid ink (no outline), l a white line.
// A picture is complete at rest, and carries no words.

export const OBJECTS = {
  "alarm-clock": `
<path d="M128 138l-14 18M192 138l14 18" stroke-width="7"/>
<path class="s" d="M93 64a27 27 0 0 1 43-31z"/>
<path class="s" d="M227 64a27 27 0 0 0-43-31z"/>
<path d="M160 40V26M148 25h24" stroke-width="5"/>
<circle class="a" cx="160" cy="96" r="56"/>
<circle class="w" cx="160" cy="96" r="42"/>
<path d="M160 61v7M160 124v7M125 96h7M188 96h7"/>
<path d="M160 96V73M160 96l20 12" stroke-width="6"/>
<circle class="k" cx="160" cy="96" r="6"/>`,

  "credit-card": `
<g transform="rotate(-7 160 90)">
<rect class="a" x="70" y="34" width="180" height="114" rx="14"/>
<rect class="w" x="90" y="60" width="38" height="29" rx="6"/>
<path d="M90 70h12v19M128 70h-12v19M102 75h14"/>
<path d="M142 66q7 9 0 18M152 61q11 14 0 28"/>
<path d="M92 112h24M128 112h24M164 112h24M200 112h24" stroke-width="7" stroke-dasharray="0.1 8"/>
<path d="M92 132h64" stroke-width="5"/>
<circle class="s" cx="210" cy="56" r="13"/>
<circle class="w" cx="228" cy="56" r="13" fill-opacity=".75"/>
</g>`,

  "folded-map": `
<path class="w" d="M68 44l62-20 60 20 62-20v112l-62 20-60-20-62 20z"/>
<path class="a" d="M130 24l60 20v112l-60-20z" fill-opacity=".3" stroke="none"/>
<path d="M130 24v112M190 44v112"/>
<path class="route" d="M94 126c24-28 40 4 62-18s18-42 60-36"/>
<circle class="k" cx="94" cy="126" r="7"/>
<path class="s" d="M218 74c-10-13-18-20-18-31a18 18 0 0 1 36 0c0 11-8 18-18 31z"/>
<circle class="w" cx="218" cy="43" r="7"/>`,

  "notebook": `
<rect class="w" x="108" y="30" width="112" height="128" rx="10"/>
<rect class="a" x="98" y="22" width="112" height="128" rx="10"/>
<rect class="w" x="128" y="44" width="62" height="38" rx="5"/>
<path d="M138 57h42M138 69h28"/>
<path d="M188 22v128" stroke-width="7"/>
<path d="M110 40H86M110 62H86M110 84H86M110 106H86M110 128H86" stroke-width="6"/>
<g transform="rotate(14 240 92)">
<path class="s" d="M231 34h18v94h-18z"/>
<path class="w" d="M231 128h18l-9 24z"/>
<path class="k" d="M236 142h8l-4 10z"/>
<path class="w" d="M231 34v-4a9 9 0 0 1 18 0v4z"/>
</g>`,

  "padlock": `
<path class="w" d="M118 86V60a42 42 0 0 1 84 0v26h-18V60a24 24 0 0 0-48 0v26z"/>
<rect class="a" x="100" y="78" width="120" height="78" rx="14"/>
<path class="s" d="M153 114l-5 24h24l-5-24z"/>
<circle class="s" cx="160" cy="108" r="12"/>`,

  "report-card": `
<rect class="w" x="66" y="34" width="172" height="118" rx="8"/>
<path class="a" d="M66 42a8 8 0 0 1 8-8h156a8 8 0 0 1 8 8v20H66z"/>
<path d="M66 92h172M66 122h172M126 62v90M164 62v90M202 62v90"/>
<path d="M80 77h30M80 107h30M80 137h30"/>
<g class="s"><circle cx="145" cy="77" r="8"/><circle cx="183" cy="107" r="8"/><circle cx="145" cy="137" r="8"/></g>
<path class="a" d="M222 58l-10 36 14-7 8 13 5-38zM250 58l8 36-13-7-9 13-4-38z"/>
<circle class="s" cx="236" cy="44" r="24"/>
<path class="w" d="M236 30l4 9 10 1-7.500 7 2 10-8.500-5-8.500 5 2-10-7.500-7 10-1z"/>`,

  "telephone": `
<path class="a" d="M112 78h96l30 66a9 9 0 0 1-8 13H90a9 9 0 0 1-8-13z"/>
<path d="M126 80V66M194 80V66" stroke-width="12"/>
<path class="s" d="M76 66c0-28 38-42 84-42s84 14 84 42v4a9 9 0 0 1-9 9h-25a9 9 0 0 1-9-9V58c-18-8-64-8-82 0v12a9 9 0 0 1-9 9H85a9 9 0 0 1-9-9z"/>
<circle class="w" cx="160" cy="118" r="29"/>
<circle class="a" cx="160" cy="118" r="9"/>
<path d="M160 100h.1M173 105h.1M178 118h.1M173 131h.1M147 105h.1M142 118h.1M147 131h.1M160 136h.1" stroke-width="8"/>
<path d="M86 134c-12-2-10-18-22-16s-4 20-16 20-6-20-18-18"/>`,

  "whiteboard": `
<path d="M96 134l-14 24M224 134l14 24" stroke-width="6"/>
<rect class="a" x="68" y="24" width="184" height="112" rx="10"/>
<rect class="w" x="78" y="34" width="164" height="92" rx="4"/>
<rect x="94" y="52" width="38" height="28" rx="5"/>
<rect class="a" x="188" y="80" width="38" height="28" rx="5"/>
<path class="route" d="M134 66c30 0 22 28 50 28"/>
<path class="tick" d="M179 87l8 7-8 7"/>
<path d="M96 96h30M96 108h20"/>
<rect class="s" x="182" y="130" width="34" height="11" rx="4"/>`,

  "welcome-mat": `
<path class="a" d="M94 52h132l34 92H60z"/>
<path d="M104 64h112l26 68H78z"/>
<path d="M94 52l2-10M116 52v-10M138 52v-10M160 52v-10M182 52v-10M204 52v-10M226 52l-2-10M60 144l-4 12M88 144l-2 12M116 144v12M144 144v12M176 144v12M204 144v12M232 144l2 12M260 144l4 12"/>
<g class="w" transform="rotate(-8 134 98)"><path d="M134 68c14 0 16 16 12 36h-24c-4-20-2-36 12-36zM123 111h22c2 20-24 20-22 0z"/></g>
<g class="w" transform="rotate(8 186 98)"><path d="M186 68c14 0 16 16 12 36h-24c-4-20-2-36 12-36zM175 111h22c2 20-24 20-22 0z"/></g>`,

  "front-door": `
<rect class="w" x="108" y="20" width="104" height="130" rx="4"/>
<rect class="a" x="120" y="32" width="80" height="118"/>
<path class="w" d="M136 68a24 24 0 0 1 48 0z"/>
<path d="M160 44v24"/>
<rect x="134" y="82" width="22" height="52" rx="3"/>
<rect x="164" y="82" width="22" height="52" rx="3"/>
<circle class="w" cx="189" cy="108" r="6"/>
<rect class="s" x="92" y="150" width="136" height="9" rx="3"/>
<path d="M88 66v12M80 58h16"/>
<path class="w" d="M80 58h16l-3 14H83z"/>`,

  "signpost": `
<path class="w" d="M153 24h14v132h-14z"/>
<path class="a" d="M104 34h88l20 17-20 17h-88z"/>
<path class="s" d="M216 80h-88l-20 17 20 17h88z"/>
<path class="w" d="M120 120h68l16 13-16 13h-68z"/>
<path d="M118 51h62M144 97h58"/>
<path d="M122 156h76" stroke-width="6"/>`,

  "toolbox": `
<path d="M128 70V52a8 8 0 0 1 8-8h48a8 8 0 0 1 8 8v18" stroke-width="10"/>
<rect class="a" x="72" y="70" width="176" height="84" rx="10"/>
<path class="s" d="M72 80a10 10 0 0 1 10-10h156a10 10 0 0 1 10 10v24H72z"/>
<rect class="w" x="104" y="94" width="22" height="24" rx="4"/>
<rect class="w" x="194" y="94" width="22" height="24" rx="4"/>`,

  "lantern": `
<circle cx="160" cy="33" r="12" stroke-width="6"/>
<path class="s" d="M128 62l14-18h36l14 18z"/>
<path class="w" d="M132 74h56q16 30 0 60h-56q-16-30 0-60z"/>
<path class="a" d="M160 85c5 13 16 18 16 28a16 16 0 0 1-32 0c0-10 11-15 16-28z"/>
<path d="M160 129v5M121 74v60M199 74v60" stroke-width="5"/>
<rect class="a" x="116" y="62" width="88" height="12" rx="4"/>
<rect class="a" x="112" y="134" width="96" height="22" rx="6"/>
<path class="tick" d="M98 88l-18-8M96 106H76M98 124l-18 8M222 88l18-8M224 106h20M222 124l18 8"/>`,

  "coffee-cup": `
<path class="w" d="M200 80h14a24 24 0 0 1 0 48h-18v-14h16a10 10 0 0 0 0-20h-12z"/>
<path class="a" d="M108 68h96v48a34 34 0 0 1-34 34h-28a34 34 0 0 1-34-34z"/>
<ellipse class="s" cx="156" cy="68" rx="48" ry="9"/>
<path d="M84 154h144" stroke-width="7"/>
<path d="M134 52c-10-10 10-16 0-28M156 48c-10-10 10-16 0-28M178 52c-10-10 10-16 0-28"/>`,

  "conveyor-belt": `
<rect class="w" x="62" y="108" width="196" height="32" rx="16"/>
<circle class="s" cx="80" cy="124" r="9"/><circle class="s" cx="120" cy="124" r="9"/><circle class="s" cx="160" cy="124" r="9"/><circle class="s" cx="200" cy="124" r="9"/><circle class="s" cx="240" cy="124" r="9"/>
<path d="M90 140v18M230 140v18" stroke-width="7"/>
<rect class="a" x="78" y="66" width="44" height="42" rx="4"/>
<rect class="a" x="140" y="66" width="44" height="42" rx="4"/>
<rect class="a" x="202" y="66" width="44" height="42" rx="4"/>
<path d="M100 66v16M162 66v16M224 66v16"/>
<path class="tick" d="M118 36h74M178 22l16 14-16 14"/>`,

  "parcel": `
<path class="a" d="M82 62l78 30v64l-78-30z"/>
<path class="s" d="M238 62l-78 30v64l78-30z"/>
<path class="w" d="M82 62l78-30 78 30-78 30z"/>
<path class="a" d="M112 50.5l78 30 18-7-78-30z"/>
<path class="a" d="M190 80.500v28l18-7V73.500z"/>
<path class="w" d="M96 98l40 15v22l-40-15z"/>
<path d="M104 110l24 9"/>`,

  "pager": `
<rect class="a" x="80" y="56" width="160" height="96" rx="20"/>
<path class="s" d="M104 56V42a6 6 0 0 1 6-6h44a6 6 0 0 1 6 6v14z"/>
<rect class="w" x="96" y="70" width="128" height="44" rx="8"/>
<path d="M110 84h68M110 99h44" stroke-width="5"/>
<circle class="s" cx="206" cy="92" r="6"/>
<rect class="w" x="100" y="126" width="30" height="14" rx="7"/>
<rect class="w" x="145" y="126" width="30" height="14" rx="7"/>
<rect class="s" x="190" y="126" width="30" height="14" rx="7"/>
<path d="M190 38q14 4 18 16M198 24q22 8 28 28"/>`,

  "game-controller": `
<path class="a" d="M116 48h88c30 0 42 30 48 64 6 36-4 44-18 42-16-3-22-30-40-30h-68c-18 0-24 27-40 30-14 2-24-6-18-42 6-34 18-64 48-64z"/>
<path class="w" d="M112 68h14v13h13v14h-13v13h-14V95H99V81h13z"/>
<circle class="w" cx="206" cy="72" r="8"/><circle class="w" cx="206" cy="104" r="8"/><circle class="s" cx="190" cy="88" r="8"/><circle class="s" cx="222" cy="88" r="8"/>
<path d="M148 66h8M164 66h8" stroke-width="6"/>
<path d="M160 48c0-14 18-10 18-24"/>`,

  "gate": `
<path class="s" d="M68 40h20v118H68zM232 40h20v118h-20z"/>
<path class="w" d="M64 28h28v13H64zM228 28h28v13h-28z"/>
<path class="a" d="M98 62h124v14H98zM98 98h124v14H98zM98 134h124v14H98z"/>
<path class="a" d="M108 134l92-58h22l-92 58z"/>
<path class="w" d="M98 52h14v104H98zM208 52h14v104h-14z"/>
<path d="M88 66h10M88 138h10" stroke-width="8"/>
<path d="M222 104h10" stroke-width="8"/>`,

  "wristband": `
<path class="a" fill-rule="evenodd" d="M160 34c54 0 94 22 94 52v20c0 30-40 52-94 52s-94-22-94-52V86c0-30 40-52 94-52zm0 14c-42 0-76 14-76 32s34 32 76 32 76-14 76-32-34-32-76-32z"/>
<path d="M66 88c0 28 42 50 94 50s94-22 94-50"/>
<path class="w" d="M108 116q52 14 104 0v30q-52 14-104 0z"/>
<circle class="s" cx="128" cy="138" r="7"/>
<path d="M146 134v14M154 135v14M164 135v14M170 134v14M180 133v14" stroke-width="3"/>`,

  "bookmark": `
<path class="s" d="M64 52q50-16 96 8 46-24 96-8v100q-50-14-96 8-46-22-96-8z"/>
<path class="w" d="M74 44q46-12 86 12 40-24 86-12v96q-46-10-86 12-40-22-86-12z"/>
<path d="M90 70q24-4 46 6M90 92q24-4 46 6M90 114q24-4 46 6M184 76q22-10 46-6M184 98q22-10 46-6M184 120q22-10 46-6"/>
<path class="a" d="M142 24h36v134l-18-18-18 18z"/>
<circle class="w" cx="160" cy="40" r="6"/>`,

  "balance-scale": `
<path class="w" d="M153 42h14v104h-14z"/>
<path class="s" d="M120 146h80l10 12H110z"/>
<path d="M88 34l144 20" stroke-width="7"/>
<circle class="a" cx="160" cy="44" r="10"/>
<path d="M88 34l-24 60M88 34l24 60M232 54l-24 56M232 54l24 56"/>
<path class="a" d="M60 94h56a28 20 0 0 1-56 0z"/>
<path class="a" d="M204 110h56a28 20 0 0 1-56 0z"/>
<rect class="s" x="76" y="74" width="24" height="20" rx="3"/>`,

  "traffic-light": `
<path d="M160 142v16M136 158h48" stroke-width="7"/>
<rect class="s" x="128" y="20" width="64" height="124" rx="16"/>
<circle class="w" cx="160" cy="44" r="15"/>
<circle class="w" cx="160" cy="82" r="15"/>
<circle class="a" cx="160" cy="120" r="15"/>
<path d="M128 34h-18l18 18M128 72h-18l18 18M128 110h-18l18 18M192 34h18l-18 18M192 72h18l-18 18M192 110h18l-18 18"/>
<path class="tick" d="M208 120h22M205 137l18 11"/>`,

  "fire-alarm": `
<rect class="a" x="108" y="26" width="104" height="130" rx="14"/>
<path class="w" d="M160 38c4 12 18 17 18 33a18 18 0 0 1-36 0c0-8 4-13 8-16 0 6 3 9 6 9 4-8 0-16 4-26z"/>
<rect class="w" x="124" y="98" width="72" height="44" rx="6"/>
<path class="s" d="M134 108h52v11h-19v15h-14v-15h-19z"/>
<path d="M92 50q-14 18 0 36M76 40q-24 28 0 56M228 50q14 18 0 36M244 40q24 28 0 56"/>`,

  "window": `
<rect class="w" x="68" y="34" width="84" height="108" rx="4"/>
<rect class="w" x="168" y="34" width="84" height="108" rx="4"/>
<rect x="77" y="43" width="66" height="90"/>
<path class="a" d="M92 72h36l8 26H84z"/>
<path d="M110 98v35M96 133h28M110 43v29"/>
<rect class="k" x="177" y="43" width="66" height="90"/>
<path class="l" d="M210 43v90M177 88h66"/>
<path class="w" d="M60 142h100v11H60zM160 142h100v11H160z"/>
<path class="tick" d="M110 26V16M84 28l-7-9M136 28l7-9M60 62H50M60 88H48M60 114H50"/>`,

  "clipboard": `
<rect class="s" x="98" y="32" width="124" height="126" rx="10"/>
<rect class="w" x="110" y="46" width="100" height="102" rx="3"/>
<path class="a" d="M132 46V32a5 5 0 0 1 5-5h12a11 11 0 0 1 22 0h12a5 5 0 0 1 5 5v14z"/>
<path d="M122 68h12v12h-12zM122 94h12v12h-12zM122 120h12v12h-12z"/>
<path d="M146 74h50M146 100h50M146 126h36"/>
<path class="tick" d="M124 72l5 6 11-13M124 98l5 6 11-13"/>`,

  "velvet-rope": `
<path class="a" d="M94 58q66 96 132 0v20q-66 92-132 0z"/>
<path class="w" d="M76 52h16v96H76zM228 52h16v96h-16z"/>
<circle class="s" cx="84" cy="44" r="13"/><circle class="s" cx="236" cy="44" r="13"/>
<path class="s" d="M62 158c0-14 44-14 44 0zM214 158c0-14 44-14 44 0z"/>
<rect class="s" x="90" y="56" width="11" height="24" rx="4"/><rect class="s" x="219" y="56" width="11" height="24" rx="4"/>`,

  "stop-sign": `
<path class="w" d="M153 118h14v40h-14z"/>
<path class="a" d="M135 20h50l35 35v50l-35 35h-50l-35-35V55z"/>
<path class="l" d="M139 29h42l30 30v42l-30 30h-42l-30-30V59z"/>
<path class="w" d="M141 112c-6-8-14-18-18-28-2-6 6-8 10-3l8 10V55c0-8 11-8 11 0v22-29c0-8 11-8 11 0v29-26c0-8 11-8 11 0v28-18c0-8 11-8 11 0v34c0 12-6 21-13 25h-22c-4-2-7-5-9-8z"/>`,

  "key": `
<g transform="rotate(-18 160 90)">
<path class="a" d="M140 80h104v20h-12v24h-16v-12h-10v18h-16v-30h-50z"/>
<circle class="a" cx="112" cy="90" r="42"/>
<circle class="w" cx="102" cy="90" r="15"/>
</g>`,

  "push-button": `
<path class="w" d="M76 118h168v26a12 12 0 0 1-12 12H88a12 12 0 0 1-12-12z"/>
<ellipse class="s" cx="160" cy="118" rx="84" ry="18"/>
<path class="a" d="M108 114V92c0-52 104-52 104 0v22c-18 14-86 14-104 0z"/>
<path d="M124 88c3-17 17-25 30-26" class="l"/>
<path class="tick" d="M160 40V22M112 52L98 38M208 52l14-14"/>`,

  "rubber-stamp": `
<path class="a" d="M142 62c-18-14-10-42 18-42s36 28 18 42c-6 8-6 20 0 30h-36c6-10 6-22 0-30z"/>
<path class="s" d="M108 92h104a8 8 0 0 1 8 8v20H100v-20a8 8 0 0 1 8-8z"/>
<path class="w" d="M96 120h128v12H96z"/>
<rect x="100" y="141" width="120" height="17" rx="4" stroke-dasharray="14 7"/>
<path class="tick" d="M146 149l8 5 18-11"/>`,

  "pinned-note": `
<g transform="rotate(5 160 92)">
<path class="w" d="M98 40h124v92l-26 26H98z"/>
<path class="a" d="M222 132l-26 26v-26z"/>
<path d="M116 74h88M116 96h88M116 118h56"/>
</g>
<path d="M162 46l-10 20" stroke-width="4"/>
<circle class="s" cx="168" cy="36" r="17"/>
<circle class="a" cx="168" cy="36" r="7"/>`,

  "folder": `
<path class="s" d="M76 46a8 8 0 0 1 8-8h50l16 16h86a8 8 0 0 1 8 8v86H76z"/>
<path class="w" d="M92 62h136v60H92z"/>
<path class="a" d="M62 82a6 6 0 0 1 6-7h184a6 6 0 0 1 6 7l-12 68a9 9 0 0 1-9 7H83a9 9 0 0 1-9-7z"/>
<rect class="w" x="136" y="112" width="48" height="24" rx="12" stroke="none"/>
<path d="M152 123v-5a8 8 0 0 1 16 0v5M148 123h24v9h-24z"/>`,

  "fuel-gauge": `
<path class="a" d="M66 150v-26a94 94 0 0 1 188 0v26z"/>
<path class="w" d="M82 138v-14a78 78 0 0 1 156 0v14z"/>
<path d="M92 124h12M112 76l8 8M160 56v12M208 76l-8 8M228 124h-12"/>
<path class="tick" d="M90 118a70 70 0 0 1 10-28"/>
<path d="M160 126L100 112" stroke-width="7"/>
<circle class="k" cx="160" cy="126" r="11"/>
<path class="s" d="M192 96h20v30h-20z"/>
<path d="M212 104h7v17q7 4 7-3v-16l-8-8M196 102h12"/>`,

  "lighthouse": `
<path class="s" d="M86 44l52 6v10l-52 14zM234 44l-52 6v10l52 14z"/>
<path class="w" d="M136 66h48l14 82h-76z"/>
<path class="a" d="M133 84h54l4 22h-62zM126 126h68l3 16h-74z"/>
<rect class="w" x="142" y="42" width="36" height="24"/>
<path class="s" d="M136 44l24-22 24 22zM130 64h60v8h-60z"/>
<path d="M160 44v20"/>
<path class="a" d="M82 158q12-18 34-10 10-8 24-2h52q22-8 38 12z"/>`,

  "dominoes": `
<path d="M62 154h196" stroke-width="5"/>
<g transform="rotate(68 108 152)"><rect class="w" x="80" y="76" width="28" height="76" rx="4"/><path d="M80 114h28"/><path d="M94 95h.1M94 133h.1" stroke-width="9"/></g>
<g transform="rotate(42 160 152)"><rect class="a" x="132" y="72" width="28" height="80" rx="4"/><path d="M132 112h28"/><path d="M146 92h.1M140 126h.1M152 138h.1" stroke-width="9"/></g>
<g transform="rotate(20 199 152)"><rect class="w" x="171" y="70" width="28" height="82" rx="4"/><path d="M171 111h28"/><path d="M185 90h.1M179 124h.1M191 138h.1" stroke-width="9"/></g>
<rect class="a" x="224" y="70" width="28" height="82" rx="4"/><path d="M224 111h28"/><path d="M238 90h.1M238 132h.1" stroke-width="9"/>`,

  "envelope": `
<rect class="w" x="70" y="42" width="180" height="112" rx="8"/>
<path d="M74 150l62-54M246 150l-62-54"/>
<path class="a" d="M70 48l80 62q10 7 20 0l80-62a8 8 0 0 0-8-6H78a8 8 0 0 0-8 6z"/>
<circle class="s" cx="160" cy="113" r="17"/>
<path class="l" d="M160 104v10M160 122h.1"/>`,

  "door-sign": `
<path class="a" d="M132 22h56a16 16 0 0 1 16 16v104a16 16 0 0 1-16 16h-56a16 16 0 0 1-16-16V38a16 16 0 0 1 16-16zm28 14a21 21 0 1 0 .1 0zM149 34l-20-12h16l12 12z"/>
<rect class="w" x="128" y="90" width="64" height="56" rx="8"/>
<circle class="s" cx="160" cy="118" r="18"/>
<path class="l" stroke-width="6" d="M150 118h20"/>`,

  "hourglass": `
<path class="w" d="M116 34h88c0 30-24 42-36 56 12 14 36 26 36 56h-88c0-30 24-42 36-56-12-14-36-26-36-56z"/>
<path class="a" d="M134 62h52c-8 12-20 18-26 28-6-10-18-16-26-28zM122 144c4-20 22-22 38-36 16 14 34 16 38 36z"/>
<path d="M160 90v20" stroke-dasharray="3 6"/>
<rect class="s" x="100" y="22" width="120" height="13" rx="5"/>
<rect class="s" x="100" y="145" width="120" height="13" rx="5"/>
<path d="M108 35v110M212 35v110" stroke-width="5"/>`,

  "motion-sensor": `
<path class="s" d="M66 40h16v100H66z"/>
<rect class="w" x="82" y="54" width="42" height="72" rx="8"/>
<path class="a" d="M124 62c36 6 36 50 0 56z"/>
<path d="M124 76h22M124 90h27M124 104h22"/>
<circle class="s" cx="103" cy="68" r="5"/>
<path class="route" d="M166 68q16 22 0 44M184 56q26 34 0 68"/>
<circle class="a" cx="236" cy="54" r="13"/>
<path d="M234 74l-6 40M228 114l-16 34M228 114l20 14 2 24M232 82l-18 14M232 82l16 18h10" stroke-width="7"/>`,

  "house": `
<path class="s" d="M204 34h20v36h-20z"/>
<path class="w" d="M84 76h152v80H84z"/>
<path class="a" d="M64 84l96-64 96 64z"/>
<circle class="w" cx="160" cy="58" r="11"/>
<path d="M92 140h136"/>
<rect class="a" x="100" y="120" width="56" height="20" rx="6"/>
<path d="M112 130h.1" stroke-width="7"/>
<rect class="s" x="172" y="94" width="46" height="46" rx="6"/>
<path class="l" d="M184 102v24M196 102v24M208 102v24"/>
<path d="M106 156v-6M214 156v-6"/>`,

  "checklist": `
<rect class="a" x="96" y="26" width="128" height="132" rx="12"/>
<rect class="w" x="108" y="38" width="104" height="108" rx="6"/>
<rect class="s" x="132" y="20" width="56" height="18" rx="6"/>
<path class="tick" d="M122 66l7 7 13-14"/>
<path d="M150 66h48"/>
<path class="tick" d="M122 94l7 7 13-14"/>
<path d="M150 94h48"/>
<path class="tick" d="M122 122l7 7 13-14"/>
<path d="M150 122h36"/>`,

  "binder": `
<rect class="a" x="84" y="26" width="152" height="130" rx="10"/>
<rect class="w" x="120" y="34" width="108" height="114" rx="5"/>
<rect class="s" x="84" y="26" width="32" height="130" rx="8"/>
<circle class="w" cx="100" cy="56" r="6"/>
<circle class="w" cx="100" cy="91" r="6"/>
<circle class="w" cx="100" cy="126" r="6"/>
<path d="M136 58h74M136 78h62M136 98h74M136 118h50"/>
<path class="a" d="M228 46h16v20h-16zM228 76h16v20h-16zM228 106h16v20h-16z"/>`,

  "workbench": `
<rect class="a" x="72" y="72" width="176" height="18" rx="5"/>
<path class="s" d="M88 90h16v64H88zM216 90h16v64h-16z"/>
<path d="M104 134h112" stroke-width="6"/>
<rect class="w" x="92" y="34" width="56" height="38" rx="6"/>
<path d="M104 48h32M104 59h22"/>
<rect class="w" x="172" y="34" width="56" height="38" rx="6"/>
<path class="tick" d="M188 53l7 7 15-15"/>`,

  "rail-switch": `
<path class="s" d="M68 148h184v12H68z"/>
<path d="M96 148L134 34M164 148L182 34M144 148L224 44M198 148L252 68" stroke-width="6"/>
<path d="M106 122h56M116 94h54M126 66h52"/>
<rect class="a" x="78" y="88" width="28" height="44" rx="6"/>
<path d="M92 88V52" stroke-width="6"/>
<circle class="w" cx="92" cy="48" r="10"/>`,

  "blueprint": `
<rect class="a" x="78" y="32" width="164" height="118" rx="8"/>
<rect class="w" x="92" y="44" width="136" height="94" rx="4"/>
<path class="l" d="M126 44v94M160 44v94M194 44v94M92 75h136M92 106h136"/>
<rect class="s" x="108" y="58" width="44" height="36" rx="3"/>
<rect class="s" x="166" y="82" width="46" height="42" rx="3"/>
<path class="tick" d="M114 118h36"/>`,

  "index-card": `
<rect class="s" x="76" y="48" width="168" height="104" rx="8"/>
<path class="a" d="M84 48V34a6 6 0 0 1 6-6h56a6 6 0 0 1 6 6v14z"/>
<rect class="w" x="86" y="56" width="148" height="86" rx="4"/>
<path class="a" d="M86 74h148"/>
<path d="M104 94h112M104 112h96M104 130h72"/>`,

  "spyglass": `
<circle class="a" cx="142" cy="82" r="48"/>
<circle class="w" cx="142" cy="82" r="34"/>
<path class="s" d="M178 112l44 40a10 10 0 0 1-14 14l-44-40z"/>
<path class="l" d="M124 70a24 24 0 0 1 28-10"/>
<path class="tick" d="M128 86l10 10 20-22"/>`,

  "two-lenses": `
<circle class="s" cx="122" cy="90" r="46"/>
<circle class="w" cx="122" cy="90" r="32"/>
<circle class="a" cx="198" cy="90" r="46"/>
<circle class="w" cx="198" cy="90" r="32"/>
<path d="M150 66c6 12 6 36 0 48M170 66c-6 12-6 36 0 48"/>
<path class="tick" d="M184 90l9 9 18-19"/>
<path d="M76 90H58M244 90h18" stroke-width="6"/>`,

  "stacked-pages": `
<rect class="s" x="116" y="26" width="122" height="98" rx="8"/>
<rect class="a" x="98" y="42" width="122" height="98" rx="8"/>
<rect class="w" x="80" y="58" width="122" height="98" rx="8"/>
<path class="a" d="M80 76h122"/>
<path d="M98 98h86M98 116h68M98 134h50"/>`,

  "receipt-slip": `
<path class="w" d="M98 24h124v130l-15-9-16 9-15-9-16 9-16-9-15 9-16-9-15 9z"/>
<circle class="a" cx="160" cy="62" r="22"/>
<path class="l" d="M150 62l7 7 14-15" stroke-width="5"/>
<path d="M122 102h76M122 118h62M122 134h46"/>`,

  "glass-box": `
<path class="w" d="M104 34h112l24 22v96H80V56z"/>
<path class="a" d="M80 56h112v96H80z" fill-opacity=".28"/>
<path d="M104 34l-24 22M216 34l-24 22M192 56v96M240 56h-48"/>
<rect class="s" x="114" y="84" width="46" height="44" rx="7"/>
<circle class="w" cx="137" cy="106" r="10"/>
<path class="l" d="M92 70h16M92 84h8"/>`,

  "three-doors": `
<path d="M64 152h192" stroke-width="5"/>
<path class="w" d="M74 152V78a22 22 0 0 1 44 0v74z"/>
<circle class="s" cx="107" cy="112" r="3.5"/>
<path class="a" d="M136 152V56a24 24 0 0 1 48 0v96z"/>
<circle class="w" cx="173" cy="104" r="4"/>
<path class="s" d="M202 152V38a22 22 0 0 1 44 0v114z"/>
<circle class="w" cx="235" cy="96" r="3.5"/>`,

  "playbook-card": `
<rect class="a" x="72" y="24" width="176" height="132" rx="12"/>
<rect class="w" x="82" y="34" width="156" height="112" rx="6"/>
<path d="M84 100h152" stroke-dasharray="8 8"/>
<circle class="w" cx="108" cy="122" r="9"/>
<circle class="w" cx="144" cy="122" r="9"/>
<circle class="s" cx="180" cy="122" r="9"/>
<path d="M101 63l14 14M115 63l-14 14M149 55l14 14M163 55l-14 14M186 77l14 14M200 77l-14 14" stroke-width="5"/>
<path class="route" d="M180 112c2-24 26-26 38-60"/>
<path class="tick" d="M205 56l13-7 3 15"/>`,

  "memo-tray": `
<path class="s" d="M88 94h144l14 16v38a8 8 0 0 1-8 8H82a8 8 0 0 1-8-8v-38z"/>
<g transform="rotate(-3 160 80)">
<rect class="w" x="104" y="24" width="112" height="104" rx="6"/>
<path class="a" d="M104 30a6 6 0 0 1 6-6h100a6 6 0 0 1 6 6v14H104z"/>
<path d="M120 62h52M120 76h66M120 90h56M120 104h38"/>
<circle class="a" cx="204" cy="94" r="18"/>
<path class="l" stroke-width="5" d="M196 94l5 6 11-12"/>
</g>
<path class="a" d="M74 114h56a10 10 0 0 0 10 10h40a10 10 0 0 0 10-10h56v34a8 8 0 0 1-8 8H82a8 8 0 0 1-8-8z"/>`,

  "card-drawer": `
<rect class="s" x="86" y="24" width="148" height="82" rx="8"/>
<rect class="k" x="98" y="34" width="124" height="62" rx="3"/>
<path class="a" d="M110 56h60V44a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v12h4v44H110z"/>
<path class="w" d="M104 69h38V57a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v12h38v35H104z"/>
<path class="w" d="M98 82h6V70a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v12h82v24H98z"/>
<path d="M112 94h64"/>
<path class="a" d="M72 104l26-28v28zM248 104l-26-28v28z"/>
<rect class="a" x="72" y="104" width="176" height="50" rx="6"/>
<rect class="w" x="128" y="114" width="64" height="22" rx="4"/>
<path class="s" d="M140 136h40a8 8 0 0 1-8 8h-24a8 8 0 0 1-8-8z"/>`,

  "sorting-tray": `
<g transform="rotate(-8 160 82)">
<rect class="a" x="98" y="42" width="22" height="20" rx="3"/>
<rect class="s" x="134" y="38" width="24" height="24" rx="3"/>
<rect class="a" x="172" y="44" width="20" height="18" rx="3"/>
<rect class="w" x="204" y="40" width="22" height="22" rx="3"/>
<rect class="w" x="78" y="62" width="164" height="32" rx="5"/>
<path d="M102 62v32M126 62v32M150 62v32M174 62v32M198 62v32M222 62v32M78 78h164"/>
<rect class="a" x="70" y="54" width="12" height="48" rx="4"/>
<rect class="a" x="238" y="54" width="12" height="48" rx="4"/>
<rect class="s" x="70" y="90" width="180" height="11" rx="4"/>
</g>
<path d="M118 112v12M160 108v14M198 102v18" stroke-dasharray="4 5"/>
<circle class="s" cx="118" cy="136" r="9"/>
<circle class="w" cx="144" cy="148" r="7"/>
<circle class="a" cx="168" cy="134" r="8"/>
<circle class="s" cx="198" cy="142" r="10"/>
<circle class="w" cx="222" cy="126" r="6"/>`,

  "vault-dial": `
<rect class="s" x="86" y="22" width="148" height="134" rx="22"/>
<rect class="w" x="72" y="44" width="22" height="22" rx="5"/>
<rect class="w" x="72" y="112" width="22" height="22" rx="5"/>
<path d="M83 44v90" stroke-width="4"/>
<rect class="w" x="224" y="48" width="24" height="14" rx="5"/>
<rect class="w" x="224" y="82" width="24" height="14" rx="5"/>
<rect class="w" x="224" y="116" width="24" height="14" rx="5"/>
<circle class="a" cx="160" cy="89" r="52"/>
<circle class="w" cx="160" cy="89" r="36"/>
<path d="M160 56v9M160 113v9M127 89h9M184 89h9M137 66l6 6M177 106l6 6M183 66l-6 6M143 106l-6 6"/>
<path d="M160 89V66M160 89l20 12M160 89l-20 12" stroke-width="6"/>
<circle class="s" cx="160" cy="89" r="13"/>
<path class="l" d="M160 79v6" stroke-width="4"/>
<path class="k" d="M154 44l6 10 6-10z"/>`,

  "bar-chart": `
<rect class="w" x="68" y="26" width="184" height="128" rx="12"/>
<path d="M88 134h144M88 134V46" stroke-width="4"/>
<rect class="a" x="102" y="106" width="22" height="28" rx="3"/>
<rect class="a" x="134" y="84" width="22" height="50" rx="3"/>
<rect class="s" x="166" y="64" width="22" height="70" rx="3"/>
<rect class="a" x="198" y="92" width="22" height="42" rx="3"/>
<path class="route" d="M113 94l32-22 32-18 32 24" stroke-width="4"/>
<circle class="w" cx="113" cy="94" r="5"/>
<circle class="w" cx="145" cy="72" r="5"/>
<circle class="s" cx="177" cy="54" r="6"/>
<circle class="w" cx="209" cy="78" r="5"/>`,

  "stopwatch": `
<path d="M160 40V26M144 26h32" stroke-width="7"/>
<path d="M204 52l12-12" stroke-width="7"/>
<path d="M210 34l12 12" stroke-width="6"/>
<circle class="a" cx="160" cy="98" r="58"/>
<circle class="w" cx="160" cy="98" r="44"/>
<path d="M160 60v8M160 128v8M122 98h8M190 98h8M133 71l6 6M187 71l-6 6M133 125l6-6M187 125l-6-6"/>
<path class="s" d="M160 98V68a30 30 0 0 1 25 14z" opacity=".35"/>
<path d="M160 98V70M160 98l20-12" stroke-width="6"/>
<circle class="k" cx="160" cy="98" r="6"/>`,

  "plan-scroll": `
<rect class="w" x="86" y="38" width="148" height="104" rx="4"/>
<rect class="a" x="72" y="24" width="176" height="22" rx="11"/>
<rect class="s" x="72" y="134" width="176" height="22" rx="11"/>
<circle class="w" cx="84" cy="35" r="5"/>
<circle class="w" cx="236" cy="145" r="5"/>
<path d="M106 64h72M106 82h108M106 100h88M106 118h54"/>
<circle class="s" cx="206" cy="112" r="14"/>
<path class="l" d="M200 112l4 4 8-9" stroke-width="3.5"/>`,
};
