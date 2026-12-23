import type { DesignSample } from "../types";

export const dividerSample: DesignSample = {
  levelLabel: "AS",
  subjectLabel: "Government and Politics",
  request: {
    subject: "ccea-government-and-politics",
    level: "AS",
    unit: "AS 2",
    kind: "class-test"
  },
  content: {
    title: "Parliament, power and the courts",
    unitLabel: "AS 2: The British Political Process",
    minutes: 50,
    totalMarks: 40,
    instructions: ["Answer all four questions.", "Support longer answers with examples you have studied."],
    caseStudies: [
      {
        title: "A committee reports",
        body: ["This source is invented for practice. A select committee of the House of Commons has published a report on delays to a national rail project. Its members, drawn from three parties, took evidence from ministers, engineers and passengers over five months.", "The committee found that costs had risen by a third while Parliament was told the project was “on course”. It asked the minister to publish quarterly figures. The government must reply, but it does not have to accept the recommendations."]
      }
    ],
    questions: [
      {
        number: 1,
        topic: "Parliament",
        commandWord: "Identify",
        caseStudyIndex: 0,
        parts: [
          {
            label: "(a)",
            topic: "Parliament",
            commandWord: "Identify",
            marks: 2,
            answerLines: 3,
            text: "Identify two ways, other than select committees, in which MPs can scrutinise the government."
          },
          {
            label: "(b)",
            topic: "Parliament",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Using the source, explain two strengths of select committees."
          },
          {
            label: "(c)",
            topic: "Parliament",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Explain one limit on the power of the committee in the source."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 2,
            guidance: ["Any two, such as ministerial questions, urgent questions, debates, public bill committees or votes on legislation [2]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["They can take evidence from ministers and experts [1]", "so claims made by the government can be tested [1]", "Members come from several parties [1]", "so findings carry weight beyond one party [1]"]
          },
          {
            label: "(c)",
            marks: 4,
            guidance: ["The government has to reply but does not have to accept the recommendations [1]", "The committee can publicise but cannot compel a change of policy [1]", "so its influence depends on media attention or support from MPs [1]", "Developed with the example of the rail project or another valid example [1]"]
          }
        ]
      },
      {
        number: 2,
        topic: "Prime Minister and Cabinet",
        commandWord: "Explain",
        parts: [
          {
            label: "(a)",
            topic: "Prime Minister and Cabinet",
            commandWord: "Explain",
            marks: 5,
            answerLines: 10,
            text: "Explain what is meant by collective ministerial responsibility."
          },
          {
            label: "(b)",
            topic: "Prime Minister and Cabinet",
            commandWord: "Explain",
            marks: 5,
            answerLines: 10,
            text: "Explain how the size of a Prime Minister’s majority can affect their power."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 5,
            guidance: ["Ministers must support agreed government decisions in public [1]", "even where they disagreed in private [1]", "A minister who cannot do so is expected to resign [1]", "Discussions in Cabinet stay confidential [1]", "Relevant example or a note that it can be suspended [1]"]
          },
          {
            label: "(b)",
            marks: 5,
            guidance: ["A large majority makes defeat in the Commons less likely [1]", "so the Prime Minister can pass more of their programme [1]", "A small majority gives more influence to backbench rebels or smaller parties [1]", "A large majority can still divide into factions [1]", "Relevant example [1]"]
          }
        ]
      },
      {
        number: 3,
        topic: "The British judiciary",
        commandWord: "Outline",
        parts: [
          {
            label: "(a)",
            topic: "The British judiciary",
            commandWord: "Outline",
            marks: 3,
            answerLines: 6,
            text: "Outline what happens in a judicial review."
          },
          {
            label: "(b)",
            topic: "The British judiciary",
            commandWord: "Explain",
            marks: 4,
            answerLines: 8,
            text: "Explain two ways in which the independence of judges is protected."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 3,
            guidance: ["A person or group challenges a decision made by a public body [1]", "The court considers whether the decision was lawful [1]", "It looks at how the decision was made and not whether it was wise [1]"]
          },
          {
            label: "(b)",
            marks: 4,
            guidance: ["Security of tenure [1]", "so judges cannot be removed for unpopular decisions [1]", "Appointment by an independent commission, or pay set independently [1]", "so ministers have less influence over who sits or how they decide [1]"]
          }
        ]
      },
      {
        number: 4,
        topic: "Pressure groups",
        commandWord: "Assess",
        parts: [
          {
            label: "(a)",
            topic: "Pressure groups",
            commandWord: "Assess",
            marks: 13,
            answerLines: 24,
            text: "Assess the view that insider pressure groups are always more successful than outsider groups."
          }
        ],
        markScheme: [
          {
            label: "(a)",
            marks: 13,
            guidance: ["Possible content: access to ministers and officials, expertise, consultation, reliance on government favour; direct action, media attention, public opinion, long campaigns; changes of government; how success is defined.", "Do not credit description of groups with no link to success."],
            levels: [
              {
                level: "Level 4",
                marks: "11-13",
                descriptor: "Balanced assessment with precise examples of both types and a clear judgement on the word “always”."
              },
              {
                level: "Level 3",
                marks: "8-10",
                descriptor: "Explains both types with relevant examples. The judgement may be brief."
              },
              {
                level: "Level 2",
                marks: "4-7",
                descriptor: "Explains one type well, or both types with limited support."
              },
              {
                level: "Level 1",
                marks: "1-3",
                descriptor: "Makes simple points about pressure groups."
              }
            ]
          }
        ]
      }
    ]
  }
};
