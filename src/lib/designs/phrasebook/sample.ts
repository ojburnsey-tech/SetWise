import type { DesignSample } from "../types";

export const phrasebookSample: DesignSample = {
  levelLabel: "GCSE",
  subjectLabel: "French",
  request: {
    subject: "ccea-gcse-french",
    level: "GCSE",
    unit: "Unit 3 Higher",
    kind: "class-test"
  },
  content: {
    title: "Reading about town and school",
    unitLabel: "Unit 3 Higher: Reading, Higher Tier",
    minutes: 30,
    totalMarks: 24,
    instructions: ["Answer in English unless you are told otherwise.", "Note new words beside the text as you read."],
    caseStudies: [
      {
        title: "Le bus de Camille",
        body: ["Je m'appelle Camille et j'habite dans un petit village à douze kilomètres du lycée. Tous les matins, je prends le bus à sept heures dix. En hiver, il fait encore nuit et le chauffeur est souvent la première personne à qui je parle.", "L'année dernière, la mairie a voulu supprimer notre ligne parce qu'elle coûtait trop cher. Sans le bus, mes parents auraient dû me conduire au lycée, mais ils commencent leur travail très tôt.", "Avec trois amies, j'ai donc écrit une lettre au maire. Nous avons aussi compté les passagers pendant deux semaines. Le bus était presque plein le matin, mais vide à midi.", "Finalement, la mairie a gardé le bus du matin et celui du soir. Il n'y a plus de bus à midi. Ce n'est pas parfait, mais je suis fière de nous. Plus tard, je voudrais travailler dans les transports publics."],
        tables: []
      }
    ],
    questions: [
      {
        number: 1,
        topic: "Local, national and global areas",
        commandWord: "Where",
        caseStudyIndex: 0,
        parts: [
          {
            label: "(a)",
            topic: "Local, national and global areas",
            commandWord: "Where",
            marks: 1,
            answerLines: 1,
            text: "Where does Camille live?"
          },
          {
            label: "(b)",
            topic: "School life, studies and work",
            commandWord: "Why",
            marks: 2,
            answerLines: 3,
            text: "Why could Camille's parents not drive her to school easily? Give two details."
          },
          {
            label: "(c)",
            topic: "Local, national and global areas",
            commandWord: "Choose",
            marks: 1,
            answerLines: 1,
            text: "Choose what the town hall wanted to do last year.\nA Build a new school\nB Close the bus route\nC Raise the bus fare\nD Hire another driver"
          },
          {
            label: "(d)",
            topic: "Local, national and global areas",
            commandWord: "What",
            marks: 3,
            answerLines: 4,
            text: "What did Camille and her friends do to change the decision? Give three details."
          },
          {
            label: "(e)",
            topic: "Local, national and global areas",
            commandWord: "Describe",
            marks: 2,
            answerLines: 3,
            text: "Describe the bus service now."
          },
          {
            label: "(f)",
            topic: "Identity, lifestyle and culture",
            commandWord: "How",
            marks: 2,
            answerLines: 3,
            text: "How does Camille feel about the result? Give a reason for your answer."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 1,
            guidance: ["In a small village, 12 km from the school [1]", "Accept either detail."]
          },
          {
            label: "(b)",
            marks: 2,
            guidance: ["They start work [1]", "very early [1]"]
          },
          {
            label: "(c)",
            marks: 1,
            guidance: ["B, close the bus route [1]"]
          },
          {
            label: "(d)",
            marks: 3,
            guidance: ["Wrote a letter to the mayor [1]", "Counted the passengers [1]", "for two weeks [1]"]
          },
          {
            label: "(e)",
            marks: 2,
            guidance: ["There is a bus in the morning and in the evening [1]", "but no longer one at midday [1]"]
          },
          {
            label: "(f)",
            marks: 2,
            guidance: ["Proud [1]", "because the bus was kept, although it is not perfect [1]", "Do not credit \"happy\" with no reason."]
          }
        ]
      },
      {
        number: 2,
        topic: "Grammar and translation",
        commandWord: "Give",
        caseStudyIndex: 0,
        parts: [
          {
            label: "(a)",
            topic: "Grammar and translation",
            commandWord: "Give",
            marks: 3,
            answerLines: 3,
            text: "Give the French for each phrase, using the text: every morning, too expensive, almost full."
          },
          {
            label: "(b)",
            topic: "Grammar and translation",
            commandWord: "Translate",
            marks: 6,
            answerLines: 8,
            text: "Translate the last paragraph into English, from \"Finalement\" to \"publics\"."
          },
          {
            label: "(c)",
            topic: "Grammar and translation",
            commandWord: "Translate",
            marks: 4,
            answerLines: 5,
            text: "Translate into French: I live in a village. Last year I wrote a letter to the mayor."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["tous les matins [1]", "trop cher [1]", "presque plein [1]"]
          },
          {
            label: "(b)",
            marks: 6,
            guidance: ["Finally, the town hall kept the morning bus and the evening one [2]", "There is no longer a bus at midday [1]", "It is not perfect, but I am proud of us [2]", "Later, I would like to work in public transport [1]", "Do not credit \"there is more bus\" for \"il n'y a plus de bus\"."]
          },
          {
            label: "(c)",
            marks: 4,
            guidance: ["J'habite dans un village [1]", "L'année dernière [1]", "j'ai écrit une lettre [1]", "au maire [1]", "Accept minor slips in accents."]
          }
        ]
      }
    ]
  }
};
