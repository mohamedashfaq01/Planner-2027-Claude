// A simple page for each tab that has not been built yet. Later steps replace them one by one.
import { html } from "../html.js";
import { star } from "../icons.js";
import { S } from "../scenes/index.js";
import { play } from "../scenes/player.js";

const oneTile = (context, width, height, progress) => S.tile(context, width / 2, height / 2, height * 0.44, 1, progress);

function soon(title, text, draw, examples = []) {
  return {
    title,
    render: () => html`
      <header class="head"><h1 tabindex="-1">${title}</h1></header>
      <section class="glass pattern soon">
        <span class="arch"><canvas aria-hidden="true"></canvas></span>
        <div><h2>Coming soon</h2><p class="muted">${text}</p>${examples.length > 0 && html`<p>For example:</p><ul>${examples.map(example => html`<li>${star}${example}</li>`)}</ul>`}</div>
      </section>`,
    mount: root => play(root.querySelector("canvas"), draw)
  };
}

export const week = soon("Week", "A calendar that fits your plans around prayer times.", S.journey, ["Dentist, Tuesday at 4 PM", "Team meeting, every Monday at 10 AM", "Family dinner, Friday at 8 PM"]);
export const goals = soon("Goals", "Your goals for 2027, each with a scene that grows as you progress.", S.quran, ["Read 12 books this year", "Finish one online course", "Exercise 4 times a week"]);
export const year = soon("Year", "One tile for every day of 2027. By December, they fill a whole wall.", oneTile);
export const review = soon("Review", "A calm look back at your week and your month.", S.sleep, ["What went well this week?", "What was difficult?", "What three things matter next week?"]);
