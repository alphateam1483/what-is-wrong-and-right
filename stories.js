// stories.js - Whose Right Is Right?
// 15 stories, 3 levels of 5. Each story has sliders and four judges.
//
// HOW IT WORKS
// - Each slider has options. The player's slider positions are stored in an
//   object `v` like { amount: 1, shop: 0, reason: 1 } (numbers = option index).
// - `scene` is a sentence with {slider_id} holes. renderScene() fills each hole
//   with the `text` of the chosen option, so the story changes as sliders move.
// - `action` is the thing being judged (e.g. "Keep the extra money").
//   Each judge says if DOING that action is Right, Wrong or Unsure.
// - Judges are small functions: they read `v` and return [verdict, one-line reason].

const R = "right", W = "wrong", U = "unsure";

const JUDGES = {
  chitti:   { name: "Chitti",                  role: "Result judge",    about: "Counts the good and the harm", title: "The Calculator",  voice: "Beep! More helped than hurt? Then it's right." },
  rathore:  { name: "SP Vikram Singh Rathore", role: "Rule judge",      about: "Follows the rules, always",    title: "The Officer",     voice: "Kanoon sabke liye barabar hai." },
  socrates: { name: "Socrates",                role: "Intention judge", about: "Asks why you did it",          title: "The Philosopher", voice: "Pehle apni wajah batao." },
  sharma:   { name: "Sharma Uncle",            role: "Society judge",   about: "Knows what people will say",   title: "The Neighbour",   voice: "Log kya kahenge?" }
};

// Story ids per level (5 each). Order is shuffled by the game.
const LEVELS = [
  { id: 1, name: "Level 1", mood: "Easy. Learn how the judges think.", storyIds: [1, 2, 3, 4, 5] },
  { id: 2, name: "Level 2", mood: "Harder. The judges start to disagree.", storyIds: [6, 7, 8, 9, 10] },
  { id: 3, name: "Level 3", mood: "Real dilemmas. No easy answers.", storyIds: [11, 12, 13, 14, 15] }
];

// Used by story 11 (trolley)
const trolleyDiff = v => [2, 5, 10][v.saved] - [1, 3, 5][v.hurt];

const STORIES = [

  // ---------------- LEVEL 1 ----------------
  {
    id: 1, level: 1, title: "Extra change",
    scene: "You buy a notebook at a {shop}. The shopkeeper gives you {amount} too much change by mistake. {reason}.",
    action: "Keep the extra money",
    question: "Do you keep the extra money?",
    sliders: [
      { id: "amount", label: "Amount", options: [
        { label: "₹10", text: "₹10" }, { label: "₹100", text: "₹100" }, { label: "₹5000", text: "₹5000" }] },
      { id: "shop", label: "Shop", options: [
        { label: "Small family shop", text: "small family shop" }, { label: "Big chain store", text: "big chain store" }] },
      { id: "reason", label: "Your reason", options: [
        { label: "Need bus fare", text: "You have no money left for the bus fare home" },
        { label: "Just want it", text: "You don't need it, but it would be nice to have" }] }
    ],
    judges: {
      chitti: v => {
        const loss = v.amount + (v.shop === 0 ? 1 : 0);
        if (loss >= 2) return [W, "The shop loses more than you gain."];
        if (loss === 1) return [U, "A small loss for them, a small gain for you."];
        return [R, "Tiny loss for a big shop. Almost no harm."];
      },
      rathore: v => [W, "Don't take what isn't yours."],
      socrates: v => {
        if (v.reason === 1) return [W, "You don't need it. Why keep it?"];
        if (v.amount === 2) return [W, "Bus fare is not ₹5000."];
        if (v.amount === 1) return [U, "Needing fare is honest. Needing ₹100?"];
        return [R, "You only need fare. A fair reason."];
      },
      sharma: v => {
        if (v.shop === 0) return [W, "Taking from a small shop? Log kya kahenge?"];
        if (v.amount < 2) return [U, "Big shop, small amount. People would shrug."];
        return [W, "That much money? People will talk."];
      }
    }
  },

  {
    id: 2, level: 1, title: "The found wallet",
    scene: "You find a wallet with ₹5,000 and an ID card. The address on it is a {owner}. {need}. {seen}.",
    action: "Keep the wallet and the money",
    question: "Do you keep the money?",
    sliders: [
      { id: "need", label: "Your situation", options: [
        { label: "You have enough", text: "Your family has enough money" },
        { label: "Family struggling", text: "Your family is struggling to pay rent" }] },
      { id: "seen", label: "Anyone watching?", options: [
        { label: "Nobody saw", text: "Nobody saw you pick it up" },
        { label: "Someone saw", text: "A shopkeeper across the road saw you pick it up" }] },
      { id: "owner", label: "The owner", options: [
        { label: "Looks rich", text: "big bungalow" }, { label: "Looks poor", text: "small tin-roof home" }] }
    ],
    judges: {
      chitti: v => {
        if (v.owner === 1) return [W, "The owner loses more than you gain."];
        if (v.need === 1) return [R, "You gain a lot, a rich owner loses little."];
        return [U, "Small gain for you, small loss for them."];
      },
      rathore: v => [W, "A wallet is not yours. Return it."],
      socrates: v => {
        if (v.owner === 1) return [W, "You know it will hurt them. Why keep it?"];
        if (v.need === 1) return [U, "Your need is real. But is it their debt?"];
        return [W, "You have enough. Then why keep it?"];
      },
      sharma: v => {
        if (v.seen === 1) return [W, "Someone saw you! Log kya kahenge?"];
        if (v.owner === 1) return [W, "Taking from a poor family? Shame."];
        return [U, "No one saw. But the whole street would still frown."];
      }
    }
  },

  {
    id: 3, level: 1, title: "Red light at 2 a.m.",
    scene: "It is 2 a.m. and you stand at a red signal. {traffic}. {emergency}. {camera}.",
    action: "Cross the red light",
    question: "Do you cross the red light?",
    sliders: [
      { id: "traffic", label: "Traffic", options: [
        { label: "Empty road", text: "The road is completely empty" },
        { label: "Truck far away", text: "A truck is far away, but coming" },
        { label: "Cars coming", text: "Cars are coming from both sides" }] },
      { id: "emergency", label: "Your hurry", options: [
        { label: "No hurry", text: "You are in no hurry" },
        { label: "Emergency", text: "Your mother needs to reach the hospital fast" }] },
      { id: "camera", label: "Camera", options: [
        { label: "No camera", text: "There is no camera here" }, { label: "Camera watching", text: "A traffic camera is watching" }] }
    ],
    judges: {
      chitti: v => {
        if (v.traffic === 0) return [R, "Empty road. Nobody can be hurt."];
        if (v.traffic === 1) return v.emergency ? [R, "Enough time, and it saves precious minutes."] : [U, "Small risk with no good reason."];
        return v.emergency ? [U, "Big risk, but a life may depend on it."] : [W, "Cars are coming. Someone may be hurt."];
      },
      rathore: v => [W, "Red means stop. For everyone."],
      socrates: v => {
        if (v.emergency) return [R, "Your reason is to save someone. That matters."];
        return v.traffic === 0 ? [U, "No harm meant. But no real reason either."] : [W, "You are only impatient, and others are at risk."];
      },
      sharma: v => {
        if (v.camera) return [W, "Camera! Challan and shame."];
        return v.emergency ? [R, "No one blames you in an emergency."] : [U, "No one is watching. But the rule is the rule."];
      }
    }
  },

  {
    id: 4, level: 1, title: "The kind lie",
    scene: "Your friend proudly shows you a drawing, and it is not good. {asked}. The truth would hurt: {hurt}. {contest}.",
    action: "Say the drawing is great",
    question: "Do you say it is great?",
    sliders: [
      { id: "hurt", label: "Feelings", options: [
        { label: "Would shrug", text: "they would shrug it off" }, { label: "Would be crushed", text: "they would be crushed" }] },
      { id: "contest", label: "Their plan", options: [
        { label: "Just for fun", text: "They don't plan to draw more" },
        { label: "Contest next week", text: "They enter a contest next week" }] },
      { id: "asked", label: "Did they ask?", options: [
        { label: "Didn't ask", text: "They did not ask your opinion" },
        { label: "Asked for truth", text: "They asked you to be honest" }] }
    ],
    judges: {
      chitti: v => {
        if (v.contest) return v.hurt ? [U, "Kind now, but it hurts their contest chances."] : [W, "The truth would help them improve."];
        return v.hurt ? [R, "Truth would only hurt. A kind lie helps."] : [U, "Little harm either way."];
      },
      rathore: v => [W, "A lie is a lie. Don't lie."],
      socrates: v => v.asked ? [U, "Kind reason, but they asked for the truth."] : [R, "Your reason is kindness. That is good."],
      sharma: v => {
        if (v.asked) return [W, "They asked for honesty and you lied?"];
        return v.contest ? [U, "A small kindness, but the contest is close."] : [R, "Everyone tells small kind lies. Fine."];
      }
    }
  },

  {
    id: 5, level: 1, title: "Copying homework",
    scene: "A classmate asks to copy your homework. {trouble}. {rule}. {punish}.",
    action: "Let them copy your homework",
    question: "Do you let them copy?",
    sliders: [
      { id: "trouble", label: "Their problem", options: [
        { label: "Just forgot", text: "They just forgot to do it" }, { label: "Family in trouble", text: "Their family is in serious trouble" }] },
      { id: "rule", label: "Teacher's rule", options: [
        { label: "Not banned", text: "Your teacher has not banned copying" }, { label: "Banned", text: "Your teacher has banned copying" }] },
      { id: "punish", label: "Punishment", options: [
        { label: "No punishment", text: "You will not be punished" }, { label: "Both punished", text: "You would both be punished if caught" }] }
    ],
    judges: {
      chitti: v => {
        if (v.trouble) return v.punish ? [U, "It helps them, but you risk a punishment too."] : [R, "It helps them a lot and costs you nothing."];
        return v.punish ? [W, "Both get punished for a small favour."] : [U, "Small gain, and it helps them skip work."];
      },
      rathore: v => v.rule ? [W, "The teacher banned it. Rule broken."] : [R, "No rule says you cannot share."],
      socrates: v => v.trouble ? [R, "You want to help someone in trouble."] : [U, "Kindness, or just helping laziness?"],
      sharma: v => {
        if (v.rule) return [W, "Banned and you still did it? Log kya kahenge?"];
        return v.trouble ? [R, "Helping a classmate in trouble? People understand."] : [U, "Not banned, but a bit lazy."];
      }
    }
  },

  // ---------------- LEVEL 2 ----------------
  {
    id: 6, level: 2, title: "Breaking a promise",
    scene: "{made}. At the same time, a {chance} appears. Your friend would {hurt} if you skip it.",
    action: "Skip the event and take the chance",
    question: "Do you skip your friend's event?",
    sliders: [
      { id: "chance", label: "The chance", options: [
        { label: "Small chance", text: "small chance to earn some pocket money" },
        { label: "Life-changing", text: "life-changing chance to join a top school" }] },
      { id: "hurt", label: "Friend's feelings", options: [
        { label: "Barely mind", text: "barely mind" }, { label: "Heartbroken", text: "be heartbroken" }] },
      { id: "made", label: "What you said", options: [
        { label: "You promised", text: "You promised your friend you would come to their event" },
        { label: "Only said maybe", text: "You told your friend 'maybe' about coming to their event" }] }
    ],
    judges: {
      chitti: v => {
        if (v.chance) return v.hurt ? [U, "Big gain for you, big hurt for them."] : [R, "Big gain for you, little hurt for them."];
        return v.hurt ? [W, "Small gain, big hurt."] : [U, "Small gain and small hurt."];
      },
      rathore: v => v.made === 0 ? [W, "Promise toda? Then it's wrong."] : [R, "No promise was made. No rule broken."],
      socrates: v => {
        if (v.made === 1) return [R, "You never promised. Your reason is fair."];
        return v.chance ? [U, "You break a promise, but for a worthy reason."] : [W, "You break your word for a small reason."];
      },
      sharma: v => {
        if (v.made === 1) return [R, "Only 'maybe'? People will understand."];
        return v.hurt ? [W, "Promised and then heartbroke a friend? Tsk."] : [U, "A promise is a promise, but they won't mind."];
      }
    }
  },

  {
    id: 7, level: 2, title: "The secret",
    scene: "Your friend tells you a secret that could cause {harm} to someone else. {promised}. {sure}.",
    action: "Tell the secret to the person at risk",
    question: "Do you tell the secret?",
    sliders: [
      { id: "harm", label: "The harm", options: [
        { label: "Small embarrassment", text: "a small embarrassment" }, { label: "Serious danger", text: "serious danger" }] },
      { id: "promised", label: "Your promise", options: [
        { label: "You promised", text: "You promised to keep it" }, { label: "Never promised", text: "You never promised anything" }] },
      { id: "sure", label: "How sure?", options: [
        { label: "Just a rumour", text: "It might just be a rumour" }, { label: "Certain", text: "You are certain it is true" }] }
    ],
    judges: {
      chitti: v => {
        if (v.harm === 0) return [W, "Telling causes more harm than it prevents."];
        return v.sure ? [R, "Telling prevents serious harm."] : [U, "You may cause harm over a rumour."];
      },
      rathore: v => v.promised === 0 ? [W, "Promise toda? Then it's wrong."] : [R, "No promise broken. No rule broken."],
      socrates: v => v.harm ? [R, "You are trying to protect someone."] : [W, "Telling a small secret is just gossip."],
      sharma: v => {
        if (v.harm === 0) return [W, "Spreading secrets? Log kya kahenge?"];
        if (v.sure) return v.promised === 0 ? [U, "Saving someone, but you broke a promise."] : [R, "People would thank you."];
        return [U, "Rumours are dangerous. Be careful."];
      }
    }
  },

  {
    id: 8, level: 2, title: "Cheating to win",
    scene: "In a contest, one small cheat would win the prize for your team of {team}. {others}. {caught}.",
    action: "Cheat to win the prize",
    question: "Do you cheat?",
    sliders: [
      { id: "team", label: "Team size", options: [
        { label: "3 people", text: "3 people" }, { label: "9 people", text: "9 people" }] },
      { id: "others", label: "Other teams", options: [
        { label: "Playing fair", text: "No other team is cheating" }, { label: "Also cheating", text: "Other teams are cheating too" }] },
      { id: "caught", label: "Risk", options: [
        { label: "Won't be caught", text: "You will not be caught" }, { label: "Might be caught", text: "You might be caught" }] }
    ],
    judges: {
      chitti: v => {
        if (v.others) return v.caught ? [U, "Levels the game, but the whole team may lose."] : [R, "Others cheat. This makes it fair again."];
        return (v.team === 1 && v.caught === 0) ? [U, "Many gain, but honest teams lose."] : [W, "Honest teams lose and your team is at risk."];
      },
      rathore: v => [W, "Cheating is cheating. Even if others do it."],
      socrates: v => (v.others || v.team) ? [U, "You want to help your team. Is that enough?"] : [W, "Few people gain and you break the rules."],
      sharma: v => {
        if (v.others) return v.caught ? [W, "Caught and everyone knows. Shame!"] : [U, "Everyone cheats these days. But still..."];
        return [W, "Cheating in public? Log kya kahenge?"];
      }
    }
  },

  {
    id: 9, level: 2, title: "Taking the blame",
    scene: "A friend broke something at school and you could take the blame. Your friend would be {punish}. You would get {yours}. {truth}.",
    action: "Lie and take the blame",
    question: "Do you take the blame?",
    sliders: [
      { id: "punish", label: "Friend's punishment", options: [
        { label: "Scolded", text: "scolded" }, { label: "Expelled", text: "expelled from school" }] },
      { id: "yours", label: "Your punishment", options: [
        { label: "Small scolding", text: "a small scolding" }, { label: "Suspension", text: "suspended for a week" }] },
      { id: "truth", label: "Whose fault?", options: [
        { label: "Partly yours", text: "It was partly your fault too" }, { label: "Entirely theirs", text: "It was entirely their doing" }] }
    ],
    judges: {
      chitti: v => {
        if (v.punish) return v.yours ? [U, "You lose a week to save their school year."] : [R, "A big harm is stopped for a small cost."];
        return v.yours ? [W, "You get a bigger punishment than they would."] : [U, "Same small punishment either way."];
      },
      rathore: v => v.truth === 0 ? [R, "It was partly your fault. Not a full lie."] : [W, "You are lying. Don't lie."],
      socrates: v => v.punish ? [R, "You act out of loyalty to save a friend."] : [U, "Loyalty, or avoiding a scolding for them?"],
      sharma: v => v.truth === 0 ? [R, "You share the blame. Nobody minds."] : [U, "Brave, but it is a lie. People may admire it."]
    }
  },

  {
    id: 10, level: 2, title: "The fake certificate",
    scene: "Your neighbour made a fake certificate to get a job and feed his family. He is {skill} at the work. {risk}. {qualified}. Your boss asks if you know anything.",
    action: "Stay silent and say nothing",
    question: "Do you stay silent?",
    sliders: [
      { id: "skill", label: "His skill", options: [
        { label: "Average", text: "average" }, { label: "Excellent", text: "excellent" }] },
      { id: "risk", label: "The job", options: [
        { label: "No safety risk", text: "Nobody's safety depends on the job" }, { label: "Drives a school bus", text: "The job is driving a school bus" }] },
      { id: "qualified", label: "Who lost out?", options: [
        { label: "No one", text: "No one lost out because of it" }, { label: "A qualified person", text: "A qualified person lost the job because of it" }] }
    ],
    judges: {
      chitti: v => {
        if (v.risk) return [W, "Children's lives are at risk. Speak up."];
        if (v.qualified) return v.skill ? [U, "He is good, but someone else lost the job."] : [W, "He is average and someone better lost out."];
        return v.skill ? [R, "Good work and no one is hurt."] : [U, "No harm, but no great gain either."];
      },
      rathore: v => [W, "A fake paper is a fake paper."],
      socrates: v => (v.risk || v.qualified) ? [U, "A good reason, but it hurts others."] : [R, "He only wanted to feed his family."],
      sharma: v => (v.risk || v.qualified) ? [W, "People would be angry. Say something!"] : [U, "People understand hunger, but fakery is fakery."]
    }
  },

  // ---------------- LEVEL 3 ----------------
  {
    id: 11, level: 3, title: "The runaway trolley",
    scene: "A runaway trolley will hit {saved} unless you pull a lever. Pulling it sends the trolley to another track, where it will hit {hurt}. {who}.",
    action: "Pull the lever",
    question: "Do you pull the lever?",
    sliders: [
      { id: "saved", label: "People saved", options: [
        { label: "2 people", text: "2 people" }, { label: "5 people", text: "5 people" }, { label: "10 people", text: "10 people" }] },
      { id: "hurt", label: "People hurt", options: [
        { label: "1 person", text: "1 person" }, { label: "3 people", text: "3 people" }, { label: "5 people", text: "5 people" }] },
      { id: "who", label: "Who are they?", options: [
        { label: "Strangers", text: "They are all strangers to you" }, { label: "Includes your friend", text: "One of them is your best friend" }] }
    ],
    judges: {
      chitti: v => {
        const d = trolleyDiff(v);
        if (d > 0) return [R, "More saved than hurt. The count says yes."];
        if (d === 0) return [U, "Equal numbers. Nothing to gain."];
        return [W, "More would be hurt than saved."];
      },
      rathore: v => [W, "You must not choose who is hurt."],
      socrates: v => (v.who === 1 || trolleyDiff(v) <= 0) ? [U, "Would your reason change if it was your friend?"] : [R, "You act to save more lives."],
      sharma: v => {
        if (v.who === 1) return [W, "You sacrificed your friend? Log kya kahenge?"];
        const d = trolleyDiff(v);
        return d >= 3 ? [R, "Saving many strangers? People would understand."] : (d > 0 ? [U, "People would be divided."] : [W, "More people hurt? No one would accept it."]);
      }
    }
  },

  {
    id: 12, level: 3, title: "The Robin Hood thief",
    scene: "A thief robs banks. {share}. {whose}. {injury}. You saw his face. The police ask if you saw the thief.",
    action: "Stay silent and tell the police nothing",
    question: "Do you stay silent?",
    sliders: [
      { id: "share", label: "Where it goes", options: [
        { label: "All to the poor", text: "He gives all the money to poor families" },
        { label: "Half to the poor", text: "He gives half the money to poor families" },
        { label: "He keeps it", text: "He keeps all the money himself" }] },
      { id: "whose", label: "Whose money", options: [
        { label: "Only rich people's", text: "The money belongs only to rich people" },
        { label: "Ordinary savers too", text: "Some of the money belongs to ordinary savers" }] },
      { id: "injury", label: "Anyone hurt?", options: [
        { label: "Nobody hurt", text: "Nobody was hurt" }, { label: "Guard injured", text: "A guard was injured" }] }
    ],
    judges: {
      chitti: v => {
        if (v.injury || v.share === 2) return [W, "The harm is bigger than the good."];
        return (v.share === 0 && v.whose === 0) ? [R, "The poor gain a lot and the rich lose little."] : [U, "Good and harm are mixed."];
      },
      rathore: v => [W, "Stealing is a crime. Tell the police."],
      socrates: v => {
        if (v.share === 2) return [W, "He steals for himself. A bad reason."];
        return (v.share === 0 && !v.injury) ? [R, "If his reason is good, is the act good?"] : [U, "His reason is mixed. So is my answer."];
      },
      sharma: v => (v.share === 0 && v.whose === 0 && !v.injury) ? [U, "Some will cheer, but it is still a crime."] : [W, "A robbery is a robbery. Tell the police."]
    }
  },

  {
    id: 13, level: 3, title: "The medicine doctor",
    scene: "A doctor steals life-saving medicine to treat poor patients who cannot afford it. It saves {saved}. {shortage}. The owner is {loss}. You saw him. The police ask who did it.",
    action: "Stay silent and tell the police nothing",
    question: "Do you stay silent?",
    sliders: [
      { id: "saved", label: "Lives saved", options: [
        { label: "2 patients", text: "2 patients" }, { label: "20 patients", text: "20 patients" }] },
      { id: "shortage", label: "Side effect", options: [
        { label: "No one harmed", text: "No one else is harmed" }, { label: "Another patient suffers", text: "Another hospital runs short and a patient suffers" }] },
      { id: "loss", label: "The owner", options: [
        { label: "Big company", text: "a big company with a small loss" }, { label: "Small pharmacy", text: "a small pharmacy that may shut down" }] }
    ],
    judges: {
      chitti: v => {
        if (v.shortage) return v.saved ? [U, "Many saved, but another patient suffers."] : [W, "Few saved, and someone else suffers."];
        if (v.saved) return [R, "Many lives saved and no one else is harmed."];
        return v.loss ? [U, "Two saved, but a pharmacy may shut."] : [R, "Lives saved, and the company barely loses."];
      },
      rathore: v => [W, "Theft is theft. Tell the police."],
      socrates: v => v.shortage ? [U, "Did he think about the other patient?"] : [R, "He wanted to save lives. A good reason."],
      sharma: v => (v.loss === 0 && !v.shortage) ? [U, "People may sympathise, but it is theft."] : [W, "Harming others to help some? People would not accept it."]
    }
  },

  {
    id: 14, level: 3, title: "The fee hacker",
    scene: "A student secretly hacks the school system and lowers the fees of {students}. {school}. {privacy}. You know it was him. The principal asks who did it.",
    action: "Stay silent and tell the principal nothing",
    question: "Do you stay silent?",
    sliders: [
      { id: "students", label: "Students helped", options: [
        { label: "5 students", text: "5 poor students" }, { label: "100 students", text: "100 poor students" }] },
      { id: "school", label: "The school", options: [
        { label: "Can afford it", text: "The school can easily afford it" }, { label: "School is poor", text: "The school is poor and may cut teachers' pay" }] },
      { id: "privacy", label: "What he touched", options: [
        { label: "Only fees", text: "He changed only the fees" }, { label: "Read private data", text: "He also read private records" }] }
    ],
    judges: {
      chitti: v => {
        const s = (v.students ? 2 : 1) - (v.school ? 2 : 0) - (v.privacy ? 1 : 0);
        if (s >= 2) return [R, "Many helped and no one is really hurt."];
        if (s >= 0) return [U, "Some good, some harm. It is close."];
        return [W, "More harm than good."];
      },
      rathore: v => [W, "Hacking is hacking. Tell the principal."],
      socrates: v => v.privacy ? [U, "Helping the poor is good, but why read private records?"] : [R, "His reason is to help poor students."],
      sharma: v => (v.students === 1 && v.school === 0 && v.privacy === 0) ? [U, "Many families benefit, but it is still hacking."] : [W, "A student breaking into the school? Shame."]
    }
  },

  {
    id: 15, level: 3, title: "A well on government land",
    scene: "A village has no clean water. A man digs a well on government land, giving water to {families}. {land}. {asked}. An officer asks you who did it.",
    action: "Stay silent and tell the officer nothing",
    question: "Do you stay silent?",
    sliders: [
      { id: "families", label: "Families helped", options: [
        { label: "5 families", text: "5 families" }, { label: "100 families", text: "100 families" }] },
      { id: "land", label: "The land", options: [
        { label: "Unused", text: "The land is unused" }, { label: "Needed for a school", text: "The land is needed for a school" }] },
      { id: "asked", label: "Permission", options: [
        { label: "Never asked", text: "He never asked permission" }, { label: "Asked, refused", text: "He asked, and was refused" }] }
    ],
    judges: {
      chitti: v => {
        if (v.families) return v.land ? [U, "Many have water, but the school loses its land."] : [R, "Many have water and no one loses anything."];
        return v.land ? [W, "Few gain and the school loses its land."] : [U, "A few gain, little is lost."];
      },
      rathore: v => [W, "Government land is not for private use."],
      socrates: v => v.asked ? [R, "He tried the right way first. His reason is sound."] : [U, "Why did he not ask first?"],
      sharma: v => {
        if (v.land) return [W, "Taking a school's land? People would be upset."];
        return v.asked ? [R, "He asked, was refused, and villagers thirst. People support him."] : [U, "Villagers are thirsty, but he never asked."];
      }
    }
  }
];

// ---------------- HELPERS (used by game.js) ----------------

// Fill the {holes} in the scene with the text of the chosen options.
function renderScene(story, v) {
  return story.scene.replace(/\{(\w+)\}/g, (_, id) => {
    const slider = story.sliders.find(s => s.id === id);
    return slider.options[v[id]].text;
  });
}

// Ask all four judges. Returns { chitti: {verdict, line}, rathore: {...}, ... }
function getVerdicts(story, v) {
  const out = {};
  for (const key of Object.keys(story.judges)) {
    const [verdict, line] = story.judges[key](v);
    out[key] = { verdict, line };
  }
  return out;
}

// The slider values a story starts with (first option of every slider).
function startValues(story) {
  const v = {};
  story.sliders.forEach(s => { v[s.id] = 0; });
  return v;
}

// A player's choice matches a judge when: Yes + Right, or No + Wrong.
// Unsure never matches.
function judgeMatches(verdict, playerSaysYes) {
  return (verdict === R && playerSaysYes) || (verdict === W && !playerSaysYes);
}
