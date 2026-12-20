// =========================================================
// TEXT.JS — STAGES, CONTROLS, DECOR & HILARIOUS SPEECH
// =========================================================

const STAGES = [
  { name: "Egg", needsAquatic: true, feedLabel: "Warm Water", mistLabel: "Fresh Water", playLabel: "Sing Gently", tip: "Eggs need calm, warm freshwater (Moderate or Full level)." },
  { name: "Tadpole", needsAquatic: true, feedLabel: "Algae Flakes", mistLabel: "Bubbles", playLabel: "Watch Swim", tip: "Tadpoles swim in warm freshwater. Tap the pond to call them over!" },
  { name: "Froglet", needsAquatic: false, feedLabel: "Fruit Flies", mistLabel: "Mist Tank", playLabel: "Hop Time", tip: "Your froglet has lungs! Use Slope ground so it can hop on the hill AND swim in the pond." },
  { name: "Juvenile", needsAquatic: false, feedLabel: "Crickets", mistLabel: "Mist Tank", playLabel: "Burrow Play", tip: "Juveniles love burrowing into Soil or Moss on the hill—and zapping wild bugs!" },
  { name: "Adult Tomato Frog", needsAquatic: false, feedLabel: "Earthworm", mistLabel: "Mist Tank", playLabel: "Puff & Boop", tip: "Fully grown! Raise an Adult Boy + Adult Girl together for a rare, hilarious surprise!" }
];

const SLIDER_OPTIONS = {
  waterLevel: [
    { val: "none", label: "No Water" },
    { val: "shallow", label: "Shallow" },
    { val: "moderate", label: "Moderate" },
    { val: "full", label: "Full" },
    { val: "overflowing", label: "Overflowing" }
  ],
  waterTemp: [
    { val: "frozen", label: "Frozen" },
    { val: "cold", label: "Cold" },
    { val: "cool", label: "Cool" },
    { val: "warm", label: "Warm" },
    { val: "hot", label: "Hot" },
    { val: "boiling", label: "Boiling" }
  ],
  airTemp: [
    { val: "cold", label: "Cold" },
    { val: "cool", label: "Cool" },
    { val: "warm", label: "Warm" },
    { val: "hot", label: "Hot" }
  ],
  light: [
    { val: "dark", label: "Pitch Dark" },
    { val: "dim", label: "Dim" },
    { val: "moderate", label: "Moderate" },
    { val: "bright", label: "Bright" }
  ]
};

const DECOR_OPTIONS = [
  { id: "moss", name: "Soft Moss", emoji: "🌿", pos: { bottom: "230px", left: "78%" } },
  { id: "rocks", name: "River Rocks", emoji: "🪨", pos: { bottom: "60px", left: "26%" } },
  { id: "wood", name: "Driftwood", emoji: "🪵", pos: { bottom: "165px", left: "58%" } },
  { id: "fern", name: "Tropical Fern", emoji: "🪴", pos: { bottom: "235px", left: "86%" } },
  { id: "hide", name: "Coconut Hide", emoji: "🥥", pos: { bottom: "230px", left: "70%" } },
  { id: "mushrooms", name: "Glow Shrooms", emoji: "🍄", pos: { bottom: "215px", left: "64%" } },
  { id: "lily", name: "Lily Pad", emoji: "🪷", pos: { bottom: "190px", left: "16%" } },
  { id: "snail", name: "Tank Snail", emoji: "🐌", pos: { bottom: "110px", left: "44%" } },
  { id: "castle", name: "Mini Castle", emoji: "🏰", pos: { bottom: "232px", left: "82%" } }
];

const SPEECH_LINES = {
  idle: [
    // Stage 0: Egg
    [
      "*Wiggle wiggle* inside the egg!",
      "Knock knock! Who's there? ...Not me yet!",
      "Is there Wi-Fi in here or just bubbles?",
      "I'm baking! Do not open the oven!",
      "Five more minutes! I'm not ready to hatch!",
      "Does my shell make me look round?",
      "Practice ribbit: *blub.* Nailed it.",
      "Do NOT scramble me. I am a frog, not breakfast!",
      "I'm basically a tiny jelly bean with big dreams.",
      "Can somebody turn on some cartoons out there?",
      "Hello? Is this Amazon? I ordered two legs and a tail!",
      "Note to self: learn how to blink before hatching.",
      "I'm marinating in greatness right now."
    ],
    // Stage 1: Tadpole
    [
      "Swish, swish goes my tail!",
      "Just keep swimming, just keep swimming~",
      "Wait... are those LEGS growing?!",
      "I am speed. I am torpedo. I am tiny.",
      "I'm basically a swimming comma.",
      "I raced a bubble and I totally won.",
      "Excuse me, is this a swimming pool or a soup?",
      "Glub glub! That's tadpole for 'you're awesome!'",
      "No arms, no legs, no problem!",
      "I just did a loop-de-loop! Did you see it?!",
      "Watch out! Tiny submarine coming through!",
      "I tried to high-five a rock. Forgot I don't have hands.",
      "My hobbies include: swimming left, swimming right, and vibes."
    ],
    // Stage 2: Froglet
    [
      "WHOA! Gravity is wild!",
      "Hop! Oops, missed the rock.",
      "Where did my tail go?! Did you take it?!",
      "Look ma, four legs and zero balance!",
      "I have elbows now! What do I do with elbows?!",
      "Boing! ...Okay, I meant to land on my face.",
      "Half tadpole, half frog, 100% confused.",
      "Wait, I can JUMP?! Nobody told me I could jump!",
      "Air tastes funny. Where are the bubbles?",
      "I'm practicing my superhero landing!",
      "Climbing this hill is my cardio for the entire week.",
      "My tongue is sticky! I accidentally licked my own nose!"
    ],
    // Stage 3: Juvenile
    [
      "I am turning into a spicy meatball.",
      "Got any crunchy crickets? Asking for a friend.",
      "Do NOT put me on a pizza. I am a FROG.",
      "I'm a ninja. You can't see me. (I'm bright orange.)",
      "I stared at a bug for 20 minutes. I think I'm winning.",
      "If I sit really still, maybe a cricket will walk into my mouth.",
      "I'm not a cherry tomato! Put down the salad fork!",
      "My favorite sport is extreme sitting.",
      "Don't mind me, just practicing my grumpy eyebrows.",
      "I tried to high-five the snail. It took 45 minutes.",
      "I have achieved maximum roundness. Wait... no, I can get rounder."
    ],
    // Stage 4: Adult Tomato Frog
    [
      "I am 90% tomato, 10% frog, 100% fabulous.",
      "Please do not turn me into ketchup.",
      "Are you a giant bug? ...Oh wait, you're my human.",
      "My favorite hobby is sitting like a lumpy potato.",
      "Ribbit! (That means 'bring earthworms' in frog.)",
      "I am not fat, I am just full of secrets... and crickets.",
      "Bow before the Mighty Red Orb!",
      "I haven't moved in 3 hours. New personal record.",
      "Do I look like a salsa ingredient to you?!",
      "Some frogs are green. I chose to be a traffic light.",
      "If you poke me, I will become a balloon. You've been warned.",
      "I am a professional dirt napper.",
      "King of the Hill! Nobody touch my dirt!",
      "I have zero thoughts. Just vibes and earthworms.",
      "My doctor says I need more exercise. I blinked twice today.",
      "Yes, I am judging you. Bring snacks to fix it."
    ]
  ],
  thriving: [
    "This tank is 5 stars on Frog Yelp! ⭐⭐⭐⭐⭐",
    "Best human ever! I'd give you a hug, but I'm very round.",
    "Living my absolute best tomato life right now!",
    "Is this paradise or just a really good terrarium?"
  ],
  swimming: [
    "CANNONBALL!! *SPLASH!*",
    "Just floating like a plump red pool noodle~",
    "Ahh, spa day in the pond! Very refreshing!",
    "Look at me, I'm a tomato submarine!",
    "Swimmy swimmy! My toes are getting pruney!",
    "Do I look like a rubber ducky? Quack! I mean ribbit!",
    "Marco! ...Polo! (Wait, I'm just talking to a rock.)"
  ],
  burrowing: [
    "Goodnight! I am now a planted tomato. Water me.",
    "*Dig dig dig*... Okay, I am officially invisible!",
    "Shhh! I'm a potato growing in the hill!",
    "Dirt blanket = best blanket. Do not disturb!",
    "If you can't see me, I don't have to do chores!",
    "Tucking myself into the hill for a cozy nap...",
    "Underground bunker activated. Population: 1 plump frog."
  ],
  dirty: [
    "Ew! Who left this mess in my house?! Oh... it was me.",
    "Phew! It smells like swamp socks in here!",
    "Swipe the grime, human! I'm too fancy for dirt!",
    "Alert! Alert! Code Stinky in the tank!",
    "I'm calling the Frog Health Inspector!",
    "The snail is writing graffiti on my glass again!"
  ],
  hungry: [
    "My tummy just made a whale noise...",
    "I'm so hungry I could eat a WHOLE cricket!",
    "Hello? Room service? One bug burger, please!",
    "Feed me or I will dramatically faint!",
    "Warning: Hangry tomato frog approaching!",
    "Is that a snack? No, it's just my own foot. Sad."
  ],
  dry: [
    "I'm turning into a sun-dried tomato! Mist me!",
    "Need... water... getting... crispy...",
    "I feel like a raisin! Spray me, human!",
    "Is this a rainforest or a toaster?!",
    "Moisture! I need a spa day immediately!",
    "I'm so dry I just squeaked when I hopped!"
  ],
  glassTap: [
    "Ooh! What's over here?!",
    "Coming! Coming! Do you have snacks?!",
    "*Bumps nose on the glass* Hi human!",
    "Wait, you're tapping the glass! Is it party time?!",
    "Zooming right over!",
    "Did you drop a cricket over here?!"
  ],
  wildBug: [
    "SNATCH! Free delivery snack! 10/10!",
    "*ZAP!* Fastest tongue in the tank!",
    "Ooh, a wild flying nugget! Don't mind if I do!",
    "Gulp! That bug wandered into the WRONG neighborhood!",
    "TARGET ACQUIRED. *SLURP!* Delicious!",
    "360 No-Scope Tongue Snatch! Did you see that?!"
  ],
  hatReaction: [
    "Ooh! Do I look fancy or WHAT?!",
    "Fashion icon of the terrarium! 📸",
    "Mirror, mirror on the glass, who's the roundest frog of all?",
    "I feel 200% more important in this hat!"
  ],
  twoFrogs: [
    "{f1} and {f2} are having a staring contest. Nobody blinked yet!",
    "{f1}: 'Stop copying me!' {f2}: 'Stop copying ME!'",
    "{f1} and {f2} are plotting a great cricket heist.",
    "{f2} just stole {f1}'s favorite hill spot!",
    "{f1} and {f2} bumped noses and both puffed up!",
    "{f1}: 'Race you to the pond!' {f2}: 'Too tired, let's nap instead.'",
    "Double the frogs, double the tomato power! 🍅🍅",
    "{f1}: 'Do I look red to you?' {f2}: 'Bro, we are literally tomatoes.'",
    "{f1} and {f2} tried to share one brain cell. They lost it."
  ]
};