import { SITE_CONFIG } from '../config/siteConfig';
import type { LmsCourse, LmsState } from '../types/lms';
import { createSeedPasswordHash } from '../utils/lmsCrypto';

export const LMS_STORAGE_KEY = 'ds-lms-state-v1';
export const LMS_SESSION_KEY = 'ds-lms-session-v1';

export const DEMO_CREDENTIALS = {
  student: {
    email: 'ananya@divyashakti.demo',
    password: 'Student@123',
  },
  admin: {
    email: 'admin@divyashakti.demo',
    password: 'Admin@123',
  },
  super_admin: {
    email: 'superadmin@divyashakti.demo',
    password: 'SuperAdmin@123',
  },
} as const;

export const SEED_COURSES: LmsCourse[] = [
  {
    id: 'course-angel-reiki',
    slug: 'angel-reiki-self-paced',
    number: '01',
    title: 'Angel Reiki Foundations (Self-Paced)',
    subtitle: 'Foundational angelic energy awareness, invocations, and daily spiritual practice.',
    category: 'Angelic Modalities',
    modality: 'Angel Reiki',
    level: 'Beginner Friendly',
    durationLabel: '3 Modules · 9 Lessons · 2h 15m',
    price: 0,
    compareAtPrice: 1499,
    isPublished: true,
    instructorName: 'Acharya Kavita Menon',
    image: SITE_CONFIG.assets.heroMainArt,
    imageAlt: 'Three classical angels illuminated in warm golden light representing Angel Reiki self-paced study',
    description:
      'A structured self-paced study track introducing core Angel Reiki principles, foundational prayers, sacred space preparation, invocations, and contemplative self-practice techniques.',
    certificateTitle: 'Certificate in Angel Reiki Foundations',
    passingScore: 70,
    createdAt: '2026-08-12T09:00:00.000Z',
    updatedAt: '2026-12-01T10:30:00.000Z',
    modules: [
      {
        id: 'mod-ar-1',
        title: 'Module 1: Foundations of Angelic Energy',
        description: 'Understand the lineage, ethical framework, and core energetic principles of Angel Reiki.',
        lessons: [
          {
            id: 'les-ar-1-1',
            title: 'Welcome & Preparing Your Sacred Space',
            type: 'video',
            durationMinutes: 12,
            summary: 'How to prepare a calm, grounded, distraction-free environment before beginning angelic study.',
            keyPoints: [
              'Choosing a clean, quiet corner for daily study and contemplation',
              'Using breathwork and posture to centre awareness',
              'Setting respectful, gratitude-based intentions before practice',
            ],
            content:
              'Angel Reiki study begins with presence and clarity. Before listening to invocations or practicing reflective exercises, take three slow diaphragmatic breaths, unclench your jaw, and establish a simple intention: "I invite clarity, wisdom, and highest wellbeing into this study session." A small candle or warm lamp may be used as a symbolic anchor of focus, though sincere inner stillness matters far more than physical accessories.',
            reflectionPrompt: 'What time of day feels most peaceful and sustainable for your daily 15-minute study practice?',
          },
          {
            id: 'les-ar-1-2',
            title: 'Core Principles & Ethical Lineage',
            type: 'reading',
            durationMinutes: 18,
            summary: 'Explore the five guiding principles of mindful angelic energy work and responsible self-practice.',
            keyPoints: [
              'Free will is always honoured in angelic traditions',
              'Humility, non-harm, and gratitude anchor every session',
              'Spiritual learning complements rather than replaces professional care',
            ],
            content:
              'In traditional spiritual education, Angel Reiki is approached as a disciplined contemplative practice rather than a shortcut. Learners honour three foundational commitments: respect for free will, compassionate clarity, and grounded daily conduct. When you journal or pray, frame your intentions around personal growth, peace, and discernment rather than attempting to control external outcomes or other individuals.',
            reflectionPrompt: 'Which of the three commitments (free will, humility, or grounded conduct) resonates most deeply with you today?',
          },
          {
            id: 'les-ar-1-3',
            title: 'Grounding & Energetic Protection Ritual',
            type: 'practice',
            durationMinutes: 14,
            summary: 'A step-by-step guided grounding exercise to practice before and after every session.',
            keyPoints: [
              'Rooting attention through the soles of the feet',
              'Visualising warm golden-white light encircling your space',
              'Closing practice cleanly with gratitude and physical movement',
            ],
            content:
              'Sit upright with both feet flat on the floor. Close your eyes and observe five natural breaths. Imagine warm golden light flowing gently down through the crown of your head, relaxing the shoulders, chest, and spine, and anchoring safely into the earth beneath your feet. Rest in quiet gratitude for two minutes. To close, open your eyes slowly, stretch your fingers, and drink a glass of water.',
            reflectionPrompt: 'Notice the physical difference in your shoulders and breathing before and after grounding.',
          },
        ],
      },
      {
        id: 'mod-ar-2',
        title: 'Module 2: Prayers, Invocations & Intention Setting',
        description: 'Learn how to craft sincere, structured invocations and maintain a personal prayer journal.',
        lessons: [
          {
            id: 'les-ar-2-1',
            title: 'Anatomy of a Clear Angelic Invocation',
            type: 'video',
            durationMinutes: 16,
            summary: 'The four-part structure behind traditional angelic prayers: Gratitude, Alignment, Request, Release.',
            keyPoints: [
              'Begin with gratitude to shift awareness out of scarcity',
              'Speak requests in calm, present, constructive language',
              'Close with surrender and trust ("for the highest good of all")',
            ],
            content:
              'An effective invocation does not rely on ornate vocabulary; it relies on emotional honesty and clarity of intent. Divide your prayer into four concise lines: (1) Acknowledge divine light with gratitude, (2) Align your heart with peace and wisdom, (3) Express your sincere area of need or reflection, and (4) Release attachment to rigid timing by closing with gratitude.',
            reflectionPrompt: 'Draft a four-line invocation in your lesson notes for one area of life where you seek calm clarity.',
          },
          {
            id: 'les-ar-2-2',
            title: 'Working With Intention Statements',
            type: 'reading',
            durationMinutes: 15,
            summary: 'Transform vague wishes into empowering, reflective intention statements.',
            keyPoints: [
              'Replace fear-based phrasing with growth-focused affirmations',
              'Pair spiritual intention with one small, grounded daily action',
              'Review written intentions weekly to observe subtle shifts',
            ],
            content:
              'Compare "I do not want to feel anxious anymore" with "I welcome steady calm, clear judgement, and gentle breath into my workday." Positive, values-aligned framing directs your subconscious focus toward what you are cultivating. Always pair your morning statement with one practical action, such as organising your desk, finishing a delayed call, or taking a quiet walk.',
          },
          {
            id: 'les-ar-2-3',
            title: 'Guided Breath & Golden Light Meditation',
            type: 'audio',
            durationMinutes: 20,
            summary: 'A calm audio-guided contemplation for emotional balance and heart-centred awareness.',
            keyPoints: [
              '4-4-6 gentle rhythmic breathing cadence',
              'Heart-centre warmth visualisation',
              'Silent stillness window for intuitive reflection',
            ],
            content:
              'Find a quiet seat. Inhale gently for 4 counts, pause softly for 4 counts, and exhale smoothly for 6 counts. Repeat seven rounds. On each exhale, soften any tension behind the eyes or across the chest. Rest your hand over your heart and silently repeat: "Peace fills this moment. Clarity guides my next step." Remain still for 5 minutes and record any calm insights in your study notes.',
          },
        ],
      },
      {
        id: 'mod-ar-3',
        title: 'Module 3: Integrating Daily Self-Practice',
        description: 'Build a sustainable 21-day self-practice rhythm and prepare for certification.',
        lessons: [
          {
            id: 'les-ar-3-1',
            title: 'Hand Positions for Quiet Self-Reflection',
            type: 'video',
            durationMinutes: 15,
            summary: 'Traditional restful hand placements over crown, brow, throat, heart, solar plexus, and navel.',
            keyPoints: [
              'Hold each restful position for 2 to 3 gentle breaths or minutes',
              'Maintain soft, relaxed palms without pressing',
              'End by placing both palms over the heart in gratitude',
            ],
            content:
              'Self-practice hand positions act as somatic anchors for attention. Beginning gently over the eyes or forehead, then moving down to the throat, heart, solar plexus, and lower abdomen, linger wherever your breathing feels tight or hurried. Let your palms rest warmly and simply observe sensations without forcing any dramatic experience.',
          },
          {
            id: 'les-ar-3-2',
            title: 'Maintaining a 21-Day Reflection Journal',
            type: 'reading',
            durationMinutes: 12,
            summary: 'A simple three-line daily journaling template to track consistency and emotional steadiness.',
            keyPoints: [
              'Line 1: One gratitude from the past 24 hours',
              'Line 2: One intention for today',
              'Line 3: One insight noticed after practice',
            ],
            content:
              'Consistency outperforms intensity in occult and contemplative studies. Spend no more than five minutes each night recording three concise bullets: a gratitude, an honest observation of your mood before/after practice, and one aligned step for tomorrow. Over 21 days, these entries reveal clear patterns in resilience, focus, and inner calm.',
          },
          {
            id: 'les-ar-3-3',
            title: 'Course Review & Certification Readiness',
            type: 'practice',
            durationMinutes: 10,
            summary: 'Recap core concepts and proceed to the mastery quiz to earn your official certificate.',
            keyPoints: [
              'Review grounding, ethical principles, and the four-part invocation structure',
              'Complete all 9 lessons to unlock final certification eligibility',
              'Score 70% or higher on the Angel Reiki Foundations mastery quiz',
            ],
            content:
              'Congratulations on reaching the final lesson of Angel Reiki Foundations! Take a moment to review your bookmarked lessons and personal notes. When you feel ready, open the Mastery Quiz tab inside the course player to complete your 5-question assessment and receive your verifiable DivyaShakti Certificate of Completion.',
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'q-ar-1',
        prompt: 'What is the core purpose of grounding before and after angelic self-practice?',
        options: [
          'To impress others during group sessions',
          'To stay emotionally centred, calm, and physically present',
          'To avoid needing any written intentions',
          'To replace sleep and nutrition',
        ],
        correctIndex: 1,
        explanation: 'Grounding anchors your awareness safely in the present moment before and after contemplative work.',
      },
      {
        id: 'q-ar-2',
        prompt: 'Which sequence represents the four-part angelic invocation structure?',
        options: [
          'Demand, Repeat, Wait, Judge',
          'Gratitude, Alignment, Request, Release',
          'Silence, Fasting, Chanting, Recording',
          'Doubt, Question, Delay, Forget',
        ],
        correctIndex: 1,
        explanation: 'Traditional structured invocations open with gratitude, align intention, state the request calmly, and release attachment.',
      },
      {
        id: 'q-ar-3',
        prompt: 'Which ethical commitment is central to Angel Reiki study?',
        options: [
          'Attempting to override another person’s choices',
          'Honouring free will, humility, and grounded daily conduct',
          'Promising guaranteed medical outcomes',
          'Keeping all reflections secret from yourself',
        ],
        correctIndex: 1,
        explanation: 'Angel Reiki ethics always respect free will, humility, and responsible spiritual education.',
      },
      {
        id: 'q-ar-4',
        prompt: 'Which breathing cadence is taught in the Golden Light Meditation?',
        options: [
          'Hold breath for 30 seconds repeatedly',
          'Inhale 4, pause softly 4, exhale 6',
          'Fast shallow breathing for 10 minutes',
          'Exhale only through pursed lips once',
        ],
        correctIndex: 1,
        explanation: 'A gentle 4-4-6 rhythm settles the nervous system and prepares the mind for reflective practice.',
      },
      {
        id: 'q-ar-5',
        prompt: 'How long is the recommended reflection journaling cycle for building steady habit?',
        options: ['2 days', '21 days', '1 hour only', 'Once per year'],
        correctIndex: 1,
        explanation: 'A 21-day gentle three-line journal builds sustainable awareness and clarity.',
      },
    ],
    resources: [
      {
        id: 'res-ar-1',
        title: 'Angel Reiki 21-Day Practice Checklist',
        type: 'checklist',
        description: 'Printable daily tracker for grounding, invocations, and reflection notes.',
        content:
          'DIVYASHAKTI OCCULT SCIENCES\nANGEL REIKI FOUNDATIONS - 21-DAY PRACTICE CHECKLIST\n\nDaily Rhythm (15 Minutes):\n[ ] 1. Prepare a calm, uncluttered space\n[ ] 2. Complete 5 slow grounding breaths\n[ ] 3. Recite your four-part invocation (Gratitude -> Alignment -> Request -> Release)\n[ ] 4. Rest palms gently over Heart, Brow & Solar Plexus\n[ ] 5. Write 3 lines in your reflection journal\n[ ] 6. Close with gratitude and drink water\n\nDays 1-7:  [ ] [ ] [ ] [ ] [ ] [ ] [ ]\nDays 8-14: [ ] [ ] [ ] [ ] [ ] [ ] [ ]\nDays 15-21:[ ] [ ] [ ] [ ] [ ] [ ] [ ]\n',
      },
      {
        id: 'res-ar-2',
        title: 'Four-Part Invocation Template',
        type: 'guide',
        description: 'A quick reference worksheet for crafting clear personal prayers.',
        content:
          'DIVYASHAKTI OCCULT SCIENCES\nFOUR-PART INVOCATION WORKSHEET\n\n1. GRATITUDE: "I offer sincere gratitude for the calm guidance and blessings present in my life."\n2. ALIGNMENT: "I align my thoughts and actions with peace, clarity, and highest wisdom."\n3. REQUEST:   "Please illuminate my path regarding __________________ with discernment and courage."\n4. RELEASE:   "I trust in divine timing for the highest good of all concerned. Thank you."\n',
      },
    ],
  },
  {
    id: 'course-archangels',
    slug: 'archangel-studies-self-paced',
    number: '02',
    title: 'Understanding the 15 Archangels (Self-Paced)',
    subtitle: 'Traditional attributes, symbolism, colour rays, and reflective prompts for the 15 Archangels.',
    category: 'Angelic Modalities',
    modality: 'Angelic Studies',
    level: 'All Levels',
    durationLabel: '3 Modules · 6 Lessons · 2h 00m',
    price: 999,
    compareAtPrice: 2499,
    isPublished: true,
    instructorName: 'Acharya Rohan Kulkarni',
    image: SITE_CONFIG.assets.archangelMichaelArt,
    imageAlt: 'Classical artwork of Archangel Michael representing the self-paced Archangel study course',
    description:
      'An independent study course exploring the traditional attributes, symbolism, elemental associations, and reflective invocations associated with the 15 Archangels.',
    certificateTitle: 'Certificate in Archangel Studies',
    passingScore: 70,
    createdAt: '2026-09-01T08:00:00.000Z',
    updatedAt: '2026-12-03T11:00:00.000Z',
    modules: [
      {
        id: 'mod-aa-1',
        title: 'Module 1: The Pillars of Protection & Healing',
        description: 'Meet Archangels Michael, Raphael, Gabriel, and Uriel.',
        lessons: [
          {
            id: 'les-aa-1-1',
            title: 'Archangel Michael: Courage & Protection',
            type: 'video',
            durationMinutes: 20,
            summary: 'Traditional symbolism of cobalt blue light, discernment, and releasing unhealthy worry.',
            keyPoints: [
              'Symbolic theme: Courage, clarity, and ethical boundaries',
              'Associated colour ray: Deep royal blue / cobalt',
              'Reflection practice: Releasing draining thoughts before sleep',
            ],
            content:
              'Archangel Michael is revered across contemplative traditions as an emblem of unwavering courage and clear boundaries. Studying Michael invites learners to examine where fear or indecision steals mental energy, and to choose calm, honest action instead.',
            reflectionPrompt: 'Where in your daily routine do you need a kinder, firmer boundary?',
          },
          {
            id: 'les-aa-1-2',
            title: 'Archangel Raphael: Harmony & Restoration',
            type: 'reading',
            durationMinutes: 18,
            summary: 'Explore emerald green symbolism, restorative rest, and safe journeys.',
            keyPoints: [
              'Symbolic theme: Wholeness, restoration, and peaceful travel',
              'Associated colour ray: Emerald green',
              'Always complements qualified medical and wellness care',
            ],
            content:
              'Traditionally linked with emerald green light, Raphael symbolises balance across body, mind, and daily habits. In self-study, learners reflect on sleep quality, mindful nourishment, compassionate speech, and emotional ease.',
          },
        ],
      },
      {
        id: 'mod-aa-2',
        title: 'Module 2: Wisdom, Communication & Grace',
        description: 'Study Gabriel, Uriel, Jophiel, Chamuel, and Zadkiel.',
        lessons: [
          {
            id: 'les-aa-2-1',
            title: 'Gabriel & Uriel: Expression and Illumination',
            type: 'video',
            durationMinutes: 22,
            summary: 'Channel clarity into writing, creative work, teaching, and wise problem-solving.',
            keyPoints: [
              'Gabriel supports honest expression and creative courage',
              'Uriel represents practical insight and calm problem-solving',
              'Pause before key conversations to centre intention',
            ],
            content:
              'When preparing for an important conversation, presentation, or creative project, Gabriel symbolises authentic voice while Uriel represents illuminating clarity. Pair them in your journal by writing the single clearest truth you wish to communicate.',
          },
          {
            id: 'les-aa-2-2',
            title: 'Jophiel, Chamuel & Zadkiel: Beauty, Peace & Forgiveness',
            type: 'reading',
            durationMinutes: 20,
            summary: 'Cultivate uplifting surroundings, inner harmony, and compassionate release.',
            keyPoints: [
              'Jophiel: Beautifying thoughts and workspace',
              'Chamuel: Finding lost peace and quiet gratitude',
              'Zadkiel: Releasing resentment through violet-flame reflection',
            ],
            content:
              'Decluttering a single shelf, forgiving a minor misunderstanding, and pausing to appreciate small kindnesses are grounded ways learners embody the archetypes of Jophiel, Chamuel, and Zadkiel.',
          },
        ],
      },
      {
        id: 'mod-aa-3',
        title: 'Module 3: Completing the 15 Archangel Mandala',
        description: 'Integrate Ariel, Azrael, Haniel, Jeremiel, Metatron, Raguel, Raziel, and Sandalphon.',
        lessons: [
          {
            id: 'les-aa-3-1',
            title: 'Nature, Cycles & Sacred Geometry',
            type: 'practice',
            durationMinutes: 22,
            summary: 'Explore Ariel (nature), Haniel (lunar calm), Metatron (sacred order), and Sandalphon (music).',
            keyPoints: [
              'Honouring seasons and natural rhythms with Ariel & Haniel',
              'Organising study habits with Metatron’s geometric clarity',
              'Using gentle sound and gratitude with Sandalphon',
            ],
            content:
              'The remaining Archangels round out a holistic mandala of daily life: caring for nature (Ariel), transitions and compassion (Azrael), lunar intuition (Haniel), life review (Jeremiel), sacred focus (Metatron), harmonious relationships (Raguel), esoteric study (Raziel), and prayer through music (Sandalphon).',
          },
          {
            id: 'les-aa-3-2',
            title: 'Synthesising Your Personal Study Guide',
            type: 'reading',
            durationMinutes: 18,
            summary: 'Create a quick reference sheet matching each Archangel to your personal study themes.',
            keyPoints: [
              'Select 3 Archangels to focus on this month',
              'Assign one weekly journaling prompt to each',
              'Proceed to the Mastery Quiz to unlock your certificate',
            ],
            content:
              'Rather than trying to reflect on all 15 every single day, select a focused trio for each month. Review your notes calmly and attempt the course quiz whenever you feel confident.',
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'q-aa-1',
        prompt: 'Which colour ray is traditionally associated with Archangel Michael?',
        options: ['Cobalt blue', 'Silver grey', 'Bright orange', 'Slate brown'],
        correctIndex: 0,
        explanation: 'Archangel Michael is traditionally associated with deep royal or cobalt blue symbolism.',
      },
      {
        id: 'q-aa-2',
        prompt: 'Archangel Raphael is symbolically linked with which theme?',
        options: ['Financial auditing', 'Harmony, restoration, and safe travel', 'Architectural drafting', 'Weather forecasting'],
        correctIndex: 1,
        explanation: 'Raphael is revered as a symbol of wholeness, restoration, and gentle journeys.',
      },
      {
        id: 'q-aa-3',
        prompt: 'Which Archangel represents clear problem-solving and illuminating insight?',
        options: ['Uriel', 'Sandalphon', 'Raguel', 'Ariel'],
        correctIndex: 0,
        explanation: 'Uriel symbolises practical wisdom and illuminated perspective.',
      },
      {
        id: 'q-aa-4',
        prompt: 'Which Archangel is associated with forgiveness and releasing resentment?',
        options: ['Zadkiel', 'Michael', 'Haniel', 'Metatron'],
        correctIndex: 0,
        explanation: 'Zadkiel is linked with mercy, compassion, and violet-flame reflection.',
      },
      {
        id: 'q-aa-5',
        prompt: 'What is the recommended way to work with the 15 Archangels each month?',
        options: [
          'Memorise every name in one hour without notes',
          'Focus mindfully on 3 chosen themes per month',
          'Avoid journaling altogether',
          'Only study once every decade',
        ],
        correctIndex: 1,
        explanation: 'Working gently with three Archangel themes per month fosters genuine integration.',
      },
    ],
    resources: [
      {
        id: 'res-aa-1',
        title: '15 Archangels Quick Reference Table',
        type: 'guide',
        description: 'Summary of traditional attributes, themes, and study prompts for all 15 Archangels.',
        content:
          'DIVYASHAKTI OCCULT SCIENCES\n15 ARCHANGELS QUICK REFERENCE\n\n- Michael: Courage & Boundaries (Cobalt Blue)\n- Raphael: Harmony & Restoration (Emerald Green)\n- Gabriel: Clear Expression & Creativity (Copper/White)\n- Uriel: Wisdom & Insight (Warm Amber/Gold)\n- Jophiel: Beauty & Uplifting Thoughts (Rose Gold)\n- Chamuel: Inner Peace & Gratitude (Soft Pink)\n- Zadkiel: Forgiveness & Compassion (Violet)\n- Ariel: Nature & Grounding\n- Azrael: Gentle Transitions\n- Haniel: Lunar Calm & Grace\n- Jeremiel: Honest Life Review\n- Metatron: Sacred Geometry & Focus\n- Raguel: Harmonious Relationships\n- Raziel: Deep Esoteric Study\n- Sandalphon: Prayer & Sacred Sound\n',
      },
    ],
  },
  {
    id: 'course-angel-nitika',
    slug: 'angel-nitika-self-paced',
    number: '03',
    title: 'Angel Nitika: Abundance & Invocation Study',
    subtitle: 'Traditional context, mindful gratitude rituals, and focused abundance intention-setting.',
    category: 'Abundance & Prosperity Modalities',
    modality: 'Angelic Modalities',
    level: 'Beginner Friendly',
    durationLabel: '2 Modules · 4 Lessons · 1h 15m',
    price: 499,
    compareAtPrice: 1299,
    isPublished: true,
    instructorName: 'Acharya Meera Deshmukh',
    image: SITE_CONFIG.assets.angelNitikaArt,
    imageAlt: 'Sacred golden candlelight composition representing Angel Nitika self-paced study',
    description:
      'A recorded companion track exploring Angel Nitika, traditional abundance-oriented spiritual practices, and mindful gratitude-based intention-setting at your own pace.',
    certificateTitle: 'Certificate in Angel Nitika Study',
    passingScore: 70,
    createdAt: '2026-10-05T09:00:00.000Z',
    updatedAt: '2026-12-08T14:20:00.000Z',
    modules: [
      {
        id: 'mod-an-1',
        title: 'Module 1: Understanding Angel Nitika',
        description: 'Historical background, mindset alignment, and gratitude foundations.',
        lessons: [
          {
            id: 'les-an-1-1',
            title: 'Traditional Context & Mindset of Receiving',
            type: 'video',
            durationMinutes: 18,
            summary: 'Shifting from scarcity language to calm stewardship and open gratitude.',
            keyPoints: [
              'Historical symbolism of generosity and golden light',
              'Why gratitude precedes every abundance contemplation',
              'Pairing spiritual clarity with disciplined real-world planning',
            ],
            content:
              'Angel Nitika studies emphasize balanced prosperity: mindful stewardship, gratitude for present resources, and calm openness to constructive opportunities. Rather than anxious wishing, learners cultivate steadiness and clarity.',
          },
          {
            id: 'les-an-1-2',
            title: 'The Morning Gratitude & Candle Reflection',
            type: 'practice',
            durationMinutes: 16,
            summary: 'A calm five-minute ritual to anchor positive expectancy and generosity.',
            keyPoints: [
              'Acknowledge three existing resources you already enjoy',
              'State one constructive goal for service and value creation',
              'Close with a small act of generosity during the day',
            ],
            content:
              'Begin each morning by writing three concrete blessings already present: health, learning tools, relationships, or time. Add one statement of value you intend to offer to others today, anchoring abundance in real service.',
          },
        ],
      },
      {
        id: 'mod-an-2',
        title: 'Module 2: Structured Invocation & Practice Rhythm',
        description: 'Apply consistent weekly reflections and unlock your certificate.',
        lessons: [
          {
            id: 'les-an-2-1',
            title: 'Crafting Your Abundance Invocation',
            type: 'reading',
            durationMinutes: 20,
            summary: 'Write a respectful, grounded invocation anchored in service and clarity.',
            keyPoints: [
              'Avoid urgent or fearful phrasing',
              'Focus on sustainable wisdom and aligned opportunities',
              'Keep the invocation concise so you practice it calmly',
            ],
            content:
              'Speak slowly and clearly when practicing your invocation. Honour ethical balance by praying for wisdom in managing resources just as sincerely as praying for growth.',
          },
          {
            id: 'les-an-2-2',
            title: 'Weekly Stewardship Review',
            type: 'video',
            durationMinutes: 21,
            summary: 'Combine spiritual reflection with practical weekly clarity habits.',
            keyPoints: [
              'Review incoming and outgoing commitments every Sunday',
              'Release stagnant clutter from your desk or digital inbox',
              'Complete the Mastery Quiz to earn your certificate',
            ],
            content:
              'Order invites clarity. Pair your Sunday evening invocation with ten minutes of quiet organisation: tidying your wallet, checking goals, and expressing gratitude for every lesson of the week.',
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'q-an-1',
        prompt: 'What attitude is taught to precede every abundance invocation?',
        options: ['Urgent fear', 'Calm gratitude and stewardship', 'Comparison with others', 'Ignoring practical planning'],
        correctIndex: 1,
        explanation: 'Gratitude and mindful stewardship create a calm, receptive foundation.',
      },
      {
        id: 'q-an-2',
        prompt: 'How should spiritual abundance practice relate to daily action?',
        options: [
          'Replace effort completely',
          'Pair calmly with disciplined real-world value and organisation',
          'Avoid making plans',
          'Focus only on dramatic claims',
        ],
        correctIndex: 1,
        explanation: 'Balanced spiritual study always complements practical action and ethical service.',
      },
      {
        id: 'q-an-3',
        prompt: 'What habit is recommended for Sunday evening review?',
        options: [
          'Deleting all journals',
          'Tidying commitments and reflecting with gratitude',
          'Skipping rest',
          'Posting financial details publicly',
        ],
        correctIndex: 1,
        explanation: 'A calm weekly review encourages order, gratitude, and steady momentum.',
      },
    ],
    resources: [
      {
        id: 'res-an-1',
        title: 'Angel Nitika Morning Reflection Card',
        type: 'journal',
        description: 'Three daily prompts to anchor gratitude and clear stewardship.',
        content:
          'DIVYASHAKTI OCCULT SCIENCES\nANGEL NITIKA - DAILY REFLECTION CARD\n\n1. Three resources I am sincerely grateful for today:\n2. One way I can offer genuine value or kindness today:\n3. My calm intention for wise stewardship this week:\n',
      },
    ],
  },
  {
    id: 'course-money-reiki',
    slug: 'money-reiki-self-paced',
    number: '04',
    title: 'Money Reiki Concepts & Reflection',
    subtitle: 'Clearing limiting money beliefs and building mindful energetic balance.',
    category: 'Abundance & Prosperity Modalities',
    modality: 'Reiki & Healing',
    level: 'All Levels',
    durationLabel: '2 Modules · 4 Lessons · 1h 30m',
    price: 799,
    compareAtPrice: 1999,
    isPublished: true,
    instructorName: 'Acharya Kavita Menon',
    image: SITE_CONFIG.assets.moneyReikiArt,
    imageAlt: 'Interlocking golden sacred geometry representing the Money Reiki self-paced track',
    description:
      'A self-guided spiritual education track introducing concepts and reflective practices associated with Money Reiki within the DivyaShakti ecosystem.',
    certificateTitle: 'Certificate in Money Reiki Concepts',
    passingScore: 70,
    createdAt: '2026-10-20T09:00:00.000Z',
    updatedAt: '2026-12-10T16:10:00.000Z',
    modules: [
      {
        id: 'mod-mr-1',
        title: 'Module 1: The Energetics of Exchange',
        description: 'Understand money as neutral flow and examine inherited mindset stories.',
        lessons: [
          {
            id: 'les-mr-1-1',
            title: 'Money as Neutral Energy & Exchange',
            type: 'video',
            durationMinutes: 22,
            summary: 'Reframing guilt or anxiety around financial exchange through balanced awareness.',
            keyPoints: [
              'Recognising inherited family scripts about abundance',
              'Appreciating fair, respectful value exchange',
              'Viewing financial mindfulness as self-care',
            ],
            content:
              'Many learners unconsciously carry conflicting emotions around earning, saving, or receiving. In Money Reiki education, we gently observe those beliefs without judgement, replacing tension with respect for healthy exchange.',
          },
          {
            id: 'les-mr-1-2',
            title: 'Releasing Scarcity Stories Exercise',
            type: 'practice',
            durationMinutes: 20,
            summary: 'A guided written reframing exercise to dissolve self-limiting thoughts.',
            keyPoints: [
              'Write one old belief about money honestly',
              'Identify where that story began',
              'Draft a calm, realistic replacement statement',
            ],
            content:
              'Divide a notebook page into two columns: "Inherited Story" and "Grounded Truth." Gently inspect each belief with curiosity. For example, replace "There is never enough" with "I manage what I have thoughtfully and remain open to growth."',
          },
        ],
      },
      {
        id: 'mod-mr-2',
        title: 'Module 2: Blessings, Balance & Certification',
        description: 'Practice daily gratitude flows and complete the course assessment.',
        lessons: [
          {
            id: 'les-mr-2-1',
            title: 'Practicing the Gratitude Blessing on Everyday Bills',
            type: 'reading',
            durationMinutes: 18,
            summary: 'Shift tension when paying everyday expenses into appreciation for received value.',
            keyPoints: [
              'Pause for two breaths before paying an expense',
              'Silently acknowledge the service received (light, water, tools)',
              'Wish prosperity for everyone in the exchange chain',
            ],
            content:
              'Everyday transactions are quiet opportunities to practice equanimity. Rather than bracing with stress while paying for utilities or groceries, pause momentarily to feel gratitude for the comfort and effort behind what you received.',
          },
          {
            id: 'les-mr-2-2',
            title: 'Closing Meditation & Quiz Preparation',
            type: 'audio',
            durationMinutes: 24,
            summary: 'A grounding integration meditation followed by your certification quiz.',
            keyPoints: [
              'Centre your breathing over the solar plexus',
              'Affirm calm confidence and steady discipline',
              'Complete the assessment to claim your certificate',
            ],
            content:
              'Place both hands comfortably over your solar plexus. Breathe calmly and visualise warm golden equilibrium radiating evenly outward. Carry that steadiness into your practical decisions all week.',
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'q-mr-1',
        prompt: 'How does Money Reiki education encourage viewing money?',
        options: [
          'As a source of constant guilt',
          'As neutral energy representing value exchange',
          'As something to avoid thinking about completely',
          'As a substitute for spiritual character',
        ],
        correctIndex: 1,
        explanation: 'Money is approached calmly as a neutral medium of balanced exchange.',
      },
      {
        id: 'q-mr-2',
        prompt: 'What is the two-column exercise in Module 1 designed to do?',
        options: [
          'Calculate tax brackets',
          'Reframe inherited scarcity stories into grounded truths',
          'Compare salaries with friends',
          'Memorise Sanskrit verses',
        ],
        correctIndex: 1,
        explanation: 'Identifying old stories allows learners to adopt healthier, clearer perspectives.',
      },
      {
        id: 'q-mr-3',
        prompt: 'What mindset shift is practiced when paying everyday bills?',
        options: [
          'Rushing angrily',
          'Pausing in quiet gratitude for the value received',
          'Delaying payments forever',
          'Checking balances every minute',
        ],
        correctIndex: 1,
        explanation: 'Thanking the value received transforms stressful transactions into grounded mindfulness.',
      },
    ],
    resources: [
      {
        id: 'res-mr-1',
        title: 'Money Mindset Reframing Worksheet',
        type: 'journal',
        description: 'Structured two-column journal sheet for dissolving limiting money narratives.',
        content:
          'DIVYASHAKTI OCCULT SCIENCES\nMONEY REIKI - MINDSET REFRAMING SHEET\n\nInherited Story: ________________________________________\nGrounded Truth:  ________________________________________\n\nOne mindful money action I will take this week:\n_________________________________________________________\n',
      },
    ],
  },
];

export function buildInitialLmsState(): LmsState {
  const now = new Date().toISOString();
  const s1Salt = 'seed_student_salt_01';
  const a1Salt = 'seed_admin_salt_01';
  const sa1Salt = 'seed_super_salt_01';

  return {
    version: 1,
    users: [
      {
        id: 'user-student-demo',
        name: 'Ananya Sharma',
        email: DEMO_CREDENTIALS.student.email,
        role: 'student',
        city: 'Jaipur',
        phone: '+91 98290 00001',
        bio: 'Dedicated learner exploring Angel Reiki and mindful spiritual practices.',
        passwordSalt: s1Salt,
        passwordHash: createSeedPasswordHash(DEMO_CREDENTIALS.student.password, s1Salt),
        status: 'active',
        joinedAt: '2026-10-15T10:00:00.000Z',
        lastActiveAt: now,
      },
      {
        id: 'user-admin-demo',
        name: 'Kavita Menon',
        email: DEMO_CREDENTIALS.admin.email,
        role: 'admin',
        city: 'Delhi',
        phone: '+91 98110 00002',
        bio: 'Program Manager & Senior Faculty overseeing course curriculum and student mentorship.',
        passwordSalt: a1Salt,
        passwordHash: createSeedPasswordHash(DEMO_CREDENTIALS.admin.password, a1Salt),
        status: 'active',
        joinedAt: '2026-07-01T09:00:00.000Z',
        lastActiveAt: now,
      },
      {
        id: 'user-superadmin-demo',
        name: 'Rohan Rai',
        email: DEMO_CREDENTIALS.super_admin.email,
        role: 'super_admin',
        city: 'Delhi',
        phone: '+91 98100 00003',
        bio: 'Founder & Platform Director governing roles, certification authority, and academy policy.',
        passwordSalt: sa1Salt,
        passwordHash: createSeedPasswordHash(DEMO_CREDENTIALS.super_admin.password, sa1Salt),
        status: 'active',
        joinedAt: '2026-06-01T08:00:00.000Z',
        lastActiveAt: now,
      },
    ],
    courses: SEED_COURSES,
    enrollments: [
      {
        id: 'enr-demo-ar',
        userId: 'user-student-demo',
        courseId: 'course-angel-reiki',
        enrolledAt: '2026-11-10T11:30:00.000Z',
        completedLessonIds: [
          'les-ar-1-1',
          'les-ar-1-2',
          'les-ar-1-3',
          'les-ar-2-1',
          'les-ar-2-2',
          'les-ar-2-3',
          'les-ar-3-1',
          'les-ar-3-2',
          'les-ar-3-3',
        ],
        quizAttempts: [
          {
            id: 'qa-demo-1',
            attemptedAt: '2026-11-28T15:00:00.000Z',
            score: 100,
            correctCount: 5,
            totalQuestions: 5,
            passed: true,
            answers: {
              'q-ar-1': 1,
              'q-ar-2': 1,
              'q-ar-3': 1,
              'q-ar-4': 1,
              'q-ar-5': 1,
            },
          },
        ],
        bestScore: 100,
        passedQuiz: true,
        progressPercent: 100,
        lastLessonId: 'les-ar-3-3',
        notesByLesson: {
          'les-ar-1-1': 'Best study window for me is 6:30 AM before family breakfast.',
          'les-ar-2-1': 'Four-part invocation: Gratitude -> Alignment -> Request -> Release.',
        },
        bookmarks: ['les-ar-2-1', 'les-ar-2-3'],
        status: 'completed',
        paymentRef: 'FREE-ENROLL',
        amountPaid: 0,
      },
      {
        id: 'enr-demo-an',
        userId: 'user-student-demo',
        courseId: 'course-angel-nitika',
        enrolledAt: '2026-12-12T09:15:00.000Z',
        completedLessonIds: ['les-an-1-1'],
        quizAttempts: [],
        bestScore: 0,
        passedQuiz: false,
        progressPercent: 25,
        lastLessonId: 'les-an-1-2',
        notesByLesson: {
          'les-an-1-1': 'Anchor every intention in stewardship and calm gratitude.',
        },
        bookmarks: ['les-an-1-1'],
        status: 'active',
        paymentRef: 'DS-DEMO-499',
        amountPaid: 499,
      },
    ],
    certificates: [
      {
        id: 'cert-demo-1',
        certificateCode: 'DSOS-2026-AR-8412',
        userId: 'user-student-demo',
        studentName: 'Ananya Sharma',
        courseId: 'course-angel-reiki',
        courseTitle: 'Angel Reiki Foundations (Self-Paced)',
        certificateTitle: 'Certificate in Angel Reiki Foundations',
        issuedAt: '2026-11-28T15:02:00.000Z',
        score: 100,
        instructorName: 'Acharya Kavita Menon',
        verifiedStatus: 'valid',
      },
    ],
    announcements: [
      {
        id: 'ann-1',
        title: 'Self-Paced LMS Portal is Now Live',
        body: 'Welcome to the DivyaShakti Occult Sciences Learning Portal! Track every lesson, save personal study notes, complete mastery quizzes, and download verifiable certificates directly from your Student Dashboard.',
        targetRole: 'all',
        authorName: 'Rohan Rai',
        authorRole: 'super_admin',
        createdAt: '2026-12-20T09:00:00.000Z',
        pinned: true,
      },
      {
        id: 'ann-2',
        title: 'Weekend Q&A Sanctuary for Angel Reiki Learners',
        body: 'Completed Module 1 or 2? Drop your questions anytime under "Ask Mentor" in your dashboard and faculty will respond with personalised guidance.',
        targetRole: 'student',
        authorName: 'Kavita Menon',
        authorRole: 'admin',
        createdAt: '2026-12-22T12:00:00.000Z',
        pinned: false,
      },
    ],
    supportMessages: [
      {
        id: 'msg-demo-1',
        userId: 'user-student-demo',
        studentName: 'Ananya Sharma',
        studentEmail: DEMO_CREDENTIALS.student.email,
        courseId: 'course-angel-nitika',
        courseTitle: 'Angel Nitika: Abundance & Invocation Study',
        subject: 'Can I repeat the morning reflection before travel?',
        message: 'Namaste Acharya, I travel frequently for work. Is it fine to practice the Angel Nitika reflection quietly without lighting a candle?',
        status: 'resolved',
        createdAt: '2026-12-18T08:40:00.000Z',
        reply: 'Namaste Ananya! Yes, absolutely. Sincere gratitude and calm breathing matter far more than physical accessories. A quiet moment with your journal works wonderfully anywhere.',
        repliedBy: 'Kavita Menon',
        repliedAt: '2026-12-18T14:20:00.000Z',
      },
    ],
    auditLogs: [
      {
        id: 'log-1',
        actorId: 'user-superadmin-demo',
        actorName: 'Rohan Rai',
        actorRole: 'super_admin',
        action: 'Published self-paced LMS catalog',
        target: '4 courses active',
        createdAt: '2026-12-20T09:00:00.000Z',
      },
      {
        id: 'log-2',
        actorId: 'user-admin-demo',
        actorName: 'Kavita Menon',
        actorRole: 'admin',
        action: 'Issued certificate',
        target: 'DSOS-2026-AR-8412 (Ananya Sharma)',
        createdAt: '2026-11-28T15:02:00.000Z',
      },
    ],
    settings: {
      brandTitle: SITE_CONFIG.brandName,
      signatoryName: 'Acharya Kavita Menon',
      signatoryTitle: 'Academic Director & Lead Faculty',
      instituteCredentials: 'MSME Registered · ISO 9001:2015 Certified · Delhi, India',
      certificatePrefix: 'DSOS',
      allowSelfRegistration: true,
      defaultPassingScore: 70,
      supportEmail: SITE_CONFIG.integrations.supportEmail || 'support@divyashaktioccult.com',
      maintenanceNotice: '',
    },
  };
}
