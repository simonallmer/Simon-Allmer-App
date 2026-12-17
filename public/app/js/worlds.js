// Every World in the app. Order here is the order on the home screen.
// A World is a full, self-contained experience that lives in public/worlds/<id>/ (copied in by sync-worlds.sh).
// Its card on the home screen is its thumbnail (public/brands/<id>/thumb.webp, made from the Thumbnails folder);
// Worlds without one yet get a card drawn in their brand: see DRAWN in app.js and the .w-<id> rules in sa.css.
//   kinds  — what you can do inside, shown under the card instead of a Games / Journals label
//   tags   — words the Oracle listens for (lower case; several words = a phrase)
//   exit   — 'own' if the world has its own SA logo / Back to SA link (the app catches it);
//            otherwise the corner for the app's small SA button: tl, tr, bl, br

export const WORLDS = [
  { id: 'seven-wonders', name: 'Seven Wonders', tagline: 'A Series of Architectural Strategy', kinds: ['Play'], thumb: true, exit: 'own',
    tags: ['strategy', 'abstract', 'board game', 'architecture', 'wonder', 'ancient', 'history', 'pyramid', 'colosseum', 'great wall', 'tactics', 'thinking', 'chess', 'two player', 'for two', '2 player', 'duel', '3d', 'build', 'series'] },
  { id: 'futory', name: 'Futory', tagline: 'Futory Cards · An intergalactic deck-builder', kinds: ['Play'], thumb: true, exit: 'own',
    tags: ['futory cards', 'card', 'card game', 'deck', 'deckbuilder', 'deck builder', 'sci-fi', 'scifi', 'science fiction', 'space', 'intergalactic', 'galaxy', 'fantasy', 'creature', 'battle', 'steam', 'trading card', 'tcg', 'monster', 'future'] },
  { id: 'casino-camino', name: 'Casino Camino', tagline: 'Play at the tables. Listen. Read.', kinds: ['Play', 'Listen', 'Read'], thumb: true, exit: 'own',
    tags: ['casino', 'poker', 'blackjack', 'roulette', 'table', 'tables', 'chip', 'resort', 'hotel', 'vegas', 'luxury', 'playing card', 'card', 'frontier', 'fortuna', 'ricochet', 'music', 'listen', 'song', 'lounge', 'journal', 'coin', 'evening', 'night out'] },
  { id: 'believe', name: 'Believe', tagline: 'Never lie. Unless you can pull it off.', kinds: ['Play'], thumb: true, exit: 'own',
    tags: ['bluff', 'bluffing', 'lie', 'lying', 'liar', 'truth', 'deception', 'party', 'party game', 'friends', 'group', 'social', 'family', 'story', 'stories', 'storytelling', 'poker face', 'noir', 'detective'] },
  { id: 'crosslink', name: 'Crosslink', tagline: 'A Game of Connections', kinds: ['Play'], thumb: true, exit: 'own',
    tags: ['word', 'words', 'word game', 'puzzle', 'crossword', 'daily', 'every day', 'vocabulary', 'connection', 'connections', 'brain', 'riddle', 'language', 'german', 'quiz', 'solo', 'alone', 'quick', 'retro'] },
  { id: 'elements', name: 'Elements', tagline: '要素 · A game of shapes and colours', kinds: ['Play'], thumb: true, exit: 'own',
    tags: ['card', 'card game', 'shape', 'shapes', 'colour', 'colours', 'color', 'colors', 'matching', 'match', 'pattern', 'quick', 'fast', 'family', 'party', 'japanese', 'japan', 'element', 'neon'] },
  { id: 'chronicle', name: 'Chronicle', tagline: 'Two journals of the record.', kinds: ['Read'], exit: 'own',
    tags: ['history', 'historical', 'past', 'timeline', 'years of change', 'american chronicle', 'america', 'american', 'world history', 'journal', 'book', 'ebook', 'read', 'reading', 'something to read', 'record', 'century', 'war', 'civilization'] },
  { id: 'cosmographia', name: 'Cosmographia', tagline: 'The Universal Lexicon', kinds: ['Read'], exit: 'own',
    tags: ['lexicon', 'dictionary', 'definition', 'definitions', 'meaning', 'encyclopedia', 'knowledge', 'culture', 'cultural taxonomy', 'taxonomy', 'learn', 'learning', 'word', 'words', 'everything', 'map', 'cartography', 'read'] },
];

// Shown as "Coming soon". thumb: true uses public/brands/<id>/thumb.webp.
export const SOON = [
  { id: 'scaretales', name: 'Scaretales', kinds: ['Watch'], thumb: true,
    tags: ['horror', 'scary', 'fear', 'creepy', 'thriller', 'film', 'films', 'movie', 'movies', 'short film', 'micro drama', 'watch', 'cinema', 'silas crane', 'human puppet', 'puppet', 'halloween', 'ghost'] },
  { id: 'society-review', name: 'Society Review', kinds: ['Read'], thumb: true,
    tags: ['commentary', 'society', 'culture', 'essay', 'essays', 'opinion', 'magazine', 'review', 'ideas', 'article', 'articles', 'news'] },
  { id: 'american-portrait', name: 'American Portrait', kinds: ['Watch', 'Read', 'Play'], thumb: true,
    tags: ['america', 'american', 'usa', 'united states', 'portrait', 'american century', 'saga', 'americana'] },
  { id: 'simon-allmer-world', name: 'Simon Allmer World', kinds: ['Read'], thumb: true,
    tags: ['travel', 'travels', 'diary', 'adventure', 'journey', 'photos', 'photography', 'the artist', 'world', 'danger', 'expedition'] },
];

// The Oracle also knows these, though they have no card on the home screen.
export const ORACLE_EXTRA = [
  { id: 'store', name: 'The Store', href: '#/store', line: 'Board games, cards and goods from every world.',
    tags: ['buy', 'shop', 'store', 'merch', 'merchandise', 'tote', 'tote bag', 'shirt', 't-shirt', 'gift', 'present', 'order', 'physical', 'wooden'] },
  { id: 'allmer-comics', name: 'Allmer Comics', soon: true, tags: ['comic', 'comics', 'graphic novel', 'manga', 'drawing', 'illustration'] },
  { id: 'allmer-music', name: 'Allmer Music', soon: true, tags: ['music', 'song', 'songs', 'album', 'listen', 'band', 'concert', 'radio', 'playlist'] },
  { id: 'allmer-films', name: 'Allmer Films', soon: true, tags: ['film', 'films', 'movie', 'movies', 'cinema', 'watch', 'series', 'show'] },
];

// Starting points shown under the Oracle's question
export const ORACLE_PROMPTS = ['A strategy game for two', 'Something to read tonight', 'A party game with friends', 'Words and puzzles', 'Something scary', 'Cards in space'];

// The first thing on the home screen. Newest first; the first one is the large story.
export const NEWS = [
  {
    eyebrow: 'Welcome',
    headline: 'The Super App of Entertainment.',
    dek: 'Comics, films, music, games and journals from Simon Allmer — to play, read, watch and listen. Reserve your name once and it goes with you into every world.',
  },
];

export const STORE_URL = 'https://simonallmer.com/store';
