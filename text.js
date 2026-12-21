// =========================================================
// TEXT.JS — SHUFFLE BAG, STAGES, DECOR & MASSIVE SPEECH PACK
// =========================================================

// No-Repeat Shuffle Bag: cycles through EVERY joke before repeating!
const _speechBags = {};
function getSmartLine(key, arr) {
  if (!arr || arr.length === 0) return "";
  if (!_speechBags[key] || _speechBags[key].length === 0) {
    _speechBags[key] = [...arr].sort(() => Math.random() - 0.5);
  }
  return _speechBags[key].pop();
}

const STAGES = [
  { name: "Egg", needsAquatic: true, feedLabel: "Warm Water", mistLabel: "Fresh Water", playLabel: "Sing Gently", tip: "Eggs need calm, warm freshwater (Moderate or Full level)." },
  { name: "Tadpole", needsAquatic: true, feedLabel: "Algae Flakes", mistLabel: "Bubbles", playLabel: "Watch Swim", tip: "Tadpoles swim in warm freshwater. Tap the pond to call them over!" },
  { name: "Froglet", needsAquatic: false, feedLabel: "Fruit Flies", mistLabel: "Mist Tank", playLabel: "Hop Time", tip: "Your froglet has lungs! Try Bug Frenzy or tap wild bugs to zap them!" },
  { name: "Juvenile", needsAquatic: false, feedLabel: "Crickets", mistLabel: "Mist Tank", playLabel: "Burrow Play", tip: "Juveniles love burrowing into Soil or Moss—and fulfilling Cravings!" },
  { name: "Adult Tomato Frog", needsAquatic: false, feedLabel: "Earthworm", mistLabel: "Mist Tank", playLabel: "Puff & Boop", tip: "Fully grown! Watch for Cravings, Shedding, Weather, and collect all 15 Stickers!" }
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
      "I'm marinating in greatness right now.",
      "Loading frog... please wait... 42% complete.",
      "It's cozy in here! Like a waterbed made of jelly!",
      "When I hatch, I demand three snacks and a crown.",
      "Shhh! I'm practicing my dramatic entrance!"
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
      "My hobbies include: swimming left, swimming right, and vibes.",
      "Beep beep! Tadpole express coming through!",
      "Do you think algae comes in nacho cheese flavor?",
      "I'm a tiny brown noodle with a motor!",
      "One day I'm gonna climb that giant hill over there!"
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
      "My tongue is sticky! I accidentally licked my own nose!",
      "I'm basically a bouncy orange meatball now.",
      "Look! I can sit! Look! I can hop! I'm unstoppable!",
      "Wait, bugs FLY?! That seems unfair!",
      "I tried to swim on the dirt. Did not work."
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
      "I have achieved maximum roundness. Wait... no, I can get rounder.",
      "I'm not short, I'm just aerodynamic!",
      "Do you think I'm a fruit or a vegetable? Trick question: I'm a frog.",
      "I just blinked one eye at a time. Pretty cool, right?",
      "My tongue is faster than a laser beam. *ZAP!*",
      "I'm growing big and strong! Mostly round, though."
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
      "Yes, I am judging you. Bring snacks to fix it.",
      "Fun fact: I am shaped like a cheeseburger.",
      "I don't pay rent. I pay in cute blinking.",
      "My spirit animal is a beanbag chair.",
      "If I squint really hard, that rock looks like a giant cricket.",
      "I am a majestic creature of the rainforest. *Falls off rock.*",
      "Do NOT put me in a BLT sandwich. I will puff up!",
      "My daily schedule: 1. Sit. 2. Blink. 3. Eat bug. 4. Sit harder.",
      "I'm not lazy, I'm on energy-saving mode.",
      "Sometimes I puff up just to remind everyone who's boss.",
      "Wait... if I'm a tomato frog, does that make me a fruit?",
      "I have two moods: 'round' and 'extra round.'",
      "My tongue has a 5-star delivery rating for bugs.",
      "You're staring at me. I'm staring at you. Who's gonna blink first?",
      "I'm basically a grumpy little squishy stress ball.",
      "If I sit in the moss, I look like a giant strawberry!",
      "Tell the snail I said hi. He'll get the message next Tuesday."
    ]
  ],
  context: {
    crown: [
      "Heavy is the head that wears the crown... mostly because I'm very round.",
      "Bow down, peasants! Bring royal earthworms!",
      "I am the Monarch of the Moss!",
      "By royal decree, every day is now Bug Frenzy Day!",
      "Kiss the webbed foot, human. Just kidding, bring snacks."
    ],
    shades: [
      "Too cool for the pond. 😎",
      "The future's so bright, I gotta wear shades.",
      "Deal with it, human. 😎",
      "I can't see anything in these, but I look AMAZING.",
      "VIP frog coming through. No autographs, please."
    ],
    party: [
      "Is it my birthday? Every day is my birthday!",
      "Where is the cricket cake?! 🎉",
      "I'm the life of the terrarium party! *Does one tiny hop*",
      "This hat makes me feel 10 feet tall!"
    ],
    flower: [
      "Do I look like a fancy garden salad now? 🌸",
      "I'm a blooming tomato plant! Don't pick me!",
      "Feeling extra pretty with my little flower today! 🌸",
      "Bees keep trying to land on my head. Free snacks!"
    ],
    snail: [
      "That snail has been crossing the glass since Tuesday.",
      "Hey snail! Slow down, you're breaking the speed limit!",
      "I challenged the snail to a race. We both fell asleep.",
      "Look at the snail leaving shiny art on the glass!"
    ],
    castle: [
      "My castle needs a moat. Oh wait, I have a pond!",
      "Guard the castle! No salad forks allowed!",
      "I'm the dragon guarding this tiny castle. *Tiny burp.*",
      "Welcome to Tomato Castle! Password is 'earthworm.'"
    ],
    dark: [
      "Ooh, spooky mode! Time for midnight frog shenanigans!",
      "Nighttime is my favorite! Bring on the fireflies!",
      "I am the night! I am the shadows! I am... very squishy.",
      "Can you see my glowing eyes? *Blink blink*"
    ]
  },
  shedding: [
    "Ugh, my skin feels like a tight sweater... Mist me so I can shed!",
    "I'm getting peely! A little mist will help me take off my old pajamas!",
    "Shedding time! Spray me with mist so I can slip out of this hoodie!",
    "My outfit is getting too small! A quick mist will help me peel it off!"
  ],
  shedDone: [
    "*Gulp!* Ate my old skin! Tastes like... me! Don't judge, real frogs do it!",
    "Ahhh, brand new shiny red paint job! And a free snack!",
    "Shedding complete! I am now 100% fresh, glossy tomato!",
    "Out with the old pajamas, in with the brand new shiny me!"
  ],
  cravingDone: [
    "YES!! You read my tiny frog mind! ⭐⭐⭐⭐⭐",
    "Best human in the universe! Craving officially crushed!",
    "Woohoo! That hit the spot! *Happy frog wiggle*",
    "10/10 service! Would definitely recommend this human!",
    "OH YEAH! That's the exact vibe I needed!"
  ],
  weather: {
    rain: [
      "🌧️ Ooh, a rainforest rainstorm! Free spa day!",
      "🌧️ Rain! Time to sing the song of my people: RIBBIT!",
      "🌧️ *Splish splash!* I love a good thunderstorm!"
    ],
    heatwave: [
      "🔥 Whew, a heatwave! Keep me misted or I'll turn into marinara!",
      "🔥 It's a scorcher! I'm heading for the pond!",
      "🔥 So hot! I'm gonna turn into tomato soup if I don't cool off!"
    ],
    fireflies: [
      "✨ Magical firefly night! Look at all the glowing lights!",
      "✨ Fireflies!! Are those spicy flying snacks?!",
      "✨ Ooh, glowing bugs! Tap one so I can become a nightlight!"
    ]
  },
  thriving: [
    "This tank is 5 stars on Frog Yelp! ⭐⭐⭐⭐⭐",
    "Best human ever! I'd give you a hug, but I'm very round.",
    "Living my absolute best tomato life right now!",
    "Is this paradise or just a really good terrarium?",
    "I'm so happy I could do a backflip! (I won't, though. Too round.)",
    "Peak comfort achieved. Do not change a single thing!"
  ],
  swimming: [
    "CANNONBALL!! *SPLASH!*",
    "Just floating like a plump red pool noodle~",
    "Ahh, spa day in the pond! Very refreshing!",
    "Look at me, I'm a tomato submarine!",
    "Swimmy swimmy! My toes are getting pruney!",
    "Do I look like a rubber ducky? Quack! I mean ribbit!",
    "Marco! ...Polo! (Wait, I'm just talking to a rock.)",
    "Look ma, I'm a bobbing cherry tomato!",
    "Nothing beats a cool dip in the frog jacuzzi!"
  ],
  burrowing: [
    "Goodnight! I am now a planted tomato. Water me.",
    "*Dig dig dig*... Okay, I am officially invisible!",
    "Shhh! I'm a potato growing in the hill!",
    "Dirt blanket = best blanket. Do not disturb!",
    "If you can't see me, I don't have to do chores!",
    "Tucking myself into the hill for a cozy nap...",
    "Underground bunker activated. Population: 1 plump frog.",
    "Behold: the rare subterranean tomato!",
    "I'm not hiding, I'm just hugging the dirt!"
  ],
  dirty: [
    "Ew! Who left this mess in my house?! Oh... it was me.",
    "Phew! It smells like swamp socks in here!",
    "Swipe the grime, human! I'm too fancy for dirt!",
    "Alert! Alert! Code Stinky in the tank!",
    "I'm calling the Frog Health Inspector!",
    "The snail is writing graffiti on my glass again!",
    "Is the tank turning green, or did I accidentally paint it?",
    "I can barely see you through the algae! Grab a sponge!"
  ],
  hungry: [
    "My tummy just made a whale noise...",
    "I'm so hungry I could eat a WHOLE cricket!",
    "Hello? Room service? One bug burger, please!",
    "Feed me or I will dramatically faint!",
    "Warning: Hangry tomato frog approaching!",
    "Is that a snack? No, it's just my own foot. Sad.",
    "I'm fading away! Look how slightly-less-round I am!",
    "Will do silly tricks for earthworms!"
  ],
  dry: [
    "I'm turning into a sun-dried tomato! Mist me!",
    "Need... water... getting... crispy...",
    "I feel like a raisin! Spray me, human!",
    "Is this a rainforest or a toaster?!",
    "Moisture! I need a spa day immediately!",
    "I'm so dry I just squeaked when I hopped!",
    "Help! I'm turning into a tomato chip!"
  ],
  glassTap: [
    "Ooh! What's over here?!",
    "Coming! Coming! Do you have snacks?!",
    "*Bumps nose on the glass* Hi human!",
    "Wait, you're tapping the glass! Is it party time?!",
    "Zooming right over!",
    "Did you drop a cricket over here?!",
    "Boop! Right back at ya!",
    "Ooh, a giant finger! Are you bringing worms?"
  ],
  wildBug: [
    "SNATCH! Free delivery snack! 10/10!",
    "*ZAP!* Fastest tongue in the tank!",
    "Ooh, a wild flying nugget! Don't mind if I do!",
    "Gulp! That bug wandered into the WRONG neighborhood!",
    "TARGET ACQUIRED. *SLURP!* Delicious!",
    "360 No-Scope Tongue Snatch! Did you see that?!",
    "Crunchy! Tastes like victory!",
    "Bug? What bug? I didn't see any bug! *Burp.*"
  ],
  hatReaction: [
    "Ooh! Do I look fancy or WHAT?!",
    "Fashion icon of the terrarium! 📸",
    "Mirror, mirror on the glass, who's the roundest frog of all?",
    "I feel 200% more important in this hat!",
    "Runway ready! *Does a dramatic tiny hop*",
    "This hat really brings out my tomato-ness!"
  ],
  conversations: [
    ["Hey {f2}, do I look like a tomato?", "Bro, we are literally named Tomato Frogs."],
    ["{f2}, race you to the coconut!", "Too tired. Let's just sit here and blink."],
    ["Psst {f2}... do you think the human has earthworms?", "Act cute and stare at them. Works every time."],
    ["{f2}! You're sitting in my favorite dirt spot!", "Finders keepers! I'm a potato now."],
    ["Hey {f2}, wanna hear my frog opera?", "Please no, the snail is still recovering from last time."],
    ["{f2}, what's the meaning of life?", "Bug. Eat bug. Nap in dirt. Repeat."],
    ["{f2}, did you just toot a bubble?", "No! It was... uh... the driftwood!"],
    ["Hey {f2}, if we stack on top of each other, can we reach the snacks?", "We're too round, we'd just roll away!"],
    ["{f2}, are you awake?", "No. I am a rock. Go away."],
    ["Psst {f2}, I think the human is watching us!", "Quick! Look extra plump and adorable!"],
    ["{f2}, who's the rounder frog: me or you?", "Obviously me. I had an extra cricket today."],
    ["Hey {f2}, wanna go swimming?", "Only if I can do a cannonball!"]
  ]
};