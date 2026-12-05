// The ten layers of the teardown, from the datacenter rack down to atoms, and the classes that place each one.

export type Level = {
  id: string; // names the layer's class in the scene (layer-<id>) for layers drawn as zoom layers
  name: string; // read out by the layer dot's label
  fov: string; // field of view, shown on the rail
  m: number; // field of view in metres, which places the rail's marker
  pre: string; // the caption is "<pre> <key>", with the key in a selection box
  key: string;
};

export const LEVELS: Level[] = [
  { id: 'rack', name: 'Rack', fov: '≈ 9.6 m', m: 9.6, pre: 'this is a', key: 'datacenter' },
  { id: 'card', name: 'Card', fov: '≈ 36 cm', m: 0.36, pre: 'pull out one', key: 'GPU' },
  { id: 'cooler', name: 'Cooler', fov: '≈ 34 cm', m: 0.34, pre: 'take off the', key: 'cooler' },
  { id: 'board', name: 'PCB', fov: '≈ 22 cm', m: 0.22, pre: 'lift out the', key: 'board' },
  { id: 'package', name: 'Package', fov: '≈ 7 cm', m: 0.07, pre: 'zoom into the', key: 'package' },
  { id: 'die', name: 'Die', fov: '≈ 29 mm', m: 0.029, pre: 'now the', key: 'die' },
  { id: 'sm', name: 'SM', fov: '≈ 1.8 mm', m: 0.0018, pre: 'one of 192:', key: 'an SM' },
  { id: 'logic', name: 'Logic', fov: '≈ 4.2 µm', m: 4.2e-6, pre: 'down to', key: 'logic cells' },
  { id: 'transistor', name: 'Transistor', fov: '≈ 68.9 nm', m: 6.89e-8, pre: 'a single', key: 'transistor' },
  { id: 'atoms', name: 'Atoms', fov: '≈ 1.6 nm', m: 1.6e-9, pre: 'and finally,', key: 'atoms' }
];

export const LAST = LEVELS.length - 1;

// the card stays one 3D scene (.layer-card) through layer 3; layers 4+ are matched-geometry zoom layers
export const FIRST_ZOOM = 4;

// the element a layer is drawn in
export function layerClass(level: number): string {
  return level < FIRST_ZOOM ? 'layer-card' : 'layer-' + LEVELS[level].id;
}

// where layer i sits relative to the one on screen
export function positionClass(i: number, level: number): string {
  return i === level ? 'is-active' : i < level ? 'is-past' : 'is-next';
}

// The position classes for each drawn layer, keyed by id ('card', 'package', … 'atoms'). "Live" layers are the
// one on screen and the one just left; the CSS stops painting the rest.
export function layerPositions(level: number, from: number): Record<string, string> {
  const live = (on: boolean) => (on ? ' is-live' : '');
  const pos: Record<string, string> = {
    card: (level < FIRST_ZOOM ? 'is-active' : 'is-past') + live(level < FIRST_ZOOM || from < FIRST_ZOOM)
  };
  for (let k = FIRST_ZOOM; k <= LAST; k++)
    pos[LEVELS[k].id] = positionClass(k, level) + live(k === level || k === from);
  return pos;
}
