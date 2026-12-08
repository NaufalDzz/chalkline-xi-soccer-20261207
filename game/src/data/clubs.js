// CHALKLINE XI V3 — 32 original clubs across 2 divisions & full 11v11 squads.

const SLOTS = [[1,'GK'],[2,'DEF'],[4,'DEF'],[5,'DEF'],[3,'DEF'],[6,'MID'],[8,'MID'],[10,'PLAY'],[7,'WING'],[11,'WING'],[9,'FWD']];
const SKINS = ['#eac6a3','#8c5a3c','#dfb28c','#c68d65','#efd3b8','#734730','#e0b892','#a8704c','#e6c19e','#7e5137','#d8a882'];
const HAIRS = ['#2a201a','#161312','#523825','#1d1917','#754b28','#141110','#3a281d','#201a18','#634124','#181413','#2e221b'];
const STYLES = ['fade','swept','curly','buzz','swept','fade','curly','swept','fade','buzz','curly'];
const POOL = 'Aldren,Kestrel,Briar,Warden,Rowe,Halden,Verrill,Fenwick,Corvus,Lark,Torrance,Vesper,Cove,Redmayne,Barrow,Kerr,Quayle,Dunn,Maris,Brack,Sloane,Gable,Colwell,Forger,Drayton,Garrick,Hollis,Kelford,Maddox,Pryce,Trench,Gale,Vane,Helio,Canto,Ortega,Mirek,Delgado,Serrano,Vidal,Montoya,Reyes,Navarro,Solis'.split(',');

function buildSquad(custom, rating, seed) {
  return SLOTS.map(([num, role], i) => {
    const gk = role === 'GK', def = role === 'DEF', att = ['FWD','WING','PLAY'].includes(role);
    return {
      num, role, name: (custom && custom[i]) || POOL[(seed * 7 + i * 5) % POOL.length],
      pace: gk ? 71 : Math.min(96, rating - 4 + ((i * 5 + seed) % 12) + (att ? 4 : 0)),
      pass: gk ? 74 : Math.min(96, rating - 2 + ((i * 7 + seed) % 11) + (role === 'PLAY' ? 6 : 0)),
      shot: gk ? 40 : Math.min(96, (def ? rating - 16 : rating - 3) + ((i * 4 + seed) % 10)),
      press: gk ? 64 : Math.min(95, rating - 3 + ((i * 3 + seed) % 11) + (def ? 5 : 0)),
      skin: SKINS[(i + seed + rating) % SKINS.length], hair: HAIRS[(i * 3 + seed + rating) % HAIRS.length],
      hairStyle: STYLES[(i + seed) % STYLES.length],
    };
  });
}

const RAW = [
  ['vale','VALE ATHLETIC','VALE','VAL','vale','#d93626','#f7edd9','#f5be48','#1d191a','#f2b838','#1c2228','hoops',88,1,'Aldren,Kestrel,Briar,Warden,Rowe,Halden,Verrill,Fenwick,Corvus,Lark,Torrance'],
  ['harbor','HARBOR UNITED','HARBOR','HBR','harbor','#1b4490','#edb942','#e2ecff','#0f2040','#a8e828','#102418','sash',87,1,'Vesper,Cove,Redmayne,Barrow,Kerr,Quayle,Dunn,Maris,Brack,Sloane,Gable'],
  ['ironbridge','IRONBRIDGE FC','IRON','IRN','ironworks','#39526e','#e8833a','#f2e8d8','#1b2633','#d9ab38','#221d12','stripes',86,1],
  ['solaris','SOLARIS SPORTING','SOLAR','SLR','solaris','#e89624','#1c2a3a','#fff2cf','#1c2a3a','#2f7bc4','#14263b','chevron',86,1],
  ['thorngate','THORNGATE XI','THORN','THG','ironworks','#822039','#ebb852','#f7efe0','#3d101c','#347ab8','#142436','hoops',85,1],
  ['sunspire','SUNSPIRE CITY','SPIRE','SSP','solaris','#d97a1e','#fff7e6','#284a78','#284a78','#2f8a5c','#122e20','stripes',84,1],
  ['kilnshire','KILNSHIRE TOWN','KILN','KLN','emberfield','#c96f24','#242224','#f6d68c','#1b191b','#529444','#182915','stripes',83,1],
  ['northcrest','NORTHCREST UTD','NORTH','NCR','frostholm','#23364d','#e6effa','#56b5e8','#142030','#e37e32','#2e1a0e','chevron',83,1],
  ['veridian','VERIDIAN BAY','VERI','VRD','harbor','#16876d','#fff5df','#f2c744','#0f473a','#d9663b','#2e1911','sash',83,1],
  ['reedmoor','REEDMOOR ROVERS','REED','RDM','solaris','#1f704e','#f3ebd8','#cce06c','#133b2a','#c9493b','#2b1614','hoops',82,1],
  ['saltweir','SALTWEIR CITY','SALT','SLT','harbor','#1a7d87','#f4ecd9','#f2c156','#113a40','#d65e3b','#2a1813','stripes',82,1],
  ['bellwether','BELLWETHER FC','BELL','BLW','vale','#b82e2e','#1c1d21','#f5c451','#1c1d21','#36997e','#142b24','sash',82,1],
  ['millbrook','MILLBROOK AFC','MILL','MLB','vale','#5d3170','#f4ecd8','#ebb654','#2e1738','#469668','#162b20','sash',81,1],
  ['cinderport','CINDERPORT ATH','CIND','CNP','emberfield','#c44d2b','#f2e4ce','#ffd066','#291a16','#3b73b5','#152538','stripes',81,1],
  ['oakridge','OAKRIDGE FC','OAK','OKR','solaris','#3c6e2c','#f5e8c4','#e5a93c','#213d18','#c44b6b','#2e141c','hoops',80,1],
  ['galewatch','GALEWATCH FC','GALE','GLW','harbor','#2d5799','#f2f6ff','#f0b83d','#183054','#c94c38','#2b1613','hoops',80,1],
  ['frostholm','FROSTHOLM SC','FROST','FRS','frostholm','#2d6ea3','#edf6ff','#8ee3ff','#162e47','#f09436','#2b1b0c','chevron',82,2],
  ['embervale','EMBERVALE CITY','EMBER','EMB','emberfield','#b83c1c','#ffd966','#fff2cc','#291612','#2f8278','#122926','sash',81,2],
  ['blackwater','BLACKWATER ROV','BLACK','BLK','ironworks','#1f2836','#e6c04d','#f5f0e0','#121720','#d9483b','#2b1412','stripes',80,2],
  ['highmoor','HIGHMOOR ATH','MOOR','HMR','vale','#296b47','#f7f0de','#e8b93c','#183b27','#cf5c36','#2b1811','hoops',79,2],
  ['silverton','SILVERTON FC','SILV','SLV','frostholm','#5a6e82','#f7fafc','#4dc4e8','#222b36','#e07a38','#2b1a10','chevron',79,2],
  ['redcliff','REDCLIFF WAND','CLIFF','RCL','emberfield','#a82424','#f7e9d2','#f0c246','#331212','#2c7ab8','#122436','hoops',79,2],
  ['marigold','MARIGOLD UTD','MARI','MRG','solaris','#d48b1c','#1d2b3a','#fff5d6','#1d2b3a','#308568','#132b23','stripes',78,2],
  ['creekside','CREEKSIDE AFC','CREEK','CRK','vale','#2b7a62','#e8f5eb','#f5c74c','#163d31','#d9534f','#2b1414','sash',78,2],
  ['stonebridge','STONEBRIDGE XI','STONE','STB','ironworks','#59504a','#f2e8d5','#e8a238','#292421','#387ab5','#132436','chevron',78,2],
  ['driftwood','DRIFTWOOD BAY','DRIFT','DRF','harbor','#285e87','#f0e2c2','#f2b844','#16344a','#c94c38','#2b1613','stripes',77,2],
  ['ashford','ASHFORD ROVERS','ASHF','ASF','emberfield','#78322b','#f5ebd6','#f2be48','#2e1513','#2e8071','#122925','hoops',77,2],
  ['glacier','GLACIER PEAK','GLAC','GLC','frostholm','#1e5478','#dff2ff','#7ce3ff','#112c40','#e37e32','#2e1a0e','sash',77,2],
  ['amberport','AMBERPORT SC','AMBR','AMB','solaris','#c7681c','#29211b','#ffe082','#29211b','#2f70a8','#142638','chevron',76,2],
  ['briarwood','BRIARWOOD TOWN','BRIAR','BRW','vale','#4a6b2e','#f5eedc','#e8b648','#223315','#c44b5a','#2e1418','stripes',76,2],
  ['foundry','FOUNDRY WORKS','FOUND','FND','ironworks','#4d3a59','#f2b84b','#f5eefc','#231929','#38946e','#132b21','sash',76,2],
  ['beacon','BEACON POINT','BEAC','BCN','harbor','#1c4d73','#ffdf6b','#ffffff','#10293d','#d94d3b','#2b1412','hoops',75,2],
];

export const CLUBS = RAW.map((r, i) => ({
  id: r[0], name: r[1], short: r[2], code: r[3], stadiumId: r[4], primary: r[5], secondary: r[6], accent: r[7], shorts: r[8],
  socks: r[5], gkPrimary: r[9], gkSecondary: r[10], pattern: r[11], rating: r[12], division: r[13],
  squad: buildSquad(r[14] ? r[14].split(',') : null, r[12], i),
}));
export function getClubById(id) { return CLUBS.find((c) => c.id === id) || CLUBS[0]; }
