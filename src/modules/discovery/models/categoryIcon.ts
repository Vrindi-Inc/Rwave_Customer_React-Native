/** The API has no category pictures, so words in the name choose one. The first match wins. */
const ICONS: [RegExp, string][] = [
  [/recommend|popular|best ?seller|chef/, '⭐'],
  [/lunch|combo|thali|box/, '🍱'],
  [/momo|dumpling/, '🥟'],
  [/noodle|chow ?mein|pasta/, '🍜'],
  [/biryani|rice|pulao/, '🍚'],
  [/beverage|drink|juice|tea|coffee|lassi/, '🥤'],
  [/dessert|sweet|ice cream|cake/, '🍮'],
  [/bread|naan|\bnan\b|roti/, '🫓'],
  [/salad/, '🥗'],
  [/soup/, '🥣'],
  [/seafood|fish|shrimp|prawn/, '🍤'],
  [/chicken/, '🍗'],
  [/lamb|goat|mutton|beef|meat/, '🍖'],
  [/vegan/, '🌱'],
  [/veg/, '🥦'],
  [/chill?i/, '🌶️'],
  [/starter|appetizer|snack/, '🥠'],
  [/side/, '🍟'],
  [/kadhai|curry|curries|jalfrezi|manchurian/, '🍛'],
];

export function categoryIcon(name: string) {
  const text = name.toLowerCase();
  return ICONS.find(([words]) => words.test(text))?.[1] ?? '🍽️';
}
