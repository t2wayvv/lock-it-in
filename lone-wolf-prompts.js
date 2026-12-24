// Topic names also appear in the host's category picker.
const categories = {
  "Player picker": [
    "Name your favourite person here",
    "Who in this room is most likely to be late?",
    "Who would survive a zombie apocalypse longest?",
    "Who gives the worst advice in this group?",
    "Who is most likely to accidentally text their ex?",
    "Who would win in a bar debate with zero facts?",
    "Who would win on a trivia game show?",
    "Who takes the longest to get ready?",
    "Who is most likely to sleep through an alarm?",
    "Who orders the safest thing on a menu?",
    "Who would accidentally start a kitchen fire?",
    "Who would be the first to laugh at the worst possible moment?",
    "Who would turn a quick story into a 20-minute speech?",
    "Who would make the best detective?",
    "Who would forget where they parked the car?",
    "Who is most likely to go viral by accident?",
    "Who would take a board game far too seriously?",
    "Who would befriend a stranger on a flight?",
    "Who is most likely to spoil the ending of a film?",
    "Who would you trust to plan a surprise party?"
  ],
  "Traps": [
    "Pick a number between 1 and 6",
    "Name a primary or secondary color",
    "Name a day of the week",
    "Name a month of the year",
    "Name a coin or bill denomination",
    "Pick a vowel (A, E, I, O, U)",
    "Name a compass direction",
    "Heads or tails?",
    "Rock, paper or scissors?",
    "Left or right?",
    "Odd or even?",
    "Name one of the four seasons",
    "Name a suit in a standard deck of cards",
    "Name a colour on a traffic light (red, amber or green)",
    "Pick a medal (gold, silver or bronze)",
    "Name a chess piece",
    "Pick a single digit from 0 to 9",
    "Name a finger or thumb on one hand",
    "Pick a meal (breakfast, lunch or dinner)",
    "Pick a flavour (sweet, salty, sour or bitter)"
  ],
  "Food & drink": [
    "Name a fruit",
    "Name a late-night takeaway",
    "Name a vegetable",
    "Name a pizza topping",
    "Name a type of pasta",
    "Name a cocktail or mocktail",
    "Name a breakfast food",
    "Name a chocolate bar",
    "Name a crisp/chip flavour",
    "Name an ice cream flavour"
  ],
  "Brands & tech": [
    "Name a streaming platform",
    "Name a social media app",
    "Name a fast-food chain",
    "Name a coffee shop chain",
    "Name a car brand",
    "Name a shoe or sneaker brand",
    "Name a clothing brand",
    "Name an app on your phone home screen",
    "Name an electronics brand",
    "Name a makeup brand"
  ],
  "Geography": [
    "Name a European city",
    "Name a country in South America",
    "Name an Asian country",
    "Name a US state",
    "Name a country in Africa",
    "Name a capital city",
    "Name a city in the UK",
    "Name a country with a coastline",
    "Name a country in Europe",
    "Name a country in North America",
    "Name a Caribbean island",
    "Name a country beginning with S",
    "Name a country beginning with M",
    "Name a country that uses the euro",
    "Name a country where Spanish is widely spoken",
    "Name a city in the United States",
    "Name a city in Africa",
    "Name a city in Nigeria",
    "Name an airport",
    "Name a famous landmark",
    "Name a river",
    "Name a mountain",
    "Name a currency",
    "Name a country whose flag contains red",
    "Name a country that has hosted the FIFA World Cup",
    "Name a country where people drive on the left",
    "Name a country with a monarchy",
    "Name a landlocked country"
  ],
  "Entertainment": [
    "Name a cartoon or anime character",
    "Name a musical instrument",
    "Name a pop star or solo singer",
    "Name a rock or hip-hop band",
    "Name a movie franchise",
    "Name a superhero",
    "Name a sitcom or TV show",
    "Name a superpower",
    "Name a reality TV show"
  ],
  "Sports & games": [
    "Name a Premier League club",
    "Name a video game",
    "Name an Olympic sport",
    "Name a board or card game",
    "Name a sport played with a ball",
    "Name a footballer",
    "Name a game you can play without a screen"
  ],
  "Nature & animals": [
    "Name a dog breed",
    "Name a sea creature",
    "Name a bird",
    "Name a planet or moon",
    "Name a weather phenomenon",
    "Name an insect",
    "Name an animal with stripes",
    "Name a flower"
  ],
  "Everyday life": [
    "Name something you find in a backpack",
    "Name a room in the house",
    "Name a body part",
    "Name something you keep in the fridge",
    "Name something you might lose on a night out",
    "Name something you plug into a wall",
    "Name something you pack for a beach holiday",
    "Name something people collect"
  ]
};

// A Pop culture filter spans all three answer formats. Keep one copy of
// each question in the mixed deck and in the played-question history.
const popCulture = {
  "Pop culture": [
    "Name a Disney princess",
    "Name a Harry Potter character",
    "Name a Marvel superhero",
    "Name a Friends character",
    "Name a Simpsons character",
    "Name a Netflix original series",
    "Name a Beyoncé song",
    "Name a Taylor Swift song",
    "Name a Rihanna song",
    "Name a rapper",
    "Name an Afrobeats artist",
    "Name a member of a boy band",
    "Name a girl group",
    "Name a celebrity couple",
    "Name a reality TV star",
    "Name a famous person with a single-word stage name",
    "Name a famous YouTuber",
    "Name a viral dance",
    "Name a Mario character",
    "Name a Cartoon Network show",
    "Name a Nickelodeon show",
    "Name a childhood cartoon",
    "Name a famous fictional robot",
    "Name a video game console"
  ],
  "Traps": [
    "Name a Teenage Mutant Ninja Turtle",
    "Name one of the original three Powerpuff Girls",
    "Give the first name of an original One Direction member",
    "Give the first name of one of the six main Friends characters",
    "Give the first name of a Kardashian-Jenner sister",
    "Name one of the original six MCU Avengers using their superhero name",
    "Give the first name of a member of the main Harry Potter trio"
  ],
  "Player picker": [
    "Who would get voted off a reality show first?",
    "Who would accidentally become a meme?",
    "Who would survive the longest in Squid Game?",
    "Who would be the first to get cancelled if they became famous?",
    "Who would be the worst person to sit beside at the cinema?",
    "Who would be most likely to cry at a Disney film?",
    "Who would make the best James Bond?"
  ]
};

const geographyTraps = {
  "Traps": [
    "Name a continent using the seven-continent model",
    "Name one of the five oceans",
    "Name one of the four countries of the UK",
    "Name one of the Great Lakes of North America",
    "Name a country that shares a land border with the United States",
    "Name a colour on the Nigerian flag",
    "Name a colour on the Irish flag",
    "Name a colour on the Jamaican flag",
    "Name a country that shares a land border with Nigeria",
    "Name one of the four provinces of Ireland",
    "Pick a Scandinavian country (Denmark, Norway or Sweden)"
  ]
};

// A topic can also include cards from Traps or Player picker.
function buildPrompts(bank, topic) {
  return Object.entries(bank).flatMap(([category, questions]) =>
    questions.map(text => ({
      text, category, topic,
      type: category === 'Player picker' ? 'player' : 'text',
      trap: category === 'Traps'
    }))
  );
}

const prompts = [
  ...buildPrompts(categories),
  ...buildPrompts(popCulture, 'Pop culture'),
  ...buildPrompts(geographyTraps, 'Geography')
];
const categoryNames = [...new Set(prompts.map(p => p.category))];

module.exports = { prompts, categoryNames };
