const isVowel = (c) => "AEIOU".includes(c);
const vowels = (word) => [...word].filter(isVowel);
const repeats = (word) => [...new Set([...word].filter((c, i) => word.indexOf(c) !== i))];
const half = (word) => Math.floor(word.length / 2);
const rule = (answer, hint, accepts, inside, outside) => ({
  answer,
  hint,
  accepts,
  inside: inside.split(" "),
  outside: outside.split(" "),
});

export const rules = [
  rule(
    "Two identical letters sit side by side.",
    "Look for neighbors that match.",
    (w) => /(.)\1/.test(w),
    "JAZZ COFFEE MOON",
    "BLUES COCOA STAR",
  ),
  rule(
    "The first and last letters match.",
    "Compare the two ends.",
    (w) => w.at(0) === w.at(-1),
    "KAYAK TENT SCISSORS",
    "CANOE TARP PAPER",
  ),
  rule(
    "There are exactly two vowels, counting repeats.",
    "Count every vowel, even if you’ve seen it before.",
    (w) => vowels(w).length === 2,
    "TRAIN MOON LEMON",
    "PINK RADIO BANANA",
  ),
  rule(
    "The letters are all on the top row of a QWERTY keyboard.",
    "Imagine typing with just one row of keys.",
    (w) => /^[QWERTYUIOP]+$/.test(w),
    "TYPEWRITER POET QUIET",
    "POEM PAPER TIPS",
  ),
  rule(
    "Every letter is different.",
    "Cross out any letter you’ve seen before.",
    (w) => new Set(w).size === w.length,
    "PLUM ORANGE FIG",
    "APPLE BANANA COCOA",
  ),
  rule(
    "The word has an even number of letters.",
    "Split the word into equal halves.",
    (w) => w.length % 2 === 0,
    "GOLD SILVER RUBY",
    "GREEN RED AMBER",
  ),
  rule(
    "The word starts with a vowel and ends with a consonant.",
    "Check the vowels at the edges.",
    (w) => isVowel(w[0]) && !isVowel(w.at(-1)),
    "EMBER ANT ISLAND",
    "OPERA PEAR TREE",
  ),
  rule(
    "Two letters sit next to each other in forward alphabetical order, like AB or ST.",
    "Look for a tiny piece of the alphabet.",
    (w) => [...w].some((c, i) => c.charCodeAt(0) + 1 === w.charCodeAt(i + 1)),
    "GHOST TABLE STOP",
    "GOAT WOLF RAIN",
  ),
  rule(
    "The same vowel appears at least twice.",
    "One vowel makes a return appearance.",
    (w) => /([AEIOU]).*\1/.test(w),
    "PEPPER PIANOLA ROBOT",
    "DRUM VIOLA HARP",
  ),
  rule(
    "The word contains a Roman numeral letter (I, V, X, L, C, D or M).",
    "Ancient Rome had a way to write numbers.",
    (w) => /[IVXLCDM]/.test(w),
    "MATH SIX LEMON",
    "ONE THREE FOUR",
  ),
  rule(
    "Vowels and consonants alternate from start to finish.",
    "Listen for a pattern that goes back and forth.",
    (w) => [...w].every((c, i) => !i || isVowel(c) !== isVowel(w[i - 1])),
    "BANANA OPERA TIGER",
    "LEAP FLUTE BUTTER",
  ),
  rule(
    "The first letter comes before the last in the alphabet.",
    "Put just the two ends in alphabetical order.",
    (w) => w[0] < w.at(-1),
    "CAT ANT SNOW",
    "OWL ZEBRA POP",
  ),
  rule(
    "The word has exactly one vowel.",
    "Count how many times A, E, I, O or U appears.",
    (w) => vowels(w).length === 1,
    "GHOST PINK DRUM",
    "SKY BOAT SINGING",
  ),
  rule(
    "The word has an odd length and a vowel in the very middle.",
    "Find the single center letter.",
    (w) => w.length % 2 === 1 && isVowel(w[half(w)]),
    "HEART DOG SNAIL",
    "APPLE TREE ELBOW",
  ),
  rule(
    "Every letter comes from the first half of the alphabet, A through M.",
    "Split the alphabet into two equal groups.",
    (w) => /^[A-M]+$/.test(w),
    "MAGIC BEACH FILM",
    "MUSIC SAND JAZZ",
  ),
  rule(
    "There are two different vowels side by side.",
    "Look for a pair of unlike vowels.",
    (w) => [...w].some((c, i) => i > 0 && isVowel(c) && isVowel(w[i - 1]) && c !== w[i - 1]),
    "BOAT QUIET PIANO",
    "MOON TEETH LEMON",
  ),
  rule(
    "One letter occurs at least three times.",
    "Look for a letter that makes a hat trick.",
    (w) => /(.).*\1.*\1/.test(w),
    "BANANA SUCCESS PEPPER",
    "COFFEE NOON APPLE",
  ),
  rule(
    "The word ends with a vowel.",
    "Pay attention to the very last letter.",
    (w) => isVowel(w.at(-1)),
    "BANANA OPERA TAXI",
    "TAXIS PLANT DRINK",
  ),
  rule(
    "The word has exactly two consonants.",
    "Count the letters other than A, E, I, O and U.",
    (w) => w.length - vowels(w).length === 2,
    "CAT PIANO EAGLE",
    "ACE TIGER PLANT",
  ),
  rule(
    "The word contains a letter worth at least 5 points in English Scrabble (K, J, X, Q or Z).",
    "Think of high-scoring tiles in a word game.",
    (w) => /[KJXQZ]/.test(w),
    "FOX JAZZ KING",
    "FROG SWING CROWN",
  ),
  rule(
    "Read backward, the word still spells itself.",
    "Try reading from right to left.",
    (w) => [...w].reverse().join("") === w,
    "NOON MOM RADAR",
    "TENT RIVER POINT",
  ),
  rule(
    "There are as many vowels as consonants.",
    "Count both groups of letters.",
    (w) => vowels(w).length * 2 === w.length,
    "MOON ORANGE SEAT",
    "PIZZA IDEA PRINT",
  ),
  rule(
    "The word includes A or E, but never both.",
    "Compare the first two vowels of the alphabet.",
    (w) => w.includes("A") !== w.includes("E"),
    "CAT GREEN PARTY",
    "PEAR APPLE PLUM",
  ),
  rule(
    "The word can be typed with just the left hand on a QWERTY keyboard (including B).",
    "Rest your left hand on the home row.",
    (w) => /^[QWERTASDFGZXCVB]+$/.test(w),
    "WATER STAFF CAVE",
    "RIVER FIRE TABLE",
  ),
  rule(
    "The word starts and ends with the same kind of letter, either two vowels or two consonants.",
    "What kind of letter is at each end?",
    (w) => isVowel(w.at(0)) === isVowel(w.at(-1)),
    "APPLE TIGER OBOE",
    "ORBIT SOFA RADIO",
  ),
  rule(
    "The word contains at least three different vowels.",
    "Count vowel varieties. Repeats don’t help.",
    (w) => new Set(vowels(w)).size >= 3,
    "PIANO HOUSE MOVIE",
    "COCOA TEA TRAIN",
  ),
  rule(
    "A letter repeats with exactly one letter between the pair.",
    "Look for a tiny sandwich of three letters.",
    (w) => /(.).\1/.test(w),
    "PAPER PUPPY COCOA",
    "TENT JAZZ TABLE",
  ),
  rule(
    "The word contains an unbroken run of at least three consonants.",
    "Check how long you can go without a vowel.",
    (w) => /[^AEIOU]{3}/.test(w),
    "STREET EXTRA SPRING",
    "SUGAR ORANGE LETTER",
  ),
  rule(
    "The letters appear in alphabetical order. Ties are allowed.",
    "Read the word as a miniature alphabet.",
    (w) => [...w].every((c, i) => i === 0 || c >= w[i - 1]),
    "ANT BEE GHOST",
    "BAT FISH WOLF",
  ),
  rule(
    "The word has exactly five letters.",
    "Focus on length alone.",
    (w) => w.length === 5,
    "DANCE RHYME MUSIC",
    "SONG DUET GUITAR",
  ),
  rule(
    "Exactly one kind of letter repeats. All other letters appear once.",
    "How many different letters make a comeback?",
    (w) => repeats(w).length === 1,
    "APPLE ROBOT JAZZ",
    "NOON GRAPE COFFEE",
  ),
  rule(
    "Every capital letter is made entirely of straight lines.",
    "Imagine writing the word with a ruler.",
    (w) => /^[AEFHIKLMNTVWXYZ]+$/.test(w),
    "MILK VELVET HAT",
    "MOON TEAPOT CAKE",
  ),
  rule(
    "Both the first and last letters are vowels.",
    "Check both edges for A, E, I, O or U.",
    (w) => isVowel(w[0]) && isVowel(w.at(-1)),
    "ECHO AREA IGLOO",
    "ICEBERG RADIO SAND",
  ),
  rule(
    "The word contains a consecutive pair of identical consonants.",
    "Look for identical neighbors that aren’t vowels.",
    (w) => /([^AEIOU])\1/.test(w),
    "KITTEN DRESS APPLE",
    "MOON PEAR OCEAN",
  ),
  rule(
    "Only one kind of vowel appears, once or more.",
    "Ignore the consonants. How many different letters remain?",
    (w) => new Set(vowels(w)).size === 1,
    "BANANA SLEEP DOG",
    "CANOE TRAIN RHYTHM",
  ),
  rule(
    "The first letter appears again somewhere in the word.",
    "Keep an eye on the very first letter.",
    (w) => w.slice(1).includes(w[0]),
    "PAPER KICK BUBBLE",
    "APPLE TANGO ECHO",
  ),
];

export const words = [
  ...new Set([
    ...rules.flatMap((r) => [...r.inside, ...r.outside]),
    ...`ACADEMY ACHIEVE ACID ACORN ACTOR ADMIT ADULT AFFAIR AGENT ALARM ALBUM ALLEY ALONE ALTAR ALWAYS ANIMAL ANNA ANOTHER APE APRIL ARCH ART ASH ASTRO AUDIO AUTUMN AVENUE AXE BABY BACK BADGE BAG BAKER BALLOON BALLROOM BAND BAR BASS BATH BEAR BED BEEF BEETLE BEGAN BELT BERRY BIKE BIRD BLACK BLUE BOARD BOTTLE BRASS BREAD BREAK BRIDGE BROOM BROWN BRUSH BUG BUS CAB CAMERA CAMP CANAL CAR CARPET CASTLE CELLAR CHAIR CHEF CHESS CHICK CITY CLASS CLOCK CLUB COAT COLOR CORAL CORNER CROW CUTE DAD DAISY DART DATE DAY DEAD DEAR DEER DELTA DEN DIARY DICE DISCO DOLPHIN DOOR DOUBT DOVE DOWN DRAW DRIP DUST EAST EASY EDIT EGG EIGHT ELEVATOR END ENTER EYE FACE FADE FALL FARM FAST FEAST FEEL FEET FERRY FEVER FIELD FIFTH FISH FIVE FLOOR FLOWER FOREST FOUR FREE FRIEND FRONT FRUIT FUNNY GAME GARDEN GATE GECKO GIFT GIN GIRL GLASS GLOW GO GOOD GRASS GUEST GUM HAIR HALL HAND HAPPY HARD HAZE HEAD HEAL HEAT HILL HONEY HORSE HOTEL HOT HUNT ICE INBOX IRON IVY JACK JET JOIN JOKE JUICE JUMP KITE KNEE LAKE LAMB LAMP LATE LAUGH LEAF LEFT LIGHT LIME LINE LIST LIVE LOCK LUCK LUNCH MAP MARKET MASK MEAL MELON MIDNIGHT MILK MIRROR MIX MONEY MOUSE MUG MUSE MYSTERY NAME NEON NIGHT NINE NOTE NURSE OAK OFFICE OIL OLD OLIVE ONLY ORDER OVEN OXO PALACE PALM PAN PANEL PARK PARTY PASS PAST PATH PAW PEACH PEN PEONY PIE PIG PIN PINOT PIPE PLAN PLAY POND PONY POOL POST POWER QUEEN QUICK QUIT QUOTE RABBIT RACE RACK RAINBOW RAT READ RED REED REPOT RING RITZ ROAD ROCK ROOM ROPE ROSE ROUND RUG RUN SAD SALAD SALT SAVE SCARF SCHOOL SEA SEAT SECRET SEED SHOE SHOP SHOW SIGN SISTER SKIRT SMILE SMOKE SNAKE SOCK SOFT SOLO SOUND SOUP SPACE SPADE SQUARE STAGE STAMP STONE STOP SUGAR SUIT SUMMER SUN SWEET TACO TASTE TEAM TEN THANK THING THINK TICKET TIME TINY TOAST TOOTH TOP TOWER TOY TRICK TRUE TRUFFLE TRUMPET TUNE TWELVE TWO UMBRELLA UNICORN UPON USER VAN VISIT WAIT WATCH WAVE WEIGHT WELCOME WEST WHITE WINDOW WINE WING WINTER WISH WORK WORLD WRITE YELLOW YES ZERO ZIP ZOO
  CIVIC ROTOR MOM POP DID PEEP KICK REFER STATS TOT EVE MADAM WOW DEED TENET SOLOS RACECAR NUN DUD GIG SOS OTTO TOOT PIP
  IT PET QUITE RIPE ROPE TOPIC POT POUR PRETTY PUPPET ROUTE TOUR TROUT TWEET WET WIRE WIT YET YOU YOUR UPPER PURE PUP TIRE TRUE PITY TREE TRY OUT TYPE WEPT POWER
  CAGE STARE CARE CAREER SAGE EDGE WASTE BETTER TASTE SEW CRAB CARD CAFE BEET WAVE SWERVE EXTRA GEAR FAST GREAT STEP TAX TEAR VAST SAFER SEAT RAVE TREAT WEST BEAD
  LATE KNIFE TELL LANE FINE MAIL WIN HINT KITTEN FLY FAME EXAM EAT TENT MYTH KEY THIN HIT TWIN TINY LEAF TAIL MEAT ALIVE MINT ITEM HIKE
  ABLE ACE ALMOST ART AUNT BELT BENT BILL BOSS BOY CHIN CHOP CITY CLOT DOT DRY EGG END FIG FIN FIRST FIT FLY FOX GLORY HIM HOP INK JOY LOSS LOW MOST NOW OPT ROW SKY WHY
  MISSISSIPPI BUBBLES TATTOO TOMORROW PAPAYA TATTERED ASSESS FLUFFY AVOCADO TENNESSEE GIGGLING TREATMENT SHEEPISH MAMMAL COMMITTEE EVERGREEN REFEREE COCONUT NINETEEN BEEHIVE PANAMA ANANAS STRESSES TALLER LETTERS SEESAW
  BALLET BALLOON CHEESE CHEETAH CHERRY CINEMA DRAGON EERIE ELEPHANT FIFTEEN FLAMINGO GIRAFFE GUITAR HAPPINESS HEAVEN KANGAROO LANTERN LETTER LOLLIPOP MONKEY MUFFIN MUSEUM OCTOPUS ORCHESTRA PARADE PARROT PASSWORD PEACOCK PEOPLE POTATO PURPLE RAINBOW REMEMBER ROCKET SANDWICH SATURDAY SCREEN SCREAM SCRUB STREET STRING STRONG SUCCESS SWIMMER THRILL THROUGH TOMORROW TROOP TURTLE VANILLA WATERFALL WHISPER WIZARD YESTERDAY`.split(
      /\s+/,
    ),
  ]),
];
