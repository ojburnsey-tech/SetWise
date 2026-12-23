import type { DesignSample } from "../types";

export const staveSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "Music",
  request: {
    subject: "ccea-gcse-music",
    level: "GCSE",
    unit: "Component 3",
    kind: "class-test"
  },
  content: {
    title: "Listening and appraising",
    unitLabel: "Component 3: Listening and Appraising",
    minutes: 40,
    totalMarks: 35,
    instructions: ["Answer all five questions.", "Use musical vocabulary wherever you can."],
    caseStudies: [],
    questions: [
      {
        number: 1,
        topic: "Musical elements",
        commandWord: "Name",
        parts: [
          {
            label: "(a)",
            topic: "Musical elements",
            commandWord: "Name",
            marks: 1,
            answerLines: 1,
            text: "Name the Italian term that tells a player to get gradually louder."
          },
          {
            label: "(b)",
            topic: "Musical elements",
            commandWord: "What",
            marks: 1,
            answerLines: 0,
            text: "What does the marking allegro tell the performer?\nA Play smoothly\nB Play at a fast, lively speed\nC Play with short, detached notes\nD Slow down gradually"
          },
          {
            label: "(c)",
            topic: "Musical elements",
            commandWord: "Explain",
            marks: 2,
            answerLines: 4,
            text: "Explain the difference between a major triad and a minor triad."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["Crescendo [1]"]
          },
          {
            label: "(b)",
            marks: 1,
            guidance: ["B [1]"]
          },
          {
            label: "(c)",
            marks: 2,
            guidance: ["The middle note, or third, is different [1]", "It is one semitone lower in the minor triad [1]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Western classical music 1600–1910",
        commandWord: "Calculate",
        stem: "The table describes the three main sections of a movement in sonata form.",
        tables: [
          {
            caption: "Sections of the movement",
            columns: ["Section", "Bars", "What happens"],
            rows: [
              ["Exposition", "1 to 64", "Two contrasting subjects are heard"],
              ["Development", "65 to 102", "Material passes through several keys"],
              ["Recapitulation", "103 to 168", "Both subjects return"]
            ]
          }
        ],
        parts: [
          {
            label: "(a)",
            topic: "Western classical music 1600–1910",
            commandWord: "Calculate",
            marks: 2,
            answerLines: 3,
            text: "Calculate how many bars the development and the recapitulation last in total."
          },
          {
            label: "(b)",
            topic: "Western classical music 1600–1910",
            commandWord: "Describe",
            marks: 3,
            answerLines: 6,
            text: "Describe how the key of the second subject usually changes between the exposition and the recapitulation of a movement in a major key."
          },
          {
            label: "(c)",
            topic: "Western classical music 1600–1910",
            commandWord: "Explain",
            marks: 3,
            answerLines: 6,
            text: "Explain two ways a composer can create contrast between a first subject and a second subject."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["102 − 64 = 38 and 168 − 102 = 66 [1]", "104 bars [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["In the exposition it is in a new key [1]", "usually the dominant [1]", "In the recapitulation it returns in the tonic [1]"]
          },
          {
            label: "(c)",
            marks: 3,
            guidance: ["One mark for each way, such as a lyrical melody after a rhythmic one, or lighter scoring [2]", "One mark for explaining the effect of either way [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "Film music",
        commandWord: "Suggest",
        stem: "A composer is scoring a chase scene in a film. The scene ends when the hero finds a locked door.",
        parts: [
          {
            label: "(a)",
            topic: "Film music",
            commandWord: "Suggest",
            marks: 4,
            answerLines: 8,
            text: "Suggest how the composer could use rhythm and dynamics to build tension during the chase."
          },
          {
            label: "(b)",
            topic: "Film music",
            commandWord: "Explain",
            marks: 3,
            answerLines: 6,
            text: "Explain how a leitmotif could help the audience to follow the story."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 4,
            guidance: ["Rhythm, such as a repeated ostinato or driving semiquavers [1]", "Effect of the rhythm linked to pace or urgency [1]", "Dynamics, such as a long crescendo or sudden accents [1]", "Effect of the dynamics linked to rising danger [1]"]
          },
          {
            label: "(b)",
            marks: 3,
            guidance: ["A leitmotif is a short theme linked to a character, place or idea [1]", "Hearing it reminds the audience of that character or idea [1]", "Changing it, for example to a minor key, shows that something has changed [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Musical traditions of Ireland",
        commandWord: "Identify",
        parts: [
          {
            label: "(a)",
            topic: "Musical traditions of Ireland",
            commandWord: "Identify",
            marks: 2,
            answerLines: 2,
            text: "Identify two instruments often played in a traditional Irish session."
          },
          {
            label: "(b)",
            topic: "Musical traditions of Ireland",
            commandWord: "Compare",
            marks: 4,
            answerLines: 8,
            text: "Compare a jig with a reel. Refer to metre and to rhythm."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Any two, such as fiddle, uilleann pipes, tin whistle, flute, bodhrán, button accordion or concertina [2]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["A jig is usually in 6/8, which is compound time [1]", "A reel is usually in 4/4 or 2/2, which is simple time [1]", "Jig: quavers fall in groups of three [1]", "Reel: even quavers fall in groups of four [1]"]
          }
        ]
      },
      {
        number: 5,
        topic: "Popular music 1980 to present",
        commandWord: "Discuss",
        parts: [
          {
            label: "(a)",
            topic: "Popular music 1980 to present",
            commandWord: "Discuss",
            marks: 10,
            answerLines: 15,
            text: "“Technology has changed the sound of popular music more than performers have.” Discuss this statement with reference to popular music since 1980."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 10,
            guidance: ["Possible content: synthesisers, drum machines, sampling, multitrack recording and pitch correction; vocal style, improvisation, songwriting and stage performance; pieces the pupil has studied.", "Do not credit a list of equipment with no link to sound."],
            levels: [
              {
                level: "Level 3",
                marks: "8-10",
                descriptor: "Discusses both sides with accurate vocabulary and well-chosen musical examples, and reaches a supported judgement."
              },
              {
                level: "Level 2",
                marks: "4-7",
                descriptor: "Explains some effects of technology or of performers, with at least one relevant example."
              },
              {
                level: "Level 1",
                marks: "1-3",
                descriptor: "Makes general comments about popular music with little musical detail."
              }
            ]
          }
        ]
      }
    ]
  }
};
