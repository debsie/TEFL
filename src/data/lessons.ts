export type ActivityType = 'listen' | 'build' | 'challenge' | 'speak';

export type Period = 'Starting' | 'Emerging' | 'Developing' | 'Expanding';

export type LevelNumber = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface SkillSplit {
  listening: number;
  speaking: number;
  reading: number;
  writing: number;
  /** Optional combined listening & speaking label (e.g. '50–55%' or '40%') */
  listeningAndSpeaking?: string;
}

export interface LessonItem {
  id: string;
  type: ActivityType;
  prompt: string;
  text: string;
  hint?: string;
  emoji?: string;
  /** Optional custom word tiles for `build` activities; defaults to splitting `text` */
  tiles?: string[];
  /** Answer choices for `challenge` activities */
  options?: string[];
  /** Correct choice string for `challenge` activities */
  correctOption?: string;
  explanation?: string;
}

export interface LessonModule {
  id: string;
  level: LevelNumber;
  levelLabel: string;
  period: Period;
  method: string;
  ageRange: string;
  cefr: string;
  skillSplit: SkillSplit;
  title: string;
  description: string;
  items: LessonItem[];
}

export interface LevelInfo {
  level: LevelNumber;
  levelLabel: string;
  cefr: string;
  ageRange: string;
  period: Period;
}

export const LEVELS: LevelInfo[] = [
  { level: 0, levelLabel: 'Level 0', cefr: 'Pre-A1', ageRange: 'Ages 4–6', period: 'Starting' },
  { level: 1, levelLabel: 'Level 1', cefr: 'Pre-A1+', ageRange: 'Ages 6–7', period: 'Starting' },
  { level: 2, levelLabel: 'Level 2', cefr: 'A1', ageRange: 'Ages 7–9', period: 'Emerging' },
  { level: 3, levelLabel: 'Level 3', cefr: 'A1+', ageRange: 'Ages 9–11', period: 'Emerging' },
  { level: 4, levelLabel: 'Level 4', cefr: 'A2', ageRange: 'Ages 11–13', period: 'Developing' },
  { level: 5, levelLabel: 'Level 5', cefr: 'A2+', ageRange: 'Ages 13–15', period: 'Developing' },
  { level: 6, levelLabel: 'Level 6', cefr: 'B1', ageRange: 'Ages 15–17', period: 'Developing' },
  { level: 7, levelLabel: 'Level 7', cefr: 'B1+', ageRange: 'Ages 16–18', period: 'Expanding' },
  { level: 8, levelLabel: 'Level 8', cefr: 'B2', ageRange: 'Adults', period: 'Expanding' },
  { level: 9, levelLabel: 'Level 9', cefr: 'C1', ageRange: 'Adults', period: 'Expanding' },
];

export const LESSON_MODULES: LessonModule[] = [
  {
    id: 'lvl0-colors-animals',
    level: 0,
    levelLabel: 'Level 0',
    period: 'Starting',
    method: 'TPR & Phonics',
    ageRange: 'Ages 4–6',
    cefr: 'Pre-A1',
    skillSplit: { listening: 45, speaking: 40, reading: 10, writing: 5 },
    title: 'Hello! Colors & Friendly Animals',
    description: 'Listen, tap, and repeat simple greetings, colors, and animal words with Total Physical Response.',
    items: [
      {
        id: 'l0-1',
        type: 'listen',
        emoji: '🐱',
        prompt: 'Listen and follow each word as it lights up.',
        text: 'Hello! I see a little red cat.',
        hint: 'Wave your hand when you hear "Hello!"',
      },
      {
        id: 'l0-2',
        type: 'build',
        emoji: '🐶',
        prompt: 'Tap the word tiles in order to make the sentence.',
        text: 'The blue dog is happy',
        tiles: ['The', 'blue', 'dog', 'is', 'happy'],
        hint: 'Start with "The" and end with "happy".',
      },
      {
        id: 'l0-3',
        type: 'challenge',
        emoji: '🌞',
        prompt: 'Which color is the bright sun in the sky?',
        text: 'The sun is yellow.',
        options: ['Yellow', 'Purple', 'Black', 'Gray'],
        correctOption: 'Yellow',
        explanation: 'Great job! The sun is yellow.',
      },
      {
        id: 'l0-4',
        type: 'speak',
        emoji: '👋',
        prompt: 'Press Record and say this greeting out loud!',
        text: 'Hello! My name is Sam. I like green frogs.',
        hint: 'Speak slowly and clearly, then play back your voice.',
      },
    ],
  },
  {
    id: 'lvl1-classroom-actions',
    level: 1,
    levelLabel: 'Level 1',
    period: 'Starting',
    method: 'Phonics & Chants',
    ageRange: 'Ages 6–7',
    cefr: 'Pre-A1+',
    skillSplit: { listening: 40, speaking: 35, reading: 15, writing: 10 },
    title: 'My Classroom & Action Verbs',
    description: 'Practice classroom objects, polite requests, and everyday action verbs.',
    items: [
      {
        id: 'l1-1',
        type: 'listen',
        emoji: '🎒',
        prompt: 'Listen carefully and watch each word highlight.',
        text: 'Open your blue book and pick up a pencil.',
        hint: 'Act out opening a book as you listen.',
      },
      {
        id: 'l1-2',
        type: 'build',
        emoji: '✏️',
        prompt: 'Build the polite classroom sentence.',
        text: 'Please sit down at your desk',
        tiles: ['Please', 'sit', 'down', 'at', 'your', 'desk'],
        hint: 'Polite sentences often start with "Please".',
      },
      {
        id: 'l1-3',
        type: 'challenge',
        emoji: '✂️',
        prompt: 'Choose the best word to complete: "I ___ with my scissors."',
        text: 'I cut paper with my scissors.',
        options: ['cut', 'sleep', 'swim', 'drive'],
        correctOption: 'cut',
        explanation: 'We use scissors to cut paper.',
      },
      {
        id: 'l1-4',
        type: 'speak',
        emoji: '📖',
        prompt: 'Record yourself reading this classroom chant.',
        text: 'I have a red pen and a yellow notebook.',
        hint: 'Tap Play to listen to yourself after recording.',
      },
    ],
  },
  {
    id: 'lvl2-daily-routines',
    level: 2,
    levelLabel: 'Level 2',
    period: 'Emerging',
    method: 'Audio-Lingual & Story',
    ageRange: 'Ages 7–9',
    cefr: 'A1',
    skillSplit: { listening: 35, speaking: 30, reading: 20, writing: 15 },
    title: 'Morning Routines & Telling Time',
    description: 'Describe morning habits using simple present tense and time expressions.',
    items: [
      {
        id: 'l2-1',
        type: 'listen',
        emoji: '⏰',
        prompt: 'Listen to Maya describe her morning.',
        text: 'Every morning I wake up at seven o clock and brush my teeth.',
        hint: 'Notice how "wake up" and "brush" describe a daily habit.',
      },
      {
        id: 'l2-2',
        type: 'build',
        emoji: '🥣',
        prompt: 'Arrange the tiles to describe breakfast.',
        text: 'She eats warm toast before school',
        tiles: ['She', 'eats', 'warm', 'toast', 'before', 'school'],
        hint: 'Remember the -s on "eats" for "She".',
      },
      {
        id: 'l2-3',
        type: 'challenge',
        emoji: '🚌',
        prompt: 'Pick the correct verb: "Tom ___ the bus to school at eight."',
        text: 'Tom takes the bus to school at eight.',
        options: ['takes', 'take', 'taking', 'took'],
        correctOption: 'takes',
        explanation: 'With "Tom" (he), the simple present verb ends in -s: "takes".',
      },
      {
        id: 'l2-4',
        type: 'speak',
        emoji: '🌤️',
        prompt: 'Say your own morning routine aloud.',
        text: 'I wake up early, eat breakfast, and walk to school.',
        hint: 'Try matching a steady, natural rhythm.',
      },
    ],
  },
  {
    id: 'lvl3-neighborhood-places',
    level: 3,
    levelLabel: 'Level 3',
    period: 'Emerging',
    method: 'Communicative (CLT)',
    ageRange: 'Ages 9–11',
    cefr: 'A1+',
    skillSplit: { listening: 30, speaking: 30, reading: 25, writing: 15 },
    title: 'Around Town & Giving Directions',
    description: 'Ask for and give clear directions around a neighborhood using prepositions of place.',
    items: [
      {
        id: 'l3-1',
        type: 'listen',
        emoji: '🗺️',
        prompt: 'Listen to the directions to the library.',
        text: 'Go straight ahead for two blocks, then turn left at the bakery.',
        hint: 'Pay attention to "straight ahead" and "turn left".',
      },
      {
        id: 'l3-2',
        type: 'build',
        emoji: '🏥',
        prompt: 'Put the words in order to explain where the park is.',
        text: 'The green park is across from the museum',
        tiles: ['The', 'green', 'park', 'is', 'across', 'from', 'the', 'museum'],
        hint: '"Across from" means on the opposite side of the street.',
      },
      {
        id: 'l3-3',
        type: 'challenge',
        emoji: '📚',
        prompt: 'Which preposition fits best? "The bookstore is ___ the cafe and the bank."',
        text: 'The bookstore is between the cafe and the bank.',
        options: ['between', 'under', 'inside', 'above'],
        correctOption: 'between',
        explanation: 'We use "between" when something is in the middle of two places.',
      },
      {
        id: 'l3-4',
        type: 'speak',
        emoji: '🧭',
        prompt: 'Record yourself giving polite directions.',
        text: 'Excuse me, the train station is right next to the post office.',
        hint: 'Use a friendly, helpful tone.',
      },
    ],
  },
  {
    id: 'lvl4-travel-stories',
    level: 4,
    levelLabel: 'Level 4',
    period: 'Developing',
    method: 'Task-Based (TBLT)',
    ageRange: 'Ages 11–13',
    cefr: 'A2',
    skillSplit: { listening: 25, speaking: 25, reading: 25, writing: 25 },
    title: 'Weekend Adventures & Past Tense',
    description: 'Share past weekend experiences using regular and irregular past simple verbs.',
    items: [
      {
        id: 'l4-1',
        type: 'listen',
        emoji: '⛺',
        prompt: 'Listen to the short travel story.',
        text: 'Last Saturday we hiked up the misty hill and saw an eagle.',
        hint: 'Notice the regular past "-ed" in "hiked" and irregular "saw".',
      },
      {
        id: 'l4-2',
        type: 'build',
        emoji: '📸',
        prompt: 'Reconstruct the past tense sentence.',
        text: 'We took many photos near the waterfall',
        tiles: ['We', 'took', 'many', 'photos', 'near', 'the', 'waterfall'],
        hint: '"Took" is the past tense of "take".',
      },
      {
        id: 'l4-3',
        type: 'challenge',
        emoji: '🚂',
        prompt: 'Choose the correct past form: "They ___ their tickets online yesterday."',
        text: 'They bought their tickets online yesterday.',
        options: ['bought', 'buyed', 'buys', 'buying'],
        correctOption: 'bought',
        explanation: '"Buy" is an irregular verb; its past simple form is "bought".',
      },
      {
        id: 'l4-4',
        type: 'speak',
        emoji: '🎤',
        prompt: 'Record this summary of a great weekend.',
        text: 'I visited my cousins on Sunday, and we cooked dinner together.',
        hint: 'Pronounce the "-ed" endings clearly.',
      },
    ],
  },
  {
    id: 'lvl5-science-ecosystems',
    level: 5,
    levelLabel: 'Level 5',
    period: 'Developing',
    method: 'CLIL (Content & Language)',
    ageRange: 'Ages 13–15',
    cefr: 'A2+',
    skillSplit: { listening: 25, speaking: 25, reading: 30, writing: 20 },
    title: 'Urban Gardens & Sustainability',
    description: 'Explore environmental topics using cause-and-effect connectors and modal verbs.',
    items: [
      {
        id: 'l5-1',
        type: 'listen',
        emoji: '🌱',
        prompt: 'Listen to how rooftop gardens help cities.',
        text: 'Community gardens cool down city blocks because plants absorb heat and rainwater.',
        hint: 'Listen for the cause-and-effect connector "because".',
      },
      {
        id: 'l5-2',
        type: 'build',
        emoji: '♻️',
        prompt: 'Build a recommendation using a modal verb.',
        text: 'Schools should compost food waste to enrich soil',
        tiles: ['Schools', 'should', 'compost', 'food', 'waste', 'to', 'enrich', 'soil'],
        hint: 'Subject + "should" + base verb.',
      },
      {
        id: 'l5-3',
        type: 'challenge',
        emoji: '🐝',
        prompt: 'Select the best connector: "Bees pollinate crops; ___, protecting habitats is essential."',
        text: 'Bees pollinate crops; therefore, protecting habitats is essential.',
        options: ['therefore', 'although', 'unless', 'meanwhile'],
        correctOption: 'therefore',
        explanation: '"Therefore" introduces a logical result or conclusion.',
      },
      {
        id: 'l5-4',
        type: 'speak',
        emoji: '🌍',
        prompt: 'Record this sustainability statement with clear emphasis.',
        text: 'If neighborhoods plant native trees, local biodiversity will recover faster.',
        hint: 'Pause briefly at the comma after "trees".',
      },
    ],
  },
  {
    id: 'lvl-6-m1',
    level: 6,
    levelLabel: 'Level 6',
    period: 'Developing',
    method: 'Presentation, Practice, Production (PPP)',
    ageRange: '10–12',
    cefr: 'A2',
    skillSplit: {
      listening: 27,
      speaking: 26,
      reading: 37,
      writing: 10,
      listeningAndSpeaking: '50–55%',
    },
    title: 'Situational Grammar & Polite Creation',
    description:
      'Combine past continuous and past simple to narrate unfolding events, and frame polite requests in everyday situations.',
    items: [
      {
        id: 'l6-1',
        type: 'listen',
        emoji: '🌧️',
        prompt: 'Listen to how an ongoing past action is interrupted by a sudden event.',
        text: 'While we were sketching posters for the science fair, the lights suddenly went out.',
        hint: 'Notice "were sketching" (past continuous) paired with "went out" (past simple).',
      },
      {
        id: 'l6-2',
        type: 'build',
        emoji: '🙋',
        prompt: 'Arrange the word tiles to form a polite classroom request.',
        text: 'Would you mind lending me your ruler for a moment',
        tiles: ['Would', 'you', 'mind', 'lending', 'me', 'your', 'ruler', 'for', 'a', 'moment'],
        hint: 'After "Would you mind", use the -ing form of the verb.',
      },
      {
        id: 'l6-3',
        type: 'challenge',
        emoji: '⚡',
        prompt: 'Choose the best verb pair: "Maya ___ her story when her friend ___ the door."',
        text: 'Maya was writing her story when her friend opened the door.',
        options: [
          'was writing / opened',
          'wrote / was opening',
          'writes / opened',
          'were writing / opens',
        ],
        correctOption: 'was writing / opened',
        explanation:
          'Use past continuous ("was writing") for the background action and past simple ("opened") for the shorter interrupting action.',
      },
      {
        id: 'l6-4',
        type: 'speak',
        emoji: '🎙️',
        prompt: 'Record yourself describing a situation and making a polite request.',
        text: 'I was finishing my project when the tablet froze. Could you please help me save my file?',
        hint: 'Use a warm, rising intonation at the end of the polite request.',
      },
    ],
  },
  {
    id: 'lvl7-workplace-negotiation',
    level: 7,
    levelLabel: 'Level 7',
    period: 'Expanding',
    method: 'Lexical & Discourse',
    ageRange: 'Ages 16–18',
    cefr: 'B1+',
    skillSplit: { listening: 25, speaking: 30, reading: 25, writing: 20 },
    title: 'Project Proposals & Diplomatic Language',
    description: 'Practice hedging, polite disagreement, and structured argumentation in team discussions.',
    items: [
      {
        id: 'l7-1',
        type: 'listen',
        emoji: '💼',
        prompt: 'Listen to how a speaker softens a counterproposal.',
        text: 'While I appreciate the ambitious timeline, extending testing by three days would reduce launch risk.',
        hint: 'Notice how "While I appreciate..." acknowledges the other view first.',
      },
      {
        id: 'l7-2',
        type: 'build',
        emoji: '📊',
        prompt: 'Assemble the diplomatic recommendation.',
        text: 'Could we prioritize accessibility before adding extra features',
        tiles: ['Could', 'we', 'prioritize', 'accessibility', 'before', 'adding', 'extra', 'features'],
        hint: 'Questions starting with "Could we..." sound collaborative.',
      },
      {
        id: 'l7-3',
        type: 'challenge',
        emoji: '🤝',
        prompt: 'Which phrase best hedges a prediction in a formal meeting?',
        text: 'The pilot study suggests that engagement may improve.',
        options: [
          'suggests that engagement may improve',
          'proves engagement will definitely skyrocket',
          'forces everyone to agree immediately',
          'guesses maybe it sort of works',
        ],
        correctOption: 'suggests that engagement may improve',
        explanation: '"Suggests" and "may" provide measured, evidence-based hedging.',
      },
      {
        id: 'l7-4',
        type: 'speak',
        emoji: '🎙️',
        prompt: 'Deliver this proposal with calm, confident pacing.',
        text: 'From a budget perspective, phasing the rollout seems like the most sustainable option.',
        hint: 'Stress "phasing" and "sustainable" to highlight the key idea.',
      },
    ],
  },
  {
    id: 'lvl-8-m1',
    level: 8,
    levelLabel: 'Level 8',
    period: 'Expanding',
    method: 'Engage, Study, Activate (ESA)',
    ageRange: '12–14',
    cefr: 'B1',
    skillSplit: {
      listening: 20,
      speaking: 20,
      reading: 40,
      writing: 20,
      listeningAndSpeaking: '40%',
    },
    title: 'Facts, Grammar & Dialectical Debate',
    description:
      'Evaluate evidence-based claims, weigh opposing viewpoints with concessive grammar, and build balanced arguments.',
    items: [
      {
        id: 'l8-1',
        type: 'listen',
        emoji: '⚖️',
        prompt: 'Listen to how the speaker balances two competing viewpoints using factual evidence.',
        text: 'Although digital textbooks reduce paper waste, studies show that many students retain complex facts better in print.',
        hint: 'Notice how "Although..." introduces a valid counterpoint before the main claim.',
      },
      {
        id: 'l8-2',
        type: 'build',
        emoji: '🧩',
        prompt: 'Assemble the dialectical sentence comparing thesis and antithesis.',
        text: 'Even though automation saves time schools must still teach critical thinking',
        tiles: [
          'Even',
          'though',
          'automation',
          'saves',
          'time',
          'schools',
          'must',
          'still',
          'teach',
          'critical',
          'thinking',
        ],
        hint: 'Start with the concessive clause "Even though automation saves time".',
      },
      {
        id: 'l8-3',
        type: 'challenge',
        emoji: '🔍',
        prompt: 'Which connector correctly introduces a contrasting piece of evidence in a debate?',
        text: 'Renewable energy costs have fallen sharply; nevertheless, grid storage remains a major challenge.',
        options: ['nevertheless', 'for example', 'because of', 'as a result'],
        correctOption: 'nevertheless',
        explanation:
          '"Nevertheless" signals a contrast or tension between two factual statements in a dialectical argument.',
      },
      {
        id: 'l8-4',
        type: 'speak',
        emoji: '🗣️',
        prompt: 'Deliver this balanced debate statement with clear pauses between ideas.',
        text: 'On one hand, homework reinforces classroom grammar; on the other hand, excessive assignments limit rest and creativity.',
        hint: 'Emphasize "On one hand" and "on the other hand" to signpost the contrast.',
      },
    ],
  },
  {
    id: 'lvl-9-m1',
    level: 9,
    levelLabel: 'Level 9',
    period: 'Expanding',
    method: 'Engage, Study, Activate (ESA)',
    ageRange: '13–15',
    cefr: 'B1–B2',
    skillSplit: {
      listening: 20,
      speaking: 20,
      reading: 40,
      writing: 20,
      listeningAndSpeaking: '40%',
    },
    title: 'Migration & Dialectical Analysis',
    description:
      'Analyze push-and-pull factors of human migration, synthesize multiple perspectives, and articulate nuanced conclusions.',
    items: [
      {
        id: 'l9-1',
        type: 'listen',
        emoji: '🌐',
        prompt: 'Listen to this dialectical analysis of economic and cultural migration.',
        text: 'Whereas rural-to-urban migration often expands economic opportunity, it can simultaneously strain housing and weaken traditional community ties.',
        hint: 'Pay attention to "Whereas..." and "simultaneously" to frame two coexisting outcomes.',
      },
      {
        id: 'l9-2',
        type: 'build',
        emoji: '🧭',
        prompt: 'Build a synthesis statement examining migration policy and integration.',
        text: 'Despite initial language barriers inclusive schools help newcomer families thrive',
        tiles: [
          'Despite',
          'initial',
          'language',
          'barriers',
          'inclusive',
          'schools',
          'help',
          'newcomer',
          'families',
          'thrive',
        ],
        hint: '"Despite" is followed by a noun phrase ("initial language barriers").',
      },
      {
        id: 'l9-3',
        type: 'challenge',
        emoji: '📊',
        prompt: 'Which sentence best synthesizes competing perspectives on global migration?',
        text: 'While rapid migration can challenge local infrastructure, coordinated investment turns demographic growth into long-term innovation.',
        options: [
          'While rapid migration can challenge local infrastructure, coordinated investment turns demographic growth into long-term innovation.',
          'Migration only ever causes problems and never helps any community.',
          'People move from place to place because they feel like traveling.',
          'Infrastructure always stays the same no matter how many residents arrive.',
        ],
        correctOption:
          'While rapid migration can challenge local infrastructure, coordinated investment turns demographic growth into long-term innovation.',
        explanation:
          'Dialectical synthesis acknowledges real tension ("challenge local infrastructure") while showing how a constructive response resolves it.',
      },
      {
        id: 'l9-4',
        type: 'speak',
        emoji: '🎤',
        prompt: 'Record this analytical synthesis with measured, persuasive delivery.',
        text: 'Understanding migration requires looking beyond headlines to examine how climate shifts, economic need, and cultural exchange reshape modern societies.',
        hint: 'Pause slightly after "headlines" and articulate each factor clearly.',
      },
    ],
  },
];
