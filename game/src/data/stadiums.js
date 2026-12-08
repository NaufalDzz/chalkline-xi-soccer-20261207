// CHALKLINE XI — 4 distinct stadium venues & atmospheric lighting palettes.

export const STADIUMS = [
  {
    id: 'vale', name: 'STADIUM VALE', subtitle: 'GOLDEN-HOUR TWILIGHT CUP FINAL', weather: 'twilight',
    skyTop: '#161b33', skyMid: '#5a3248', skyHorizon: '#e88b48', sunGlow: 'rgba(255, 190, 108, 0.55)', sunX: 0.72, sunY: 0.14,
    floodlightColor: 'rgba(255, 240, 206, 0.22)', floodlightCore: '#fff6de', archColor: '#2d2938', archHighlight: '#d99a64',
    standBack: '#211c27', standTier: '#302736', fasciaBg: '#1b171b',
    turfLight: '#3d8f44', turfDark: '#2f7a38', turfEdge: '#235e2b', wetSheen: 0.08,
    chalkColor: 'rgba(255, 250, 236, 0.94)', shadowAlpha: 0.36,
    crowdColors: ['#e04231', '#f7edd9', '#f5be48', '#224ea1', '#d68245', '#f2dfd0'],
    banners: ['STADIUM VALE', 'VALE ATHLETIC', 'CHALKLINE CUP FINAL', 'HARBOR UNITED', 'EST. 1898'],
  },
  {
    id: 'ironworks', name: 'IRONWORKS ARENA', subtitle: 'RAIN-SLICKED FLOODLIT NIGHT DERBY', weather: 'rain',
    skyTop: '#071124', skyMid: '#0f2345', skyHorizon: '#1e3e6b', sunGlow: 'rgba(98, 178, 255, 0.28)', sunX: 0.28, sunY: 0.10,
    floodlightColor: 'rgba(176, 224, 255, 0.25)', floodlightCore: '#e8f7ff', archColor: '#152236', archHighlight: '#5c8ec4',
    standBack: '#0d1729', standTier: '#162742', fasciaBg: '#0c182b',
    turfLight: '#216e54', turfDark: '#195843', turfEdge: '#124234', wetSheen: 0.36,
    chalkColor: 'rgba(232, 246, 255, 0.92)', shadowAlpha: 0.42,
    crowdColors: ['#3f6ea6', '#edb942', '#e04231', '#d8e9ff', '#e8833a', '#7da8db'],
    banners: ['IRONWORKS ARENA', 'FLOODLIT NIGHT DERBY', 'HIGH PRESS ZONE', '11v11 CUP SERIES', 'CHALKLINE XI'],
  },
  {
    id: 'solaris', name: 'SOLARIS BOWL', subtitle: 'SUNLIT CHAMPIONSHIP TROPHY LIFT', weather: 'sunlit',
    skyTop: '#1d75c2', skyMid: '#5ab1eb', skyHorizon: '#fce2a8', sunGlow: 'rgba(255, 244, 186, 0.72)', sunX: 0.50, sunY: 0.11,
    floodlightColor: 'rgba(255, 248, 214, 0.14)', floodlightCore: '#fffef2', archColor: '#d9e3ed', archHighlight: '#ffffff',
    standBack: '#26384d', standTier: '#354d69', fasciaBg: '#1c2b3d',
    turfLight: '#4aa346', turfDark: '#3b8c39', turfEdge: '#2e732d', wetSheen: 0.04,
    chalkColor: 'rgba(255, 255, 248, 0.96)', shadowAlpha: 0.32,
    crowdColors: ['#e04231', '#f7edd9', '#f7c544', '#fff7e0', '#2b5db0', '#ff8b4a'],
    banners: ['SOLARIS BOWL', 'CUP CHAMPIONS', 'VALE ATHLETIC', 'CONTINENTAL FINAL', 'GOLD MEDAL'],
  },
  {
    id: 'harbor', name: 'HARBOR TERRACE', subtitle: 'COASTAL DUSK STADIUM', weather: 'dusk',
    skyTop: '#12223d', skyMid: '#2a4d75', skyHorizon: '#d99b6a', sunGlow: 'rgba(255, 206, 146, 0.42)', sunX: 0.80, sunY: 0.16,
    floodlightColor: 'rgba(220, 240, 255, 0.22)', floodlightCore: '#f2f9ff', archColor: '#1f334d', archHighlight: '#90b4d9',
    standBack: '#162538', standTier: '#213752', fasciaBg: '#132033',
    turfLight: '#33854c', turfDark: '#28703f', turfEdge: '#1d5730', wetSheen: 0.14,
    chalkColor: 'rgba(246, 252, 255, 0.93)', shadowAlpha: 0.38,
    crowdColors: ['#1b428a', '#edb942', '#f7edd9', '#d93626', '#6da1de', '#fff2d1'],
    banners: ['HARBOR TERRACE', 'COASTAL DERBY', 'BREAKWATER END', 'CHALKLINE XI', 'HARBOR UNITED'],
  },
];

export function getStadiumById(id) {
  return STADIUMS.find((s) => s.id === id) || STADIUMS[0];
}
