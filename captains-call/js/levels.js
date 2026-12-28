// Every level, and every word the crew says. All levels here were checked by the solvers in solve.js.
// If you change something a crew mate says out loud, that line needs a new recording. Until then it shows as text only.
'use strict';
const CREW = {
  gus: {
    name: "Gus", job: "Harbour jam", blurb: "Slide the boats and clear a way out to sea.",
    ask: [
      "Which boat is really in the way? And what's stopping that one?",
      "If you could lift one boat out of the water, which would you pick?",
      "What's the last thing that has to happen before our boat gets out?"
    ],
    tip: [
      "Here's an old sailor's trick. Make some empty space first, then use it.",
      "Long boats need the most room. Find out where the long ones can go.",
      "Sometimes you have to move a boat the wrong way, to let another one past."
    ],
    win: [
      "Ha! Out she goes! Beautiful work, Captain.",
      "Well, blow my whiskers! You did it!",
      "Smooth as butter. I couldn't have done it better myself.",
      "That's the way! You kept at it, and it worked.",
      "Clear water ahead! Oh, I love that feeling."
    ],
    oops: [

    ],
    levels: [
      {"title":"Nudge, nudge","intro":"Morning, Captain! That red boat is ours, and it's stuck. Slide the others out of its way, would you?","boats":[[0,2,2,"h"],[4,4,2,"h"],[4,5,2,"h"],[2,4,2,"h"],[0,0,2,"v"],[4,0,2,"v"],[2,3,2,"h"],[3,1,2,"v"],[1,0,3,"h"],[0,3,2,"v"]],"par":4},
      {"title":"Two in the way","intro":"Two boats in the way today. Ha! I bet you can see it already.","boats":[[2,2,2,"h"],[0,3,3,"h"],[4,4,2,"h"],[5,0,2,"v"],[0,4,2,"v"],[1,0,2,"h"],[4,0,3,"v"],[3,3,2,"v"]],"par":5},
      {"title":"The long barge","intro":"See that long barge? She's a stubborn old thing. She needs a lot of room to move.","boats":[[1,2,2,"h"],[4,0,2,"h"],[4,1,2,"h"],[1,3,3,"v"],[3,1,2,"v"],[0,0,2,"v"],[1,0,2,"v"],[4,2,3,"v"],[2,0,2,"v"],[5,2,2,"v"],[3,5,3,"h"]],"par":7},
      {"title":"Tight squeeze","intro":"Ooh, it's tight in there. One boat has to shift before the next one can.","boats":[[0,2,2,"h"],[2,1,2,"v"],[2,0,2,"h"],[5,4,2,"v"],[4,0,2,"v"],[3,4,2,"h"],[2,3,2,"v"],[4,3,2,"h"],[0,3,2,"h"],[1,0,2,"v"]],"par":9},
      {"title":"Fishing day","intro":"Everybody parked at once! Not one of them asked me first.","boats":[[0,2,2,"h"],[4,4,2,"h"],[4,5,2,"h"],[2,1,2,"v"],[1,0,3,"h"],[4,0,2,"v"],[3,4,2,"v"],[0,3,2,"v"],[1,3,2,"v"],[5,2,2,"v"],[2,3,3,"h"],[5,0,2,"v"],[0,1,2,"h"]],"par":11},
      {"title":"Bumper boats","intro":"Careful now. The boat you want to move first might not be the one that has to.","boats":[[0,2,2,"h"],[5,0,2,"v"],[3,4,2,"h"],[0,0,2,"v"],[4,1,3,"v"],[1,3,2,"h"],[2,0,3,"v"],[5,4,2,"v"],[3,5,2,"h"],[3,2,2,"v"],[1,4,2,"v"]],"par":14},
      {"title":"Market morning","intro":"It's market morning, and it is chaos. Lovely, lovely chaos!","boats":[[0,2,2,"h"],[0,3,2,"h"],[4,3,2,"v"],[3,3,3,"v"],[0,4,2,"v"],[5,1,3,"v"],[3,0,2,"h"],[2,1,3,"h"],[2,2,3,"v"],[1,0,2,"v"],[4,5,2,"h"]],"par":17},
      {"title":"Backwards first","intro":"This one's sneaky. Our boat might need to go backwards before it goes forwards.","boats":[[0,2,2,"h"],[1,4,2,"h"],[3,1,3,"v"],[5,4,2,"v"],[2,1,3,"v"],[0,0,2,"h"],[5,1,2,"v"],[2,5,2,"h"],[0,3,2,"v"],[4,3,2,"v"],[2,0,3,"h"],[0,5,2,"h"]],"par":21},
      {"title":"The great tangle","intro":"I looked at this one for an hour and then I had a nap. Your turn, Captain!","boats":[[2,2,2,"h"],[1,4,2,"v"],[2,0,3,"h"],[2,4,2,"v"],[0,1,3,"h"],[4,1,3,"v"],[3,4,2,"h"],[0,2,2,"v"],[5,3,2,"v"],[5,0,2,"v"],[2,3,2,"h"],[0,4,2,"v"],[3,5,3,"h"]],"par":25},
      {"title":"Harbour master","intro":"This is the worst jam I've seen in forty years! If you clear it, you can wear my hat.","boats":[[1,2,2,"h"],[3,3,2,"v"],[4,3,2,"h"],[0,1,3,"h"],[3,0,2,"v"],[4,4,2,"h"],[2,3,2,"v"],[0,2,2,"v"],[4,0,2,"v"],[0,0,2,"h"],[5,0,3,"v"]],"par":28}
    ]
  },
  odette: {
    name: "Odette", job: "Light works", blurb: "Bend the light with mirrors until every lantern glows.",
    ask: [
      "Try going backwards! Which way could the light come into the lantern?",
      "Where does the light go right now? And where do you wish it went?",
      "Which square could the light turn in, without hitting a rock?"
    ],
    tip: [
      "Draw a line straight out from the lantern, and one straight out from the lamp. Look where they cross!",
      "If a beam is hitting a rock, turn it before it gets there.",
      "Put the half mirror down first. Then you can steer each beam by itself."
    ],
    win: [
      "It's glowing! It's glowing! Oh, Captain, look at it!",
      "Yes! That is so clever! I hadn't thought of doing it that way.",
      "Ha ha! The light went exactly where you wanted it!",
      "Beautiful! I'm going to draw that one in my notebook.",
      "You figured it out! I want to do a little dance. All eight legs!"
    ],
    oops: [

    ],
    levels: [
      {"title":"One mirror","intro":"Captain, look! Tap a square to put down a mirror. See how the light turns? Isn't that wonderful?","w":6,"h":5,"lamps":[[25,3,4]],"lanterns":[[2,4]],"rocks":[23,24,29],"fixed":[],"mirrors":1,"halves":0,"answer":{"1":"/"},"par":1},
      {"title":"Round the corner","intro":"The light has to go around a corner, and then around another one!","w":6,"h":5,"lamps":[[1,1,4]],"lanterns":[[3,4]],"rocks":[0,11,21,23,28,29],"fixed":[],"mirrors":2,"halves":0,"answer":{"13":"\\","15":"/"},"par":2},
      {"title":"The zigzag","intro":"I have three mirrors and one very annoying pile of rocks.","w":7,"h":6,"lamps":[[27,2,4]],"lanterns":[[23,4]],"rocks":[1,6,9,11,15,20,24,28,36,40],"fixed":[],"mirrors":3,"halves":0,"answer":{"25":"/","37":"\\","39":"/"},"par":3},
      {"title":"Half and half","intro":"This is a half mirror. Some light goes through, and some bounces off. Two beams from one lamp!","w":7,"h":6,"lamps":[[40,3,4]],"lanterns":[[34,4],[9,4]],"rocks":[2,4,8,13,16,18,31],"fixed":[],"mirrors":1,"halves":1,"answer":{"12":"\\","33":"x"},"par":2},
      {"title":"Red and blue","intro":"Two lamps today! Red light for the red lantern, and blue light for the blue one.","w":7,"h":6,"lamps":[[1,1,1],[35,0,2]],"lanterns":[[6,1],[17,2]],"rocks":[2,7,14,15,20,25,27,34,41],"fixed":[],"mirrors":3,"halves":0,"answer":{"8":"\\","13":"/","38":"/"},"par":3},
      {"title":"Two for one","intro":"Two lanterns, one lamp, and lots of rocks. Hmm! Where should the light split?","w":7,"h":6,"lamps":[[5,1,4]],"lanterns":[[0,4],[4,4]],"rocks":[8,9,19,21,28,30,31,32,35,38,39],"fixed":[],"mirrors":3,"halves":1,"answer":{"3":"\\","10":"\\","11":"y","12":"/"},"par":4},
      {"title":"Purple light","intro":"This lantern only glows purple. So what do you think happens if red and blue meet there?","w":7,"h":6,"lamps":[[35,0,1],[21,0,2]],"lanterns":[[10,3]],"rocks":[2,12,14,18,19,27,28,32,34,39,40],"fixed":[[3,"/"]],"mirrors":3,"halves":0,"answer":{"9":"/","24":"/","37":"/"},"par":3},
      {"title":"Three lanterns","intro":"Three lanterns from just one lamp! I've been so excited, I couldn't sleep.","w":8,"h":6,"lamps":[[46,3,4]],"lanterns":[[32,4],[29,4],[15,4]],"rocks":[3,4,5,8,9,10,19,25,30,41,43,47],"fixed":[],"mirrors":2,"halves":2,"answer":{"12":"/","36":"y","37":"y","38":"\\"},"par":4},
      {"title":"Mix and match","intro":"One of my mirrors is stuck fast, so we'll have to work around it.","w":8,"h":6,"lamps":[[2,1,1],[6,1,2]],"lanterns":[[9,3],[19,1]],"rocks":[0,1,4,20,22,27,31,32,33,36,40,46],"fixed":[[8,"/"]],"mirrors":3,"halves":1,"answer":{"14":"/","16":"x","24":"\\","26":"/"},"par":4},
      {"title":"The grand lamp","intro":"This is my biggest machine ever, Captain! Take your time. I'll be over here, holding my breath.","w":8,"h":7,"lamps":[[15,2,1],[32,0,4]],"lanterns":[[4,5],[22,1],[21,4]],"rocks":[0,1,6,17,18,28,30,40,41,43,44,45,51,54],"fixed":[],"mirrors":3,"halves":2,"answer":{"3":"/","12":"\\","14":"x","35":"x","37":"/"},"par":5}
    ]
  },
  tick: {
    name: "Tick", job: "Exact orders", blurb: "Write the orders. Tick does precisely what you say.",
    ask: [
      "Can you trace the path with your finger, and say each order out loud?",
      "Where am I, just before it goes wrong? Try the one step button.",
      "Do you see any part of the path that happens more than once?"
    ],
    tip: [
      "Get me to the first pearl. Forget about the rest until then.",
      "When you see the same shape twice, say it once and choose how many times.",
      "A good trick ends with me facing the right way to do it again."
    ],
    win: [
      "Orders complete, Captain. Precisely as you said.",
      "Splendid! Not one single bump.",
      "I did exactly what you told me, and it was exactly right. How marvellous!",
      "Click, whirr, hooray! That's the sound of a happy crab.",
      "What a very good plan. I do enjoy a good plan."
    ],
    oops: [
      "Bonk! Ouch. I did precisely what you said, Captain.",
      "Oh dear. That was a rock.",
      "I have finished your orders, but I'm not at the flag yet.",
      "I'm at the flag, but I left a pearl behind."
    ],
    levels: [
      {"title":"Walk this way","intro":"Good day, Captain. Give me your orders, and I shall follow them exactly. Even the silly ones.","rows":["......",">..o.G","......"],"slots":8,"trick":0,"reps":0,"answer":{"main":[["F",1],["F",1],["F",1],["F",1],["F",1]],"trick":[]},"par":5},
      {"title":"Corners","intro":"I can turn left, and I can turn right. My left, Captain. Not yours!","rows":[">.#...","#o#...","#..o.G","######"],"slots":12,"trick":0,"reps":0,"answer":{"main":[["F",1],["R",1],["F",1],["F",1],["L",1],["F",1],["F",1],["F",1],["F",1]],"trick":[]},"par":9},
      {"title":"Round the rocks","intro":"There are rocks in the way. I will not go around them unless you tell me to. I once waited for a week.","rows":["..o.",".##.",">#Go"],"slots":14,"trick":0,"reps":0,"answer":{"main":[["L",1],["F",1],["F",1],["R",1],["F",1],["F",1],["F",1],["R",1],["F",1],["F",1],["R",1],["F",1]],"trick":[]},"par":12},
      {"title":"Say it once","intro":"You may now say an order once and have me do it up to four times. How very efficient!","rows":["#o....","#.###.","#>###o","####G."],"slots":9,"trick":0,"reps":1,"answer":{"main":[["L",1],["F",2],["R",1],["F",4],["R",1],["F",3],["R",1],["F",1]],"trick":[]},"par":8},
      {"title":"Snake path","intro":"It's a long and wiggly path. Do try to picture it before I set off.","rows":[">....o#","#####.#","#o....#","#.#####","#....oG"],"slots":12,"trick":0,"reps":1,"answer":{"main":[["F",1],["F",4],["R",1],["F",2],["R",1],["F",4],["L",1],["F",2],["L",1],["F",1],["F",4]],"trick":[]},"par":11},
      {"title":"The spiral","intro":"Round and round and in we go. I do hope I don't get dizzy.","rows":[">....o","#####.","o...#.",".##G#.","o....o"],"slots":14,"trick":0,"reps":1,"answer":{"main":[["F",1],["F",4],["R",1],["F",4],["R",1],["F",1],["F",4],["R",1],["F",2],["R",1],["F",3],["R",1],["F",1]],"trick":[]},"par":13},
      {"title":"A new trick","intro":"Something new, Captain! Teach me a trick, and then just say, do your trick! I'll remember all of it.","rows":["######.","#####.G","####.o#","###.o##","##.o###",">.o####"],"slots":4,"trick":4,"reps":1,"answer":{"main":[["F",2],["T",4]],"trick":[["L",1],["F",1],["R",1],["F",1]]},"par":2},
      {"title":"There and back","intro":"The same thing, over and over, in different places. That sounds like a job for a trick.","rows":[".o.#o..","...#...","..>...G",".#.#.#.",".o.#.o."],"slots":9,"trick":3,"reps":1,"answer":{"main":[["L",2],["T",3],["F",2],["T",3],["F",4],["T",3],["F",2],["T",3]],"trick":[["F",2],["L",1]]},"par":8},
      {"title":"Comb the beach","intro":"Up and down, up and down. What could my trick be this time, I wonder?","rows":["o#o#o#.",".#.#.#.",".#.#.#.",">.....G"],"slots":7,"trick":5,"reps":1,"answer":{"main":[["L",1],["T",1],["L",1],["T",1],["L",1],["T",1]],"trick":[["F",3],["L",2],["F",3],["L",1],["F",2]]},"par":6},
      {"title":"The cleverest trick","intro":"This is the hardest walk I have ever been given. I'm not nervous. That rattling is perfectly normal.","rows":["##.oG###","o..####v","o####...",".##...##","....####"],"slots":7,"trick":4,"reps":1,"answer":{"main":[["T",3],["R",1],["T",1],["R",1],["T",2]],"trick":[["F",1],["R",1],["F",2],["L",1]]},"par":5}
    ]
  },
  plume: {
    name: "Plume", job: "Mysteries", blurb: "Read the clues and work out what really happened.",
    ask: [
      "Which clue leaves only one choice? Start there!",
      "Can you find two clues about the same person? Put them together.",
      "Pretend a guess is right. Does it break any of the clues?"
    ],
    tip: [
      "Look for the words exactly, middle, and far. Those clues are the strongest.",
      "If two things sit side by side, slide them along together until they fit.",
      "It helps to know where somebody can't be. Cross out those places first."
    ],
    win: [
      "Case closed! Brilliant, Captain, simply brilliant!",
      "Aha! It all fits! Every single clue!",
      "Magnificent! You thought it through, step by step.",
      "I knew it! Well, no, I didn't. But you did!",
      "Another mystery solved. I shall tell everyone about this."
    ],
    oops: [
      "Hmm. Not quite! Something doesn't agree with the clues.",
      "Close, but one of the clues is grumbling. Have another look."
    ],
    levels: [
      {"title":"The bench","intro":"Aha! A mystery! Read the clues, Captain, and put everybody in the right seat.","seats":3,"sets":[["tick","odette","gus"]],"clues":[["Gus sits at one end.",["end","gus",3]],["Tick sits just to the right of Gus.",["just","gus","tick"]]],"place":"bench","labels":null,"answer":{"tick":1,"odette":2,"gus":0},"par":1},
      {"title":"Four in a row","intro":"Four seats, four friends, and only one answer. Begin with the clue that tells you the most!","seats":4,"sets":[["tick","odette","gus","plume"]],"clues":[["Plume is just to the left of Odette.",["just","plume","odette"]],["Gus and Tick sit next to each other.",["next","gus","tick"]],["Gus is in seat 4.",["at","gus",3]]],"place":"bench","labels":null,"answer":{"tick":2,"odette":1,"gus":3,"plume":0},"par":1},
      {"title":"The pantry shelf","intro":"Somebody has muddled up the pantry! Where does each thing belong?","seats":4,"sets":[["pie","cheese","jam","fish"]],"clues":[["The jam is somewhere to the left of the cheese.",["before","jam","cheese"]],["The fish is not next to the cheese.",["apart","fish","cheese"]],["The cheese is second from the left.",["at","cheese",1]]],"place":"shelf","labels":null,"answer":{"pie":2,"cheese":1,"jam":0,"fish":3},"par":1},
      {"title":"The race","intro":"The race is over, and nobody wrote down who won. Nobody! Luckily, we have clues.","seats":5,"sets":[["tick","odette","gus","plume","marigold"]],"clues":[["Gus finished before Plume, but after Tick.",["between","gus","tick","plume"]],["Tick did not come first.",["not","tick",0]],["Tick beat Gus.",["before","tick","gus"]],["Marigold finished right after Plume.",["just","plume","marigold"]]],"place":"race","labels":["1st","2nd","3rd","4th","5th"],"answer":{"tick":1,"odette":0,"gus":2,"plume":3,"marigold":4},"par":1},
      {"title":"Hat trouble","intro":"Hats! Now we must find out who sat where, and also who wore which hat. Delicious!","seats":3,"sets":[["tick","odette","gus"],["red","blue","yellow"]],"clues":[["Whoever has the red hat is in the middle.",["at","red",1]],["Gus wears the yellow hat.",["same","gus","yellow"]],["Odette is just to the left of the blue hat.",["just","odette","blue"]]],"place":"bench","labels":null,"answer":{"tick":2,"odette":1,"gus":0,"red":1,"blue":2,"yellow":0},"par":1},
      {"title":"Lunch thief","intro":"Someone swapped all the lunches. I suspect everyone. Even me.","seats":4,"sets":[["tick","odette","gus","plume"],["pie","cheese","jam","fish"]],"clues":[["Plume has the fish.",["same","plume","fish"]],["The pie is at the far left.",["at","pie",0]],["Gus is just to the right of the pie.",["just","pie","gus"]],["Tick is somewhere to the right of Plume.",["before","plume","tick"]],["Gus does not have the jam.",["diff","gus","jam"]]],"place":"bench","labels":null,"answer":{"tick":3,"odette":0,"gus":1,"plume":2,"pie":0,"cheese":1,"jam":3,"fish":2},"par":1},
      {"title":"Lost hats","intro":"A gust of wind, four lost hats, and one brilliant captain. That's you, by the way.","seats":4,"sets":[["tick","odette","marigold","plume"],["red","blue","yellow","green"]],"clues":[["The red hat and the blue hat have exactly one person between them.",["gap","red","blue",1]],["Marigold wears the green hat.",["same","marigold","green"]],["Tick is just to the left of Marigold.",["just","tick","marigold"]],["Odette is at the far right.",["at","odette",3]],["Plume is not wearing the red hat, and neither is Odette.",["none","plume","odette","red"]],["The blue hat is not at either end.",["mid","blue",4]]],"place":"bench","labels":null,"answer":{"tick":0,"odette":3,"marigold":1,"plume":2,"red":0,"blue":2,"yellow":3,"green":1},"par":1},
      {"title":"Somebody fibbed","intro":"Oh, this is a wicked one. One of these clues is a fib! Only one. But which?","seats":4,"fib":1,"sets":[["tick","odette","gus","plume"]],"clues":[["“I am at the far left,” says Tick.",["at","tick",0]],["“I am at the far left,” says Gus.",["at","gus",0]],["“I am right next to Tick,” says Odette.",["next","odette","tick"]],["“I am just to the right of Gus,” says Plume.",["just","gus","plume"]],["“I am at one end,” says Plume.",["end","plume",4]]],"place":"bench","labels":null,"answer":{"tick":0,"odette":1,"gus":2,"plume":3},"par":1},
      {"title":"The captain’s feast","intro":"Five friends and five plates of food. Keep calm, and take it one clue at a time.","seats":5,"sets":[["tick","odette","gus","plume","marigold"],["pie","cheese","jam","fish","cake"]],"clues":[["The cake is exactly in the middle.",["at","cake",2]],["Marigold is just to the left of the cake.",["just","marigold","cake"]],["Gus has the cake.",["same","gus","cake"]],["The fish is at the far right.",["at","fish",4]],["The pie is next to the fish.",["next","pie","fish"]],["Plume does not have the fish.",["diff","plume","fish"]],["Plume is somewhere to the right of Gus.",["before","gus","plume"]],["Tick has the jam.",["same","tick","jam"]]],"place":"bench","labels":null,"answer":{"tick":0,"odette":4,"gus":2,"plume":3,"marigold":1,"pie":3,"cheese":1,"jam":0,"fish":4,"cake":2},"par":1},
      {"title":"The grand parade","intro":"The final mystery, Captain. I've sharpened my pencil. I've polished my beak. Let us begin!","seats":5,"sets":[["tick","odette","gus","plume","marigold"],["red","blue","yellow","green","purple"]],"clues":[["The green hat is just to the left of the yellow hat.",["just","green","yellow"]],["Plume wears the red hat.",["same","plume","red"]],["Tick is exactly in the middle.",["at","tick",2]],["Gus and the red hat are at opposite ends.",["gap","gus","red",3]],["Odette is just to the right of the purple hat.",["just","purple","odette"]],["Plume is somewhere to the left of Tick.",["before","plume","tick"]]],"place":"parade","labels":null,"answer":{"tick":2,"odette":3,"gus":4,"plume":0,"marigold":1,"red":0,"blue":1,"yellow":4,"green":3,"purple":2},"par":1}
    ]
  },
  marigold: {
    name: "Marigold", job: "Ferry trips", blurb: "Get everyone across without any trouble.",
    ask: [
      "Who causes the most trouble? Maybe they shouldn't be left behind.",
      "Who can wait together safely while you're gone?",
      "Does the boat have to come back empty? Think about it."
    ],
    tip: [
      "Take the biggest troublemaker over first. Then see who's left.",
      "You can bring somebody back with you. It feels wrong, but it works!",
      "Somebody quick should bring the boat back. And let the slow ones go together."
    ],
    win: [
      "Everyone's across, and nobody got eaten. That's a good day.",
      "Well, look at that. You're better at this than I am!",
      "Safe and dry! You can drive my boat any time.",
      "Ha! I didn't think it could be done. You showed me.",
      "Lovely work, Captain. I'd clap, but I've got hooves."
    ],
    oops: [
      "No, no, no! Back we go! That was nearly a disaster.",
      "Trouble! Quick, turn the boat around!",
      "Too slow! Here comes the storm. Let's try that again."
    ],
    levels: [
      {"title":"Cheese run","intro":"Right then. The cat chases the mouse, and the mouse eats the cheese. Don't leave them alone together!","who":["cat","mouse","cheese"],"cap":2,"keeper":1,"eats":[["cat","mouse"],["mouse","cheese"]],"par":3},
      {"title":"The dog too","intro":"Now there's a dog as well. Because of course there is.","who":["dog","cat","mouse","cheese"],"cap":2,"keeper":1,"eats":[["dog","cat"],["cat","mouse"],["mouse","cheese"]],"par":3},
      {"title":"One at a time","intro":"My boat only has one seat today. And yes, you're allowed to bring somebody back.","who":["cat","mouse","cheese"],"cap":1,"keeper":1,"eats":[["cat","mouse"],["mouse","cheese"]],"par":7},
      {"title":"Two pirates","intro":"Pirates! They behave themselves, unless there are more pirates than sailors.","who":["pirate1","pirate2","sailor1","sailor2"],"cap":2,"rule":"pirates","par":5},
      {"title":"Small rowers","intro":"I'm having my tea, so they'll have to row themselves. The big ones fill the whole boat.","who":["kid1","kid2","big1","big2"],"cap":2,"size":{"big1":2,"big2":2},"par":9},
      {"title":"Ducks aboard","intro":"The ducks want to come, and the dog wants to chase them. Honestly, this family.","who":["dog","cat","mouse","cheese","duck"],"cap":2,"keeper":1,"eats":[["dog","cat"],["dog","duck"],["cat","mouse"],["mouse","cheese"]],"par":7},
      {"title":"Storm coming","intro":"There's a storm in fifteen minutes! The boat only goes as fast as its slowest rower.","who":["tick","odette","plume","gus"],"cap":2,"time":[1,2,5,8],"limit":15,"par":15},
      {"title":"The big load","intro":"That dog takes up two whole seats, and he won't say sorry for it.","who":["dog","cat","mouse","cheese","duck","bread"],"cap":3,"size":{"dog":2},"keeper":1,"eats":[["dog","cat"],["dog","duck"],["cat","mouse"],["mouse","cheese"],["mouse","bread"],["duck","bread"]],"par":7},
      {"title":"Pirate trouble","intro":"Three pirates, three sailors, and one tiny boat. What could possibly go wrong?","who":["pirate1","pirate2","pirate3","sailor1","sailor2","sailor3"],"cap":2,"rule":"pirates","par":11},
      {"title":"The last ferry","intro":"Last ferry of the day, and Button wants to row! She's very slow, and very proud.","who":["tick","odette","plume","gus","button"],"cap":2,"time":[1,3,6,8,12],"limit":30,"par":29}
    ]
  },
};
const TALK = {
  "welcome": "gus: Welcome aboard, Captain! This is your ship, and we're your crew. Where to first? It's completely up to you.",
  "back": "odette: You're back, Captain! We missed you. What shall we do today?",
  "yard": "marigold: Spend your shells however you like. It's your ship, after all.",
  "shop": "odette: The workshop is all yours! Build a puzzle, test it yourself, and then see if somebody else can solve it.",
  "proven": "odette: You made that! You made a real puzzle, and you proved that it works!",
  "all": "gus: Every single puzzle, done. In all my years at sea, I've never known a captain like you."
};
// After this many puzzles something happens, and the captain decides. No choice is wrong.
const STORY = [
  {"at":4,"title":"A noise in the fog","scene":"fog","say":["gus: Captain! Fog, thick as porridge. And there's something out there. Listen!","button: Hello? Is somebody there? I'm a little bit lost.","plume: A mysterious voice! What shall we do, Captain?"],"pick":[["Ring the ship’s bell so it can find us",["gus: Ring it loud! Ding, ding, ding!","button: I followed the bell! I'm Button. I'm a sea monster, but only a small one."],"We rang the bell, and Button followed the sound to us."],["Send Tick out with a lantern",["tick: I walked forward until I bumped into somebody. She is very squishy, and she says hello.","button: I like your crab! I'm Button. I'm a sea monster, but only a small one."],"Tick took a lantern into the fog and bumped into Button."],["Keep still and listen",["odette: Shh! It's coming from the left. No, wait. It's coming from right underneath us!","button: Boo! I'm Button. I'm a sea monster, but only a small one."],"We listened so well that we found Button hiding under the ship."]]},
  {"at":12,"title":"The pirate’s map","scene":"pirate","say":["marigold: Pirate ship ahead! And they've got a map that shows where the big sea monsters live.","button: That's where my mum lives! Can we get it? Please?","tick: The pirates will not simply give it to us. We need a plan, Captain."],"pick":[["Trade them a really good story",["plume: So I told them about the case of the missing sandwich. They cried. They actually cried!","button: They gave us the map! And a hanky."],"Plume told the pirates a story so good that they gave us the map."],["Offer to fix their leaky ship",["odette: Eleven holes! I fixed them all, and I only got a little bit wet.","button: They said thank you! And they gave us the map!"],"Odette fixed eleven holes, and the pirates gave us the map."],["Challenge them to a race",["gus: We won by a whisker! My whisker, to be exact.","button: That was so fast! And now we've got the map!"],"We raced the pirates for the map and won by one whisker."]]},
  {"at":22,"title":"Button can’t sleep","scene":"night","say":["button: Captain? I can't sleep. I miss my mum.","odette: Oh, Button. It's all right to feel sad when you miss someone.","marigold: What do you think would help, Captain? You're good at this."],"pick":[["Sit with her and count the stars",["button: Forty one, forty two. That one looks like a fish. I feel better now.","gus: Shh. She's asleep. And so is Tick."],"We counted stars until Button fell asleep."],["Help her write a letter to her mum",["button: Dear Mum, I'm on a ship, and I have six new friends. I'm being brave. Love, Button.","plume: I'll put it in a bottle. The sea is a very good postman."],"Button wrote her mum a letter, and we sent it in a bottle."],["Make pancakes for everybody",["marigold: Pancakes at midnight! I like the way you think, Captain.","button: I ate nine! I'm still a bit sad, but now I'm full as well."],"We made pancakes at midnight. Button ate nine."]]},
  {"at":34,"title":"The crew can’t agree","scene":"storm","say":["gus: There's a storm ahead! I say we wait. We'd be safe here, but we'd lose a day.","marigold: I say we go around it. It's longer, but we'd keep moving.","odette: And I say we go under it! I've been building something. It mostly works!","tick: They all have good reasons. You must choose, Captain."],"pick":[["Wait until it passes",["gus: Good call. We played cards all day long, and Button won every game.","tick: I believe she was hiding cards in her flippers."],"We waited for the storm to pass, and Button won at cards."],["Go the long way around",["marigold: And look what we found! Dolphins! Hundreds of them!","button: They know my mum! They said she's very close!"],"We went the long way and met hundreds of dolphins."],["Go under it in Odette’s machine",["odette: It works! It works! Oh, except for that bit. And that bit.","plume: I am completely soaked. That was the best day of my life!"],"We went under the storm in Odette’s machine. It mostly worked."]]},
  {"at":45,"title":"The biggest hello","scene":"mum","say":["plume: Captain, that island is moving. And it has eyes!","mum: Button! My little Button! I've looked for you in every sea there is.","button: Mum! This is my captain. My captain can solve anything!","mum: Thank you, Captain. You listened, you thought, and you never gave up. How should we celebrate?"],"pick":[["With a party on the ship",["gus: Mind the mast, ma'am! Oh, never mind. We'll get another mast.","button: Best party ever! Can I come and visit you, Captain? Every week?"],"We had a party. Button’s mum only broke one mast."],["With a ride on her back",["mum: Hold on tight, everybody! And no tickling!","button: Faster, Mum! Faster! Captain, will you come and visit us?"],"The whole crew rode across the sea on a monster’s back."],["With a quiet sunset together",["odette: Look at those colours. I couldn't build anything as good as that.","button: You're my best friend, Captain. I'm going to visit you every week."],"We watched the sun go down with Button and her mum."]]}
];
if (typeof module !== 'undefined') module.exports = { CREW, TALK, STORY };
