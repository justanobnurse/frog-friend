// --- GAME TEXT, STAGES & SPEECH LINES ---
const STAGES = [
  {
    name: "Egg",
    needsAquatic: true,
    feedLabel: "Warm Water",
    mistLabel: "Fresh Water",
    playLabel: "Sing Gently",
    tip: "Eggs need calm, warm freshwater (Moderate or Full level). Saltwater or extreme temperatures will hurt them!"
  },
  {
    name: "Tadpole",
    needsAquatic: true,
    feedLabel: "Algae Flakes",
    mistLabel: "Bubbles",
    playLabel: "Watch Swim",
    tip: "Tadpoles swim in warm freshwater. Tap anywhere in the tank to call your tadpole over!"
  },
  {
    name: "Froglet",
    needsAquatic: false,
    feedLabel: "Fruit Flies",
    mistLabel: "Mist Tank",
    playLabel: "Hop Time",
    tip: "Your froglet has lungs now! Slide Water Level down to Shallow so it doesn't drown."
  },
  {
    name: "Juvenile",
    needsAquatic: false,
    feedLabel: "Crickets",
    mistLabel: "Mist Tank",
    playLabel: "Burrow Play",
    tip: "Tomato frogs love warm, dim habitats with shallow water and soft soil or moss for burrowing."
  },
  {
    name: "Adult Tomato Frog",
    needsAquatic: false,
    feedLabel: "Earthworm",
    mistLabel: "Mist Tank",
    playLabel: "Puff & Boop",
    tip: "Fully grown! Tap the glass to call your plump red frog over, or hit Silly Trick!"
  }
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
  { id: "moss", name: "Soft Moss", emoji: "🌿", pos: { bottom: "58px", left: "14%" } },
  { id: "rocks", name: "River Rocks", emoji: "🪨", pos: { bottom: "54px", left: "34%" } },
  { id: "wood", name: "Driftwood", emoji: "🪵", pos: { bottom: "58px", left: "58%" } },
  { id: "fern", name: "Tropical Fern", emoji: "🪴", pos: { bottom: "68px", left: "5%" } },
  { id: "hide", name: "Coconut Hide", emoji: "🥥", pos: { bottom: "56px", left: "76%" } },
  { id: "mushrooms", name: "Glow Shrooms", emoji: "🍄", pos: { bottom: "60px", left: "25%" } },
  { id: "lily", name: "Lily Pad", emoji: "🪷", pos: { bottom: "145px", left: "66%" } },
  { id: "snail", name: "Tank Snail", emoji: "🐌", pos: { bottom: "58px", left: "46%" } },
  { id: "castle", name: "Mini Castle", emoji: "🏰", pos: { bottom: "60px", left: "80%" } }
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
      "Do NOT scramble me. I am a frog, not breakfast!"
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
      "Glub glub! That's tadpole for 'you're awesome!'"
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
      "Wait, I can JUMP?! Nobody told me I could jump!"
    ],
    // Stage 3: Juvenile
    [
      "I am turning into a spicy meatball.",
      "Got any crunchy crickets? Asking for a friend.",
      "Do NOT put me on a pizza. I am a FROG.",
      "I'm a ninja. You can't see me. (I'm bright orange.)",
      "I stared at a bug for 20 minutes. I think I'm winning.",
      "If I sit really still, maybe a cricket will walk into my mouth.",
      "I'm not a cherry tomato! Put down the salad fork!"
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
      "Some frogs are green. I chose to be a traffic light."
    ]
  ],
  dirty: [
    "Ew! Who left this mess in my house?! Oh... it was me.",
    "Phew! It smells like swamp socks in here!",
    "Tap the grime, human! I'm too fancy for dirt!",
    "Alert! Alert! Code Stinky in the tank!",
    "I'm calling the Frog Health Inspector!"
  ],
  hungry: [
    "My tummy just made a whale noise...",
    "I'm so hungry I could eat a WHOLE cricket!",
    "Hello? Room service? One bug burger, please!",
    "Feed me or I will dramatically faint!",
    "Warning: Hangry tomato frog approaching!"
  ],
  dry: [
    "I'm turning into a sun-dried tomato! Mist me!",
    "Need... water... getting... crispy...",
    "I feel like a raisin! Spray me, human!",
    "Is this a rainforest or a toaster?!",
    "Moisture! I need a spa day immediately!"
  ],
  glassTap: [
    "Ooh! What's over here?!",
    "Coming! Coming! Do you have snacks?!",
    "*Bumps nose on the glass* Hi human!",
    "Wait, you're tapping the glass! Is it party time?!",
    "Zooming right over!"
  ]
};