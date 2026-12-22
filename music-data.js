/*
 * LEAVE NOTHING BUT ECHOES — Discography catalog
 *
 * Add future albums to this array. Give each album and each track a unique,
 * permanent id. Put cover artwork in assets/. Release dates are in the
 * project chronology; do not add invented track durations.
 * A track can have an optional duration ("4:25") and featured: true.
 * This site uses one artist-profile link, not individual song URLs.
 */
window.LNBE_DISCOGRAPHY = [
  {
    id: 'beautiful-chaos',
    title: 'Beautiful Chaos',
    releaseDate: '2012-12-18',
    type: 'Debut studio album',
    cover: 'assets/beautiful-chaos.png',
    coverPreview: 'assets/beautiful-chaos.webp',
    coverAlt: 'Beautiful Chaos album artwork: a cracked white marble angel',
    genres: ['Hard Rock', 'Heavy Metal', 'Progressive Metal', 'Rock Ballad'],
    description: 'The debut era brings powerful rock and expressive melodies together: love, longing, resilience, nostalgia and the passage of time. Ten original tracks and an alternate version of TiMe close the record.',
    tracks: [
      {id: 'beautiful-chaos', title: 'Beautiful Chaos', theme: 'Beauty & chaos', featured: true, description: 'The central contrast of the debut era: beauty and disorder, held together by the energy of rock.'},
      {id: 'something-about-you', title: 'Something About You', theme: 'Admiration', description: 'Inspired by the warmth of seeing someone special even before a conversation has happened.'},
      {id: 'if-that-were-us', title: 'IF That Were Us', theme: 'Longing', featured: true, description: 'An emotional song about seeing a couple together and imagining that same closeness with someone you admire.'},
      {id: 'watch-me-rise', title: 'Watch Me Rise', theme: 'Determination', description: 'A title that evokes determination, momentum and rising to a challenge.'},
      {id: 'these-are-the-days', title: 'These Are the Days', theme: 'Reflection', description: 'A reflective title about the moments that make up our lives.'},
      {id: 'time', title: 'TiMe', theme: 'Time', description: 'A guitar-forward track with a distinctive capitalization, and a focus on the force of the instrumentation.'},
      {id: 'when-life-was-simple', title: 'When Life Was Simple', theme: 'Nostalgia', description: 'A nostalgic title that looks back on simpler times.'},
      {id: 'mr-perfect', title: 'Mr. Perfect', theme: 'Satire', description: 'A fierce, satirical song, with a heavy instrumental sound that reinforces the criticism in its theme.'},
      {id: 'cosmic-silence', title: 'Cosmic Silence', theme: 'Atmosphere', description: 'An atmospheric title evoking stillness and distance.'},
      {id: 'written-in-stone', title: 'Written in Stone', theme: 'Legacy', featured: true, description: 'One of the standout songs of the debut project, with its ending refined for the final release.'},
      {id: 'time-another', title: 'TiMe (Another)', theme: 'Alternate version', bonus: true, description: 'An alternate version of TiMe, retained as the closing track because both versions brought something different to the album.'}
    ]
  }
];

// Planned chronology. Move an album into LNBE_DISCOGRAPHY only once a real
// title, cover art and finished tracklist are available.
window.LNBE_RELEASE_PLAN = [
  {year:2013, plannedTracks:12},
  {year:2015, plannedTracks:10},
  {year:2016, plannedTracks:10},
  {year:2018}, {year:2022}, {year:2023}
];
