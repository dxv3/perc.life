// Games tracked on /roblox/. Add a game here and it gets polled and shows up in the Stats switcher.
// Universe ID from a place ID: https://apis.roblox.com/universes/v1/places/<placeId>/universe
// places (optional): per-place breakdown of public servers and their players. Without it, servers are counted on the root place.
// reservedLabel (optional): what players outside public servers are (e.g. a place only reached through reserved servers).
//
// Budget: Roblox allows 3 server-list requests per IP per minute and a poll can't wait that out, so every game costs
// one request (its root place, or one per entry in places) and the total must stay at 3 or the last ones fail (429).
// Places that only run reserved servers have an empty public list: leave them out and use reservedLabel instead.
export const GAMES = [
  { universeId: 9633550700, name: 'Check your Playtime & Stats!', url: 'https://www.roblox.com/games/122298649618543/Check-your-Playtime-Stats' },
  { universeId: 10759802709, name: 'Drop Balls for Baddies', url: 'https://www.roblox.com/games/135145602662204/Drop-Balls-for-Baddies' },
  {
    universeId: 10778091569,
    name: 'Run the North Pole',
    url: 'https://www.roblox.com/games/130682286304048/Run-the-North-Pole',
    places: [{ id: 130682286304048, label: 'Hub' }],
    reservedLabel: 'Island' // North Pole Island (116673826600699) runs only in reserved servers teleported to from the hub
  }
];
