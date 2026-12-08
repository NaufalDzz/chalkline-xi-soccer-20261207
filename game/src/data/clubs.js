// CHALKLINE XI — 16 original fictional clubs with high-contrast kits & full 11v11 squads.

const SLOTS = [
  [1, 'GK'], [2, 'DEF'], [4, 'DEF'], [5, 'DEF'], [3, 'DEF'],
  [6, 'MID'], [8, 'MID'], [10, 'PLAY'], [7, 'WING'], [11, 'WING'], [9, 'FWD'],
];
const SKINS = ['#e8c3a0', '#8d5b3d', '#ddb18b', '#c68e66', '#edd1b5', '#744830', '#dfb691', '#a66f4c', '#e6c09d', '#7d5036', '#d6a67f'];
const HAIRS = ['#2c221c', '#181413', '#4e3524', '#1d1917', '#6c4527', '#151211', '#38271c', '#1f1a18', '#5c3c24', '#191514', '#2a201a'];

function buildSquad(names, rating) {
  return SLOTS.map(([num, role], i) => {
    const gk = role === 'GK';
    const def = role === 'DEF';
    const att = role === 'FWD' || role === 'WING' || role === 'PLAY';
    return {
      num,
      name: names[i] || `P${num}`,
      role,
      pace: gk ? 71 : Math.min(96, rating - 4 + ((i * 5) % 12) + (att ? 4 : 0)),
      pass: gk ? 74 : Math.min(96, rating - 2 + ((i * 7) % 11) + (role === 'PLAY' ? 6 : 0)),
      shot: gk ? 40 : Math.min(96, (def ? rating - 16 : rating - 3) + ((i * 4) % 10)),
      press: gk ? 64 : Math.min(95, rating - 3 + ((i * 3) % 11) + (def ? 5 : 0)),
      skin: SKINS[(i + rating) % SKINS.length],
      hair: HAIRS[(i * 3 + rating) % HAIRS.length],
    };
  });
}

const RAW_CLUBS = [
  ['vale', 'VALE ATHLETIC', 'VALE', 'VAL', 'vale', '#d93626', '#f7edd9', '#f5be48', '#1f1918', '#f0b23a', '#1c2228', 'hoops', 87, 'Aldren,Kestrel,Briar,Warden,Rowe,Halden,Verrill,Fenwick,Corvus,Lark,Torrance'],
  ['harbor', 'HARBOR UNITED', 'HARBOR', 'HBR', 'harbor', '#1b428a', '#edb942', '#e2ecff', '#102140', '#24b094', '#0f2421', 'sash', 86, 'Vesper,Cove,Redmayne,Barrow,Kerr,Quayle,Dunn,Maris,Brack,Sloane,Gable'],
  ['ironbridge', 'IRONBRIDGE FC', 'IRON', 'IRN', 'ironworks', '#3f546d', '#e8833a', '#f2e8d8', '#1d2733', '#d9ab38', '#221d12', 'stripes', 85, 'Colwell,Forger,Drayton,Garrick,Hollis,Kelford,Maddox,Pryce,Trench,Gale,Vane'],
  ['solaris', 'SOLARIS SPORTING', 'SOLAR', 'SLR', 'solaris', '#e89624', '#1c2a3a', '#fff2cf', '#1c2a3a', '#2f7bc4', '#14263b', 'sash', 85, 'Helio,Canto,Ortega,Mirek,Delgado,Serrano,Vidal,Montoya,Reyes,Navarro,Solis'],
  ['kilnshire', 'KILNSHIRE TOWN', 'KILN', 'KLN', 'vale', '#c96f24', '#242224', '#f6d68c', '#1b191b', '#529444', '#182915', 'stripes', 83, 'Bramwell,Crag,Harrow,Linden,Moseley,Osgood,Tanner,Wickham,Flint,Byrne,Ashby'],
  ['reedmoor', 'REEDMOOR ROVERS', 'REED', 'RDM', 'solaris', '#1f704e', '#f3ebd8', '#cce06c', '#133b2a', '#c9493b', '#2b1614', 'hoops', 82, 'Ashford,Cairn,Fallow,Merton,Rowan,Stroud,Bram,Kelsey,Fen,Nolan,Webb'],
  ['saltweir', 'SALTWEIR CITY', 'SALT', 'SLT', 'harbor', '#1a7d87', '#f4ecd9', '#f2c156', '#113a40', '#d65e3b', '#2a1813', 'stripes', 82, 'Barclay,Dunstan,Harlow,Kemp,Norris,Sutton,Rye,Tide,Marsh,Gower,Hale'],
  ['thorngate', 'THORNGATE XI', 'THORN', 'THG', 'ironworks', '#822039', '#ebb852', '#f7efe0', '#3d101c', '#347ab8', '#142436', 'hoops', 84, 'Alcott,Bexley,Craven,Fletcher,Larkin,Wyatt,Hume,Vance,Croft,Greer,Pike'],
  ['millbrook', 'MILLBROOK AFC', 'MILL', 'MLB', 'vale', '#5d3170', '#f4ecd8', '#ebb654', '#2e1738', '#469668', '#162b20', 'sash', 81, 'Arden,Barton,Devere,Huxley,Keaton,Parrish,Weir,Lyle,Sloan,Bates,Kaye'],
  ['northcrest', 'NORTHCREST UTD', 'NORTH', 'NCR', 'ironworks', '#23364d', '#e6effa', '#56b5e8', '#142030', '#e37e32', '#2e1a0e', 'stripes', 83, 'Cromwell,Dacre,Fenner,Houghton,Kendal,Lawson,Mercer,Prescott,Roper,Shaw,Vickers'],
  ['oakridge', 'OAKRIDGE FC', 'OAK', 'OKR', 'solaris', '#3c6e2c', '#f5e8c4', '#e5a93c', '#213d18', '#c44b6b', '#2e141c', 'hoops', 80, 'Alder,Birch,Copse,Elm,Grove,Hawthorn,Linden,Moss,Oakes,Rowan,Yew'],
  ['bellwether', 'BELLWETHER FC', 'BELL', 'BLW', 'vale', '#b82e2e', '#1c1d21', '#f5c451', '#1c1d21', '#36997e', '#142b24', 'sash', 82, 'Abbot,Bellamy,Chimes,Darby,Eaton,Field,Giles,Hurst,Ives,Judd,Kent'],
  ['cinderport', 'CINDERPORT ATH', 'CIND', 'CNP', 'ironworks', '#c44d2b', '#f2e4ce', '#ffd066', '#291a16', '#3b73b5', '#152538', 'stripes', 81, 'Ashen,Blaze,Coker,Ember,Furnace,Grate,Hearth,Kiln,Pyre,Soot,Tinder'],
  ['veridian', 'VERIDIAN BAY', 'VERI', 'VRD', 'harbor', '#16876d', '#fff5df', '#f2c744', '#0f473a', '#d9663b', '#2e1911', 'sash', 83, 'Beryl,Cove,Dune,Estuary,Firth,Gale,Harbor,Inlet,Jetty,Kelp,Lago'],
  ['galewatch', 'GALEWATCH FC', 'GALE', 'GLW', 'harbor', '#2d5799', '#f2f6ff', '#f0b83d', '#183054', '#c94c38', '#2b1613', 'hoops', 80, 'Breeze,Crest,Drift,Eddy,Gust,Helm,Keel,Lee,Mast,Reef,Squall'],
  ['sunspire', 'SUNSPIRE CITY', 'SPIRE', 'SSP', 'solaris', '#d97a1e', '#fff7e6', '#284a78', '#284a78', '#2f8a5c', '#122e20', 'stripes', 84, 'Aurelia,Beacon,Corona,Dawn,Flare,Gleam,Halo,Lumen,Noon,Ray,Zenith'],
];

export const CLUBS = RAW_CLUBS.map((r) => ({
  id: r[0], name: r[1], short: r[2], code: r[3], stadiumId: r[4],
  primary: r[5], secondary: r[6], accent: r[7], shorts: r[8], socks: r[5],
  gkPrimary: r[9], gkSecondary: r[10], pattern: r[11], rating: r[12],
  squad: buildSquad(r[13].split(','), r[12]),
}));

export function getClubById(id) {
  return CLUBS.find((c) => c.id === id) || CLUBS[0];
}
