// Books and toys by age: three kinds of toy and three board books for each
// stretch of the first two years.
//
// TOYS are kinds of toy, never brands or products. Every kind comes from the
// age lists in NAEYC's "Good Toys for Young Children by Age and Stage"
// (naeyc.org/resources/topics/play/toys), cross-checked against Mississippi
// State University Extension's "Selecting Appropriate Toys for Young
// Children" (P2984). Those sources group by half-year and year (birth–6
// months, 7–12 months, 1-year-olds); the narrower bands below only divide a
// source group's own list between its earlier and later months, they never
// move a toy to a younger age than its source gives. The "why" lines
// paraphrase what the same pages say children that age are doing.
//
// BOOKS: the kind of book for each age follows the same NAEYC lists (board
// books, rhymes, photographs of real objects). The titles themselves are
// Babylume's own picks of long-standing board books, and the page says so.
//
// FEATURED picks: one toy and one book for each month, 1 to 24, shown first on
// the page and named on Today, so there is something new every month. Each
// month's toy is another kind from the same source lists and stays inside the
// age group its source gives it: months 1–6 from the birth–6 months list,
// 7–12 from the 7–12 months list, 13–23 from the 1-year-olds list, and 24
// (the baby is two) from the 2-year-olds list. Which month within a group a
// toy lands on is our own ordering, not the sources'. No featured toy or book
// repeats an item in the band lists.
//
// SAFETY_NOTES paraphrase the American Academy of Pediatrics' "How to Buy
// Safe Toys: A Parent's Guide" (HealthyChildren.org).
//
// SHOP LINKS are store searches, not product pages: a toy's link searches for
// that kind of toy (`query`), a book's for its title and author. Nobody has
// vetted the individual results, which is why the safety notes sit on the
// same page. The links carry an affiliate tag only when VITE_AMAZON_TAG is set
// at build time; the page shows its commission line only then. Before that
// tag is ever set, the privacy and terms pages need the matching disclosure.

export const TOY_SOURCE = 'NAEYC'
export const SAFETY_SOURCE = 'the American Academy of Pediatrics'

export const SAFETY_NOTES = [
  'Read the age label on the box before you buy.',
  "Choose toys, and toy parts, that are bigger than {baby}'s mouth.",
  'Take loose ribbons and strings off soft toys.',
  'Keep button batteries and strong magnets well out of reach.',
]

const BANDS = [
  {
    min: 0, max: 3, label: '0–3 months',
    intro: '{Baby} likes to look at people most of all, and is drawn to faces and bright colours.',
    toys: [
      { emoji: '🙂', hue: 'amber',    name: 'Pictures of faces', find: 'face cards', query: 'baby face flash cards',   why: 'Hung where {baby} can see them. Faces are what babies this age most like to look at.' },
      { emoji: '🪞', hue: 'sky',      name: 'An unbreakable mirror', find: 'baby mirrors', query: 'baby safe unbreakable mirror', why: 'Something to study at eye level during tummy time or a nappy change.' },
      { emoji: '🎶', hue: 'rose',     name: 'A rattle', find: 'rattles', query: 'baby rattle',            why: 'A sound to turn towards now, and something to hold and shake soon.' },
    ],
    books: [
      { title: 'Black & White',  author: 'Tana Hoban',      why: 'Bold shapes to look at, with no words needed.' },
      { title: 'Look, Look!',    author: 'Peter Linenthal', why: 'Strong, simple pictures to prop up and gaze at.' },
      { title: 'Baby Faces',     author: 'Margaret Miller', why: "Photographs of other babies' faces, a newborn's favourite subject." },
    ],
  },
  {
    min: 4, max: 6, label: '4–6 months',
    intro: '{Baby} is reaching for things, turning towards sounds, and putting everything in {their} mouth.',
    toys: [
      { emoji: '🦷', hue: 'mint',     name: 'A teething toy', find: 'teething toys', query: 'baby teething toy',      why: 'Made to be held and chewed, which is how {baby} explores right now.' },
      { emoji: '⚽', hue: 'peach',    name: 'A textured ball', find: 'textured balls', query: 'baby textured sensory ball',     why: 'Bumps and ridges to feel, and easy for small hands to hold on to.' },
      { emoji: '🧸', hue: 'lavender', name: 'A soft squeeze toy', find: 'squeeze toys', query: 'baby soft squeeze toy',  why: 'Light enough to grab, squeeze and shake without help.' },
    ],
    books: [
      { title: 'Brown Bear, Brown Bear, What Do You See?', author: 'Bill Martin Jr. and Eric Carle', why: 'A steady, sing-song rhythm that is lovely to listen to.' },
      { title: 'Pat the Bunny',  author: 'Dorothy Kunhardt', why: 'Things to touch and feel on every page.' },
      { title: 'Global Babies',  author: 'The Global Fund for Children', why: 'Big, bright photographs of babies from around the world.' },
    ],
  },
  {
    min: 7, max: 9, label: '7–9 months',
    intro: '{Baby} is becoming a mover: rolling, sitting, and starting to scoot.',
    toys: [
      { emoji: '🥣', hue: 'peach',    name: 'Nesting cups', find: 'nesting cups', query: 'baby nesting stacking cups',        why: 'Things to drop in and take out again, the favourite game of this age.' },
      { emoji: '⚽', hue: 'sky',      name: 'A large ball', find: 'large balls', query: 'large soft ball for babies',        why: 'Something to push, follow and scoot after.' },
      { emoji: '🧱', hue: 'mint',     name: 'Large soft blocks', find: 'soft blocks', query: 'large soft blocks for babies',   why: 'Easy to grip, pile up and knock down.' },
    ],
    books: [
      { title: 'Dear Zoo',            author: 'Rod Campbell',   why: 'Sturdy flaps to lift, with one animal on each page.' },
      { title: 'Peek-A Who?',         author: 'Nina Laden',     why: 'A guessing game in rhyme, with a mirror at the end.' },
      { title: 'Moo, Baa, La La La!', author: 'Sandra Boynton', why: 'Animal sounds to say back and forth.' },
    ],
  },
  {
    min: 10, max: 12, label: '10–12 months',
    intro: '{Baby} is pulling up and standing, and understands {their} own name and a few everyday words.',
    toys: [
      { emoji: '🚂', hue: 'rose',     name: 'A push-and-pull toy', find: 'push and pull toys', query: 'baby push and pull toy', why: 'Something to move along the floor as {baby} gets up and going.' },
      { emoji: '⭕', hue: 'amber',    name: 'Stacking rings', find: 'stacking rings', query: 'baby stacking rings',      why: 'Taking rings off and putting them back keeps busy hands busy.' },
      { emoji: '🎁', hue: 'lavender', name: 'A pop-up toy', find: 'pop-up toys', query: 'baby pop up toy',        why: 'Press or turn something, and a surprise appears.' },
    ],
    books: [
      { title: "Where's Spot?",                 author: 'Eric Hill',     why: 'A flap to open on every page while you hunt for the puppy.' },
      { title: "Where Is Baby's Belly Button?", author: 'Karen Katz',    why: 'Big flaps, and body parts to point at together.' },
      { title: 'First 100 Words',               author: 'Roger Priddy',  why: 'Photographs of real things to point at and name.' },
    ],
  },
  {
    min: 13, max: 18, label: '13–18 months',
    intro: '{Baby} is on the go, enjoys stories, and is trying out first words.',
    toys: [
      { emoji: '🧱', hue: 'peach',    name: 'Large blocks', find: 'large blocks', query: 'large building blocks for toddlers',                      why: 'Wood or cardboard, to stack, carry about and knock over.' },
      { emoji: '🎛️', hue: 'sky',      name: 'A toy with knobs, lids and switches', find: 'busy toys', query: 'toddler busy board knobs switches', why: 'Parts that turn, open and click reward curious fingers.' },
      { emoji: '🖍️', hue: 'rose',     name: 'Chunky crayons and big paper', find: 'chunky crayons', query: 'washable chunky crayons for toddlers',      why: 'Washable and non-toxic, for first scribbles.' },
    ],
    books: [
      { title: 'From Head to Toe',   author: 'Eric Carle',      why: 'Animal moves to copy, page after page.' },
      { title: 'Good Night, Gorilla', author: 'Peggy Rathmann', why: 'Almost no words, so you tell the story together.' },
      { title: 'Freight Train',      author: 'Donald Crews',    why: 'Bold colours, and a train to name car by car.' },
    ],
  },
  {
    min: 19, max: 24, label: '19–24 months',
    intro: '{Baby} walks steadily, loves a story, and likes to play alongside other children.',
    toys: [
      { emoji: '🧩', hue: 'mint',     name: 'A simple puzzle', find: 'first puzzles', query: 'toddler chunky wooden puzzle', why: 'A few big pieces to fit into place.' },
      { emoji: '📞', hue: 'lavender', name: 'Things for pretending', find: 'pretend-play toys', query: 'toddler pretend play doll toy phone',             why: 'A doll, a toy phone or a stuffed animal to look after.' },
      { emoji: '🐄', hue: 'amber',    name: 'Large plastic animals', find: 'toy animals', query: 'large plastic animals for toddlers',             why: 'For naming, sorting and making the noises.' },
    ],
    books: [
      { title: 'Little Blue Truck',             author: 'Alice Schertle', why: 'Rhymes and animal noises to join in with.' },
      { title: "We're Going on a Bear Hunt",    author: 'Michael Rosen and Helen Oxenbury', why: 'A chant to act out together.' },
      { title: 'The Very Hungry Caterpillar',   author: 'Eric Carle',     why: 'Holes to poke fingers through while you count the food.' },
    ],
  },
]

// One toy and one book per month. Index 0 is month 1.
const FEATURED = [
  // Months 1–6: from the birth–6 months lists.
  { toy:  { emoji: '🎵', hue: 'lavender', name: 'Lullabies to listen to', find: 'lullaby music', query: 'baby lullabies music', why: 'Soft, simple songs. {Baby} is already turning towards sounds.' },
    book: { title: 'White on Black', author: 'Tana Hoban', why: 'White shapes on black pages, easy for new eyes to pick out.' } },
  { toy:  { emoji: '🖼️', hue: 'amber', name: 'A big photo of someone familiar', find: 'baby photo frames', query: 'baby safe soft photo frame', why: 'A face {baby} knows, put up where {they} can see it.' },
    book: { title: 'Goodnight Moon', author: 'Margaret Wise Brown', why: 'A quiet goodnight to everything in the room.' } },
  { toy:  { emoji: '⭕', hue: 'mint', name: 'A large ring to hold', find: 'baby rings', query: 'baby large grasping ring toy', why: 'Big enough to grip with a whole hand as {baby} starts to reach.' },
    book: { title: 'I Kissed the Baby!', author: 'Mary Murphy', why: 'Bold black-and-white animals and one question asked again and again.' } },
  { toy:  { emoji: '🧸', hue: 'peach', name: 'A soft doll', find: 'soft dolls', query: 'soft baby doll for infants', why: 'A friendly face that is light enough to hold and safe to chew.' },
    book: { title: 'Guess How Much I Love You', author: 'Sam McBratney', why: 'Two hares trying to measure how much they love each other.' } },
  { toy:  { emoji: '🧶', hue: 'rose', name: 'A soft cloth ball', find: 'cloth balls', query: 'soft cloth ball for babies', why: 'Small enough to grasp, and soft enough to drop on a nose.' },
    book: { title: 'Ten Little Fingers and Ten Little Toes', author: 'Mem Fox and Helen Oxenbury', why: 'A rhyme about babies everywhere, with fingers and toes to count.' } },
  { toy:  { emoji: '🧵', hue: 'sky', name: 'Soft cloth blocks', find: 'cloth blocks', query: 'soft cloth blocks for babies', why: 'Different textures to feel, squash and mouth.' },
    book: { title: 'The Going to Bed Book', author: 'Sandra Boynton', why: 'Animals on a boat getting ready for bed, in bouncy rhyme.' } },

  // Months 7–12: from the 7–12 months lists.
  { toy:  { emoji: '🥣', hue: 'amber', name: 'Plastic bowls', find: 'baby bowls', query: 'baby plastic stacking bowls', why: 'Perfect for dropping things into and tipping them out again.' },
    book: { title: 'Tickle, Tickle', author: 'Helen Oxenbury', why: 'Babies splashing, squelching and tickling, a few words to a page.' } },
  { toy:  { emoji: '🛁', hue: 'sky', name: 'Bath toys', find: 'bath toys', query: 'baby bath toys', why: 'Things to pour, float and splash, always with you right beside the tub.' },
    book: { title: 'Fuzzy Yellow Ducklings', author: 'Matthew Van Fleet', why: 'Textures to stroke, and pages that fold out into animals.' } },
  { toy:  { emoji: '🛋️', hue: 'mint', name: 'Soft things to crawl over', find: 'soft climbers', query: 'baby soft foam climbing blocks', why: 'Cushions or foam shapes on the floor make a small hill to conquer.' },
    book: { title: 'Barnyard Dance!', author: 'Sandra Boynton', why: 'A stomping, clapping rhyme that is hard to sit still for.' } },
  { toy:  { emoji: '🧤', hue: 'rose', name: 'A puppet', find: 'hand puppets', query: 'baby hand puppet', why: 'On your hand it can talk, hide and pop back up.' },
    book: { title: 'Baby Touch and Feel: Animals', author: 'DK', why: 'Photographs of animals with a patch to feel on every page.' } },
  { toy:  { emoji: '🚗', hue: 'peach', name: 'A toy car or truck', find: 'toy cars', query: 'baby toy car large wheels', why: 'Wheels to spin, and something to push along while crawling.' },
    book: { title: 'Hand, Hand, Fingers, Thumb', author: 'Al Perkins', why: 'Monkeys drumming to a beat you will end up tapping too.' } },
  { toy:  { emoji: '👶', hue: 'lavender', name: 'A baby doll', find: 'baby dolls', query: 'soft baby doll first doll', why: 'Someone small to hold and pat as pretending begins.' },
    book: { title: 'Time for Bed', author: 'Mem Fox', why: 'Animal parents saying goodnight, one gentle rhyme at a time.' } },

  // Months 13–23: from the 1-year-olds lists.
  { toy:  { emoji: '📦', hue: 'amber', name: 'A cardboard box', find: 'play boxes', query: 'cardboard playhouse box for toddlers', why: 'To climb into, push about and fill. Often the best toy in the house.' },
    book: { title: 'Big Red Barn', author: 'Margaret Wise Brown', why: 'A day on the farm, with every animal and the sound it makes.' } },
  { toy:  { emoji: '⚽', hue: 'mint', name: 'Balls, large and small', find: 'toddler balls', query: 'toddler ball set', why: 'To roll, carry and chase now that {baby} is on the go.' },
    book: { title: 'Hug', author: 'Jez Alborough', why: 'Nearly a single word, and a little chimp looking for a hug.' } },
  { toy:  { emoji: '🧸', hue: 'rose', name: 'A stuffed animal', find: 'stuffed animals', query: 'toddler stuffed animal', why: 'A companion to carry around and tuck in.' },
    book: { title: 'Blue Hat, Green Hat', author: 'Sandra Boynton', why: 'Animals getting dressed, and one who keeps getting it wrong.' } },
  { toy:  { emoji: '🛒', hue: 'sky', name: 'A toy stroller', find: 'toy strollers', query: 'toddler toy doll stroller', why: 'Something to push along that also gives the doll a ride.' },
    book: { title: 'Each Peach Pear Plum', author: 'Janet and Allan Ahlberg', why: 'An I-spy rhyme with someone hiding in every picture.' } },
  { toy:  { emoji: '🖊️', hue: 'lavender', name: 'Wide washable markers', find: 'washable markers', query: 'toddler washable non toxic markers', why: 'Non-toxic, with big paper, for making bold marks.' },
    book: { title: 'Chicka Chicka Boom Boom', author: 'Bill Martin Jr. and John Archambault', why: 'The alphabet racing up a coconut tree, in a chant.' } },
  { toy:  { emoji: '🧣', hue: 'peach', name: 'Scarves and bags for dressing up', find: 'dress-up scarves', query: 'toddler dress up play scarves', why: 'Simple dress-up for trying on being someone else, with you nearby.' },
    book: { title: 'Owl Babies', author: 'Martin Waddell', why: 'Three owlets waiting for their mother to come home.' } },
  { toy:  { emoji: '🎶', hue: 'mint', name: 'Songs and rhymes to play', find: 'toddler songs', query: 'toddler songs and nursery rhymes music', why: 'Simple songs to sing along and move to.' },
    book: { title: 'Polar Bear, Polar Bear, What Do You Hear?', author: 'Bill Martin Jr. and Eric Carle', why: 'Zoo animals and the noises they make, to roar along with.' } },
  { toy:  { emoji: '🚚', hue: 'amber', name: 'A realistic toy truck', find: 'toy trucks', query: 'toddler toy truck', why: 'It looks like the real ones {baby} points at in the street.' },
    book: { title: 'The Snowy Day', author: 'Ezra Jack Keats', why: 'A boy called Peter exploring the first snow.' } },
  { toy:  { emoji: '🛏️', hue: 'rose', name: "A doll and a doll's bed", find: 'doll beds', query: 'toddler doll with doll bed', why: 'For putting someone else to bed for a change.' },
    book: { title: 'Press Here', author: 'Hervé Tullet', why: 'Press the dot, turn the page, and see what you did.' } },
  { toy:  { emoji: '📞', hue: 'sky', name: 'A toy phone', find: 'toy phones', query: 'toddler toy phone', why: 'For chatting away as the words start to come.' },
    book: { title: 'Llama Llama Red Pajama', author: 'Anna Dewdney', why: 'Bedtime, and a little llama who wants his mama, in rhyme.' } },
  { toy:  { emoji: '📍', hue: 'lavender', name: 'A large pegboard', find: 'pegboards', query: 'toddler large pegboard jumbo pegs', why: 'Big pegs to push in and pull out, good work for small fingers.' },
    book: { title: 'Goodnight, Goodnight, Construction Site', author: 'Sherri Duskey Rinker', why: 'Big trucks finishing work and settling down to sleep.' } },

  // Month 24: the baby is two, from the 2-year-olds lists.
  { toy:  { emoji: '🔺', hue: 'peach', name: 'Things to sort', find: 'sorting toys', query: 'toddler sorting toy shapes colors', why: 'By size, shape or colour. Sorting is a puzzle {baby} is ready for.' },
    book: { title: 'Dinosaur vs. Bedtime', author: 'Bob Shea', why: 'A small dinosaur roars through his day until bedtime wins.' } },
]

// The featured toy and book for the baby's month (1–24; younger counts as
// month 1, older as month 24).
export function featuredForAge(ageInMonths) {
  const age = Number.isFinite(ageInMonths) ? ageInMonths : 0
  return FEATURED[Math.max(1, Math.min(24, age)) - 1]
}

// The picks for a baby of this age. Younger than the first band or older
// than the last falls to the nearest one.
export function suggestionsForAge(ageInMonths) {
  const age = Number.isFinite(ageInMonths) ? ageInMonths : 0
  return BANDS.find(b => age <= b.max) || BANDS[BANDS.length - 1]
}

const AFFILIATE_TAG = import.meta.env?.VITE_AMAZON_TAG || ''
export const hasAffiliateLinks = Boolean(AFFILIATE_TAG)

// A store search for these words.
export function shopLink(query) {
  const url = new URL('https://www.amazon.com/s')
  url.searchParams.set('k', query)
  if (AFFILIATE_TAG) url.searchParams.set('tag', AFFILIATE_TAG)
  return url.toString()
}

export const toyLink = toy => shopLink(toy.query)
export const bookLink = book => shopLink(`${book.title} ${book.author} board book`)
