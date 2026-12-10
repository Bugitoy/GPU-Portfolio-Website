'use client';

import { useState } from 'react';

// Inside a 72-GPU rack: a drawing of an NVL72 rack (18 compute trays around 9 NVLink switch trays) where you pick a
// part to see what it does, for the GB200 NVL72 of 2024 or the Vera Rubin NVL72 of 2026. Figures are NVIDIA's,
// from the GB200 NVL72 product page and the Vera Rubin datasheet (October 2026).

type Gen = 'gb200' | 'vr';
type PartKey = 'compute' | 'gpu' | 'cpu' | 'switch' | 'spine' | 'network' | 'power';

const PARTS: { key: PartKey; name: string; what: string; facts: Record<Gen, [string, string][]> }[] = [
  {
    key: 'compute',
    name: 'Compute trays ×18',
    what: 'The servers. Each tray holds four GPUs and two CPUs on cold plates, with liquid flowing through them instead of fans blowing air.',
    facts: {
      gb200: [
        ['Per tray', '2 GB200 superchips = 2 Grace CPUs + 4 Blackwell GPUs'],
        ['GPU memory per tray', '4 × 186 GB HBM3e']
      ],
      vr: [
        ['Per tray', '2 Vera CPUs + 4 Rubin GPUs'],
        ['GPU memory per tray', '4 × 288 GB HBM4']
      ]
    }
  },
  {
    key: 'gpu',
    name: 'GPUs ×72',
    what: 'Each GPU is two reticle-sized dies in one package, surrounded by stacks of HBM. Software sees one GPU.',
    facts: {
      gb200: [
        ['Chip', 'Blackwell: 208 billion transistors on 2 dies'],
        ['Memory', '186 GB HBM3e at 8 TB/s'],
        ['FP4', '10 PF dense, 20 PF with sparsity']
      ],
      vr: [
        ['Chip', 'Rubin: 336 billion transistors on 2 dies, 224 SMs'],
        ['Memory', '288 GB HBM4 at 19.2 TB/s'],
        ['NVFP4', '35 PF dense (training), 50 PF for inference']
      ]
    }
  },
  {
    key: 'cpu',
    name: 'CPUs ×36',
    what: 'Arm CPUs that run the operating system, feed the GPUs and hold data that doesn’t fit in HBM. NVLink-C2C joins each one to its GPUs at many times PCIe speed.',
    facts: {
      gb200: [
        ['Chip', 'Grace: 72 Arm Neoverse V2 cores'],
        ['Memory', 'up to 480 GB LPDDR5X at 512 GB/s'],
        ['Link to GPUs', 'NVLink-C2C, 900 GB/s']
      ],
      vr: [
        ['Chip', 'Vera: 88 custom Olympus Arm cores, 176 threads'],
        ['Memory', 'up to 1.5 TB LPDDR5X at 1.2 TB/s'],
        ['Link to GPUs', 'NVLink-C2C, 1.8 TB/s']
      ]
    }
  },
  {
    key: 'switch',
    name: 'NVLink switch trays ×9',
    what: 'The switches that join all 72 GPUs into one NVLink domain, so any GPU can read any other’s memory at full speed. This is what makes the rack act like one giant GPU.',
    facts: {
      gb200: [
        ['Generation', 'NVLink 5'],
        ['Per GPU', '1.8 TB/s, 14 times PCIe 5.0 ×16'],
        ['Whole rack', '130 TB/s']
      ],
      vr: [
        ['Generation', 'NVLink 6'],
        ['Per GPU', '3 TB/s'],
        ['Whole rack', '216 TB/s']
      ]
    }
  },
  {
    key: 'spine',
    name: 'NVLink spine',
    what: 'At the back of the rack, cartridges of copper cable join every GPU tray to every switch tray. Copper over this short distance needs no optical transceivers, which saves power and cost.',
    facts: {
      gb200: [['Cables', 'over 5,000, about two miles of copper (NVIDIA)']],
      vr: [['Cables', 'a copper spine, as in Blackwell racks']]
    }
  },
  {
    key: 'network',
    name: 'NICs and DPUs',
    what: 'The way out of the rack. SuperNICs connect to the network that joins racks into clusters of thousands of GPUs; BlueField DPUs run storage, security and networking so the CPUs don’t have to.',
    facts: {
      gb200: [['Cards', 'ConnectX-7 NICs (400 Gb/s) and BlueField-3 DPUs']],
      vr: [
        ['Cards', 'ConnectX-9 SuperNICs (1.6 Tb/s) and BlueField-4 DPUs'],
        ['Scale-out', '32.4 TB/s per rack']
      ]
    }
  },
  {
    key: 'power',
    name: 'Power and cooling',
    what: 'Power shelves convert the building’s supply for the trays, and a manifold carries coolant to every cold plate. Air could not remove this much heat from one rack.',
    facts: {
      gb200: [['Cooling', 'liquid, direct to the chips']],
      vr: [
        ['Power', '187 kW (Max-Q) to 227 kW (Max-P)'],
        ['Cooling', 'liquid, with water as warm as 45 °C coming in, so no chillers are needed']
      ]
    }
  }
];

// rack layout, top to bottom
const ROWS: ('power' | 'compute' | 'switch')[] = [
  'power',
  'power',
  ...Array<'compute'>(10).fill('compute'),
  ...Array<'switch'>(9).fill('switch'),
  ...Array<'compute'>(8).fill('compute'),
  'power',
  'power'
];
const RH = 15,
  GAP = 3,
  X0 = 34,
  RW = 200,
  Y0 = 14;

export function RackExplorer() {
  const [gen, setGen] = useState<Gen>('vr');
  const [part, setPart] = useState<PartKey>('switch');
  const p = PARTS.find((x) => x.key === part)!;
  const on = (k: PartKey) => (k === part ? ' on' : '');
  const H = Y0 * 2 + ROWS.length * (RH + GAP);

  return (
    <figure className="bp-chart bp-wide nv-rackfig" id="rack-figure">
      <div className="nv-atlas-head">
        <div>
          <h4>Inside a 72-GPU rack</h4>
          <p className="bc-sub">Pick a part · switch between the 2024 and 2026 racks</p>
        </div>
        <div className="gp-seg">
          <span>Rack</span>
          <button type="button" aria-pressed={gen === 'gb200'} onClick={() => setGen('gb200')}>
            GB200 NVL72
          </button>
          <button type="button" aria-pressed={gen === 'vr'} onClick={() => setGen('vr')}>
            Vera Rubin NVL72
          </button>
        </div>
      </div>
      <div className="nv-rack">
        <svg
          viewBox={`0 0 268 ${H}`}
          role="img"
          aria-label="Front view of an NVL72 rack: 10 compute trays, 9 NVLink switch trays and 8 more compute trays between power shelves, with the NVLink spine at the back and coolant pipes at the side."
        >
          <rect className="frame" x={X0 - 8} y={4} width={RW + 16} height={H - 8} rx={3} />
          {/* coolant manifold on the left, NVLink spine on the right */}
          <rect
            className={'pipe' + on('power')}
            x={10}
            y={Y0}
            width={8}
            height={H - Y0 * 2}
            rx={3}
            onClick={() => setPart('power')}
          />
          <g className={'spine' + on('spine')} onClick={() => setPart('spine')}>
            {[0, 1, 2, 3, 4].map((i) => (
              <line
                key={i}
                x1={X0 + RW + 14 + i * 3.5}
                x2={X0 + RW + 14 + i * 3.5}
                y1={Y0 + 2 * (RH + GAP)}
                y2={H - Y0 - 2 * (RH + GAP)}
              />
            ))}
          </g>
          {ROWS.map((kind, i) => {
            const y = Y0 + i * (RH + GAP);
            if (kind === 'power')
              return (
                <rect
                  key={i}
                  className={'tray pw' + on('power')}
                  x={X0}
                  y={y}
                  width={RW}
                  height={RH}
                  onClick={() => setPart('power')}
                />
              );
            if (kind === 'switch')
              return (
                <g key={i} onClick={() => setPart('switch')}>
                  <rect className={'tray sw' + on('switch')} x={X0} y={y} width={RW} height={RH} />
                  <rect className="chip sw" x={X0 + 60} y={y + 4} width={30} height={RH - 8} />
                  <rect className="chip sw" x={X0 + 110} y={y + 4} width={30} height={RH - 8} />
                </g>
              );
            return (
              <g key={i} onClick={() => setPart('compute')}>
                <rect className={'tray cp' + on('compute')} x={X0} y={y} width={RW} height={RH} />
                {[0, 1, 2, 3].map((k) => (
                  <rect
                    key={k}
                    className={'chip gpu' + on('gpu')}
                    x={X0 + 8 + k * 26}
                    y={y + 3}
                    width={20}
                    height={RH - 6}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPart('gpu');
                    }}
                  />
                ))}
                {[0, 1].map((k) => (
                  <rect
                    key={k}
                    className={'chip cpu' + on('cpu')}
                    x={X0 + 116 + k * 24}
                    y={y + 3}
                    width={18}
                    height={RH - 6}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPart('cpu');
                    }}
                  />
                ))}
                <rect
                  className={'chip nic' + on('network')}
                  x={X0 + 168}
                  y={y + 4}
                  width={24}
                  height={RH - 8}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPart('network');
                  }}
                />
              </g>
            );
          })}
        </svg>
        <div className="nv-rack-side">
          <div className="nv-rack-parts" role="group" aria-label="Parts of the rack">
            {PARTS.map((x) => (
              <button key={x.key} type="button" aria-pressed={x.key === part} onClick={() => setPart(x.key)}>
                {x.name}
              </button>
            ))}
          </div>
          <div className="nv-rack-read" role="status">
            <h5>{p.name}</h5>
            <p>{p.what}</p>
            <dl>
              {p.facts[gen].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </figure>
  );
}
