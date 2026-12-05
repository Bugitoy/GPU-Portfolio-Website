// The circuit board: the top artwork (GPU, memory, power stages) on a board with thickness.
export default function Pcb() {
  return (
    <div className="card-part part-pcb">
      <svg viewBox="0 0 580 280">
        <defs>
          <pattern id="pg" width="5" height="26" patternUnits="userSpaceOnUse">
            <rect width="3.2" height="26" fill="#C9A245" />
          </pattern>
          <pattern id="pm" width="12" height="24.5" patternUnits="userSpaceOnUse">
            <rect y="4" width="11" height="15" rx="1" fill="#1C1D20" stroke="#2C2D31" />
          </pattern>
          <pattern id="pr" width="10" height="8" patternUnits="userSpaceOnUse">
            <rect x="2" y="2" width="6" height="3" fill="#34363A" />
          </pattern>
          <pattern id="scap" width="6" height="6" patternUnits="userSpaceOnUse">
            <rect x="1" y="2" width="4" height="2" fill="#B9935A" />
          </pattern>
          <g id="ind">
            <rect width="24" height="18" rx="2" fill="#5B6957" stroke="#3E4A3C" />
            <text x="12" y="11" className="label-tiny">
              R10
            </text>
          </g>
          <g id="ind22">
            <rect width="24" height="18" rx="2" fill="#7A7D80" stroke="#55585C" />
            <text x="12" y="11" className="label-tiny">
              R22
            </text>
          </g>
          <g id="cap">
            <circle r="8" fill="#C3C8CE" stroke="#6F767E" />
            <circle r="3.6" fill="#8FB8E0" />
          </g>
          <g id="mem">
            <rect width="30" height="24" rx="1.5" fill="#121315" stroke="#2E2F33" />
            <rect x="3" y="3" width="10" height="2.5" fill="#3A3B3F" />
            <circle cx="26" cy="20" r="1.2" fill="#3A3B3F" />
          </g>
          <g id="hole">
            <circle r="7" fill="#B87650" />
            <circle r="3.5" fill="#0B0B0C" />
          </g>
        </defs>
        <g transform="translate(30 -2.2) scale(.8125) translate(0 -70)">
          <rect x="120" y="374" width="276" height="38" fill="#0F1412" />
          <rect x="128" y="384" width="30" height="26" fill="url(#pg)" />
          <rect x="166" y="384" width="222" height="26" fill="url(#pg)" />
          <rect x="158" y="394" width="8" height="20" fill="#0B0B0C" />
          <rect x="20" y="80" width="600" height="300" rx="5" fill="#0F1412" stroke="#26332B" />
          <path
            d="M150 120 H200 M150 330 H200 M420 120 H440 M420 330 H440 M200 360 H420 M310 300 V360 M500 150 H540 M500 300 H580"
            stroke="#1A2A21"
            className="stroke-2"
            fill="none"
          />
          <rect x="204" y="106" width="212" height="234" fill="none" stroke="#24332B" />
          <rect x="4" y="104" width="42" height="42" rx="2" fill="#B8952F" stroke="#6E5A1F" />
          <rect x="12" y="116" width="26" height="18" fill="#3A2E10" />
          <rect x="4" y="156" width="42" height="42" rx="2" fill="#B8952F" stroke="#6E5A1F" />
          <rect x="12" y="168" width="26" height="18" fill="#3A2E10" />
          <rect x="4" y="208" width="42" height="42" rx="2" fill="#B8952F" stroke="#6E5A1F" />
          <rect x="12" y="220" width="26" height="18" fill="#3A2E10" />
          <rect x="8" y="262" width="38" height="34" rx="2" fill="#C9A245" stroke="#6E5A1F" />
          <rect x="15" y="272" width="24" height="14" fill="#3A2E10" />
          <use href="#cap" x="64" y="98" />
          <use href="#cap" x="64" y="120" />
          <use href="#cap" x="64" y="142" />
          <use href="#cap" x="64" y="164" />
          <use href="#cap" x="64" y="186" />
          <use href="#cap" x="64" y="208" />
          <use href="#cap" x="64" y="230" />
          <use href="#cap" x="64" y="252" />
          <use href="#cap" x="64" y="274" />
          <use href="#cap" x="64" y="296" />
          <use href="#cap" x="64" y="318" />
          <use href="#cap" x="64" y="340" />
          <use href="#cap" x="64" y="362" />
          <use href="#ind" x="80" y="90" />
          <use href="#ind" x="80" y="114.5" />
          <use href="#ind" x="80" y="139" />
          <use href="#ind" x="80" y="163.5" />
          <use href="#ind" x="80" y="188" />
          <use href="#ind" x="80" y="212.5" />
          <use href="#ind" x="80" y="237" />
          <use href="#ind" x="80" y="261.5" />
          <use href="#ind" x="80" y="286" />
          <use href="#ind" x="80" y="310.5" />
          <use href="#ind" x="80" y="335" />
          <use href="#ind" x="80" y="359.5" />
          <rect x="110" y="88" width="12" height="290" fill="url(#pm)" />
          <rect x="128" y="90" width="30" height="276" fill="url(#pr)" />
          <rect x="430" y="88" width="12" height="290" fill="url(#pm)" />
          <use href="#ind" x="446" y="90" />
          <use href="#ind" x="446" y="114.5" />
          <use href="#ind" x="446" y="139" />
          <use href="#ind" x="446" y="163.5" />
          <use href="#ind" x="446" y="188" />
          <use href="#ind" x="446" y="212.5" />
          <use href="#ind" x="446" y="237" />
          <use href="#ind" x="446" y="261.5" />
          <use href="#ind" x="446" y="286" />
          <use href="#ind22" x="446" y="310.5" />
          <use href="#ind" x="446" y="335" />
          <use href="#ind" x="446" y="359.5" />
          <use href="#cap" x="486" y="98" />
          <use href="#cap" x="486" y="120" />
          <use href="#cap" x="486" y="142" />
          <use href="#cap" x="486" y="164" />
          <use href="#cap" x="486" y="186" />
          <use href="#cap" x="486" y="208" />
          <use href="#cap" x="486" y="230" />
          <use href="#cap" x="486" y="252" />
          <use href="#cap" x="486" y="274" />
          <use href="#cap" x="486" y="296" />
          <use href="#cap" x="486" y="318" />
          <use href="#cap" x="486" y="340" />
          <use href="#cap" x="486" y="362" />
          <rect x="548" y="84" width="52" height="28" rx="2" fill="#0E0E10" stroke="#3A3B3F" />
          <path d="M554 92 H594 M554 98 H594 M554 104 H594" stroke="#2A2B2F" fill="none" />
          <rect x="520" y="136" width="18" height="16" rx="1.5" fill="#7A7D80" />
          <rect x="520" y="164" width="18" height="16" rx="1.5" fill="#7A7D80" />
          <rect x="528" y="214" width="24" height="24" fill="#1A1B1E" stroke="#34363A" />
          <rect x="588" y="250" width="18" height="12" fill="#111214" stroke="#45474C" />
          <rect x="588" y="276" width="18" height="12" fill="#111214" stroke="#45474C" />
          <rect x="508" y="306" width="96" height="62" fill="url(#pr)" />
          <use href="#mem" x="246" y="112" />
          <use href="#mem" x="280" y="112" />
          <use href="#mem" x="314" y="112" />
          <use href="#mem" x="348" y="112" />
          <use href="#mem" x="210" y="148" />
          <use href="#mem" x="210" y="178" />
          <use href="#mem" x="210" y="208" />
          <use href="#mem" x="210" y="238" />
          <use href="#mem" x="210" y="268" />
          <use href="#mem" x="380" y="148" />
          <use href="#mem" x="380" y="178" />
          <use href="#mem" x="380" y="208" />
          <use href="#mem" x="380" y="238" />
          <use href="#mem" x="380" y="268" />
          <use href="#mem" x="236" y="306" />
          <use href="#mem" x="354" y="306" />
          <rect x="296" y="310" width="18" height="16" rx="1.5" fill="#7A7D80" />
          <rect x="320" y="310" width="18" height="16" rx="1.5" fill="#6A6E6A" />
          <use href="#cap" x="222" y="352" />
          <use href="#cap" x="398" y="352" />
          <use href="#hole" x="196" y="132" />
          <use href="#hole" x="424" y="132" />
          <use href="#hole" x="196" y="300" />
          <use href="#hole" x="424" y="300" />
          <use href="#hole" x="160" y="100" />
          <use href="#hole" x="470" y="100" />
          <use href="#hole" x="168" y="360" />
          <use href="#hole" x="470" y="360" />
          <use href="#hole" x="604" y="200" />
          <rect x="248" y="146" width="124" height="124" rx="3" fill="#C8CBD0" stroke="#9DA1A7" />
          <path d="M256 160 C290 150 330 168 364 156 M256 250 C300 260 330 244 364 256" stroke="#B4B7BC" fill="none" />
          <rect x="266" y="164" width="88" height="88" rx="2" fill="#1D4F52" stroke="#2E7378" />
          <rect x="268" y="166" width="84" height="84" fill="url(#scap)" opacity=".5" />
          <rect x="276" y="174" width="68" height="68" rx="1" fill="#15191C" stroke="#3A4247" />
          <path d="M276 197 H344 M276 219 H344 M299 174 V242 M321 174 V242" stroke="#1D2328" fill="none" />
          <g className="pcb-target">
            <rect x="14" y="74" width="612" height="344" rx="8" className="target-ring" />
          </g>
        </g>
      </svg>
      <div
        className="face pcb-edge"
        style={{
          width: '76.1719cqw',
          height: '0.7812cqw',
          left: '7.2266cqw',
          top: '0.5359cqw',
          transform: 'translateZ(-0.3906cqw) rotateX(90deg)'
        }}
      />
      <div
        className="face pcb-edge"
        style={{
          width: '76.1719cqw',
          height: '0.7812cqw',
          left: '7.2266cqw',
          top: '38.6219cqw',
          transform: 'translateZ(-0.3906cqw) rotateX(90deg)'
        }}
      />
      <div
        className="face pcb-edge"
        style={{
          width: '0.7812cqw',
          height: '38.0859cqw',
          left: '6.8359cqw',
          top: '0.9266cqw',
          transform: 'translateZ(-0.3906cqw) rotateY(90deg)'
        }}
      />
      <div
        className="face pcb-edge"
        style={{
          width: '0.7812cqw',
          height: '38.0859cqw',
          left: '83.0078cqw',
          top: '0.9266cqw',
          transform: 'translateZ(-0.3906cqw) rotateY(90deg)'
        }}
      />
      <div
        className="face pcb-back"
        style={{
          width: '76.1719cqw',
          height: '38.0859cqw',
          left: '7.2266cqw',
          top: '0.9266cqw',
          transform: 'translateZ(-0.7812cqw)'
        }}
      />
    </div>
  );
}
