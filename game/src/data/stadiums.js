// CHALKLINE XI V3 — 6 distinct atmospheric stadium venues & lighting palettes.

const RAW = [
  ['vale', 'STADIUM VALE', 'GOLDEN-HOUR TWILIGHT CUP FINAL', 'twilight', '#10152b', '#4c2c46', '#e58742', 'rgba(255,192,108,0.56)', 0.72, 0.12, 'rgba(255,240,206,0.20)', '#fff6de', '#252130', '#dba06a', '#1c1824', '#2b2433', 'rgba(54,34,52,0.34)', '#16141a', '#3c8f43', '#2f7a37', '#215928', 0.08, 'rgba(255,250,238,0.95)', 0.36, ['#d93626','#f2e8d4','#f2bd48','#1e4a9c','#c97c42','#d9c7b8'], ['STADIUM VALE','VALE ATHLETIC','CHALKLINE CUP FINAL','HARBOR UNITED','EST. 1898']],
  ['ironworks', 'IRONWORKS ARENA', 'RAIN-SLICKED FLOODLIT NIGHT DERBY', 'rain', '#050d1d', '#0d2040', '#1c3c68', 'rgba(98,182,255,0.28)', 0.28, 0.10, 'rgba(176,226,255,0.26)', '#e8f7ff', '#121e30', '#6498cf', '#0a1426', '#14243e', 'rgba(16,36,66,0.38)', '#0b1628', '#1f6c52', '#175540', '#103e2f', 0.44, 'rgba(232,248,255,0.94)', 0.42, ['#3b6ba6','#edb942','#d93d2d','#d8e9ff','#e8833a','#7aa6d8'], ['IRONWORKS ARENA','FLOODLIT NIGHT DERBY','HIGH PRESS ZONE','32-CLUB CUP SERIES','CHALKLINE XI']],
  ['solaris', 'SOLARIS BOWL', 'SUNLIT CHAMPIONSHIP TROPHY LIFT', 'sunlit', '#1a6eb8', '#58afe8', '#fde3a8', 'rgba(255,246,192,0.78)', 0.50, 0.10, 'rgba(255,248,214,0.16)', '#fffef2', '#cfdbe8', '#ffffff', '#223448', '#324a66', 'rgba(180,212,242,0.26)', '#19283a', '#49a445', '#3b8c38', '#2c702b', 0.05, 'rgba(255,255,248,0.96)', 0.32, ['#df3e2d','#f7edd9','#f7c544','#fff7e0','#2b5db0','#ff8b4a'], ['SOLARIS BOWL','CUP CHAMPIONS','VALE ATHLETIC','CONTINENTAL FINAL','GOLD MEDAL']],
  ['harbor', 'HARBOR TERRACE', 'COASTAL DUSK STADIUM', 'dusk', '#10203a', '#284a72', '#d89a68', 'rgba(255,206,146,0.44)', 0.80, 0.15, 'rgba(220,240,255,0.22)', '#f2f9ff', '#1d3048', '#90b4d9', '#142235', '#1f3550', 'rgba(38,60,88,0.34)', '#121f31', '#33854c', '#28703f', '#1d5730', 0.16, 'rgba(246,252,255,0.93)', 0.38, ['#1b428a','#edb942','#f7edd9','#d93626','#6da1de','#fff2d1'], ['HARBOR TERRACE','COASTAL DERBY','BREAKWATER END','CHALKLINE XI','HARBOR UNITED']],
  ['frostholm', 'FROSTHOLM ARENA', 'ALPINE SNOW-FLURRY NIGHT', 'snow', '#0b182c', '#1d3654', '#567fa3', 'rgba(182,226,255,0.38)', 0.35, 0.12, 'rgba(210,238,255,0.26)', '#f4fbff', '#1e3045', '#b0d8f8', '#122030', '#1f344d', 'rgba(128,172,208,0.30)', '#0f1c2b', '#2e7d5e', '#24694f', '#1a4f3b', 0.22, 'rgba(244,252,255,0.96)', 0.34, ['#2d6ea3','#edf6ff','#8ee3ff','#f09436','#d93626','#cce6ff'], ['FROSTHOLM ARENA','ALPINE DERBY','WINTER CUP','CHALKLINE XI','NORTHERN TIER']],
  ['emberfield', 'EMBERFIELD PARK', 'AMBER CAULDRON FLOODLIGHTS', 'twilight', '#1c1018', '#6b2824', '#f08a38', 'rgba(255,168,86,0.52)', 0.65, 0.13, 'rgba(255,224,178,0.24)', '#fff3d6', '#2e1d20', '#f0a256', '#211417', '#331e22', 'rgba(72,30,28,0.34)', '#1c1114', '#418c3c', '#337530', '#265924', 0.10, 'rgba(255,248,232,0.94)', 0.38, ['#c96f24','#ffd966','#d93626','#f2e4ce','#39526e','#ff9b52'], ['EMBERFIELD PARK','CAULDRON DERBY','FORGE STAND','CHALKLINE XI','EST. 1904']],
];

export const STADIUMS = RAW.map((r) => ({
  id: r[0], name: r[1], subtitle: r[2], weather: r[3], skyTop: r[4], skyMid: r[5], skyHorizon: r[6],
  sunGlow: r[7], sunX: r[8], sunY: r[9], floodlightColor: r[10], floodlightCore: r[11], archColor: r[12],
  archHighlight: r[13], standBack: r[14], standTier: r[15], standHaze: r[16], fasciaBg: r[17],
  turfLight: r[18], turfDark: r[19], turfEdge: r[20], wetSheen: r[21], chalkColor: r[22], shadowAlpha: r[23],
  crowdColors: r[24], banners: r[25],
}));

export function getStadiumById(id) {
  return STADIUMS.find((s) => s.id === id) || STADIUMS[0];
}
