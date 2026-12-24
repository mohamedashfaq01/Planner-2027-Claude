// The daily quotes. Sources and links: docs/designs/glass-arches-source/art/quotes.json
// Never change the Arabic by hand. `checked: false` means the English meaning still needs a scholar's check.
import { daysBetween } from "./rules.js";

const ISLAMIC = [
  { arabic: "فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا", english: "But lo! with hardship goeth ease,", reference: "Qur'an 94:5", translator: "Marmaduke Pickthall (1930)" },
  { arabic: "يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱسْتَعِينُوا۟ بِٱلصَّبْرِ وَٱلصَّلَوٰةِ ۚ إِنَّ ٱللَّهَ مَعَ ٱلصَّـٰبِرِينَ", english: "O ye who believe! Seek help in steadfastness and prayer. Lo! Allah is with the steadfast.", reference: "Qur'an 2:153", translator: "Marmaduke Pickthall (1930)" },
  { arabic: "وَتَوَكَّلْ عَلَى ٱللَّهِ ۚ وَكَفَىٰ بِٱللَّهِ وَكِيلًا", english: "And put thy trust in Allah, for Allah is sufficient as Trustee.", reference: "Qur'an 33:3", translator: "Marmaduke Pickthall (1930)" },
  { arabic: "فَٱذْكُرُونِىٓ أَذْكُرْكُمْ وَٱشْكُرُوا۟ لِى وَلَا تَكْفُرُونِ", english: "Therefore remember Me, I will remember you. Give thanks to Me, and reject not Me.", reference: "Qur'an 2:152", translator: "Marmaduke Pickthall (1930)" },
  { arabic: "وَٱلَّذِينَ جَـٰهَدُوا۟ فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا ۚ وَإِنَّ ٱللَّهَ لَمَعَ ٱلْمُحْسِنِينَ", english: "As for those who strive in Us, We surely guide them to Our paths, and lo! Allah is with the good.", reference: "Qur'an 29:69", translator: "Marmaduke Pickthall (1930)" },
  { arabic: "عَجَبًا لِأَمْرِ الْمُؤْمِنِ، إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ، وَلَيْسَ ذَاكَ لِأَحَدٍ إِلَّا لِلْمُؤْمِنِ، إِنْ أَصَابَتْهُ سَرَّاءُ شَكَرَ، فَكَانَ خَيْرًا لَهُ، وَإِنْ أَصَابَتْهُ ضَرَّاءُ صَبَرَ، فَكَانَ خَيْرًا لَهُ", english: "How wonderful is the affair of the believer: all of it is good, and this is so for no one but the believer. If ease comes to them, they are thankful, and that is good for them; if hardship comes to them, they are patient, and that is good for them.", reference: "Sahih Muslim 2999", checked: false },
  { arabic: "سُئِلَ النَّبِيُّ ﷺ أَىُّ الأَعْمَالِ أَحَبُّ إِلَى اللَّهِ قَالَ «أَدْوَمُهَا وَإِنْ قَلَّ». وَقَالَ «اكْلَفُوا مِنَ الأَعْمَالِ مَا تُطِيقُونَ»", english: "The Prophet ﷺ was asked, “Which deeds are most beloved to Allah?” He said, “The most constant of them, even if they are few.” And he said, “Take on only those deeds you are able to do.”", reference: "Sahih al-Bukhari 6465", checked: false }
];

const ENGLISH = [
  { text: "I learned this, at least, by my experiment; that if one advances confidently in the direction of his dreams, and endeavors to live the life which he has imagined, he will meet with a success unexpected in common hours.", author: "Henry David Thoreau", work: "Walden, “Conclusion”, 1854" },
  { text: "I have learned that success is to be measured not so much by the position that one has reached in life as by the obstacles which he has overcome while trying to succeed.", author: "Booker T. Washington", work: "Up from Slavery, 1901" },
  { text: "I’m not afraid of storms, for I’m learning how to sail my ship.", author: "Louisa May Alcott", work: "Little Women, ch. 44 (spoken by Amy), 1869" },
  { text: "…the growing good of the world is partly dependent on unhistoric acts…", author: "George Eliot", work: "Middlemarch, Finale, 1872" },
  { text: "Let us, then, be up and doing,\nWith a heart for any fate;\nStill achieving, still pursuing,\nLearn to labor and to wait.", author: "Henry Wadsworth Longfellow", work: "“A Psalm of Life”, 1838" },
  { text: "Nothing great was ever achieved without enthusiasm.", author: "Ralph Waldo Emerson", work: "Essays: First Series, “Circles”, 1841" },
  { text: "Do not act as if thou wert going to live ten thousand years. Death hangs over thee. While thou livest, while it is in thy power, be good.", author: "Marcus Aurelius", work: "Meditations IV.17, c. 170–180 (trans. George Long, 1862)" }
];

const SHAIRI = [
  { urdu: "خودی کو کر بلند اتنا کہ ہر تقدیر سے پہلے\nخدا بندے سے خود پوچھے بتا تیری رضا کیا ہے", roman: "Khudi ko kar buland itna ke har taqdeer se pehle\nKhuda bande se khud poochhe bata teri raza kya hai", meaning: "Raise your inner self so high that before every turn of destiny, God Himself asks you: tell Me, what is it you wish for?", poet: "Allama Iqbal", work: "Bal-e-Jibril (1935)" },
  { urdu: "ستاروں سے آگے جہاں اور بھی ہیں\nابھی عشق کے امتحاں اور بھی ہیں", roman: "Sitaron se aage jahan aur bhi hain\nAbhi ishq ke imtihan aur bhi hain", meaning: "Beyond the stars there are still more worlds; love and devotion still have more tests ahead. Do not stop at what you have already reached.", poet: "Allama Iqbal", work: "Bal-e-Jibril (1935)" },
  { urdu: "نہیں ہے ناامید اقبالؔ اپنی کشت ویراں سے\nذرا نم ہو تو یہ مٹی بہت زرخیز ہے ساقی", roman: "Nahin hai na-umeed Iqbal apni kisht-e-veeran se\nZara nam ho to ye mitti bahut zarkhez hai saqi", meaning: "Iqbal has not lost hope in his barren field: give this soil a little moisture and it is very fertile. What looks lifeless may only need some care.", poet: "Allama Iqbal", work: "Bal-e-Jibril (1935)" },
  { urdu: "عمل سے زندگی بنتی ہے جنت بھی جہنم بھی\nیہ خاکی اپنی فطرت میں نہ نوری ہے نہ ناری ہے", roman: "Amal se zindagi banti hai jannat bhi jahannam bhi\nYe khaki apni fitrat mein na noori hai na naari hai", meaning: "It is by deeds that life becomes a heaven or a hell; by nature this creature of clay is made neither of light nor of fire. What we do shapes what we become.", poet: "Allama Iqbal", work: "Bang-e-Dara (1924), “Tulu-e-Islam”" },
  { urdu: "رنج سے خوگر ہوا انساں تو مٹ جاتا ہے رنج\nمشکلیں مجھ پر پڑیں اتنی کہ آساں ہو گئیں", roman: "Ranj se khugar hua insaan to mit jata hai ranj\nMushkilen mujh par padin itni ke aasaan ho gayin", meaning: "Once a person grows used to sorrow, sorrow fades away; so many difficulties fell on me that they became easy.", poet: "Mirza Ghalib", work: "Divan-e-Ghalib" },
  { urdu: "مت سہل ہمیں جانو پھرتا ہے فلک برسوں\nتب خاک کے پردے سے انسان نکلتے ہیں", roman: "Mat sahl hamein jaano phirta hai falak barson\nTab khaak ke parde se insaan nikalte hain", meaning: "Do not take us lightly: the heavens turn for years before a true human being emerges from behind the veil of dust. Every person is hard-won and precious.", poet: "Mir Taqi Mir" },
  { urdu: "بارے دنیا میں رہو غم زدہ یا شاد رہو\nایسا کچھ کر کے چلو یاں کہ بہت یاد رہو", roman: "Baare duniya mein raho gham-zada ya shaad raho\nAisa kuchh kar ke chalo yaan ke bahut yaad raho", meaning: "Whether you live in this world in sorrow or in joy, do something here before you go that makes you long remembered.", poet: "Mir Taqi Mir" }
];

/** Three quotes for a date. `more` moves on to another set. */
export function quotesFor(date, more = 0) {
  const pick = list => list[(daysBetween("2026-01-01", date) + more) % list.length];
  return { islamic: pick(ISLAMIC), english: pick(ENGLISH), shairi: pick(SHAIRI) };
}
