// The one place cover objects are drawn. To add one, add an entry named after
// the post's cover_object, then run scripts/render-covers.mjs.
//
// Grid: 320 x 180. Keep the drawing inside x 60 to 260 and y 20 to 158: the
// share image trims 6 units off the top and bottom.
// Outlines are navy ink by default. Fills: w white, a the stop's colour,
// s the stop's dark shade, k solid ink (no outline).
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
<rect class="w" x="96" y="20" width="128" height="138" rx="10"/>
<path class="a" d="M96 30a10 10 0 0 1 10-10h108a10 10 0 0 1 10 10v20H96z"/>
<path d="M112 71h46M112 98h56M112 125h38"/>
<path class="tick" d="M182 70l8 8 15-17M182 97l8 8 15-17"/>
<path class="tick" d="M185 118l15 15M200 118l-15 15"/>
<circle class="s" cx="224" cy="136" r="25"/>
<path class="w" d="M224 121l4.4 9 9.9 1.4-7.2 7 1.7 9.9-8.8-4.7-8.8 4.7 1.7-9.9-7.2-7 9.9-1.4z"/>`,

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
};
