# Classified

Run `npm start` in the project root and open http://localhost:3000/. Create a room, confirm your name and select Classified in the shared lobby. Players confirm their name after entering a room code or opening an invite. The host can switch between Lock It In, Lone Wolf and Classified between matches without changing the invite. Classified needs 4–15 players with at least two on each team. Use separate devices or browser profiles. Tabs in the same profile share a seat.

For a solo walkthrough, open `preview-classified.html` in the project root and choose **Suggest forbidden words**. The preview simulates teammates and switches you between the Informant and the captain. Its training answer is **Kite**. Choose **Declassified · Clue 2** for a short preview of the category reveal.

## Lobby settings

The host can change these before starting a match. Everyone sees the selected rules.

| Setting | Default | Other options |
| --- | --- | --- |
| Answers | All 500 | Challenge, a handpicked subset of 100 with ten per category |
| Forbidden words | 2 in rounds 1–2, 3 in rounds 3–4, 4 in round 5 | Fixed at 2, 3 or 4 |
| Suggestions | 20 seconds | 15, 30, 45 or 60 seconds |
| Voting | 15 seconds | 10, 20 or 30 seconds |

Challenge is an editorial selection. Difficulty will vary by group. The two decks track used answers separately, so switching decks can bring back an answer.

## How a case works

1. Blue and Red take turns. Each team gets five distinct categories, with different categories on opposing turns in each round. In the full deck, both teams get one Challenge case in the same randomly chosen round. The Informant rotates each time their team investigates. A different teammate captains the guesses.
2. The Informant and opponents see the answer and category. Guessers see neither until the Informant sends clue 2, which also reveals the category. Opponents privately submit up to two single words each within the suggestion timer. Blank submissions pass.
3. The server combines similar suggestions, shuffles them and runs a timed anonymous vote if the list exceeds the cap. Players can vote once for each of up to that many words. The most votes win, with random ties. Both stages finish early when everyone responds.
4. Only the Informant and opponents see the bans during play. Each case has one clue. The Informant may use one word in round 1 and up to two words in rounds 2–5. The captain guesses or surrenders. Teammates can send private ideas. The category appears with the clue in round 2. The captain may add one extra forbidden word after that reveal. Hyphens separate words.
5. The team has three guesses and no time limit. A private reminder appears after 90 seconds. Correct answers score 100 points. Round five doubles these values. Surrender and three misses score zero. Both teams see the answer and category after each case. Tied teams share the win.

An offline captain passes control to another available guesser. An Informant keeps their role on reconnect to avoid revealing the answer to another player. If a team loses its Informant or all guessers, the host can skip that case for zero points. New arrivals during a case wait for the next match. Rooms live in memory on a single server and expire on restart or after 30 minutes empty.

## Checks

Run `npm run test:classified`. Keep the case files outside `public`. Only the first field of each row supplies the answer and pipe-separated aliases. The original written clues remain archived in those files and never enter the game deck.

The server checks clues against the answer, significant title words, aliases and redactions. Matching handles accents, punctuation and common English inflections. Players are responsible for avoiding deliberate coded spellings, spoken hints and gestures. Guess matching separately accepts an unambiguous single edit or adjacent swap for longer nonnumeric answers.
