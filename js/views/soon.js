// A simple page for each tab that has not been built yet. Later steps replace them one by one.
import { html } from "../html.js";
import { S } from "../scenes/index.js";
import { play } from "../scenes/player.js";

const oneTile = (context, width, height, progress) => S.tile(context, width / 2, height / 2, height * 0.44, 1, progress);

function soon(title, text, draw) {
  return {
    title,
    render: () => html`
      <header class="head"><h1 tabindex="-1">${title}</h1></header>
      <section class="glass pattern soon">
        <span class="arch"><canvas aria-hidden="true"></canvas></span>
        <div><h2>Coming soon</h2><p class="muted">${text}</p></div>
      </section>`,
    mount: root => play(root.querySelector("canvas"), draw)
  };
}

export const today = soon("Today", "Your prayers, three things that matter and habit check-ins will live here.", S.focus);
export const week = soon("Week", "A calendar that fits your plans around prayer times.", S.journey);
export const habits = soon("Habits", "Your history for each habit, with a star for every day you did it.", S.water);
export const goals = soon("Goals", "Your goals for 2027, each with a scene that grows as you progress.", S.quran);
export const year = soon("Year", "One tile for every day of 2027. By December, they fill a whole wall.", oneTile);
export const review = soon("Review", "A calm look back at your week and your month.", S.sleep);
