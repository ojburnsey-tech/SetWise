import type { DesignWriter } from "../writer-type";

export const routeWriter: DesignWriter = {
  plan: `The paper opens with a route map. Each question is a stop, named after the topic of its first part, with the marks and a time to finish by. Build one question per topic and keep all of its parts on that topic. If a topic needs two questions, put them next to each other so their line keeps its colour.
Aim for four to eight stops. Order them so that each builds on the last, and start with one that pupils can finish quickly.
Keep the title under 32 characters, because it prints at 31 point across a black banner. "Rivers, coasts and weather" is the right length.
Give two or three short instructions about working through the stops, such as when to move on and what to do with spare time.
Prefer data inside the question that uses it over one long shared source.`,
  question: `This question is one stop on the route. Its topic prints as a coloured heading above it, so do not repeat the topic name as an introduction.
Move from quick recall to the longest answer within the stop, so a pupil who runs short of time still banks marks.
Keep a stem under 40 words and each part under 30. Tables print with a black heading row and shaded bands. Use up to six short columns with the unit in the heading.
Use answerLines of two per mark. In the scheme each guidance line has its mark in the coloured margin, so keep one creditable point to a line and under 18 words.`,
};
