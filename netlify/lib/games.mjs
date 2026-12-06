// Games tracked on /roblox/. Add a game here and it gets polled and shows up in the Stats switcher.
// Universe ID from a place ID: https://apis.roblox.com/universes/v1/places/<placeId>/universe
// places (optional): per-place breakdown of public servers and their players. Without it, servers are counted on the root place.
export const GAMES = [
  { universeId: 9633550700, name: 'Check your Playtime & Stats!', url: 'https://www.roblox.com/games/122298649618543/Check-your-Playtime-Stats' },
  { universeId: 10759802709, name: 'Drop Balls for Baddies', url: 'https://www.roblox.com/games/135145602662204/Drop-Balls-for-Baddies' },
  {
    universeId: 10778091569,
    name: 'Run the North Pole',
    url: 'https://www.roblox.com/games/130682286304048/Run-the-North-Pole',
    places: [
      { id: 130682286304048, label: 'Hub' },
      { id: 116673826600699, label: 'Island' }
    ]
  }
];
