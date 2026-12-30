/* One new quote per day, starting 1-1-2027. Load AFTER script.js.
   To add more days, add lines at the END: ["English", "کوردی", "tag", "بابەت"], */
[
["Small progress is still progress.","پێشکەوتنی بچووکیش هەر پێشکەوتنە.","progress","پێشکەوتن"],
["A book is a door that never locks.","پەرتووک دەرگایەکە هەرگیز دانەخرێت.","reading","خوێندنەوە"],
["Ask questions; that is how knowledge grows.","پرسیار بکە، زانیاری بەم جۆرە گەشە دەکات.","curiosity","پرسیارکردن"],
["Start before you feel ready.","دەست پێ بکە پێش ئەوەی هەست بکەیت ئامادەیت.","courage","بوێری"],
["Kind words cost nothing and mean a lot.","وشەی جوان هیچی تێناچێت و زۆر دەگەیەنێت.","kindness","میهرەبانی"],
["Today's effort is tomorrow's strength.","ماندووبوونی ئەمڕۆ هێزی سبەینێیە.","effort","هەوڵ"],
["A mistake is a lesson, not the end.","هەڵە وانەیە، کۆتایی نییە.","learning","فێربوون"],
["Time well used never feels lost.","کاتێک بە باشی بەکاربێت هەرگیز بە فیڕۆ ناچێت.","time","کات"],
["Calm minds make clear choices.","مێشکی ئارام بڕیاری ڕوون دەدات.","calm","ئارامی"],
["Help someone, and you both rise.","یارمەتی کەسێک بدە، هەردووکتان بەرز دەبنەوە.","help","یارمەتی"],
["Dreams need daily work.","خەونەکان پێویستیان بە کاری ڕۆژانەیە.","dreams","خەون"],
["Listen more, and you will learn more.","زیاتر گوێ بگرە، زیاتر فێر دەبیت.","listening","گوێگرتن"],
["Hope is a light you can carry.","هیوا ڕووناکییەکە دەتوانیت لەگەڵ خۆت هەڵیبگریت.","hope","هیوا"],
["Be better than yesterday, not better than others.","لە دوێنێی خۆت باشتر بە، نەک لە کەسانی تر.","self","خۆت"],
["Good habits are quiet friends.","خووی باش هاوڕێیەکی بێدەنگە.","habits","خووەکان"],
["Rest is part of the journey.","پشوودان بەشێکە لە گەشتەکە.","rest","پشوو"],
["Honesty builds bridges that last.","ڕاستگۆیی پردی بەهێز دروست دەکات.","honesty","ڕاستگۆیی"],
["One good idea can change a day.","یەک بیرۆکەی باش دەتوانێت ڕۆژێک بگۆڕێت.","ideas","بیرۆکە"],
["Hard roads teach strong steps.","ڕێگای سەخت هەنگاوی بەهێز فێر دەکات.","strength","بەهێزی"],
["Share what you know; it only grows.","ئەوەی دەیزانیت بەشی بکە، تەنها زیاد دەکات.","sharing","بەخشین"],
["Finish the month proud of one thing.","مانگەکە تەواو بکە و شانازی بە شتێکەوە بکە.","pride","شانازی"],
].forEach(([en, ku, tagEn, tagKu]) => storyQuotes.push({ posterTitle: en, tag: { en: tagEn, ku: tagKu }, full: { en, ku } }));

// Day 1 = 1 January 2027, changes at midnight on the visitor's device
calcDayNumber = (offset = 0) => {
  const n = new Date();
  const today = (Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(2027, 0, 1)) / 86400000 + 1;
  return Math.max(1, today + offset);
};

// Visitors can look back, but never see future quotes
const guard = (id, blocked) => document.getElementById(id)?.addEventListener("click", e => { if (blocked()) e.stopImmediatePropagation(); }, true);
guard("quoteNextBtn", () => quoteDayOffset >= 0);
guard("quotePrevBtn", () => calcDayNumber(quoteDayOffset) <= 1);

let shownDay = calcDayNumber();
setInterval(() => { if (shownDay !== calcDayNumber()) { shownDay = calcDayNumber(); quoteDayOffset = 0; renderQuoteStory(true); } }, 60000);
renderQuoteStory();
