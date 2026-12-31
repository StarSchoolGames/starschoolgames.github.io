/* Dr. Donj: a short explainer for every subject, and her own sticker book. Rules are in CLAUDE.md.
   Loaded before the game. It only uses the game's helpers (el, show, digFrame, save...) once a child is playing.

   A lesson is a list of steps, numbered from 0:
     'words'  or  ['words', pose, sound]         she says it. Poses: point (usual), wave, cheer, off, hide, moon
     {q, o:[...], a, h, y}                       a question with buttons. o is 'spoken' or 'spoken|shown', a is the right one, h the clue, y the reply
     {tap, a, h, y}                              tap part of the picture: a is the data-id of the right part
     {w, en}                                     a word in another language: her line, then the word itself, twice
   In the picture, s="2+" shows a part from step 2 on, s="1-3.9" from 1 to 3, s="4" during step 4. A right answer moves on half a step, so "3.5+"
   appears when step 3 is answered. t="0:...;4:..." moves a part when that step comes. Every line is recorded in donj/<lesson>.js: if any words
   change, that lesson has to be recorded again, or they only show as text */
const DJCLIPS={};
const DJ=(()=>{
const HOT='#ff6a1f',api={};
const BODY=`<g class="dj-bob"><g class="dj-tail"><path d="M150 266C212 288 240 246 214 204" fill="none" stroke="#a077e8" stroke-width="24" stroke-linecap="round"/><path d="M150 266C212 288 240 246 214 204" pathLength="100" fill="none" stroke="#5fb8f5" stroke-width="24" stroke-dasharray="86 200"/><path d="M150 266C212 288 240 246 214 204" pathLength="100" fill="none" stroke="#7fd98a" stroke-width="24" stroke-dasharray="72 200"/><path d="M150 266C212 288 240 246 214 204" pathLength="100" fill="none" stroke="#ffd966" stroke-width="24" stroke-dasharray="58 200"/><path d="M150 266C212 288 240 246 214 204" pathLength="100" fill="none" stroke="#ff8f8f" stroke-width="24" stroke-dasharray="44 200"/><path d="M150 266C212 288 240 246 214 204" pathLength="100" fill="none" stroke="#ff6fae" stroke-width="24" stroke-dasharray="30 200"/><path d="M212 212L190 192Q208 186 206 164Q230 176 238 200Z" fill="#ff6fae"/></g><g class="dj-w"><path d="M82 206C46 150 16 152 2 180Q20 178 26 196Q42 188 50 206Q64 200 76 222Z" fill="url(#dj-wg)"/></g><g class="dj-w"><path d="M158 206C194 150 224 152 238 180Q220 178 214 196Q198 188 190 206Q176 200 164 222Z" fill="url(#dj-wg2)"/></g><path d="M66 298q-4-26 26-26t28 26z" fill="#ff6fae"/><path d="M120 298q-2-26 28-26t26 26z" fill="#5fb8f5"/><g fill="#fff3dc"><circle cx="76" cy="295" r="5"/><circle cx="90" cy="296" r="5"/><circle cx="104" cy="295" r="5"/><circle cx="136" cy="295" r="5"/><circle cx="150" cy="296" r="5"/><circle cx="164" cy="295" r="5"/></g><path d="M74 178C58 214 56 254 62 284H178C184 254 182 214 166 178Q120 156 74 178Z" fill="url(#dj-rb)"/><path d="M96 176C88 214 92 254 100 284H140C148 254 152 214 144 176Z" fill="#fff3dc"/><g stroke-width="7" fill="none"><path d="M94 200q26 9 52 0" stroke="#ff8fbf"/><path d="M93 217q27 9 54 0" stroke="#ffd966"/><path d="M94 234q26 9 52 0" stroke="#7fd98a"/><path d="M96 251q24 8 48 0" stroke="#5fb8f5"/><path d="M99 268q21 8 42 0" stroke="#b48af0"/></g><path d="M80 172C56 210 50 252 54 288H102C94 250 92 210 100 170ZM160 172C184 210 190 252 186 288H138C146 250 148 210 140 170Z" fill="#fff"/><path d="M80 172L104 214L100 168ZM160 172L136 214L140 168Z" fill="#dfe3f3"/><path d="M152 232h24v18q0 6-6 6h-12q-6 0-6-6z" fill="#dfe3f3"/><path d="M158 234v-12M167 234v-9" stroke="#35a37c" stroke-width="5" stroke-linecap="round"/><path d="M72 222l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ffc93c"/><circle cx="96" cy="262" r="3.5" fill="#a9b0cc"/><circle cx="98" cy="276" r="3.5" fill="#a9b0cc"/><g class="dj-arm dj-aL"><path d="M78 200H42" stroke="#fff" stroke-width="27" stroke-linecap="round"/><path d="M40 187v26" stroke="#dfe3f3" stroke-width="6"/><circle cx="24" cy="200" r="13" fill="#ff6fae"/><path d="M18 197H4" stroke="#ff6fae" stroke-width="9" stroke-linecap="round"/></g><g class="dj-arm dj-aR"><path d="M162 200H198" stroke="#fff" stroke-width="27" stroke-linecap="round"/><path d="M200 187v26" stroke="#dfe3f3" stroke-width="6"/><circle cx="216" cy="200" r="13" fill="#8f7bf0"/></g><path d="M70 48C56 34 54 14 66 0C72 18 92 22 96 38ZM170 48C184 34 186 14 174 0C168 18 148 22 144 38Z" fill="#fff3dc"/><path d="M88 44L98 14L110 44Z" fill="#ff6fae"/><path d="M100 42L110 6L122 42Z" fill="#ffd966"/><path d="M112 42L123 0L134 42Z" fill="#7fd98a"/><path d="M125 42L136 8L145 42Z" fill="#5fb8f5"/><path d="M137 44L148 16L155 46Z" fill="#a077e8"/><path d="M42 84L12 66Q14 88 8 100Q18 104 20 118L48 116Z" fill="#ffd966"/><path d="M198 84L228 66Q226 88 232 100Q222 104 220 118L192 116Z" fill="#7fe0b0"/><path d="M120 26C172 26 204 58 204 98S168 166 120 166 36 138 36 98 68 26 120 26Z" fill="url(#dj-rb)"/><ellipse cx="120" cy="134" rx="54" ry="30" fill="#fff3dc"/><ellipse cx="106" cy="117" rx="4" ry="3" fill="#7a4cc0"/><ellipse cx="134" cy="117" rx="4" ry="3" fill="#7a4cc0"/><ellipse cx="54" cy="122" rx="12" ry="8" fill="#ff4f97" opacity=".55"/><ellipse cx="186" cy="122" rx="12" ry="8" fill="#ff8fd0" opacity=".85"/><g class="dj-shut"><path d="M96 133Q120 156 144 133" stroke="#4a2a7a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M104 140l5 9 5-6z" fill="#fff"/></g><g class="dj-open"><path d="M98 130H142Q142 158 120 158T98 130Z" fill="#4a2a7a"/><path d="M108 151q12-9 24 0-5 7-12 7t-12-7z" fill="#f27a9b"/><path d="M104 130l5 8 5-8z" fill="#fff"/></g><g fill="#fff"><ellipse cx="84" cy="86" rx="20" ry="23"/><ellipse cx="156" cy="86" rx="20" ry="23"/></g><g class="dj-look"><g fill="#2c1a4d"><ellipse cx="87" cy="88" rx="12" ry="15"/><ellipse cx="153" cy="88" rx="12" ry="15"/></g><g fill="#fff"><circle cx="91" cy="82" r="5"/><circle cx="157" cy="82" r="5"/><circle cx="83" cy="94" r="2.5"/><circle cx="149" cy="94" r="2.5"/></g></g><g class="dj-lid"><ellipse cx="84" cy="86" rx="21" ry="24" fill="#ff9d8a"/><ellipse fill="#6cc4d6" cx="156" cy="86" rx="21" ry="24"/></g><g fill="none" stroke="#4a2a7a" stroke-width="12" stroke-linecap="round"><circle cx="84" cy="87" r="31"/><circle cx="156" cy="87" r="31"/><path d="M114 82q6-6 12 0M53 82L40 76M187 82L200 76"/></g><g fill="#fff" fill-opacity=".16" stroke="#ffc93c" stroke-width="7"><circle cx="84" cy="87" r="31"/><circle cx="156" cy="87" r="31"/></g><path d="M114 82q6-6 12 0M53 82L40 76M187 82L200 76" stroke="#ffc93c" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M58 60l-9-7M66 53l-6-9M182 60l9-7M174 53l6-9" stroke="#4a2a7a" stroke-width="4.5" stroke-linecap="round"/></g>`;
const DEFS=`<linearGradient id="dj-rb" gradientUnits="userSpaceOnUse" x1="36" y1="70" x2="204" y2="110"><stop offset="0" stop-color="#ff6fae"/><stop offset=".22" stop-color="#ff8f8f"/><stop offset=".46" stop-color="#ffd966"/><stop offset=".62" stop-color="#7fd98a"/><stop offset=".8" stop-color="#5fb8f5"/><stop offset="1" stop-color="#a077e8"/></linearGradient><linearGradient id="dj-wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd966"/><stop offset=".5" stop-color="#ff8fbf"/><stop offset="1" stop-color="#b48af0"/></linearGradient><linearGradient id="dj-wg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fe0b0"/><stop offset=".5" stop-color="#5fb8f5"/><stop offset="1" stop-color="#a077e8"/></linearGradient>`;
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const label=(s,x,y,t,size=34,fill='#3a2440')=>`<text s="${s}" x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${fill}">${t}</text>`;
const coin=(v,r,x,y,more='')=>`<g ${more} transform="translate(${x} ${y})"><circle r="${r}" fill="${v<3?'#a9602f':'#8d97a8'}"/><circle r="${r-5}" fill="${v<3?'#d08a55':'#cfd6e0'}"/><text y="${r*.3}" text-anchor="middle" font-size="${r*.85}" fill="#2b1c3a">${v}p</text></g>`;
const drop='M0-30C16-8 24 4 24 16A24 24 0 0 1-24 16C-24 4-16-8 0-30Z';
const arrow='M-14 0H14V44H34L0 84-34 44H-14Z';

/* ---------- the lessons ---------- */
const LESSONS={
add:{t:'Make ten',e:'🔟',c:'#7db8ee',bg:{0:'#cfe3f7'},steps:[
 ['Here’s my trick for adding. Fill up to ten first!','wave'],'Let’s try eight and five.','This box holds ten. Eight are in already.',
 {q:'How many more will fill the box?',o:['Two|2','Three|3','Five|5'],a:0,h:'Count the empty spaces.',y:'Yes, two! So take two from the five.'},
 'The box is full. That’s ten, with three left over.',
 {q:'So what do eight and five make?',o:['Twelve|12','Thirteen|13','Fifteen|15'],a:1,h:'Start at ten, and count on three.',y:'Thirteen! You made ten first.'},
 ['Make ten first, and adding gets easier!','cheer']],
 art:`<rect x="60" y="92" width="400" height="160" rx="18" fill="#fff"/><path d="M60 172H460${range(4,i=>`M${140+i*80} 92V252`)}" stroke="#a9c4de" stroke-width="5"/>
  <g s="1+" fill="#4a7fc0">${range(8,i=>`<circle cx="${100+i%5*80}" cy="${i<5?132:212}" r="30"/>`)}</g>
  <g s="1+" fill="${HOT}">${range(5,i=>`<circle cx="${100+i*80}" cy="350" r="30"${i<2?' t="0:translate(0,0);3.5:translate(240px,-138px)"':''}/>`)}</g>
  <g s="2-3.4" fill="none" stroke="${HOT}" stroke-width="6" stroke-dasharray="11 9"><circle cx="340" cy="212" r="29"/><circle cx="420" cy="212" r="29"/></g>
  ${label('1-3.4',260,440,'8 + 5',48)}${label('4-5.4',260,70,'10',52)}${label('4-5.4',340,440,'3',52)}${label('5.5+',260,446,'10 + 3 = 13',56)}`},

spell:{t:'Magic E',e:'✨',c:'#f3a6cf',bg:{0:'#f8dfee'},steps:[
 ['I know a magic letter. Want to see?','wave'],'Here’s a cap. You wear it on your head.','Now add magic E.','And cap turns into cape!','The E is silent. But now the A says its name.',
 {q:'Add magic E to kit. What do you get?',o:['Kite','Kitten','Cat'],a:0,h:'Say kit. Now make the I say its name.',y:'Kite! Now the I says its name.'},
 'It doesn’t work for every word, but it works for lots.',['Look for magic E when you read!','cheer']],
 art:`<text s="0" x="270" y="330" text-anchor="middle" font-size="260" fill="${HOT}">?</text><g s="1-2.9"><path d="M170 190C170 90 370 90 370 190Z" fill="#5a7fd0"/><path d="M340 176H450Q462 204 430 204H170V178Z" fill="#3f5fae"/><circle cx="270" cy="116" r="10" fill="#3f5fae"/></g>
  <g s="3-4.9"><path d="M236 104C190 150 170 210 146 280Q275 312 404 280C380 210 360 150 314 104Z" fill="#c8405f"/><path d="M190 214q-6 40-16 72M360 214q6 40 16 72" stroke="#9f2c49" stroke-width="7" fill="none"/><path d="M236 116Q275 100 314 116L322 276H228Z" fill="#5a7fd0"/><path d="M240 112Q275 134 310 112" stroke="#ffc93c" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="275" cy="58" r="42" fill="#e8b48f"/><path d="M233 56C230 8 320 8 317 56Q276 26 233 56Z" fill="#5b3a29"/><circle cx="261" cy="64" r="4.500" fill="#3a2440"/><circle cx="289" cy="64" r="4.500" fill="#3a2440"/><path d="M262 78q13 10 26 0" stroke="#3a2440" stroke-width="4" fill="none" stroke-linecap="round"/></g>
  <g s="5.5+"><path d="M275 40L355 130 275 230 195 130Z" fill="#5fb8f5"/><path d="M275 40V230M195 130H355" stroke="#2f7fc0" stroke-width="6"/><path d="M275 230q-26 24 0 40t-6 40" stroke="#2f7fc0" stroke-width="6" fill="none"/></g>
  <g font-size="150" text-anchor="middle" fill="#3a2440"><g s="1-4.9"><text x="105" y="420">c</text><text x="205" y="420" class="dj-tint" s2="4+">a</text><text x="315" y="420">p</text></g>
  <g s="5+"><text x="105" y="420">k</text><text x="190" y="420" class="dj-tint" s2="5.5+">i</text><text x="270" y="420">t</text></g>
  <text s="2-4.9" t="0:translate(130px,-330px) rotate(40deg);2:translate(0,0)" x="425" y="420" fill="${HOT}">e</text><text s="5.5+" t="0:translate(130px,-330px) rotate(40deg);5.5:translate(0,0)" x="370" y="420" fill="${HOT}">e</text></g>`},

animals:{t:'Clever hiding',e:'🦊',c:'#9ccf86',bg:{0:'#dfeccb',4:'#c3d8e8'},steps:[
 ['Some animals are brilliant at hiding.','wave'],{tap:'There’s a moth on this tree. Can you find it?',a:'moth',h:'Look closely at the bark. Can you see wings?',y:'There it is! It looks just like bark.'},
 'Birds want to eat it, but it’s very hard to see.','Matching like this is called camouflage.','This fox grows a thick white coat in winter.',
 {q:'Where does white fur help it hide?',o:['In the snow','In the grass','In a tree'],a:0,h:'What else is white in winter?',y:'In the snow! It matches, so it’s hard to spot.'},
 ['Now watch me. Can you still see me?','hide'],['Here I am! Camouflage helps animals hide.','cheer']],
 art:`<g s="0-3.9"><g class="dj-hit" data-id="tree"><path d="M130-900V1500H440V-900Z" fill="#8d6a4f"/><path d="M170-900V120q14 40 0 90t6 120V1500M250-900V60q-16 60 4 130t-8 150V1500M390-900V90q-14 50 2 120t-6 170V1500" stroke="#75543c" stroke-width="13" fill="none"/><path d="M200 420q24-20 40 0M340 60q20-18 36 0" stroke="#75543c" stroke-width="10" fill="none"/></g>
  <g class="dj-hit" data-id="moth" transform="translate(320 262)"><rect x="-75" y="-60" width="150" height="120" fill="#000" opacity="0"/><path d="M0-20C-20-46-66-40-70-22S-40 34-8 30L0 12 8 30C40 34 74-4 70-22S20-46 0-20Z" fill="#7f5e45"/><path d="M-52-20q16 22 40 16M52-20q-16 22-40 16" stroke="#9c7a5e" stroke-width="7" fill="none"/><path d="M0-22V28" stroke="#66482f" stroke-width="11" stroke-linecap="round"/><circle cx="-38" cy="-16" r="6" fill="#66482f"/><circle cx="38" cy="-16" r="6" fill="#66482f"/></g>
  <ellipse s="1.5+" cx="320" cy="258" rx="98" ry="68" fill="none" stroke="${HOT}" stroke-width="9"/></g>
  <g s="4+"><path d="M-1500 330Q100 270 320 320T2300 300V1500H-1500Z" fill="#f4f8fb"/><g transform="translate(270 300)"><path d="M70 60C130 70 160 30 150-10 190 40 160 110 80 104Z" fill="#fff" stroke="#c8d6e2" stroke-width="4"/><ellipse cx="10" cy="60" rx="96" ry="52" fill="#fff" stroke="#c8d6e2" stroke-width="4"/><path d="M-128-34L-116-82-88-52H-60L-34-82-22-34C-20 6-50 34-75 40-100 34-130 6-128-34Z" fill="#fff" stroke="#c8d6e2" stroke-width="4"/><circle cx="-96" cy="-18" r="7" fill="#2b1c3a"/><circle cx="-54" cy="-18" r="7" fill="#2b1c3a"/><path d="M-84 14h18l-9 11z" fill="#2b1c3a"/></g>
  <g s="4+" fill="#fff">${range(16,i=>`<circle cx="${(i*733+i*i*37)%560}" cy="${(i*197+i*i*13)%250}" r="${4+i%3*2}"/>`)}</g></g>`},

space:{t:'Day and night',e:'🌍',c:'#7b8bf0',bg:{0:'#17123a'},steps:[
 ['Where does the Sun go at night?','wave'],'Nowhere! It’s the Earth that moves.','The Earth is always spinning, like a top.','This side faces the Sun. So here, it’s day.',
 {tap:'Can you tap the side where it’s night?',a:'night',h:'That side is bright. Which side is dark?',y:'Yes! It faces away from the Sun.'},
 'As we spin round to the Sun, it gets light. Good morning!',
 {q:'So what makes day and night?',o:['The Earth spins','The Sun switches off','Clouds hide the Sun'],a:0,h:'What was moving, all the time?',y:'The Earth spins! One whole turn takes a day.'},
 ['Right now, it’s night for someone else!','cheer']],
 art:`<g fill="#fff">${range(34,i=>`<circle cx="${(i*733+i*i*37)%1900-550}" cy="${(i*197+i*i*13)%620-60}" r="${1.5+i%3}" opacity=".8"/>`)}</g>
  <circle cx="-10" cy="250" r="150" fill="#ffc93c" opacity=".25"/><circle cx="-10" cy="250" r="118" fill="#ffd45e"/>
  <g s="1+"><g s="3+" fill="#ffd45e" opacity=".5"><path d="M130 170h70v10h-70zM140 245h60v10h-60zM130 320h70v10h-70z"/></g>
  <circle cx="380" cy="250" r="150" fill="#4f9be0"/><g class="dj-spin"><path d="M300 170q40-50 84-30t30 52-46 34-68-56zM440 230q40-20 56 10t-20 66-50-20 14-56zM310 300q30-20 60 6t10 56-50 4-20-66z" fill="#8fc06e"/></g>
  <path d="M380 100A150 150 0 0 1 380 400Z" fill="#0d0a2a" opacity=".68"/>
  <g class="dj-hit" data-id="day"><path d="M380 100A150 150 0 0 0 380 400Z" fill="#fff" opacity="0"/></g><g class="dj-hit" data-id="night"><path d="M380 100A150 150 0 0 1 380 400Z" fill="#fff" opacity="0"/></g>
  <g s="5+"><g class="dj-slow" style="transform-origin:380px 250px" t="0:rotate(0deg);5:rotate(-180deg)"><g transform="translate(530 250) rotate(90)"><path d="M-24 0V-34L0-58 24-34V0Z" fill="${HOT}"/><path d="M-8 0V-20H8V0Z" fill="#fff0cf"/></g></g></g>
  ${label('3-4.9',308,262,'DAY',36,'#fff')}${label('4.5-4.9',455,262,'NIGHT',36,'#fff')}</g>`},

bio:{t:'Your heart',e:'❤️',c:'#f58a94',bg:{0:'#fbdcd6'},steps:[
 ['Make a fist. Your heart is about that big!','wave'],'It’s a pump. It pushes blood all round your body.','Blood carries oxygen from the air you breathe.','Your muscles need oxygen to move.',
 {q:'You start running. What does your heart do?',o:['Beats faster','Slows down','Has a rest'],a:0,h:'Your muscles need more oxygen now, and quickly.',y:'It beats faster, to send more blood!'},
 'That’s why you feel it thumping when you run.',
 {q:'What does your heart push round your body?',o:['Blood','Air','Juice'],a:0,h:'It’s red, and it carries oxygen.',y:'Blood! All day, and all night too.'},
 ['Your heart works even while you sleep!','cheer']],
 art:`<g fill="none" stroke="#c9a3c4" stroke-linecap="round" stroke-linejoin="round"><path d="M280 170V310" stroke-width="112"/><path d="M236 150L130 250M324 150L430 250" stroke-width="42"/><path d="M252 330L236 480M308 330L324 480" stroke-width="50"/></g><circle cx="280" cy="62" r="56" fill="#c9a3c4"/><circle cx="262" cy="56" r="5" fill="#3a2440"/><circle cx="298" cy="56" r="5" fill="#3a2440"/><path d="M262 80q18 14 36 0" stroke="#3a2440" stroke-width="5" fill="none" stroke-linecap="round"/>
  <g fill="none" stroke="#e8344e" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 20"><g s="1-4.4" class="dj-flow"><path d="M292 190L238 152 134 250M292 190L330 156 428 250M292 200V310L246 340 236 478M292 310L312 340 324 478M290 180V80"/></g><g s="4.5+" class="dj-flow fast"><path d="M292 190L238 152 134 250M292 190L330 156 428 250M292 200V310L246 340 236 478M292 310L312 340 324 478M290 180V80"/></g></g>
  <g s="0-4.4"><path class="dj-beat" d="M292 226C240 190 250 150 276 154 288 156 292 168 292 168S298 154 312 154C336 154 340 192 292 226Z" fill="#e8344e"/></g><g s="4.5+"><path class="dj-beat fast" d="M292 226C240 190 250 150 276 154 288 156 292 168 292 168S298 154 312 154C336 154 340 192 292 226Z" fill="#e8344e"/></g>
  ${label('2',488,120,'OXYGEN',30)}<g s="2" fill="#7cc4ee">${range(5,i=>`<circle cx="${430+i*29}" cy="${150+i%2*16}" r="10"/>`)}</g>`},

chem:{t:'Melting and freezing',e:'🧊',c:'#86d3e8',bg:{0:'#d9eef6'},steps:[
 ['Look, an ice cube! It’s hard. We call that a solid.','wave'],
 {q:'Let’s warm it up. What will happen?',o:['It melts','It gets bigger','It turns to stone'],a:0,h:'Think of an ice lolly on a hot day.',y:'It melts! Now it’s a liquid, so it can flow.'},
 'If it gets even hotter, it turns into a gas.','That’s called water vapour. You can’t see it!','Hot water can burn, so leave heating to grown-ups.','Ice, water, water vapour. It was water all along!',
 {q:'How can we turn water back into ice?',o:['Make it very cold','Stir it','Wait for night'],a:0,h:'Where do we keep ice lollies?',y:'Make it cold! Then it freezes solid.'},
 ['Solid, liquid, gas. Now you know all three!','cheer']],
 art:`<g><path d="M40 190L70 160H170V260L140 290H40Z" fill="#a9dcf2"/><path d="M40 190H140V290H40Z" fill="#c9ecfa"/><path d="M58 208h26M58 208v22" stroke="#fff" stroke-width="8" stroke-linecap="round"/>${label('0+',104,346,'SOLID',32)}</g>
  <g s="1.5+"><path d="M184 226h26v-16l26 26-26 26v-16h-26z" fill="${HOT}"/><path d="M248 276Q232 236 276 238 300 214 328 236 372 232 366 266 376 296 306 294 254 298 248 276Z" fill="#4fa9dd"/><path d="M272 256q16-12 34-6" stroke="#bfe4f7" stroke-width="7" fill="none" stroke-linecap="round"/>${label('1.5+',306,346,'LIQUID',32)}</g>
  <g s="2+"><path d="M376 226h26v-16l26 26-26 26v-16h-26z" fill="${HOT}"/><g fill="none" stroke="#6fa3bd" stroke-width="4" stroke-dasharray="6 7" class="dj-float"><circle cx="470" cy="260" r="13"/><circle cx="512" cy="226" r="13"/><circle cx="476" cy="176" r="13"/><circle cx="536" cy="164" r="13"/><circle cx="502" cy="118" r="13"/><circle cx="548" cy="280" r="13"/></g>${label('2+',508,346,'GAS',32)}</g>
  <g s="6.5+"><path d="M306 372V420H104V396" stroke="#2f7fc0" stroke-width="13" fill="none" stroke-linejoin="round"/><path d="M104 366l24 34H80z" fill="#2f7fc0"/>${label('6.5+',206,464,'COLD',32,'#2f7fc0')}</g>`},

phys:{t:'Gravity',e:'🍎',c:'#8f9cf0',bg:{0:'#dde1f8',2:'#1c1848',5:'#dde1f8'},steps:[
 ['Oops! I dropped my apple. Why did it fall?','wave'],'The Earth pulled it down. That pull is called gravity.','Gravity pulls everything towards the middle of the Earth.',
 {q:'This penguin is at the bottom. Will it fall off?',o:['No, it stays on','Yes, it falls off'],a:0,h:'Look at the arrows. Which way is it pulled?',y:'It stays on! Down means towards the Earth.'},
 ['The Moon pulls less. So there, I’d jump really high!','moon'],
 {q:'What pulls you back when you jump?',o:['Gravity','The wind','Your shoes'],a:0,h:'It’s the name for the Earth’s pull.',y:'Gravity! It’s pulling you right now.'},
 ['Without it, we’d all float away!','cheer']],
 art:`<g s="0-1.9,5+"><path d="M-1500 418H2300V1500H-1500Z" fill="#8fb07a"/><g class="dj-fall"><path d="M280 130q-46-30-62 14t30 76q18 10 32 2 14 8 32-2 46-32 30-76t-62-14z" fill="#d8364a"/><path d="M280 130q-2-28 16-40" stroke="#6b4a2c" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M288 112q26-26 44-4-20 18-44 4z" fill="#6fae52"/></g><g s="1+" transform="translate(130 210)"><path class="dj-nudge" d="${arrow}" fill="${HOT}"/></g></g>
  <g s="2-3.9"><circle cx="280" cy="250" r="140" fill="#4f9be0"/><path d="M210 170q40-44 84-24t26 50-46 34-64-60zM320 280q40-20 56 6t-24 60-46-16 14-50zM200 290q30-20 54 6t6 48-44 2-16-56z" fill="#8fc06e"/>
   ${[0,90,180,270].map(a=>`<g transform="rotate(${a} 280 250) translate(280 128)"><path class="dj-nudge" d="${arrow}" fill="${HOT}"/></g>`).join('')}
   <g transform="translate(330 112)"><path d="M-6 6V-18H6V6Z" fill="#7a5638"/><circle cy="-38" r="26" fill="#6fae52"/></g>
   <g transform="translate(236 386) rotate(192) scale(1.45)"><g s="3+"><ellipse cy="-34" rx="26" ry="36" fill="#5664a0"/><ellipse cy="-28" rx="16" ry="26" fill="#fff"/><circle cx="-7" cy="-46" r="4" fill="#1b1633"/><circle cx="7" cy="-46" r="4" fill="#1b1633"/><path d="M-6-40H6L0-30Z" fill="#ffc93c"/><path d="M-20 2h16M4 2h16" stroke="#ffc93c" stroke-width="8" stroke-linecap="round"/></g></g></g>
  <g s="4-4.9"><path d="M-1500 430Q400 390 2300 430V1500H-1500Z" fill="#b9bccb"/><g fill="#9a9db0"><ellipse cx="120" cy="456" rx="54" ry="15"/><ellipse cx="380" cy="470" rx="74" ry="18"/><ellipse cx="250" cy="432" rx="30" ry="8"/></g><circle cx="150" cy="130" r="56" fill="#4f9be0"/><path d="M118 106q28-24 50 2t-14 34-36-36z" fill="#8fc06e"/></g>`},

time:{t:'Read a clock',e:'⏰',c:'#b79bea',bg:{0:'#e6dcf7'},steps:[
 ['This clock has two hands. Let’s read them!','wave'],'The short hand tells you the hour.','The long hand counts the minutes.','When the long hand points straight up, it’s o’clock.',
 {q:'The short hand is at three. What time is it?',o:['Three o’clock','Twelve o’clock','Six o’clock'],a:0,h:'Look where the short hand points.',y:'Three o’clock! Time for a snack.'},
 'Now the long hand goes halfway round.','So we say half past three.',
 {tap:'Which hand tells you the hour? Tap it!',a:'hour',h:'That’s the long one. Try the short one.',y:'That’s it! Short for hours, long for minutes.'},
 ['Now go and find a clock to read!','cheer']],
 art:`<circle cx="280" cy="250" r="212" fill="#6a45cc"/><circle cx="280" cy="250" r="192" fill="#fff"/><path s="5-6.9" d="M280 250V66A184 184 0 0 1 280 434Z" fill="#ded4f6"/><g font-size="40" text-anchor="middle" fill="#3a2440">${range(12,i=>`<text x="${(280+158*Math.sin((i+1)*Math.PI/6)).toFixed(1)}" y="${(264-158*Math.cos((i+1)*Math.PI/6)).toFixed(1)}">${i+1}</text>`)}</g>
  
  <g class="dj-hit dj-slow" data-id="minute" style="transform-origin:280px 250px" t="0:rotate(0deg);5:rotate(180deg)"><path d="M280 250V112" stroke="#000" opacity="0" stroke-width="60"/><path class="dj-ink" s2="2-3.9,5-6.9" d="M280 262V132" stroke-width="15" stroke-linecap="round"/></g>
  <g class="dj-hit dj-slow" data-id="hour" style="transform-origin:280px 250px" t="0:rotate(90deg);5:rotate(105deg)"><path d="M280 250V150" stroke="#000" opacity="0" stroke-width="70"/><path class="dj-ink" s2="1-1.9,4,7.5+" d="M280 262V166" stroke-width="23" stroke-linecap="round"/></g><circle cx="280" cy="250" r="16" fill="#3a2440"/>`},

money:{t:'Coins',e:'💰',c:'#8fd3ae',bg:{0:'#d8ecdf'},steps:[
 ['Let’s find out what coins are worth.','wave'],'This is one penny. Look for the number one.','This coin says five. It’s worth five pennies!','And it’s smaller than a penny. Isn’t that funny?',
 {tap:'Two pence and five pence. Which is worth more?',a:'five',h:'Don’t look at the size. Look at the number.',y:'Five pence! The number tells you, not the size.'},
 {q:'How many pennies make ten pence?',o:['Ten|10','Two|2','One|1'],a:0,h:'What number is on the coin?',y:'Ten! One coin does the job of ten.'},
 ['Always look for the number on a coin!','cheer']],
 art:`<g s="0">${coin(1,61,110,160)}${coin(2,78,280,160)}${coin(5,54,440,160)}${coin(10,74,280,350)}</g><g s="1-3.9" t="0:translate(150px,0);2:translate(0,0)">${coin(1,61,120,170)}</g><g s="2-3.9">${coin(5,54,380,170)}</g><g s="2-2.9">${range(5,i=>coin(1,46,80+i*102,370))}${label('2',266,284,'5p = 5 pennies',34)}</g>
  <g s="3-3.9"><path d="M59 262H181M326 262H434" stroke="${HOT}" stroke-width="10" stroke-linecap="round"/></g>
  <g s="4-4.9"><g class="dj-hit" data-id="two">${coin(2,100,160,240)}</g><g class="dj-hit" data-id="five"><circle cx="410" cy="240" r="100" opacity="0"/>${coin(5,70,410,240)}</g><circle s="4.5" cx="410" cy="240" r="88" fill="none" stroke="${HOT}" stroke-width="10"/></g>
  <g s="5+">${coin(10,86,280,130)}<g s="5.5+">${range(10,i=>coin(1,42,88+i%5*96,310+(i>4?96:0)))}</g></g>`},

world:{t:'Volcanoes',e:'🌋',c:'#f2a07b',dy:-118,bg:{0:'#a8d4f2',1.5:'#f8e3ae'},steps:[
 ['This mountain is rumbling. What’s going on inside?','wave'],{tap:'Tap the mountain to look inside!',a:'hill',y:'It’s a volcano!'},
 'Most rock down here is solid. But some gets so hot, it melts.','Melted rock under the ground is called magma.','It has gas in it, like a shaken fizzy drink.',
 {q:'What will all those bubbles do?',o:['Push up!','Fall asleep'],a:0,h:'What happens when you open a shaken drink?',y:'They push the magma up, up, up!'},
 ['And out it bursts! Now it’s called lava.','cheer','boom'],
 {q:'What do we call magma once it’s outside?',o:['Lava','Mud','Steam'],a:0,h:'It gets a new name. It starts with L.',y:'Lava! You remembered.'},
 'Scientists watch volcanoes, to help keep people safe.',['Now you know how a volcano works!','cheer']],
 art:`<g transform="translate(-10 -30) scale(.88)"><g fill="#8b7d95">${[330,322,338].map((x,i)=>`<circle class="dj-puff" style="animation-delay:${-i*1.3}s" cx="${x}" cy="150" r="${40+i*3}"/>`).join('')}</g>
  <g s="6+" fill="${HOT}">${[[-90,-90],[-50,-130],[-15,-150],[25,-135],[60,-115],[100,-80]].map(([x,y],i)=>`<circle class="dj-blob" style="--x:${x}px;--y:${y}px;animation-delay:${-i*.28}s" cx="330" cy="160" r="${10+i%3*4}"/>`).join('')}</g>
  <g s="1.5+"><rect x="-1500" y="400" width="3800" height="1500" fill="#a38fae"/><path d="M-1500 470H2300V1900H-1500Z" fill="#927d9e"/><path d="M60 500l40-10 22 18-34 18zM610 560l36-14 26 20-40 16zM150 580l30-10 20 16-30 12zM520 470l26-8 18 14-28 10z" fill="#7a6787"/></g>
  <g class="dj-hit" data-id="hill"><g class="dj-shake"><path d="M80 402C190 372 240 250 276 160Q330 180 384 160C420 250 470 372 580 402Z" fill="#c5b3cc"/><path d="M150 402C235 372 285 250 304 150H356C375 250 425 372 510 402Z" fill="#a792b1"/><g s="0-1.4"><path d="M80 402C190 372 240 250 276 160Q330 180 384 160C420 250 470 372 580 402Z" fill="#7b6288"/><path d="M330 172Q360 172 384 160C420 250 470 372 580 402H400C420 330 350 260 330 172Z" fill="#665074"/></g></g></g>
  <path s="0-1.4" d="M-1500 400H2300V1900H-1500Z" fill="#94b27d"/><path s="1.5+" d="M330 520V166" stroke="#5d4a69" stroke-width="40"/>
  <path class="dj-draw" s2="5.5+" pathLength="100" d="M330 525V162" stroke="${HOT}" stroke-width="38" fill="none"/>
  <path s="2+" d="M212 548C214 505 278 500 330 504S452 510 448 552 384 594 326 592 210 588 212 548Z" fill="${HOT}"/><g s="4+" class="dj-jig" fill="#ffd9b0">${[[262,560,9],[290,540,6],[312,570,11],[340,538,8],[362,564,7],[392,546,10],[416,566,6]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
  <g fill="none" stroke="${HOT}" stroke-width="20" stroke-linecap="round"><path class="dj-draw" s2="6+" pathLength="100" d="M300 168C284 230 250 300 214 348"/><path class="dj-draw" s2="6+" pathLength="100" d="M362 168C378 230 400 290 442 346"/><path class="dj-draw" s2="6+" pathLength="100" d="M276 166Q330 182 384 166"/></g>
  <g s="3-5.4"><path d="M446 552H480" stroke="#fff" stroke-width="5"/><text x="490" y="566" font-size="40" fill="#fff">MAGMA</text></g><g s="6+"><path d="M446 330H500" stroke="#3a2440" stroke-width="5"/><text x="508" y="344" font-size="40" fill="#3a2440">LAVA</text></g></g>`}
};

/* every language lesson has the same shape: where it is spoken, hello, something about its letters, thank you */
const lingoLesson=(l,name,e,c,where,places,letters,sample,size)=>{
 const bubble=(s,w)=>`<g s="${s}"><path d="M60 60H500Q530 60 530 92V286Q530 318 500 318H470L520 374 404 318H60Q30 318 30 286V92Q30 60 60 60Z" fill="#fff"/><text class="dj-word" data-w="${w}" x="280" y="206" text-anchor="middle" fill="${HOT}"></text><text class="dj-how" data-w="${w}" x="280" y="276" text-anchor="middle" font-size="30" fill="#3a2440"></text></g>`;
 LESSONS[l]={t:'Hello in '+name,e,c,lang:l,bg:{0:'#d8e6f2'},steps:[
  [`Let’s say hello in ${name}!`,'wave'],where,{w:'Listen. This means hello.',en:'hello'},letters,{w:'And this means thank you.',en:'thank you'},
  {q:'Which one means thank you?',o:['w:hello','w:thank you'],a:1,h:'That one means hello. Try the other one.',y:'That’s it! What lovely manners.'},[`Now say hello to someone in ${name}!`,'cheer']],
  art:`<g s="0-1.9"><circle cx="280" cy="230" r="170" fill="#5fa9e6"/><path d="M170 150q60-70 130-40t40 76-70 50-100-86zM350 260q60-26 82 12t-34 88-66-28 18-72zM160 280q44-28 84 10t8 74-68 4-24-88z" fill="#94c574"/></g>
   ${places.map((p,i)=>`<g s="1" transform="translate(${places.length>3?(i%2?400:160):280} ${places.length>3?170+(i>>1)*110:140+i*90})"><rect x="-108" y="-34" width="216" height="62" rx="31" fill="#fff"/><text y="10" text-anchor="middle" font-size="34" fill="#3a2440">${p}</text></g>`).join('')}
   ${bubble('2-2.9','hello')}<text s="3" class="dj-sample" x="280" y="270" text-anchor="middle" font-size="${size||130}" fill="${HOT}">${sample}</text>${/right to left/.test(letters)?`<g s="3"><path class="dj-slide" d="M430 350H190V328L130 366 190 404V382H430Z" fill="#6a45cc"/></g>`:''}${bubble('4-4.9,5.5+','thank you')}${label('5-5.4',280,310,'?',230,HOT)}`}};
lingoLesson('fr','French','🥐','#8fb8f0','People speak French in France, Canada and lots of Africa.',['France','Canada','Senegal'],'French letters can wear little hats and tails!','ê ç é');
lingoLesson('es','Spanish','💃','#f2a65e','People speak Spanish in Spain, Mexico and much of South America.',['Spain','Mexico','Peru'],'Spanish questions start with an upside-down question mark!','¿Qué?');
lingoLesson('ar','Arabic','🐪','#e2c27a','People speak Arabic in Egypt, Morocco and many more places.',['Egypt','Morocco','Jordan'],'Arabic is read from right to left!','مرحبا');
lingoLesson('ru','Russian','🪆','#ef8fa0','Russian is spoken in the biggest country in the world.',['Russia'],'Russian has its own letters. This one says R!','Р',230);
lingoLesson('hi','Hindi','🪷','#f0a3c8','Lots of people in India speak Hindi.',['India'],'Hindi letters hang from a line, like washing!','नमस्ते');
lingoLesson('ku','Kurmanji','🌞','#f2cf5e','Kurmanji is a kind of Kurdish. Many speakers live in Turkey and Syria.',['Turkey','Syria'],'It uses letters like ours, with a few extra.','ç ê ş û');
lingoLesson('ckb','Sorani','🏔️','#a8b6f2','Sorani is a kind of Kurdish. Many speakers live in Iraq and Iran.',['Iraq','Iran'],'Sorani is read from right to left!','سڵاو');

const HELLO='Hello! I’m Doctor Donj.',SAYIT='Now you say it!',WON='You’ve won one of my stickers!',ALL='You’ve got all my stickers! You’re a star professor!';
const IDS=Object.keys(LESSONS);
/* each line she can say in a lesson, for the recorder */
const linesOf=id=>{const o=new Set();for(const s of LESSONS[id].steps){if(typeof s==='string')o.add(s);else if(Array.isArray(s))o.add(s[0]);else{for(const f of ['q','tap','w','h','y'])s[f]&&o.add(s[f]);if(s.o&&!s.o[0].startsWith('w:'))o.add(optsText(s))}}return[...o]};
const optsText=s=>{const w=s.o.map(x=>x.split('|')[0].replace(/!$/,''));return w.length>1?w.slice(0,-1).join(', ')+', or '+w.at(-1)+'?':w[0]};

/* ---------- how it looks ---------- */
const CSS=`
#app.at-donj{height:100vh;height:100dvh;gap:0;padding:0;overflow:hidden}
.dj-dots{flex:1;display:flex;justify-content:center;gap:8px}.dj-dots i{width:14px;height:14px;border-radius:50%;background:#4a3a6b}.dj-dots i.on{background:var(--lamp)}
.at-donj>.dj-stage{width:100%;flex:1;min-height:0;overflow:hidden;transition:background .6s}.dj-stage>svg{display:block;width:100%;height:100%;overflow:visible;user-select:none;-webkit-user-select:none}
.dj-stage text{font-family:var(--chunky)}.dj-stage [s]{opacity:0;visibility:hidden;transition:opacity .5s,visibility .5s}.dj-stage [s].on{opacity:1;visibility:visible}
.dj-stage [t]{transition:transform .9s ease-in-out,opacity .5s,visibility .5s}.dj-stage .dj-slow{transition:transform 2.4s ease-in-out}
.dj-tint{transition:fill .5s}.dj-tint.on{fill:#ff6a1f}.dj-ink{stroke:#3a2440;transition:stroke .4s}.dj-ink.on{stroke:#ff6a1f}
.dj-draw{stroke-dasharray:100 130;stroke-dashoffset:101;opacity:0;transition:stroke-dashoffset 1.8s ease-in,opacity .1s}.dj-draw.on{stroke-dashoffset:0;opacity:1}
.dj-stage .dj-hit{pointer-events:none}.dj-stage .dj-hit.live{pointer-events:auto;cursor:pointer}.dj-hit:focus-visible{outline:5px solid #fff}
.dj-word,.dj-sample{direction:ltr}.dj-word,.dj-sample{font-family:var(--body)!important;font-weight:700}
.at-donj>.dj-say{width:100%;background:var(--night);min-height:46px;padding:9px 14px 3px;text-align:center;font:700 22px/1.3 var(--body)}.dj-say.ask{color:var(--lamp)}
.at-donj>.dj-foot{width:100%;background:var(--night);padding:8px 14px 14px;display:flex;gap:12px;justify-content:center;align-items:stretch}
.dj-foot button{flex:1;max-width:300px;min-height:76px;background:var(--stone);color:var(--dark);font-size:clamp(20px,3.4vw,26px);padding:8px 10px;overflow-wrap:anywhere}.dj-foot button.num{font:400 40px/1 var(--chunky)}.dj-foot button small{display:block;font-size:17px;font-weight:400}.dj-foot button.read{background:var(--lamp)}
.dj-foot .dj-ctl{flex:none;width:76px;min-height:64px;padding:0;background:#6a4fc4;color:#fff;display:grid;place-items:center}.dj-ctl svg{width:36px;height:36px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.dj-ctl.on{background:var(--lamp);color:var(--dark)}
@media(max-width:480px){.dj-foot{flex-wrap:wrap;gap:9px!important;padding:6px 10px 12px!important}.dj-foot.three button{flex:1 1 100%;max-width:none;min-height:58px}.dj-foot.three button.num{flex:1;min-height:72px}.dj-dots{gap:4px}.dj-dots i{width:9px;height:9px}.at-donj>.dj-say{font-size:20px}}
@media(min-width:800px) and (max-height:640px){#app.at-donj{display:grid;grid-template-columns:minmax(0,1fr) 236px;grid-template-rows:auto auto 1fr}.at-donj>.bar{grid-column:1/-1}.at-donj>.dj-stage{grid-row:2/4;height:100%}.at-donj>.dj-say{padding:18px 14px 6px;min-height:0;align-self:end}.at-donj>.dj-foot{flex-direction:column;align-items:center;justify-content:flex-start;padding:10px 14px}.dj-foot button{flex:none;width:100%;min-height:78px}.dj-foot .dj-ctl{width:76px;min-height:64px}
.dj-foot:not(.three):not(.pick){display:grid;grid-template-columns:76px 76px;justify-content:center;align-content:start}}
/* Dr. Donj herself. Only .dj-live moves, so the stickers stay still */
.dj-me{transform:translate(580px,calc(166px + var(--dy,0px))) scale(.92);transition:transform .8s ease-in-out,opacity .6s}.p-off .dj-me{opacity:0}.p-hide .dj-me{opacity:.09;transition:opacity 1.4s}
.dj-arm{transition:transform .5s}.dj-aL{transform-origin:76px 200px;transform:rotate(-58deg)}.dj-aR{transform-origin:164px 200px;transform:rotate(58deg)}.dj-open,.dj-lid{opacity:0}
.p-point .dj-aL{transform:rotate(18deg)}.p-point .dj-look{transform:translate(-5px,2px)}.p-cheer .dj-aL,.dj-stk .dj-aL{transform:rotate(58deg)}.p-cheer .dj-aR,.p-moon .dj-aR,.dj-stk .dj-aR{transform:rotate(-58deg)}.p-moon .dj-aL{transform:rotate(58deg)}
.p-wave .dj-live .dj-aL,.dj-hi .dj-live .dj-aL{animation:dj-wave .45s ease-in-out infinite alternate}@keyframes dj-wave{from{transform:rotate(35deg)}to{transform:rotate(68deg)}}
.dj-live .dj-lid{transform-origin:120px 86px;animation:dj-blink 4.3s infinite}@keyframes dj-blink{0%,95%,100%{opacity:0}96%,99%{opacity:1}}
.talk .dj-shut{opacity:0}.talk .dj-open{opacity:1;transform-origin:120px 136px;animation:dj-talk .17s ease-in-out infinite alternate}@keyframes dj-talk{from{transform:scaleY(.4)}to{transform:scaleY(1.05)}}
.dj-live .dj-bob{animation:dj-bob 1.7s ease-in-out infinite alternate}@keyframes dj-bob{to{transform:translateY(-5px)}}.p-cheer .dj-live .dj-bob{animation:dj-bob2 .35s ease-in-out infinite alternate}@keyframes dj-bob2{to{transform:translateY(-22px)}}
.p-moon .dj-live .dj-bob{animation:dj-moon 1.5s cubic-bezier(.3,.6,.5,1) infinite alternate}@keyframes dj-moon{to{transform:translateY(-170px)}}
.dj-spin{transform-origin:380px 250px;animation:dj-spin 14s linear infinite}@keyframes dj-spin{to{transform:rotate(-360deg)}}
.dj-nudge{animation:dj-nudge .7s ease-in-out infinite alternate}@keyframes dj-nudge{to{transform:translateY(14px)}}.dj-slide{animation:dj-slide .8s ease-in-out infinite alternate}@keyframes dj-slide{to{transform:translateX(-22px)}}
.dj-beat{transform-origin:292px 190px;animation:dj-beat .95s ease-in-out infinite}.dj-beat.fast{animation-duration:.4s}@keyframes dj-beat{0%,60%,100%{transform:scale(1)}25%{transform:scale(1.28)}}
.dj-flow{animation:dj-step 1.5s steps(3) infinite}.dj-flow.fast{animation-duration:.5s}@keyframes dj-step{0%{stroke-dashoffset:0}100%{stroke-dashoffset:-21}}
.dj-float{animation:dj-bob 1.4s ease-in-out infinite alternate}.dj-fall{animation:dj-fall 1.9s cubic-bezier(.5,0,.9,.6) infinite}@keyframes dj-fall{0%,15%{transform:translateY(-70px)}60%,100%{transform:translateY(192px)}}
.dj-jig{animation:dj-jig .35s ease-in-out infinite alternate}@keyframes dj-jig{from{transform:translate(-2px,3px)}to{transform:translate(2px,-5px)}}.dj-shake{animation:dj-shake .16s linear 24 alternate}@keyframes dj-shake{from{transform:translate(-2px,0)}to{transform:translate(2px,1px)}}
.dj-puff{transform-origin:330px 150px;animation:dj-puff 4s linear infinite}@keyframes dj-puff{0%{opacity:0;transform:scale(.3)}20%{opacity:.85}100%{opacity:0;transform:translate(26px,-150px) scale(1.4)}}
.dj-blob{animation:dj-fly 1.7s cubic-bezier(.2,.7,.6,1) infinite}@keyframes dj-fly{0%{opacity:1;transform:none}55%{opacity:1;transform:translate(var(--x),var(--y))}100%{opacity:0;transform:translate(calc(var(--x)*1.6),40px)}}
.dj-stage.paused *{animation-play-state:paused!important}
/* sticker book */
.dj-top{display:flex;align-items:center;justify-content:center;gap:18px;max-width:620px;margin:0 auto}.dj-top svg{width:clamp(96px,20vw,150px);flex:none;overflow:visible}.dj-top div{text-align:left}
.dj-book{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:18px 8px;max-width:820px;margin:16px auto 0}
.dig .dj-book button{display:flex;flex-direction:column;align-items:center;gap:6px;font:400 19px/1.15 var(--chunky);padding:4px}.dj-book i{width:104px;height:104px;border-radius:50%;background:var(--pit);display:grid;place-items:center;font:50px/1 var(--body)}.dj-book i span{filter:brightness(0) invert(1);opacity:.5}.dj-book i svg{width:112px;height:112px;overflow:visible}
.dig .dj-door{width:62px;height:62px;flex:none;border-radius:50%;background:var(--pit);display:grid;place-items:center;overflow:hidden;position:relative}.dj-door svg{width:60px;height:60px}.dig .dj-door.new{background:var(--lamp);animation:pop .6s .4s 3}
.dj-big svg{width:min(70vw,300px,44vh);height:auto;aspect-ratio:1;overflow:visible}
@media(max-width:480px){.dj-book{grid-template-columns:repeat(3,1fr);gap:14px 2px}.dj-book i{width:88px;height:88px}.dj-book i svg{width:94px;height:94px}.dig .dj-book button{font-size:16px}.dig .dj-door{width:52px;height:52px}}
@media(prefers-reduced-motion:reduce){.dj-blob{transform:translate(var(--x),var(--y))}.dj-stage *{transition:none!important}}`;
function setUp(){if(document.getElementById('dj-body'))return;const s=document.createElement('style');s.textContent=CSS;document.head.append(s);
 const b=document.createElement('div');b.setAttribute('aria-hidden','true');b.style.cssText='position:absolute;width:0;height:0;overflow:hidden';b.innerHTML=`<svg width="0" height="0"><defs>${DEFS}</defs><g id="dj-body">${BODY}</g><g id="dj-body-up" class="dj-stk">${BODY}</g></svg>`;document.body.append(b)}

/* ---------- her voice ---------- */
let src=null,tag=null,stopTalk=null,running=0,words=false;const made={},packs={};
const nap=ms=>new Promise(r=>setTimeout(r,ms));
/* the recordings for a lesson are fetched the first time it is opened. Without them her words show on the screen instead */
const load=id=>packs[id]||(packs[id]=new Promise(ok=>{const s=document.createElement('script');s.src='donj/'+id+'.js?v='+VERSION;s.onload=ok;s.onerror=()=>{delete packs[id];ok()};document.head.append(s)}));
function wake(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){}}
const bytes=t=>Uint8Array.from(atob(DJCLIPS[t]),c=>c.charCodeAt(0)).buffer;
function hush(){const f=stopTalk;stopTalk=null;if(src){src.onended=null;try{src.stop()}catch(e){}src=null}if(tag)tag.pause();if(f)f()}
/* says one recorded line and ends when she has finished. on(true) while she talks, silent() when there is nothing to hear */
function talk(t,on,silent){hush();if(window.speechSynthesis)speechSynthesis.cancel();return new Promise(async res=>{
 let over=false;const end=()=>{if(over)return;over=true;if(stopTalk===end)stopTalk=null;on(false);res()};stopTalk=end;
 const still=async()=>{silent();on(true);await nap(900+t.split(' ').length*330);end()};
 if(quiet||!DJCLIPS[t])return still();
 try{wake();for(let k=0;k<8&&ac&&ac.state!=='running';k++)await nap(40);if(over)return;
  if(ac&&ac.state==='running'){const b=made[t]||(made[t]=await ac.decodeAudioData(bytes(t)));if(over)return;src=ac.createBufferSource();src.buffer=b;src.connect(ac.destination);src.onended=end;src.start();on(true);setTimeout(end,b.duration*1000+1500);return}
  tag=tag||new Audio();tag.src='data:audio/mpeg;base64,'+DJCLIPS[t];tag.onended=end;await tag.play();if(!over)on(true)
 }catch(e){if(!over)still()}})}
function boom(){if(quiet||!ac)return;try{const b=ac.createBuffer(1,ac.sampleRate*1.5,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l+=(Math.random()*2-1-l)*.04;d[i]=l*3*(1-i/d.length)}const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=.4;s.buffer=b;s.connect(g).connect(ac.destination);s.start()}catch(e){}}

/* ---------- playing a lesson ---------- */
const within=(rule,n)=>rule.split(',').some(r=>{if(r.endsWith('+'))return n>=parseFloat(r);const[a,b]=r.split('-').map(Number);return n>=a&&n<=(b===undefined?a+.9:b)});
const wordOf=(l,en)=>Object.values(PACKS).flat().find(w=>w.en===en)[l];
const PICS={back:'<path d="M15 5l-7 7 7 7"/>',pause:'<path d="M8 5v14M16 5v14"/>',go:'<path d="M8 5l11 7-11 7z"/>',again:'<path d="M5 12a7 7 0 107-7H7M10 2L7 5l3 3"/>',words:'<rect x="2" y="4" width="20" height="16" rx="4"/><path d="M6 11h6M6 15h12M15 11h3"/>'};
function lesson(k,id,back){
 setUp();show('donj');app.className='at-donj';ground(k);wake();
 const L=LESSONS[id],S=L.steps,seen=done(k),me=++running,live=()=>me===running&&screen==='donj',dots=el('div','dj-dots');dots.setAttribute('aria-hidden','true');S.forEach(()=>dots.append(el('i')));
 const stage=el('div','dj-stage'),line=el('div','dj-say'),foot=el('div','dj-foot'),pic=svgOf('0 0 800 500',L.art+`<g class="dj-me"><g class="dj-live">${BODY}</g></g>`);pic.style.setProperty('--dy',(L.dy||0)+'px');line.setAttribute('aria-live','polite');
 const leave=()=>{running++;hush();back()};let at=0,go=0,paused=false,asking=false;
 put(stage,pic);put(app,topline(L.t,leave,dots),stage,line,foot);
 if(L.lang)pic.querySelectorAll('[data-w]').forEach(t=>{const w=wordOf(L.lang,t.dataset.w),big=t.classList.contains('dj-word');t.textContent=big?w[0]:w[1];if(big)t.setAttribute('font-size',w[0].length>8?68:w[0].length>6?84:100)});
 const paint=n=>{for(const e of pic.querySelectorAll('[s]'))e.classList.toggle('on',within(e.getAttribute('s'),n));for(const e of pic.querySelectorAll('[s2]'))e.classList.toggle('on',within(e.getAttribute('s2'),n));
  for(const e of pic.querySelectorAll('[t]')){let v='none';for(const r of e.getAttribute('t').split(';')){const i=r.indexOf(':');if(n>=+r.slice(0,i))v=r.slice(i+1)}e.style.transform=v}
  let c;for(const b in L.bg)if(n>=+b&&(c===undefined||+b>=c))c=+b;stage.style.background=L.bg[c]};
 const pose=p=>{const t=pic.classList.contains('talk');pic.setAttribute('class','p-'+p+(t?' talk':''))},mouth=on=>pic.classList.toggle('talk',on);
 const tell=(t,ask)=>{line.textContent=ask||words||quiet?t:'';line.classList.toggle('ask',!!ask)},voice=(t,ask)=>{tell(t,ask);return talk(t,mouth,()=>{line.textContent=t})};
 const native=async en=>{mouth(false);await talk(L.lang+':'+en,()=>{},()=>{})};
 const ctl=(p,name,on)=>{const b=el('button','dj-ctl',null,on);b.append(svgOf('0 0 24 24',PICS[p]));b.setAttribute('aria-label',name);return b};
 function controls(){const w=ctl('words','Show her words',()=>{words=!words;w.classList.toggle('on',words);w.setAttribute('aria-pressed',words);if(!words&&!line.classList.contains('ask'))line.textContent=''});w.classList.toggle('on',words);w.setAttribute('aria-pressed',words);
  const p=ctl('pause','Pause',()=>{if(paused){run(at);return}paused=true;go++;hush();stage.classList.add('paused');p.replaceChildren(svgOf('0 0 24 24',PICS.go));p.setAttribute('aria-label','Play');p.classList.add('on')});
  foot.className='dj-foot';foot.replaceChildren(ctl('back','Back a bit',()=>run(Math.max(0,at-1))),p,ctl('again','Hear it again',()=>run(at)),w)}
 async function run(i){
  hush();const mine=++go,on=()=>live()&&mine===go;at=i;paused=asking=false;stage.classList.remove('paused');[...dots.children].forEach((d,j)=>d.classList.toggle('on',j<=i));controls();pic.querySelectorAll('.dj-hit').forEach(h=>{h.classList.remove('live');h.onclick=h.onkeydown=null;h.removeAttribute('tabindex')});
  let s=S[i];if(typeof s==='string')s=[s];paint(i);
  if(Array.isArray(s)){pose(s[1]||'point');if(s[2])boom();if(!i&&hello){hello=false;await voice(HELLO);if(!on())return}await voice(s[0]);if(!on())return;await nap(i===S.length-1?500:350);return on()&&next(i)}
  if(s.w){pose('point');await voice(s.w);if(!on())return;await native(s.en);if(!on())return;await nap(300);if(!on())return;pose('wave');await voice(SAYIT,true);if(!on())return;await nap(quiet?2500:1700);if(!on())return;await native(s.en);if(!on())return;await nap(400);return on()&&next(i)}
  asking=true;pose('point');let solved=false;
  const answer=async(right,b)=>{if(solved||!on())return;wake();if(!right){tone([330,262]);if(b)b.classList.add('wrong');await voice(s.h||s.q||s.tap,true);return}
   solved=true;tone([660,880]);if(b)b.classList.add('right');paint(i+.5);pose('cheer');await voice(s.y,true);if(!on())return;await nap(400);if(on())next(i)};
  if(s.tap){pic.querySelectorAll('.dj-hit').forEach(h=>{h.classList.add('live');h.setAttribute('tabindex',0);h.setAttribute('role','button');h.setAttribute('aria-label',h.dataset.id);h.onclick=()=>answer(h.dataset.id===s.a);h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();answer(h.dataset.id===s.a)}}});voice(s.tap,true);return}
  const bs=s.o.map((o,j)=>{const en=o.startsWith('w:')&&o.slice(2),w=en&&wordOf(L.lang,en),shown=en?w[0]:o.split('|').pop(),b=el('button',/^\d+$/.test(shown)?'num':'',shown,()=>answer(j===s.a,b));if(en)b.append(el('small','',w[1]));return b});
  foot.className='dj-foot '+(bs.length>2?'three':'pick');foot.replaceChildren(...bs,ctl('again','Hear it again',()=>run(i)));
  await voice(s.q,true);if(!on()||solved)return;
  if(s.o[0].startsWith('w:'))for(let j=0;j<bs.length;j++){if(!on()||solved||bs.some(b=>b.classList.contains('wrong')))return;bs[j].classList.add('read');await native(s.o[j].slice(2));bs[j].classList.remove('read');await nap(250)}
  else{const n=stopTalk;if(!bs.some(b=>b.classList.contains('wrong'))&&!n)await talk(optsText(s),mouth,()=>{})}}
 const next=i=>i<S.length-1?run(i+1):finish();
 function finish(){running++;const d=data[k],first=!seen[id];d.donj=Object.assign({},d.donj,{[id]:today()});save(k);if(first)won(k,id,()=>{const all=IDS.every(x=>done(k)[x]);if(all&&!d.donj.all){d.donj.all=today();save(k);won(k,'all',()=>book(k))}else back()});else{foot.className='dj-foot pick';foot.replaceChildren(el('button','','Watch again',()=>lesson(k,id,back)),el('button','','Finish',leave));tell('You already have this sticker. Lovely to see you again!',true)}}
 let hello=!IDS.some(x=>seen[x]);
 api.now={run,paint,pose,hold(){running++;hush()}}; /* for checking the pictures one step at a time */
 pose('wave');paint(0);controls();Promise.all([load(id),load('common')]).then(()=>{if(live())run(0)});
 const away=()=>{if(!live())return document.removeEventListener('visibilitychange',away);if(document.hidden&&!paused&&!asking){const p=foot.children[1];if(p&&foot.children.length===4)p.click()}};document.addEventListener('visibilitychange',away)}

/* ---------- stickers ---------- */
const done=k=>data[k].donj||{},count=k=>IDS.filter(x=>done(k)[x]).length;
const sticker=id=>{const L=LESSONS[id]||{c:'#ffc93c',e:'🏆'};return svgOf('0 0 120 120',`<circle cx="60" cy="60" r="60" fill="#fff"/><circle cx="60" cy="60" r="54" fill="${L.c}"/>${id==='all'?`<g fill="#fff" opacity=".45">${range(12,i=>`<path d="M60 60L54 6H66Z" transform="rotate(${i*30} 60 60)"/>`)}</g>`:''}<g transform="translate(13 11) scale(.33)"><use href="#dj-body-up"/></g><text x="94" y="104" text-anchor="middle" font-size="42">${L.e}</text>`)};
function won(k,id,then){const o=overlay(),m=put(el('div','mover dj-big arrive'),sticker(id));tone([392,523,659,784,1047,784,1047,1319]);confetti();sparks(o);
 const b=el('button','start','Stick it in!',()=>{b.disabled=true;hush();m.classList.add('stick');tone([880,1175]);setTimeout(()=>{o.remove();then()},calm()?0:550)});
 put(o,el('div','rays'),el('h1','',id==='all'?'Star professor!':'Dr. Donj sticker!'),m,el('div','fan-note',id==='all'?'You finished the whole sticker book':LESSONS[id].t+': '+count(k)+' of '+IDS.length),b);b.focus({preventScroll:true});
 setTimeout(()=>{if(o.isConnected&&!b.disabled)talk(id==='all'?ALL:WON,()=>{},()=>{})},900)}
function look(k,id){const o=overlay();o.onclick=x=>{if(x.target===o)o.remove()};const b=el('button','start','Watch again',()=>{o.remove();lesson(k,id,()=>book(k))});put(o,put(el('div','mover dj-big'),sticker(id)),el('div','fan-note',LESSONS[id]?LESSONS[id].t:'Star professor'),LESSONS[id]&&b,el('button','','Close',()=>o.remove()));tone([659,988]);o.querySelector('button').focus({preventScroll:true})}
const kept={};
function book(k){setUp();show('book');const C=DIG[KIDS[k].world],view=digFrame(k,'Dr. Donj',()=>hub(k)),n=count(k);digStyle(view,KIDS[k].world);
 const tile=id=>{const have=done(k)[id],L=LESSONS[id],b=el('button','',null,()=>have?look(k,id):lesson(k,id,()=>book(k)));put(b,put(el('i'),have?sticker(id):el('span','',L.e)),el('span','',L.t));b.setAttribute('aria-label',L.t+(have?'. You have this sticker':'. Watch it to win a sticker'));return b};
 const grid=ids=>put(el('div','dj-book'),...ids.map(tile)),plain=IDS.filter(x=>!LESSONS[x].lang),top=put(el('div','dj-top dj-hi'),svgOf('0 -6 244 312',`<g class="dj-live">${BODY}</g>`),put(el('div'),el('h2','','My Dr. Donj sticker book'),el('p','',n+' of '+IDS.length+' stickers. '+(n<IDS.length?'Watch a whole lesson to win one.':'You did it!'))));
 put(view,band(C.rock[1],top,done(k).all&&put(el('div','dj-book'),(()=>{const b=el('button','',null,()=>look(k,'all'));put(b,put(el('i'),sticker('all')),el('span','','Star professor'));return b})())),band(C.rock[2],grid(plain)),band(C.rock[4],el('h2','','Languages'),grid(IDS.filter(x=>LESSONS[x].lang))));
 view.scrollTop=kept[k]||0;view.onscroll=()=>kept[k]=view.scrollTop;redo=()=>book(k)}
/* the round picture of her on a subject's level page */
function door(view,k,s){if(!LESSONS[s])return;setUp();const have=done(k)[s],b=el('button','dj-door'+(have?'':' new'),null,()=>lesson(k,s,()=>levels(k,s)));b.append(svgOf('2 -10 236 190','<use href="#dj-body"/>'));b.setAttribute('aria-label','Dr. Donj explains: '+LESSONS[s].t+(have?'':'. Win a sticker'));view.parentNode.querySelector('.dig-face').before(b)}
function hubPit(k){setUp();const b=el('button','pit',null,()=>book(k));put(b,put(el('i'),svgOf('0 -8 240 300','<use href="#dj-body"/>')),el('b','','Dr. Donj'),el('small','',count(k)+' of '+IDS.length+' stickers'));return b}
Object.assign(api,{LESSONS,IDS,linesOf,HELLO,SAYIT,WON,ALL,lesson,book,door,hubPit,count,talk,hush});return api})();
