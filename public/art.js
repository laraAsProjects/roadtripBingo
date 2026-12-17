// Drawings and their movements from the approved design page (owner's private notes,
// rounds 1-5, decided 17.12.2026): animals 1-12, road scene R1 (tunnel), logo I, app icon I-mini, celebrations F1-F3.
// Plain SVG strings; the movements are in anim.css. Works in the browser (window.RBArt) and in Node (tools/).
(function (root) {
const E='#22283B',BL='#F09C76';
const eyeArc=(x,y,c=E)=>`<path d="M${x},${y} q5,-5 10,0" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const blush=(x,y,rx=6,ry=3.6)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${BL}" opacity=".7"/>`;
const smile=(x,y,w=10)=>`<path d="M${x},${y} q${w/2},${w*.35} ${w},0" stroke="${E}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;

const orca=()=>`<path d="M30,62 C14,54 6,42 4,30 C18,34 30,46 38,58Z" fill="#2E3450"/><path d="M30,66 C14,76 6,88 4,98 C18,94 30,84 38,72Z" fill="#2E3450"/>
<path d="M108,34 L117,-16 Q119,-20 122,-16 L136,32Z" fill="#2E3450" stroke="#2E3450" stroke-width="4" stroke-linejoin="round"/>
<path d="M26,64 C50,40 96,30 138,30 C182,30 212,46 213,64 C214,82 190,93 144,93 C98,93 52,84 26,64Z" fill="#2E3450"/>
<path d="M96,38 C110,32 134,32 146,39 C132,46 110,46 96,38Z" fill="#B9C0D3" opacity=".6"/>
<path d="M66,78 C80,68 98,70 108,82 C94,88 78,86 66,78Z" fill="#FBFAF8"/>
<path d="M118,84 C146,90 192,88 212,70 C212,84 188,95 148,95 C134,95 124,91 118,84Z" fill="#FBFAF8"/>
<ellipse cx="160" cy="45" rx="17" ry="7.5" fill="#FBFAF8" transform="rotate(-8 160 45)"/>
<ellipse cx="182" cy="54" rx="4.4" ry="5" fill="#FBFAF8"/><ellipse cx="183" cy="54.6" rx="2.8" ry="3.4" fill="${E}"/><circle cx="184" cy="53" r="1" fill="#fff"/>
${blush(182,86,7,3.6)}<path d="M193,84 q7,3 14,-4" stroke="${E}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<path d="M138,84 C136,98 128,106 118,106 C120,98 126,88 132,82Z" fill="#20253A"/>`;

const seal=()=>`<path d="M24,90 C10,84 2,90 2,98 C10,99 18,97 26,95Z" fill="#7F889C"/><path d="M24,94 C12,98 8,106 10,110 C18,106 24,102 30,98Z" fill="#7F889C"/>
<path d="M20,92 C18,74 40,62 76,60 C104,58 122,54 136,44 C150,32 172,28 186,40 C198,50 196,68 184,76 C166,88 140,98 100,100 C62,102 24,104 20,92Z" fill="#A7B0C2"/>
<path d="M36,98 C70,100 120,98 150,88 C166,82 178,78 184,76 C170,90 140,100 100,101 C70,102 46,102 36,98Z" fill="#D8DEE8"/>
<circle cx="70" cy="74" r="3" fill="#8A93A8"/><circle cx="92" cy="68" r="2.4" fill="#8A93A8"/><circle cx="54" cy="82" r="2.2" fill="#8A93A8"/><circle cx="114" cy="70" r="2.6" fill="#8A93A8"/><circle cx="82" cy="84" r="2" fill="#8A93A8"/>
<path class="flp" d="M128,86 C124,98 130,106 142,104 C140,98 138,92 138,86Z" fill="#8A93A8"/>
<ellipse cx="185" cy="60" rx="10" ry="7" fill="#C3CAD8"/>
<circle cx="172" cy="46" r="5" fill="${E}"/><circle cx="173.8" cy="44.2" r="1.7" fill="#fff"/>
<ellipse cx="193" cy="55" rx="3.6" ry="2.7" fill="${E}"/>${blush(172,62,6,3.4)}
<path d="M186,63 l13,2 M186,66 l11,6" stroke="#7F889C" stroke-width="1.4" stroke-linecap="round"/>
<path d="M186,67 q3,3 7,0" stroke="${E}" stroke-width="2" fill="none" stroke-linecap="round"/>`;

/* white-tailed eagle (havørn): dark brown body, paler brownish head, white wedge tail, yellow beak (snl.no/havørn) */
const eagle=()=>`<path d="M66,80 C50,74 36,72 22,74 C26,82 26,92 22,100 C38,101 52,96 66,90Z" fill="#FBFAF8"/>
<path d="M60,86 C64,70 96,66 132,70 C150,72 160,80 160,90 C158,100 140,106 112,106 C84,106 58,100 60,86Z" fill="#6B4630"/>
<path d="M96,104 C100,112 108,114 114,110" stroke="#F5B83D" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M138,72 C146,66 156,64 162,64 L160,96 C152,96 144,92 138,88Z" fill="#A88661"/>
<circle cx="162" cy="78" r="17" fill="#CDB48C"/>
<path d="M174,70 C186,68 196,74 194,84 C192,90 186,90 184,86 C182,82 178,82 174,84Z" fill="#F5B83D"/>
<ellipse cx="167" cy="74" rx="2.5" ry="3.5" fill="${E}"/><circle cx="168" cy="72.6" r=".9" fill="#fff"/>${blush(164,86,5,3)}
<g class="w1"><path d="M134,84 C132,60 104,36 60,22 C48,18 36,16 26,16 L40,25 L22,28 L40,35 L24,41 L44,45 L32,52 L54,53 C74,60 92,72 104,88Z" fill="#7D5539" stroke="#7D5539" stroke-width="3" stroke-linejoin="round"/><path d="M128,74 C120,56 98,40 66,30" stroke="#94694A" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;

/* owl, front view. c = colours. jordugle (short-eared owl): buff-brown, streaked, yellow eyes in dark rings */
const SHORT={b:'#D2B07E',d:'#EAD8B3',w:'#BE9764',s:'#6E4F33',m:'#4A3A2A',f:'#B9915C',tuft:true};
const SNOW={b:'#FBFAF8',d:'#F1EEE7',w:'#ECE9E1',s:'#9AA0B3',m:null,f:'#E6E2D9',tuft:false};
const owl=(c=SHORT)=>{const w=`<path d="M70,76 C48,62 22,60 4,70 C14,74 18,78 16,84 C26,84 32,88 32,94 C42,92 50,96 52,102 C62,96 68,88 72,82Z" fill="${c.w}"/><path d="M26,76 l5,3 l5,-3 M42,84 l5,3 l5,-3 M30,86 l4,2 l4,-2" stroke="${c.s}" stroke-width="2" fill="none" stroke-linecap="round"/>${c.m?`<ellipse cx="56" cy="86" rx="6" ry="4" fill="${c.m}" opacity=".7"/>`:''}`;
return `<g class="wl">${w}</g><g class="wr"><g transform="translate(200 0) scale(-1 1)">${w}</g></g>
<ellipse cx="92" cy="128" rx="8" ry="5" fill="${c.f}"/><ellipse cx="108" cy="128" rx="8" ry="5" fill="${c.f}"/>
<path d="M88,130 v5 M93,131 v5 M105,131 v5 M110,130 v5" stroke="#5A607A" stroke-width="2.2" stroke-linecap="round"/>
${c.tuft?`<path d="M80,52 L82,40 L90,49Z M120,52 L118,40 L110,49Z" fill="${c.w}" stroke="${c.w}" stroke-width="3" stroke-linejoin="round"/>`:''}
<ellipse cx="100" cy="86" rx="37" ry="42" fill="${c.b}"/>
<ellipse cx="100" cy="74" rx="29" ry="22" fill="${c.d}"/>
<path d="M84,104 l4,3 l4,-3 M104,110 l4,3 l4,-3 M92,118 l4,3 l4,-3 M108,96 l4,3 l4,-3 M78,92 l3,2 l3,-2" stroke="${c.s}" stroke-width="2" fill="none" stroke-linecap="round"/>
${c.m?`<circle cx="88" cy="73" r="12.5" fill="${c.m}"/><circle cx="112" cy="73" r="12.5" fill="${c.m}"/>`:''}
<circle cx="88" cy="73" r="10" fill="#F5C842"/><circle cx="112" cy="73" r="10" fill="#F5C842"/>
<circle cx="89" cy="74" r="5.2" fill="${E}"/><circle cx="111" cy="74" r="5.2" fill="${E}"/><circle cx="91" cy="72" r="1.7" fill="#fff"/><circle cx="113" cy="72" r="1.7" fill="#fff"/>
<path d="M95,84 Q100,82 105,84 L100,92Z" fill="#5A607A" stroke="#5A607A" stroke-width="2" stroke-linejoin="round"/>
${blush(76,90,6,3.4)}${blush(124,90,6,3.4)}`};

/* mountain hare: lean body, long hind legs, long ears with dark tips, white tail */
const WHITE={b:'#FFFFFF',s:'#E2E6EF',l:'#F2F4F8',t:'#353A50',belly:null};
const BROWN={b:'#A8876A',s:'#8A6C52',l:'#B6977A',t:'#353A50',belly:'#F3EEE6'};
const hare=(c=WHITE)=>`<path d="M126,46 C114,24 106,4 110,-8 C118,-8 128,20 134,44Z" fill="${c.s}"/><path d="M110,-8 C114,-9 118,-4 120,4 L111,6 C109,2 109,-4 110,-8Z" fill="${c.t}"/>
<rect x="110" y="94" width="7" height="32" rx="3.5" fill="${c.s}"/>
<path d="M28,94 C24,72 48,56 84,56 C108,56 124,64 130,78 C134,94 120,106 98,108 L52,110 C38,110 30,104 28,94Z" fill="${c.b}"/>
${c.belly?`<path d="M54,108 C80,110 110,106 126,90 C124,104 108,110 92,111 L54,111Z" fill="${c.belly}"/>`:''}
<circle cx="25" cy="84" r="9.5" fill="#FFFFFF"/>
<g class="hl"><ellipse cx="60" cy="92" rx="25" ry="21" fill="${c.l}"/><path d="M40,124 C56,116 90,116 104,122 C104,129 52,131 40,127Z" fill="${c.s}"/></g>
<rect x="120" y="96" width="8" height="31" rx="4" fill="${c.b}"/><ellipse cx="127" cy="126" rx="7" ry="3.4" fill="${c.s}"/>
<ellipse cx="144" cy="62" rx="24" ry="16" transform="rotate(-14 144 62)" fill="${c.b}"/>
<g class="ear"><path d="M130,50 C120,28 114,6 120,-6 C128,-6 136,22 140,48Z" fill="${c.b}"/><path d="M131,42 C125,26 121,10 123,2 C127,6 132,24 135,42Z" fill="#F7B6CC"/><path d="M120,-6 C124,-7 128,-2 129,6 L121,7 C119,3 119,-2 120,-6Z" fill="${c.t}"/></g>
<ellipse cx="150" cy="56" rx="2.6" ry="3.7" fill="${E}"/><circle cx="151" cy="54.6" r=".9" fill="#fff"/>
<ellipse cx="165" cy="58" rx="3.3" ry="2.6" fill="#F28DAE"/>
${smile(157,66,7)}${blush(150,66,6,3.4)}`;

const hareHead=()=>`<path d="M38,62 C26,36 26,8 38,4 C50,6 54,34 52,62Z" fill="#fff"/><path d="M41,52 C34,34 34,16 39,10 C45,14 48,34 48,52Z" fill="#F7B6CC"/><path d="M38,4 C43,3 47,7 48,13 L36,14 C35,9 36,6 38,4Z" fill="#3A3F55"/>
<path d="M82,62 C94,36 94,8 82,4 C70,6 66,34 68,62Z" fill="#fff"/><path d="M79,52 C86,34 86,16 81,10 C75,14 72,34 72,52Z" fill="#F7B6CC"/><path d="M82,4 C77,3 73,7 72,13 L84,14 C85,9 84,6 82,4Z" fill="#3A3F55"/>
<ellipse cx="60" cy="86" rx="36" ry="30" fill="#fff"/>
<path d="M26,92 C30,112 48,118 60,118 C72,118 90,112 94,92 C88,108 74,114 60,114 C46,114 32,108 26,92Z" fill="#E4E7F0"/>
${eyeArc(40,82)}${eyeArc(70,82)}${blush(40,96,7,4)}${blush(80,96,7,4)}
<path d="M55,91 q5,-2 10,0 q-2,5 -5,5 q-3,0 -5,-5Z" fill="#F28DAE"/>
<path d="M60,97 v3 M60,100 q-4,4 -8,1 M60,100 q4,4 8,1" stroke="${E}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;

const rein=()=>`<path d="M62,120 C56,160 50,200 46,236 L134,236 C130,200 124,160 118,120Z" fill="#8E745C"/>
<path d="M64,130 C78,146 102,146 116,130 C124,166 116,200 90,214 C64,200 56,166 64,130Z" fill="#F1E9DA"/>
<g class="hd"><path d="M78,64 C72,46 60,34 46,22 M60,38 C50,38 42,42 36,48 M50,28 C50,18 54,10 58,4 M102,64 C108,46 120,34 134,22 M120,38 C130,38 138,42 144,48 M130,28 C130,18 126,10 122,4" stroke="#8C6A4D" stroke-width="7" fill="none" stroke-linecap="round"/>
<ellipse cx="58" cy="80" rx="15" ry="7" fill="#8E745C" transform="rotate(-22 58 80)"/><ellipse cx="122" cy="80" rx="15" ry="7" fill="#8E745C" transform="rotate(22 122 80)"/>
<ellipse cx="58" cy="80" rx="9" ry="3.5" fill="#D9C6AE" transform="rotate(-22 58 80)"/><ellipse cx="122" cy="80" rx="9" ry="3.5" fill="#D9C6AE" transform="rotate(22 122 80)"/>
<path d="M66,80 C66,58 114,58 114,80 L110,126 C108,140 72,140 70,126Z" fill="#A6896D"/>
<path d="M80,64 C86,60 94,60 100,64 C96,70 84,70 80,64Z" fill="#8E745C"/>
<ellipse cx="90" cy="128" rx="20" ry="14" fill="#E3D5C2"/>
<ellipse cx="90" cy="120" rx="9" ry="5.5" fill="#3B3236"/>
${smile(85,133,10)}
<g class="eyes"><ellipse cx="79" cy="94" rx="3" ry="4.2" fill="${E}"/><ellipse cx="101" cy="94" rx="3" ry="4.2" fill="${E}"/><circle cx="80" cy="92.5" r="1.1" fill="#fff"/><circle cx="102" cy="92.5" r="1.1" fill="#fff"/></g>
${blush(73,108,6,3.6)}${blush(107,108,6,3.6)}</g>`;

const leg=(x,cls,col,w=13,h=62,y=100)=>`<g class="${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w/2}" fill="${col}"/><rect x="${x}" y="${y+h-10}" width="${w}" height="10" rx="4" fill="#3A2A22"/></g>`;
const palm=`<path d="M166,50 C156,40 148,26 150,14 C156,20 158,24 162,24 C162,16 164,10 168,6 C170,14 172,18 176,18 C178,12 182,8 186,6 C188,18 186,32 178,44 C174,48 170,50 166,50Z" fill="#E2CBA4"/>`;
const moose=()=>`${leg(72,'lb','#5A3E2C')}${leg(144,'la','#5A3E2C')}
<path d="M40,74 C30,72 28,82 34,88Z" fill="#5A3E2C"/>
<path d="M38,84 C36,62 64,50 104,52 C124,44 150,46 162,62 C170,76 166,104 154,112 L60,114 C44,112 38,100 38,84Z" fill="#6E4C37"/>
${leg(56,'la','#86624A')}${leg(128,'lb','#86624A')}
<path d="M146,54 C156,50 166,52 172,58 L176,80 C166,86 154,84 148,76Z" fill="#6E4C37"/>
<g class="hs"><g transform="translate(168 50) scale(1.35) translate(-168 -50)">${palm}</g>
<ellipse cx="160" cy="56" rx="11" ry="5" fill="#5A3E2C" transform="rotate(-30 160 56)"/>
<path d="M162,58 C170,48 186,50 196,58 C208,66 216,80 212,92 C208,102 194,102 186,96 C178,90 166,80 162,58Z" fill="#7E5A42"/>
<ellipse cx="205" cy="89" rx="13" ry="11" fill="#9A7458"/>
<ellipse cx="211" cy="86" rx="2.6" ry="2" fill="#3A2A22"/>
<path d="M178,96 C178,110 174,118 170,116 C168,108 170,100 172,96Z" fill="#5A3E2C"/>
<g class="mo">${smile(198,99,10)}</g>
<ellipse cx="183" cy="66" rx="2.7" ry="3.8" fill="${E}"/>${blush(191,80,6,3.6)}</g>
<g class="hf"><path d="M160,46 C144,44 128,32 124,18 C132,20 134,16 132,10 C140,14 144,12 144,6 C150,12 156,22 162,38Z" fill="#E2CBA4"/><path d="M196,46 C212,44 228,32 232,18 C224,20 222,16 224,10 C216,14 212,12 212,6 C206,12 200,22 194,38Z" fill="#E2CBA4"/>
<ellipse cx="160" cy="52" rx="11" ry="5" fill="#5A3E2C" transform="rotate(20 160 52)"/><ellipse cx="196" cy="52" rx="11" ry="5" fill="#5A3E2C" transform="rotate(-20 196 52)"/>
<path d="M164,48 C164,38 192,38 192,48 L198,90 C200,104 156,104 158,90Z" fill="#7E5A42"/>
<ellipse cx="178" cy="96" rx="21" ry="13" fill="#9A7458"/><ellipse cx="171" cy="95" rx="3" ry="2.2" fill="#3A2A22"/><ellipse cx="185" cy="95" rx="3" ry="2.2" fill="#3A2A22"/>
<path d="M176,108 C176,122 180,126 182,124 C182,116 180,110 180,108Z" fill="#5A3E2C"/>
${smile(173,104,10)}<ellipse class="ey" cx="170" cy="62" rx="2.7" ry="3.8" fill="${E}"/><ellipse class="ey" cx="186" cy="62" rx="2.7" ry="3.8" fill="${E}"/>${blush(163,76,5,3.2)}${blush(193,76,5,3.2)}</g>`;

/* fox peeking up from the bottom-left corner: head + bushy tail, body cut by the frame */
const fox=()=>`<g class="tl"><path d="M100,184 C56,186 14,164 6,120 C0,88 22,66 44,74 C64,82 54,112 66,138 C74,156 88,168 106,172Z" fill="#F08A3C"/><path d="M6,120 C0,92 20,68 42,74 C34,80 28,90 28,100 C20,104 10,110 6,120Z" fill="#FBFAF8"/><path d="M30,130 C40,146 56,158 74,164 M44,118 C48,134 58,146 72,152" stroke="#E07A2C" stroke-width="3" fill="none" stroke-linecap="round"/></g>
<path d="M90,184 C90,146 100,122 120,122 C140,122 150,146 150,184Z" fill="#E9803A"/>
<path d="M106,184 C106,156 112,138 120,134 C128,138 134,156 134,184Z" fill="#FBFAF8"/>
<g class="fh"><path d="M86,58 L92,14 L118,48Z" fill="#F08A3C" stroke="#F08A3C" stroke-width="5" stroke-linejoin="round"/><path d="M154,58 L148,14 L122,48Z" fill="#F08A3C" stroke="#F08A3C" stroke-width="5" stroke-linejoin="round"/>
<path d="M93,48 L95,24 L108,44Z M147,48 L145,24 L132,44Z" fill="#3B3040"/>
<path d="M82,66 C82,42 158,42 158,66 C158,90 140,108 120,118 C100,108 82,90 82,66Z" fill="#F08A3C"/>
<path d="M84,74 C94,94 108,106 120,112 C132,106 146,94 156,74 C146,88 134,96 120,98 C106,96 94,88 84,74Z" fill="#FBFAF8"/>
<ellipse cx="120" cy="106" rx="6" ry="4.4" fill="${E}"/>
<ellipse cx="106" cy="74" rx="3" ry="4.2" fill="${E}"/><ellipse cx="134" cy="74" rx="3" ry="4.2" fill="${E}"/><circle cx="107" cy="72.5" r="1" fill="#fff"/><circle cx="135" cy="72.5" r="1" fill="#fff"/>
${blush(98,88,6,3.4)}${blush(142,88,6,3.4)}<path d="M114,113 q6,4 12,0" stroke="${E}" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>`;

/* puffin: p1 sitting in the water, p2 horizontal take-off pose */
const puffSit=`<path d="M22,90 C20,56 36,36 58,36 C80,36 94,56 92,92 C90,120 76,140 56,140 C36,140 24,120 22,90Z" fill="#2B2F45"/>
<path d="M54,72 C76,68 90,86 88,106 C86,126 74,138 58,138 C48,128 46,100 54,72Z" fill="#FBFAF8"/>
<ellipse cx="68" cy="55" rx="18" ry="15" fill="#F1F1F5"/>
<path d="M82,46 C96,48 104,56 104,62 C98,67 88,67 82,63Z" fill="#F28A3C"/><path d="M91,50 C89,55 89,60 91,65" stroke="#F5C842" stroke-width="3" fill="none"/><path d="M83,47 C86,51 86,59 83,63" stroke="#5A607A" stroke-width="3" fill="none"/>
<circle cx="71" cy="51" r="3.2" fill="${E}"/><circle cx="72" cy="50" r="1" fill="#fff"/><path d="M68,46 l-4,-4 M71,57 l-3,4" stroke="#9AA0B3" stroke-width="1.6" stroke-linecap="round"/>
${blush(66,62,5,3)}<path d="M40,70 C27,84 25,104 31,118 C41,110 47,92 45,74Z" fill="#1F2236"/>`;
const puffFly=`<g class="ft"><path d="M34,60 l-22,6 l6,-10Z M38,64 l-20,12 l4,-12Z" fill="#F28A3C" stroke="#F28A3C" stroke-width="3" stroke-linejoin="round"/></g>
<ellipse cx="68" cy="52" rx="40" ry="19" fill="#2B2F45"/>
<path d="M34,58 C50,72 90,74 106,58 C98,70 72,76 52,72 C44,70 38,64 34,58Z" fill="#FBFAF8"/>
<circle cx="106" cy="42" r="16" fill="#2B2F45"/><ellipse cx="110" cy="45" rx="11" ry="10" fill="#F1F1F5"/>
<path d="M118,38 C130,40 138,46 138,52 C132,56 122,56 118,52Z" fill="#F28A3C"/><path d="M125,40 C123,44 123,50 125,54" stroke="#F5C842" stroke-width="2.6" fill="none"/>
<circle cx="112" cy="41" r="2.6" fill="${E}"/><circle cx="113" cy="40" r=".9" fill="#fff"/>${blush(110,51,4.5,2.6)}
<g class="wg2"><path d="M60,48 C62,24 80,8 98,4 C94,20 90,36 86,50Z" fill="#1F2236"/></g>
<circle class="pd" cx="16" cy="78" r="3.5" fill="#E6F7FB"/><circle class="pd pd2" cx="28" cy="82" r="3" fill="#E6F7FB"/>`;
const puffin=()=>`<g class="p1" transform="translate(10 0) scale(.8)">${puffSit}</g><ellipse class="p1" cx="54" cy="113" rx="40" ry="6" fill="#E6F7FB" opacity=".9"/><g class="p2" transform="translate(0 56)">${puffFly}</g>`;
const puffinStatic=()=>`<g transform="translate(0 0)">${puffSit}</g>`;

const sl=(x,cls)=>`<g class="${cls}"><rect x="${x}" y="80" width="8" height="32" rx="4" fill="#3B3040"/></g>`;
const W=[[40,62,20],[60,50,22],[84,48,22],[106,58,20],[100,78,18],[74,82,20],[48,80,18],[28,72,14]];
/* drawn facing right, mirrored inside so it walks right to left; bubble stays readable */
const sheepBody=()=>`${sl(44,'lb')}${sl(96,'la')}
${W.map(([x,y,r])=>`<circle cx="${x}" cy="${y+2}" r="${r}" fill="#E6E3DC"/>`).join('')}${W.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#FBFAF8"/>`).join('')}
${sl(34,'la')}${sl(86,'lb')}
<g class="hs"><ellipse cx="112" cy="48" rx="9" ry="4" fill="#3B3040" transform="rotate(-25 112 48)"/>
<ellipse cx="126" cy="60" rx="14" ry="18" fill="#3B3040" transform="rotate(22 126 60)"/>
<circle cx="118" cy="42" r="8" fill="#FBFAF8"/><circle cx="127" cy="40" r="7" fill="#FBFAF8"/>
<circle cx="130" cy="56" r="3.6" fill="#FBFAF8"/><circle cx="131" cy="56.5" r="2" fill="${E}"/>
<ellipse cx="134" cy="68" rx="5" ry="3" fill="${BL}" opacity=".85"/></g>`;
const sheepFront=`<g class="hf"><ellipse cx="18" cy="52" rx="10" ry="4.5" fill="#3B3040" transform="rotate(15 18 52)"/><ellipse cx="50" cy="52" rx="10" ry="4.5" fill="#3B3040" transform="rotate(-15 50 52)"/>
<ellipse cx="34" cy="62" rx="14" ry="18" fill="#3B3040"/><circle cx="26" cy="44" r="7" fill="#FBFAF8"/><circle cx="34" cy="41" r="8" fill="#FBFAF8"/><circle cx="42" cy="44" r="7" fill="#FBFAF8"/>
<circle cx="28" cy="58" r="3.6" fill="#FBFAF8"/><circle cx="40" cy="58" r="3.6" fill="#FBFAF8"/><circle cx="28" cy="58.6" r="2" fill="${E}"/><circle cx="40" cy="58.6" r="2" fill="${E}"/>
<ellipse cx="24" cy="70" rx="4" ry="2.6" fill="${BL}" opacity=".85"/><ellipse cx="44" cy="70" rx="4" ry="2.6" fill="${BL}" opacity=".85"/><path d="M30,74 q4,4 8,0" stroke="#FBFAF8" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
const sheep=()=>`<g transform="translate(156 0) scale(-1 1)">${sheepBody()}</g>${sheepFront}
<g class="bub"><rect x="40" y="-6" width="56" height="28" rx="14" fill="#fff" stroke="${E}" stroke-width="2"/><path d="M52,21 l-8,10 l16,-10" fill="#fff" stroke="${E}" stroke-width="2" stroke-linejoin="round"/><text x="68" y="13" text-anchor="middle" font-size="14" font-weight="900" font-family="Nunito,sans-serif" fill="${E}">Mäh!</text></g>`;

const whale=()=>`<path d="M76,150 C78,120 80,100 82,86 L98,86 C100,100 102,120 104,150Z" fill="#3E4A66"/>
<path d="M90,90 C76,70 50,60 20,58 C8,58 2,52 4,46 C30,40 66,46 90,72 C114,46 150,40 176,46 C178,52 172,58 160,58 C130,60 104,70 90,90Z" fill="#3E4A66"/>
<path d="M24,53 C48,51 72,58 86,72 C70,64 48,60 24,59Z" fill="#E8ECF4"/><path d="M156,53 C132,51 108,58 94,72 C110,64 132,60 156,59Z" fill="#E8ECF4"/>
<circle cx="60" cy="56" r="2.4" fill="#E8ECF4"/><circle cx="124" cy="57" r="2" fill="#E8ECF4"/>
<circle class="dr" cx="14" cy="62" r="3" fill="#9FD9EE"/><circle class="dr dr2" cx="44" cy="64" r="2.5" fill="#9FD9EE"/><circle class="dr dr2" cx="138" cy="64" r="2.5" fill="#9FD9EE"/><circle class="dr" cx="168" cy="62" r="3" fill="#9FD9EE"/>`;

const lemming=()=>`<path d="M8,50 C6,30 24,16 46,16 C68,16 84,30 84,46 C84,58 72,64 50,64 L22,64 C12,64 8,58 8,50Z" fill="#C98A4B"/>
<circle cx="54" cy="20" r="6" fill="#B07A40"/>
<path d="M50,20 C66,16 84,28 84,46 C84,54 78,58 70,58 C60,58 52,46 50,20Z" fill="#2F2A33"/>
<path d="M60,50 C68,55 76,55 82,50" stroke="#E9C79A" stroke-width="4" fill="none" stroke-linecap="round"/>
<circle cx="70" cy="36" r="3.4" fill="#FBFAF8"/><circle cx="71" cy="36.4" r="2" fill="${E}"/>
<circle cx="84" cy="44" r="2.6" fill="#F28DAE"/>
<ellipse cx="24" cy="64" rx="7" ry="3" fill="#8C6A4D"/><ellipse cx="64" cy="64" rx="7" ry="3" fill="#8C6A4D"/>
<g class="bang"><path d="M64,29 l12,3" stroke="#FBFAF8" stroke-width="2.4" stroke-linecap="round"/><text x="88" y="12" font-size="22" font-weight="900" font-family="Nunito,sans-serif" fill="#D9443A">!</text></g>`;

const splash=`<svg viewBox="0 0 90 50"><ellipse cx="45" cy="44" rx="40" ry="6" fill="#E6F7FB"/><circle cx="22" cy="26" r="5" fill="#E6F7FB"/><circle cx="45" cy="12" r="6" fill="#E6F7FB"/><circle cx="68" cy="24" r="5" fill="#E6F7FB"/><circle cx="34" cy="34" r="3" fill="#E6F7FB"/><circle cx="58" cy="36" r="3" fill="#E6F7FB"/></svg>`;
const A=[
 {id:'orca',n:1,neu:1,name:'Orca',sub:'Spekkhogger',vb:'0 -22 220 132',art:orca,l:0,t:0,w:175,mv:'Taucht unten aus dem Meer auf, springt im hohen Bogen über die Karte und taucht wieder ein. Neu: hohe, gerade Rückenflosse wie beim echten Orca, freundlicheres Gesicht.',fx:`<div class="spl spl1" style="left:58px;top:640px">${splash}</div><div class="spl spl2" style="left:262px;top:640px">${splash}</div>`},
 {id:'seal',n:2,name:'Seehund',sub:'Sel',vb:'0 0 200 112',art:seal,l:0,t:592,w:155,mv:'Robbt auf dem Bauch unten quer durch: Schub, Wackeln, Schub.'},
 {id:'eagle',n:3,neu:1,name:'Seeadler',sub:'Havørn',vb:'0 0 200 116',art:eagle,l:0,t:20,w:190,mv:'Gleitet oben quer durch, mit zwei ruhigen, kräftigen Flügelschlägen. Neu: echte Seeadler-Farben (Store norske leksikon): dunkelbraun, Kopf etwas heller, weisser Keilschwanz, gelber Schnabel.'},
 {id:'owl',n:4,neu:1,name:'Sumpfohreule',sub:'Jordugle',vb:'0 0 200 140',art:()=>owl(SHORT),l:0,t:0,w:145,mv:'Schwebt in einem tiefen Bogen durch, schaut dich dabei an. Neu: braun gestreift, gelbe Augen mit dunklem Ring. Jagt auch tagsüber über offenem Land, häufiger als die Schnee-Eule: realistischer.',variant:['4b','Schnee-Eule: auch im Sommer weiss, aber selten (brütet nur in guten Lemmingjahren im Fjell).',()=>owl(SNOW),'0 0 200 140']},
 {id:'hare',n:5,neu:1,name:'Schneehase',sub:'Hare, weiss',vb:'0 -12 180 146',art:()=>hare(WHITE),l:0,t:590,w:125,mv:'Hoppelt von unten links nach oben rechts. Neu: schlanker, längere Hinterbeine und Ohren mit schwarzen Spitzen, also mehr Hase als Kaninchen.',variant:['5b','Sommerfell: braun, Schwanz bleibt weiss.',()=>hare(BROWN),'0 -12 180 146']},
 {id:'rein',n:6,neu:1,name:'Rentier',sub:'Reinsdyr, mit Sommergeweih',vb:'0 0 180 236',art:rein,l:240,t:518,w:150,mv:'Taucht unten rechts auf, guckt nach links und rechts und verschwindet wieder. Neu: kommt gerade von unten, der Körper geht unter dem Bildrand weiter (kein Abschnitt mehr).'},
 {id:'moose',n:7,neu:1,name:'Elch',sub:'Elg',vb:'0 -10 236 180',art:moose,l:0,t:430,w:205,mv:'Quert gemütlich die Strasse, bleibt mitten stehen, dreht den Kopf zu dir, blinzelt und kaut, dann trottet er weiter.'},
 {id:'fox',n:8,neu:1,name:'Fuchs',sub:'Rødrev',vb:'0 0 200 180',art:fox,l:0,t:562,w:160,mv:'Neu statt Sprung: schaut unten links aus der Ecke, legt den Kopf schief, schaut dich an und wedelt mit dem buschigen Schwanz.'},
 {id:'puff',n:9,neu:1,name:'Papageitaucher',sub:'Lunde',vb:'0 0 140 150',art:puffin,stat:puffinStatic,svb:'0 0 110 150',l:0,t:590,w:100,mv:'Neu: sitzt im Wasser, rennt dann flatternd übers Wasser (Körper waagrecht, Füsse paddeln, es spritzt) und hebt schräg nach oben ab.',vs:true},
 {id:'sheep',n:10,neu:1,name:'Schaf',sub:'Sau, auf der Strasse',vb:'0 -8 156 122',art:sheep,l:0,t:570,w:132,mv:'Neu: läuft von rechts nach links, bleibt stehen, schaut dich an, sagt «Mäh!» und geht weiter.',vs:true},
 {id:'whale',n:11,neu:1,name:'Buckelwal',sub:'Knølhval, Schwanzflosse',vb:'0 0 180 150',art:whale,l:100,t:552,w:190,mv:'Die Schwanzflosse taucht unten aus dem Meer, tropft, winkt und taucht wieder ab. Neu: das Wasser liegt hinter der Flosse.',vs:true,back:`<svg class="foam" viewBox="0 0 210 30"><ellipse cx="105" cy="15" rx="100" ry="12" fill="#E6F7FB" opacity=".9"/></svg>`},
 {id:'lem',n:12,name:'Lemming',sub:'Lemen',vb:'0 -14 100 84',art:lemming,l:0,t:630,w:72,mv:'Flitzt herein, plustert sich wütend auf (Lemminge sind frech) und flitzt rückwärts davon.',vs:true}
];
const actor=a=>`<div class="actor a-${a.id}" data-id="${a.id}" style="left:${a.l}px;top:${a.t}px;width:${a.w}px">${a.back||''}<div class="mx"><div class="my"><div class="mr"><svg viewBox="${a.vb}" aria-hidden="true">${a.art()}</svg></div></div></div>${a.fx||''}</div>`;
const MK={S1:{f:'#FFF0B8',b:'#E0A100',l:'#FFD84D',n:'Sonnengelb'},S2:{f:'#DDF3E3',b:'#3E9A62',l:'#A6DDB5',n:'Berggrün'},S3:{f:'#D8F1F5',b:'#2B93AE',l:'#8FD3E0',n:'Blau'},P:{f:'#FFE3EC',b:'#F06FA8',l:'#F9C6DD',n:'Pink'}};
const REC='S3';let rid=0;
/* scenery: jagged Lofoten-style ranges with darker right-hand facets */
const range=(pts,base,col,sh,snow)=>{let f='';for(let i=1;i<pts.length-1;i++){const[px,py]=pts[i],[ax,ay]=pts[i-1],[nx,ny]=pts[i+1];if(py<ay&&py<ny){f+=`<path d="M${px},${py} L${nx},${ny} L${px+(nx-px)*.3},${base}Z" fill="${sh}"/>`;if(snow&&py<snow)f+=`<path d="M${px},${py} L${px-6},${py+9} L${px-2},${py+7} L${px+1},${py+11} L${px+5},${py+8} Z" fill="#fff"/>`}}
 return `<path d="M${pts[0][0]},${base} ${pts.map(p=>'L'+p).join(' ')} L${pts[pts.length-1][0]},${base}Z" fill="${col}"/>${f}`};
const FAR=[[0,180],[22,140],[38,158],[66,92],[90,140],[108,126],[146,70],[170,124],[190,112],[222,146],[248,88],[268,120],[300,78],[326,132],[352,108],[390,150]];
const NEAR=[[0,212],[28,178],[50,196],[82,146],[106,190],[136,166],[164,202],[196,180],[228,136],[252,186],[286,160],[318,200],[350,150],[390,198]];
const waves=(y,c='#fff')=>`<path d="M30,${y} q10,-7 20,0 M120,${y+30} q10,-7 20,0 M250,${y+8} q10,-7 20,0 M330,${y+36} q10,-7 20,0 M70,${y+48} q10,-7 20,0" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`;
const grad=(id,a,b)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
/* rorbu: red fisherman's cabin on stilts at the water */
const rorbu=(x,y,s=1,grass=false)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M3,22 v14 M11,22 v14 M19,22 v14" stroke="#4A3A36" stroke-width="2.4"/><rect x="0" y="8" width="22" height="15" fill="#D9443A"/><path d="M-3,9 L11,-2 L25,9Z" fill="${grass?'#25262E':'#4A3A36'}" stroke="${grass?'#25262E':'#4A3A36'}" stroke-width="2" stroke-linejoin="round"/><rect x="4" y="12" width="5" height="5" fill="#fff"/><rect x="13" y="12" width="5" height="11" fill="#fff"/><rect x="14.5" y="13.5" width="2" height="9.5" fill="#D9443A"/></g>`;
const boat=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0,4 H32 L26,12 H6Z" fill="#2B6CB0"/><path d="M1,4 H31 L30,6.5 H2Z" fill="#FBFAF8"/><path d="M14,4 V-10 L24,2Z" fill="#FBFAF8"/><path d="M14,4 V-12" stroke="#4A3A36" stroke-width="1.6"/></g>`;
const cloud=(x,y,s=1)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0,20 a14,14 0 0 1 24,-8 a14,14 0 0 1 26,4 a10,10 0 0 1 10,4Z" fill="#fff"/>`;
const car=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0,-6 C0,-11 3,-12 7,-12 L10,-18 C11,-19.5 12,-20 14,-20 L24,-20 C26,-20 27,-19 28,-17.5 L31,-12 C34,-12 36,-10 36,-6 L36,-3 C36,-2 35,-1 34,-1 L2,-1 C1,-1 0,-2 0,-3Z" fill="#2E7FC1"/>
<path d="M11.5,-12.5 L14,-17.5 L19,-17.5 L19,-12.5Z M21,-17.5 L25,-17.5 L28,-12.5 L21,-12.5Z" fill="#CFEFFA"/>
<circle cx="9" cy="-1" r="4.4" fill="#22283B"/><circle cx="9" cy="-1" r="1.7" fill="#C9CDDA"/><circle cx="28" cy="-1" r="4.4" fill="#22283B"/><circle cx="28" cy="-1" r="1.7" fill="#C9CDDA"/><circle cx="35" cy="-8" r="1.5" fill="#FFE08A"/></g>`;
const road=(d,w=12)=>`<path d="${d}" stroke="#5E6678" stroke-width="${w+3}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#7A8296" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const bz=(P,n,w0,w1)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t,f=k=>u*u*u*P[0][k]+3*u*u*t*P[1][k]+3*u*t*t*P[2][k]+t*t*t*P[3][k];o.push([+f(0).toFixed(1),+f(1).toFixed(1),w0+(w1-w0)*t])}return o};
const proad=c=>{const Lp=c.map(([x,y,w])=>[x-w/2,y]),Rp=c.map(([x,y,w])=>[x+w/2,y]).reverse();return `<path d="M${[...Lp,...Rp].map(q=>q.join(',')).join(' L')}Z" fill="#7A8296" stroke="#5E6678" stroke-width="1.5" stroke-linejoin="round"/>`};
const NEARV=[[0,212],[28,178],[50,196],[82,146],[110,182],[132,168],[158,198],[182,200],[208,150],[238,186],[268,140],[300,196],[330,160],[360,200],[390,180]];
const RORB=rorbu(300,204)+rorbu(328,208,.9,true)+rorbu(354,204);
/* road scenes: sea on the right with rorbuer, meadow + road on the left */
const sceneR=(v,id)=>{let near=NEAR,mid='',top=RORB+boat(262,230);
 if(v=='R1'){mid=range([[196,218],[214,178],[226,190],[240,150],[258,184],[270,170],[286,218]],218,'#7CC596','#5FAE7C')+'<path d="M211,219 v-10 a10,10 0 0 1 20,0 v10Z" fill="#2B2F3F"/>'+road('M-10,242 C60,238 130,232 180,226 C196,223 204,217 231,217',12).replace(/stroke-linecap="round"/g,'stroke-linecap="butt"')+'<path d="M209,219 v-10 a12,12 0 0 1 24,0 v10" stroke="#C9CDDA" stroke-width="3" fill="none"/>'+`<g transform="rotate(-5 150 231)">${car(130,233,1.15)}</g>`}
 if(v=='R2'){near=NEARV;const c=[...bz([[70,264],[150,250],[196,236],[142,222]],12,46,15),...bz([[142,222],[96,212],[150,203],[180,196]],10,15,3).slice(1)];mid=proad(c)+car(132,234,.62)}
 if(v=='R3'){mid=road('M-10,240 C60,236 140,228 200,222 C222,220 236,218 248,216')+'<path d="M270,206 V228 M292,198 V228 M314,206 V228" stroke="#C9CDDA" stroke-width="3"/><path d="M252,222 Q292,198 332,222" stroke="#E9ECF2" stroke-width="3" fill="none"/>'+road('M246,216 Q292,186 338,214',9)+'<path d="M330,214 C344,204 376,200 396,204 L396,238 L324,238Z" fill="#8ED39A"/>'+car(276,204,.62);top=rorbu(344,186,.8)+rorbu(368,190,.75,true)}
 return `<defs>${grad('s'+id,'#9FD8EE','#E4F5FA')}${grad('w'+id,'#86D2DA','#3FA3B8')}</defs><rect width="390" height="262" fill="url(#s${id})"/><circle cx="330" cy="88" r="26" fill="#FFE08A"/>${cloud(36,92)}${cloud(212,108,.8)}
${range(FAR,240,'#AFC6E0','#97B0CF')}${range(near,240,'#7CC596','#5FAE7C')}<rect y="212" width="390" height="488" fill="url(#w${id})"/>
<path d="M0,204 C70,198 160,194 230,202 C258,206 268,226 262,264 L0,264Z" fill="#8ED39A"/><path d="M0,226 C60,222 150,218 228,218" stroke="#7CC596" stroke-width="3" fill="none" opacity=".6"/>${mid}${top}${waves(650)}`};
const NOflag=`<svg viewBox="0 0 22 16"><rect width="22" height="16" fill="#BA0C2F"/><rect x="6" width="4" height="16" fill="#fff"/><rect y="6" width="22" height="4" fill="#fff"/><rect x="7" width="2" height="16" fill="#00205B"/><rect y="7" width="22" height="2" fill="#00205B"/></svg>`;
const rnd=i=>((Math.sin(i*99.7)*43758.5)%1+1)%1;
const flags=(n,kind)=>[...Array(n).keys()].map(i=>`<i class="fl" style="left:${Math.round(rnd(i)*370)}px;--d:${(2+rnd(i+7)*.9).toFixed(2)}s;--w:${(rnd(i+3)*.9).toFixed(2)}s;--r:${Math.round(200+rnd(i+5)*500)}deg;--x:${Math.round(rnd(i+9)*80-40)}px${kind?';width:12px':''}">${kind?`<svg viewBox="0 0 10 10"><rect width="10" height="10" rx="${i%2?5:2}" fill="${['#2B93AE','#F5C842','#D9443A','#8FD3E0','#7CC596'][i%5]}"/></svg>`:NOflag}</i>`).join('');
const bunting=`<i class="bunt"><svg viewBox="0 0 390 60"><path d="M0,4 Q195,44 390,4" stroke="#4A3A36" stroke-width="2" fill="none"/>${[...Array(12).keys()].map(j=>{const x=j*32+19,t=(x-195)/195,y=4+20*(1-t*t);return `<path d="M${x-11},${y} L${x+11},${y} L${x},${y+22}Z" fill="${['#BA0C2F','#fff','#00205B'][j%3]}" stroke="#ddd" stroke-width=".6"/>`}).join('')}</svg></i>`;
const hatRein=()=>`${rein()}<g class="hat"><path d="M76,66 L91,18 L106,64Z" fill="#F5C842"/><path d="M81,50 L101,49 M86,35 L96,34" stroke="#D9443A" stroke-width="4"/><circle cx="91" cy="17" r="6" fill="#D9443A"/></g>`;
const F1A=[[seal(),'0 0 200 112',-6,108],[puffSit,'0 0 110 150',92,54],[hareHead(),'0 0 120 120',138,74],[rein(),'0 0 180 236',204,82],[fox(),'0 0 200 180',272,92],[lemming(),'0 -14 100 84',346,48]];
const partyHTML=()=>`<div class="party"><div class="pf1">${F1A.map(([g,vb,l,w],i)=>`<i style="left:${l}px;width:${w}px;animation-delay:${i*.06}s"><svg viewBox="${vb}">${g}</svg></i>`).join('')}</div>
<div class="pf2">${bunting}${flags(26)}</div>
<div class="pf3">${flags(30,1)}<i class="d1" style="left:18px;bottom:30px;width:130px"><div class="dz"><svg viewBox="0 -12 180 146">${hare(BROWN)}</svg></div></i><i class="d4" style="left:120px;bottom:-4px;width:120px"><svg viewBox="0 0 200 112">${seal()}</svg></i><i class="d2" style="left:226px;bottom:40px;width:66px"><div class="dz dz2"><svg viewBox="0 0 110 150">${puffSit}</svg></div></i><i class="d3" style="left:290px;bottom:-40px;width:110px"><svg viewBox="0 0 180 236">${hatRein()}</svg></i></div>
<div class="bingo">Bingo!</div></div>`;
const badgeR=(id,cx,cy,r,v,ox)=>{const k=2*r/190;return `<defs><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs><g clip-path="url(#${id})"><g transform="translate(${cx-r-ox*k} ${cy-r-88*k}) scale(${k})">${sceneR(v,id+'s')}</g></g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#22283B" stroke-width="4"/>`};
const mcard4=(m=MK[REC])=>`<rect x="0" y="0" width="70" height="70" rx="12" fill="#fff" stroke="#22283B" stroke-width="3"/>${[...Array(16).keys()].map(i=>`<rect x="${7+(i%4)*14.5}" y="${7+Math.floor(i/4)*14.5}" width="12" height="12" rx="3" fill="${[4,5,6,7].includes(i)?m.l:[1,10,15].includes(i)?m.f:'#EEF3F6'}"/>`).join('')}`;
const logoI4=()=>`<svg viewBox="0 -26 240 262" role="img" aria-label="Logo I"><g transform="translate(30 -34) scale(.5) rotate(-16 90 120)">${rein()}</g>${badgeR('cI'+(rid++),120,112,80,'R1',80)}<g transform="translate(128 -28) scale(.5) rotate(-8 100 80)">${eagle()}</g><g transform="translate(170 118) rotate(10) scale(.82)">${mcard4()}</g><g transform="translate(12 140) scale(.66)">${hareHead()}</g></svg>`;
const logoMini=()=>`<svg viewBox="0 0 120 120" role="img" aria-label="Logo I-mini"><defs><clipPath id="cm${rid}"><circle cx="60" cy="60" r="56"/></clipPath></defs><g clip-path="url(#cm${rid++})"><rect width="120" height="120" fill="#9FD8EE"/><path d="M8,84 L36,36 L50,56 L66,20 L96,74 L112,84Z" fill="#AFC6E0"/><path d="M66,20 L96,74 L74,84Z" fill="#97B0CF"/><path d="M0,82 C30,74 80,74 120,82 L120,120 L0,120Z" fill="#8ED39A"/><path d="M0,104 C40,96 70,90 120,82" stroke="#7A8296" stroke-width="8" fill="none"/></g><circle cx="60" cy="60" r="56" fill="none" stroke="#22283B" stroke-width="5"/><g transform="translate(-4 50) scale(.54)">${hareHead()}</g><g transform="translate(68 60) rotate(8) scale(.64)">${mcard4()}</g></svg>`;
const staticArt=a=>`<svg viewBox="${a.svb||a.vb}" aria-hidden="true">${(a.stat||a.art)()}</svg>`;
const api={ANIMALS:A,actor,staticArt,sceneR,partyHTML,logoI4,logoMini,MK,hareHead};
if(typeof module==='object'&&module.exports)module.exports=api;else root.RBArt=api;
})(typeof window!=='undefined'?window:globalThis);
