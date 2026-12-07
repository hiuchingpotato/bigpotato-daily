import type { Answer, Prompt } from '../herd/prompts'
import { EXTRAS } from './extra'

/**
 * Herd Mentality's questions, with the answers a crowd actually gives and roughly how
 * often. Picture the crowd as mostly British (Big Potato's players), so answers and
 * weights lean UK, with room for everyone else. The bank is split:
 *
 * - SHARED (~70%): everyday topics, answered the way a British crowd would. The UK word
 *   is the answer and the US word an alias (crisps/chips, biscuit/cookie, mum/mom), and
 *   famous US answers stay on the lists, lower down, so Americans aren't marked wrong.
 * - WORLD (~30%): universal topics (animals, food, colours, landmarks, global stars and
 *   brands) where non-western answers carry real weight (naan, Diwali, Burj Khalifa).
 *
 * One question per line:  Question|Answer/alias/alias:weight|Answer:weight|...
 * Weights are rough shares of the crowd, summing to about 100, most popular first.
 * Aliases are only other ways of saying the same answer; matching already forgives
 * case, accents, punctuation, "the", plurals, small typos and the question's own words.
 */
const SHARED = `
Name a breakfast cereal.|Weetabix:24|Cornflakes:20|Coco Pops/cocoa krispies/cocoa puffs:10|Rice Krispies/rice bubbles:8|Shreddies:7|Frosties/frosted flakes:7|Special K:5|Crunchy Nut/crunchy nut cornflakes:4|Cheerios:4|Bran Flakes:3|Shredded Wheat:2|Granola:2|Muesli:2|Ready Brek:1|Lucky Charms:1
Name a famous Steven or Steve.|Steven Spielberg/spielberg:24|Steve Jobs/jobs:18|Steven Gerrard/gerrard/stevie g:12|Stephen Fry/fry:9|Stephen King/king:8|Steve Irwin/irwin:7|Stephen Hawking/hawking:6|Steve Coogan/coogan/alan partridge:3|Steve Martin:2|Steve Carell/carell:2|Stephen Graham:2|Steve Redgrave/redgrave:2|Stephen Merchant/merchant:1|Stephen Mulhern/mulhern:1|Steve Davis:1|Steve Harvey/harvey:1|Steven Tyler/tyler:1
What is the worst vegetable?|Brussels sprouts/sprouts:44|Celery:9|Aubergine/eggplant:7|Beetroot/beets:7|Mushroom:6|Cauliflower:5|Broccoli:5|Swede/rutabaga:4|Turnip:3|Peas:3|Kale:3|Cabbage:2|Parsnip:1|Okra:1|Butter beans/lima beans:1
Describe chocolate in one word.|Delicious:30|Yummy/yum:13|Sweet:12|Heavenly:7|Addictive:7|Creamy:6|Rich:5|Smooth:5|Indulgent:4|Moreish:3|Scrumptious/scrummy:3|Life:2|Happiness:2|Brown:1
What's another name for a toilet?|Loo:34|Bathroom:12|Lavatory/lav:10|Bog:10|WC/water closet:7|Restroom:5|Throne:5|Khazi/karzy:3|John:3|Washroom:2|Little boys' room/little girls' room:2|Privy:2|Head:1|Dunny:1|Latrine:1
You can take one item to a desert island. What is it?|Knife/penknife/swiss army knife/pocket knife:24|Phone/mobile/mobile phone/cell phone:12|Book:10|Lighter/matches:10|Water:8|Boat:7|Rope:5|Tent:4|Fishing rod/fishing pole:3|Hammock:3|Sun cream/sunscreen:2|Guitar:2|Wine:2|Axe:2|Satellite phone:1
Name a famous wizard.|Harry Potter/harry:34|Gandalf:28|Merlin:16|Dumbledore:12|Voldemort:3|The Wizard of Oz/oz:3|Rincewind:2|Doctor Strange:1|Sorcerer's Apprentice/mickey mouse:1
What's the best cookie or biscuit to dunk in a hot drink?|Digestive/chocolate digestive:26|Hobnob:16|Rich Tea:14|Ginger nut/ginger snap:10|Oreo:7|Custard Cream:6|Biscoff/lotus:5|Shortbread:4|Bourbon:4|Chocolate chip cookie/chocolate chip:3|Biscotti:2|Jaffa Cake:1|Malted Milk:1|Graham cracker:1
What's the best pizza topping?|Pepperoni:34|Mushroom:11|Ham:10|Pineapple/hawaiian:10|Cheese/extra cheese:8|Chicken:6|Olives:4|Sausage:3|Onion:3|Peppers/bell peppers:3|Jalapenos:3|Anchovies:2|Sweetcorn/corn:2|Spicy beef/beef:1
Name a famous ship.|Titanic:58|Mary Rose:7|HMS Victory/victory:6|Mayflower:6|Cutty Sark:5|Black Pearl:4|Noah's Ark/ark:4|Queen Mary:3|Enterprise/starship enterprise:2|Bismarck:2|Santa Maria:1|Golden Hind:1|QE2/queen elizabeth 2:1
Name something you take to the beach.|Towel:36|Sun cream/sunscreen/suncream/sunblock:22|Bucket and spade/bucket/spade/pail and shovel:12|Windbreak:6|Swimming costume/swimsuit/cossie/bathing suit:6|Sunglasses:5|Umbrella/parasol:3|Cool box/cooler:3|Book:2|Deckchair/beach chair:2|Ball/football:2|Sandwiches:1
What's the best day of the week?|Saturday:48|Friday:34|Sunday:12|Wednesday:2|Thursday:2|Monday:1|Tuesday:1
Name a James Bond actor.|Sean Connery/connery:32|Daniel Craig/craig:30|Roger Moore/moore:16|Pierce Brosnan/brosnan:13|Timothy Dalton/dalton:4|George Lazenby/lazenby:3|David Niven/niven:1|Barry Nelson:1
Name a type of dog.|Labrador/lab:26|Spaniel/cocker spaniel/springer spaniel:8|German Shepherd/alsatian:7|Golden Retriever/retriever:7|Dachshund/sausage dog/wiener dog:7|Pug:5|Poodle:5|Staffordshire bull terrier/staffy/staffie:5|French Bulldog/frenchie:4|Beagle:4|Chihuahua:4|Jack Russell:4|Bulldog:3|Border Collie/collie:3|Cockapoo:3|Husky:2|Corgi:2|Dalmatian:1
What's the best flavour of crisps (or chips)?|Salt and vinegar:28|Cheese and onion:26|Plain/ready salted/original/salted:14|Prawn cocktail:8|Smoky bacon:5|Sour cream and onion/sour cream and chive:5|Salt and pepper:4|Barbecue/bbq:4|Roast chicken:2|Pickled onion/monster munch:2|Beef and onion:1|Jalapeno:1|Cheddar:1|Dill pickle/pickle:1|Ketchup:1
Name a Simpsons character.|Homer/homer simpson:46|Bart/bart simpson:26|Marge:8|Lisa:7|Mr Burns/burns:5|Ned Flanders/flanders:3|Krusty:2|Maggie:1|Apu:1|Moe:1
Name a Christmas song.|All I Want for Christmas Is You/all i want for christmas:22|Last Christmas:16|Fairytale of New York:16|Jingle Bells:10|Merry Xmas Everybody/merry christmas everybody:8|Silent Night:5|White Christmas:5|Driving Home for Christmas:5|Rudolph the Red-Nosed Reindeer/rudolph:3|Do They Know It's Christmas/band aid:3|I Wish It Could Be Christmas Everyday/i wish it could be christmas every day:3|Mistletoe and Wine:2|Step into Christmas:1|Feliz Navidad:1|Santa Claus Is Coming to Town:1
What's the best flavour of ice cream?|Vanilla:26|Chocolate:22|Mint choc chip/mint chocolate chip:14|Strawberry:10|Cookie dough:6|Salted caramel:6|Raspberry ripple:4|Rum and raisin:3|Cookies and cream:3|Rocky road:2|Pistachio:2|Neapolitan:1|Honeycomb:1
Name a type of cheese.|Cheddar:50|Brie:9|Mozzarella:8|Stilton:6|Red Leicester:4|Parmesan:4|Camembert:4|Wensleydale:3|Feta:3|Halloumi:2|Gouda:2|Blue cheese/blue:1|Edam:1|Swiss:1|American:1|Babybel:1
Name something you find in a garden or backyard.|Flowers:30|Grass/lawn:20|Shed:10|Tree:8|Gnome/garden gnome:7|Plants:5|Worms:4|Trampoline:4|Barbecue/bbq/grill:3|Pond:2|Hose/hosepipe:2|Swing/swing set:2|Washing line/clothesline:2|Bench:1
Name a famous queen.|Queen Elizabeth/elizabeth/elizabeth ii:54|Queen Victoria/victoria:12|Cleopatra:10|Freddie Mercury/freddie:5|Beyonce/queen bey:4|Elsa:3|Boudicca:3|Marie Antoinette:2|Mary Queen of Scots:2|Queen Camilla/camilla:2|Queen Latifah/latifah:1|Nefertiti:1|Anne Boleyn:1
Name a board game.|Monopoly:46|Scrabble:14|Cluedo/clue:12|Chess:7|Trivial Pursuit:5|Snakes and Ladders/chutes and ladders:4|Guess Who:3|Risk:2|Operation:2|Connect Four/connect 4:2|Buckaroo:1|Catan/settlers of catan:1|Mouse Trap:1
What's the best takeaway (or takeout)?|Chinese:28|Indian/curry:24|Pizza:18|Fish and chips/chippy:12|Kebab:5|Burger:4|Thai:3|Fried chicken/kfc:2|Sushi/japanese:2|Mexican/tacos:1|Nando's:1
Name a Disney film.|The Lion King:26|Frozen:22|Snow White:8|Aladdin:8|Beauty and the Beast:7|The Little Mermaid:6|Cinderella:5|Toy Story:4|Moana:3|Bambi:3|Mary Poppins:2|The Jungle Book:2|Encanto:2|Fantasia:1|Mulan:1
Name a sandwich filling.|Cheese:16|Ham:16|Tuna/tuna mayo:12|Egg/egg mayo/egg salad:10|Chicken:8|BLT/bacon lettuce and tomato:7|Cheese and pickle:7|Prawn mayo/prawn:5|Bacon:4|Turkey:3|Coronation chicken:3|Peanut butter and jam/peanut butter and jelly/pbj:3|Roast beef:2|Salami:1|Crisps/chips:1
What's the best time to wake up on a weekend?|9am/nine:38|10am/ten:24|8am/eight:15|11am/eleven:8|7am/seven:6|Noon/midday/12pm:5|6am/six:2|1pm:1|Whenever:1
Name a horror film.|The Exorcist:20|Halloween:12|Scream:10|It:10|The Shining:10|A Nightmare on Elm Street:7|Psycho:6|Saw:5|Jaws:4|The Conjuring:4|Friday the 13th:3|Get Out:2|28 Days Later:2|The Woman in Black:2|An American Werewolf in London:1|Shaun of the Dead:1|The Wicker Man:1
Name a Muppet.|Kermit/kermit the frog:50|Miss Piggy/piggy:24|Animal:8|Fozzie/fozzie bear:6|Gonzo:5|Elmo:3|Swedish Chef:2|Statler and Waldorf/statler/waldorf:1|Beaker:1
Name a famous Harry.|Harry Potter/potter:30|Harry Styles/styles:27|Prince Harry:26|Harry Kane/kane:6|Harry Houdini/houdini:3|Harry Hill:3|Harry Redknapp/redknapp:2|Dirty Harry:1|Harry Enfield/enfield:1|Harry Truman/truman:1|Harry Connick Jr:1
What's the best dip for chips (or fries)?|Ketchup/tomato ketchup/tomato sauce:40|Mayo/mayonnaise:20|Curry sauce:10|Gravy:8|Vinegar/malt vinegar:6|Garlic mayo/aioli:4|Barbecue sauce/bbq sauce/bbq:4|Cheese sauce/cheese:3|Ranch:2|Brown sauce/hp:2|Mustard:1
Name a word people say when they hurt themselves.|Ouch:40|Ow/oww:30|Argh/aargh:6|Ah/ahh:4|Damn:4|Oops:3|Ugh:3|Bloody hell:2|Yikes:2|Oof:2|Eek:1|Crikey:1|Bugger:1
Name a Kardashian or Jenner.|Kim/kim kardashian:56|Khloe:12|Kourtney:10|Kylie/kylie jenner:8|Kris/kris jenner:7|Kendall/kendall jenner:5|Rob:1|Caitlyn/caitlyn jenner:1
Name a type of shoe.|Trainers/sneakers:36|Boots:16|Heels/high heels:14|Flip flops/thongs:9|Sandals:8|Slippers:6|Wellies/wellington boots/wellingtons/rain boots:4|Loafers:3|Brogues/oxfords:2|Crocs:2|Doc Martens/dr martens/docs:2|Stilettos:1|Plimsolls/pumps:1
Name a gift you'd hate to receive.|Socks:36|Soap/toiletries/smellies:12|Christmas jumper/jumper/sweater:10|Underwear/pants:6|Candle:6|Gift card/voucher:5|Book:4|Tie:4|Mug:4|Fruitcake:3|Nothing:2|Money/cash:2|Regift:1
Name a superhero.|Batman:34|Superman:28|Spider-Man/spiderman:20|Iron Man:6|Wonder Woman:5|Captain America:3|Hulk:2|Thor:1|Wolverine:1
Name a cartoon dog.|Scooby-Doo/scooby:40|Snoopy:16|Gromit:12|Pluto:8|Bluey:6|Goofy:5|Brian/brian griffin:3|Odie:3|Dougal:2|Santa's Little Helper:2|Muttley:2|Clifford:1
Name a party game.|Musical chairs:24|Pass the parcel:20|Musical statues/freeze dance:12|Charades:10|Twister:7|Hide and seek:6|Pin the tail on the donkey:5|Sardines:4|Musical bumps:3|Truth or dare:3|Spin the bottle:2|Simon says:2|Duck duck goose:1
Name a pizza chain.|Domino's:40|Pizza Hut:28|Papa John's:14|Pizza Express:10|Franco Manca:2|Zizzi:2|Prezzo:1|Little Caesars:1|Sbarro:1
Name something people do on a Sunday.|Sunday roast/roast dinner/roast:22|Lie in/sleep in:22|Relax/chill:12|Go for a walk/walk:9|Watch football/watch sport:8|Church:5|Laundry/washing:5|Brunch:4|Gardening:4|Read the paper:3|Homework:3|Nothing:2|Car boot sale:1
Name a type of hat.|Beanie/bobble hat/woolly hat/toque:26|Baseball cap/cap:24|Top hat:12|Bowler hat/derby:8|Cowboy hat:7|Sun hat:5|Flat cap:5|Fedora:4|Beret:3|Bucket hat:3|Sombrero:2|Party hat:1
Name a reason to be late for work.|Traffic:30|Overslept/slept in/alarm:28|Train delayed/train/public transport/bus:14|Car broke down/car trouble:7|School run/kids:7|Weather/snow:4|Hangover:3|Lost keys/keys:2|Doctor's appointment/doctor:1|Dog:1|Flat tyre/flat tire/puncture:1|Leaves on the line:1
Name a famous wrestler.|Hulk Hogan/hogan:26|The Rock/dwayne johnson:26|John Cena/cena:14|Big Daddy:8|The Undertaker:7|Giant Haystacks/haystacks:6|Stone Cold Steve Austin/stone cold:5|Randy Savage/macho man:2|Ric Flair/flair:2|Andre the Giant:2|Triple H:1|Mick McManus/mcmanus:1
Name something you'd find in a kitchen drawer.|Cutlery/silverware:28|Knives:12|Spoons:9|Scissors:8|Forks:7|Tea towels/dish towels:7|Batteries:5|Takeaway menus/takeout menus/menus:5|Elastic bands/rubber bands:5|Tin opener/can opener:4|Sellotape/tape/scotch tape:3|Tin foil/foil/aluminium foil/aluminum foil:3|Cling film/clingfilm/plastic wrap:2
Name a TV detective.|Sherlock Holmes/sherlock/holmes:30|Poirot/hercule poirot:14|Columbo:10|Miss Marple/marple:8|Inspector Morse/morse:7|Luther:5|Vera:4|Jessica Fletcher/murder she wrote:4|Inspector Gadget/gadget:3|Barnaby/midsomer murders:3|Frost/a touch of frost:2|Taggart:2|Magnum/magnum pi:2|Inspector Clouseau/clouseau:2|Lewis:1|Monk:1|Bergerac:1
Name something people collect.|Stamps:32|Coins:22|Stickers/football stickers:8|Trading cards/pokemon cards/cards:8|Records/vinyl:6|Shoes/trainers/sneakers:4|Comics:3|Fridge magnets/magnets:3|Postcards:3|Dolls:2|Rocks:2|Antiques:2|Funko Pops:1|Teddy bears:1|Thimbles:1
Name a famous cat.|Garfield:30|Tom/tom and jerry:18|Sylvester:9|The Cat in the Hat:8|Puss in Boots:6|Cheshire Cat:6|Hello Kitty:4|Felix:4|Jess:4|Bagpuss:4|Grumpy Cat:3|Larry/larry the cat:2|Salem:1|Simba:1|Mog:1
What's the worst chore?|Ironing:28|Cleaning the toilet/toilet:20|Washing up/dishes/doing the dishes:18|Hoovering/vacuuming:10|Laundry:7|Dusting:6|Taking out the bins/bins/taking out the trash/trash:5|Cleaning the oven/oven:3|Mopping:2|Making the bed:2
Name a word that rhymes with 'cat'.|Hat:34|Bat:22|Mat:18|Rat:12|Sat:6|Fat:4|Pat:2|Flat:1|Chat:1
Name something you can't live without.|Phone:40|Tea:10|Water:10|Family:8|Coffee:8|Food:5|Internet/wifi:5|Chocolate:3|Music:3|Air:3|Love:2|Bed:1|Dog:1
Name a children's TV show.|Peppa Pig/peppa:16|Teletubbies:12|Blue Peter:10|Bluey:10|Sesame Street:8|SpongeBob/spongebob squarepants:7|Thomas the Tank Engine/thomas:6|Paw Patrol:5|In the Night Garden:4|Postman Pat:4|Bob the Builder:4|Hey Duggee:3|Fireman Sam:3|Tweenies:2|Mr Tumble/something special:2|Barney:1|Dora the Explorer/dora:1|Blue's Clues:1
What's the best cocktail?|Mojito:22|Pornstar Martini/passion fruit martini:14|Espresso martini:12|Pina colada:10|Margarita:10|Cosmopolitan/cosmo:6|Sex on the Beach:6|Aperol spritz/spritz:5|Long Island Iced Tea:4|Martini:3|Daiquiri:2|Bloody Mary:2|Old Fashioned:2|Mai Tai:1|Pimm's:1
Name an Elvis song.|Hound Dog:26|Jailhouse Rock:16|Suspicious Minds:14|Blue Suede Shoes:10|Can't Help Falling in Love:10|Love Me Tender:6|All Shook Up:5|Heartbreak Hotel:5|Return to Sender:3|Always on My Mind:2|In the Ghetto:2|Viva Las Vegas:1
What's the best thing about Christmas?|Presents/gifts:34|Food/dinner/christmas dinner:24|Family:22|Time off/holidays/vacation:5|Decorations/christmas tree:4|Snow:2|Christmas films/christmas movies:2|Carols/music:2|Pigs in blankets:2|Seeing the kids happy/kids:1|Chocolate:1|Santa:1|Crackers:1
What's the worst job?|Toilet cleaner/cleaning toilets:24|Bin man/binman/refuse collector/garbage collector:14|Sewer worker/sewers:12|Call centre/call center/telemarketer:10|Traffic warden/parking attendant:8|Undertaker/mortician:6|Teacher:4|Dentist:3|Fast food worker:3|Accountant:3|Tax collector/taxman:3|Cleaner:3|Politician:2
Name a reason you'd call in sick.|Flu:24|Cold:16|Food poisoning:12|Stomach bug/upset stomach/tummy bug:10|Migraine/headache:10|Hangover:8|Covid:6|Bad back/back pain:5|Mental health day:3|Being sick/vomiting/sickness:3|Toothache:2|Fever/temperature:1
Name a sweet (or candy) that comes in a packet.|Haribo/gummy bears:24|Skittles:12|Maltesers:10|Wine gums:10|M&M's/mms:8|Fruit pastilles:7|Starburst:6|Smarties:5|Jelly babies:5|Jelly beans:3|Percy Pigs:3|Sour Patch Kids:1|Twizzlers:1|Nerds:1|Jolly Ranchers:1
Name something you'd take on a picnic.|Sandwiches:38|Blanket/rug/picnic blanket:18|Hamper/basket/picnic basket:8|Crisps/chips:8|Scotch eggs:4|Sausage rolls:4|Fruit:4|Drinks:4|Strawberries:3|Wine:3|Cake:2|Napkins:2|Ants:1|Cheese:1
Name a potato dish.|Chips/fries/french fries:30|Mash/mashed potato:24|Roast potatoes/roasties:18|Jacket potato/baked potato:12|Hash browns:4|Potato salad:3|Wedges:3|Dauphinoise/gratin:2|Bubble and squeak:2|Croquettes:1|Rosti:1
Name something you find at a funfair or carnival.|Dodgems/bumper cars:22|Big wheel/ferris wheel:18|Candyfloss/cotton candy:18|Rollercoaster:8|Carousel/merry-go-round:8|Hook a duck:6|Waltzers:4|Coconut shy:4|Hot dogs:3|Toffee apple/candy apple/caramel apple:3|Ghost train/haunted house:3|Doughnuts/donuts:2|Clowns:1|Funnel cake:1
Name a TV chef.|Gordon Ramsay/ramsay/gordon:38|Jamie Oliver/jamie:18|Nigella Lawson/nigella:7|Gino D'Acampo/gino/dacampo/gino de campo/gino di campo:5|Julia Child:4|Guy Fieri:4|Mary Berry:3|Martha Stewart:3|Anthony Bourdain/bourdain:3|Delia Smith/delia:2|Heston Blumenthal/heston:2|Rick Stein:2|Emeril Lagasse/emeril:2|Paul Hollywood:2|Ina Garten/barefoot contessa:1|Rachael Ray:1|Ainsley Harriott/ainsley:1|James Martin:1|Hugh Fearnley-Whittingstall/hugh:1|Nadiya Hussain/nadiya:1|Keith Floyd:1|Marco Pierre White:1|Tom Kerridge:1|The Hairy Bikers:1|Ken Hom:1|Prue Leith:1|Raymond Blanc:1|Bobby Flay:1|Wolfgang Puck:1|Giada De Laurentiis/giada:1
Name something people do on a first date.|Dinner/meal/restaurant:40|Drinks/pub/bar:28|Cinema/movies/film:14|Coffee:8|Walk:3|Bowling:2|Crazy golf/mini golf:2|Kiss:1|Picnic:1|Gig/concert:1
What's the best thing to put on toast?|Butter:30|Jam/jelly:14|Baked beans/beans:12|Marmite/vegemite:10|Peanut butter:8|Nutella:5|Cheese:5|Avocado:5|Honey:3|Marmalade:3|Egg:2|Cinnamon sugar:1|Spaghetti hoops:1
What's the worst sound?|Nails on a chalkboard/nails on a blackboard:36|Alarm clock/alarm:20|Snoring:10|Baby crying/crying baby:8|Loud chewing/chewing:6|Screaming:4|Fork scraping a plate:4|Car alarm:4|Drilling:3|Dentist's drill:2|Mosquito:2|Vuvuzela:1
Name a game you play at a sleepover.|Truth or dare:44|Never have I ever:10|Would you rather:8|Spin the bottle:6|Charades:6|Twister:5|Pillow fight:5|Light as a feather:3|Hide and seek:3|Murder in the dark:3|Monopoly:2|Bloody Mary:2|Sardines:2
Name a famous Michael.|Michael Jackson/jackson:50|Michael Jordan/jordan:12|Michael Caine/caine:8|Michael McIntyre/mcintyre:6|Michael Phelps/phelps:4|Michael J Fox:4|Michael Scott:3|Michael Buble/buble:3|Michael Owen:3|Michael Schumacher/schumacher:2|Michael Douglas:2|Michael Palin/palin:2|Michael Sheen/sheen:1
What's the worst thing to step on barefoot?|Lego:64|Plug:14|Drawing pin/thumbtack/pin:6|Glass:5|Snail/slug:4|Nail:2|Dog poo/dog poop:2|Bee:1|Hot sand:1|Toy:1
Name a fictional bear.|Winnie the Pooh/pooh:36|Paddington:34|Baloo:7|Yogi Bear/yogi:6|Rupert:5|Fozzie:3|Ted:3|Care Bear:2|Lotso:1|Bungle:1|Smokey Bear/smokey:1|Teddy Ruxpin:1
Name a type of cake.|Chocolate:28|Victoria sponge:18|Carrot:14|Lemon drizzle/lemon:10|Cheesecake:7|Red velvet:5|Black Forest:4|Fruitcake/christmas cake:3|Birthday cake:3|Battenberg:3|Coffee cake/coffee and walnut:3|Angel food:1|Pound cake:1|Colin the Caterpillar:1
Name something you'd find in a handbag (or purse).|Wallet:28|Lipstick/makeup:18|Keys:16|Phone:12|Tissues:7|Hairbrush/brush:4|Gum/chewing gum:4|Receipts:3|Pen:3|Hand sanitiser/hand sanitizer:2|Mints:2|Snacks:1
Name a fictional pig.|Peppa Pig/peppa:42|Miss Piggy/piggy:18|Babe:12|Piglet:8|Wilbur:6|Porky Pig/porky:6|Percy Pig/percy:3|Napoleon:2|Hamm:1
Name a music festival.|Glastonbury:50|Coachella:14|Reading/reading and leeds:10|Download:5|Isle of Wight:4|Woodstock:4|Creamfields:2|Lollapalooza:2|Burning Man:2|Tomorrowland:2|Wireless:2|Latitude:1|Boardmasters:1|Bonnaroo:1|SXSW/south by southwest:1
Name a famous Jack.|Jack Sparrow/captain jack sparrow:16|Jack Whitehall/whitehall:12|Jack Nicholson/nicholson:12|Jack Black:12|Jack Grealish/grealish:8|Jack Dawson:6|Jack and the Beanstalk:5|Jack Frost:5|Jack the Ripper:5|Jack Skellington:4|Jack Reacher/reacher:3|Jack Bauer/bauer:2|Jack Ryan:2|Jack Harlow:2|Jack White:2|Jack Dee/dee:2|Jack Kerouac/kerouac:1
What's the best excuse for not doing homework?|The dog ate it:56|I forgot/forgot:16|Left it at home:12|Didn't understand it:4|I was sick/sick:4|Computer crashed/laptop broke:4|Lost it:3|Too much other homework:1|Family emergency:1
Name a famous ballet.|Swan Lake:54|The Nutcracker:32|Sleeping Beauty:4|Romeo and Juliet:3|Giselle:2|Cinderella:2|Don Quixote:1|Billy Elliot:1|Coppelia:1
Name a famous Charles or Charlie.|King Charles/prince charles/charles iii:46|Charles Dickens/dickens:20|Charles Darwin/darwin:16|Charlie Chaplin/chaplin:6|Ray Charles:3|Charlie Brown:2|Charles Xavier/professor x:2|Charlie Sheen/sheen:2|Charlie Bucket/charlie and the chocolate factory:1|Charles Leclerc/leclerc:1|Charles Barkley/barkley:1
Name something you'd see at a wedding.|Bride:30|Cake/wedding cake:22|Dress/wedding dress:14|Groom:8|Rings:8|Flowers/bouquet:6|Confetti:4|Dancing:3|Champagne/fizz:2|Vicar/priest/officiant:2|Speeches:2|Best man:1
Name a famous mouse.|Mickey Mouse/mickey:58|Jerry:16|Danger Mouse:6|Minnie Mouse/minnie:5|Stuart Little:4|Speedy Gonzales:3|Angelina Ballerina/angelina:2|Fievel:2|Remy:2|Mighty Mouse:1|Reepicheep:1
What's the most annoying habit?|Chewing loudly/loud chewing/chewing:30|Being late/lateness:14|Nail biting/biting nails:12|Interrupting:10|Being on your phone/phone:8|Sniffing:6|Snoring:5|Cracking knuckles/knuckle cracking:5|Leaving the toilet seat up/toilet seat:4|Tapping:3|Swearing:2|Burping:1
Name something you'd find at the beach.|Sand:30|Sea/ocean/water:18|Seagull:14|Shells/seashells:10|Waves:4|Crabs:4|Sandcastle:4|Ice cream:4|Pier:4|Deckchairs:2|Donkeys:2|Seaweed:2|Rocks/pebbles:2|Lifeguard:1|Surfers:1
What's the best snack?|Crisps/chips:34|Chocolate:26|Biscuits/cookies:8|Popcorn:8|Fruit:5|Nuts:3|Cheese:3|Sweets/candy:3|Toast:3|Crackers:2|Ice cream:2|Sausage roll:2|Pretzels:1
Name a famous Bob.|Bob Marley/marley:34|Bob the Builder:26|Bob Dylan/dylan:12|Bob Ross/ross:6|SpongeBob:6|Bob Geldof/geldof:5|Bob Mortimer/mortimer:4|Bob Hoskins:2|Bob Hope/hope:2|Bob Monkhouse/monkhouse:1|Bob Barker:1
Name a hairstyle.|Ponytail:24|Bob:18|Mullet:14|Buzz cut/crew cut:8|Bun:8|Pixie cut/pixie:6|Plaits/braids:6|Mohican/mohawk:6|Afro:4|Fringe/bangs:3|Dreadlocks/dreads:2|Quiff:2|Pigtails:1|The Rachel:1
What's the best thing to do on a rainy day?|Watch a film/watch a movie/film/movie:36|Read/read a book:14|Sleep/nap:10|Board games:10|Bake/baking:6|Watch TV/tv/netflix:6|Video games/gaming:5|Jigsaw puzzle/puzzle:4|Jump in puddles/puddles:3|Bath:2|Clean:1|Cook:1
Name a famous Lewis.|Lewis Hamilton/hamilton:62|Lewis Capaldi/capaldi:20|Lewis Carroll/carroll:8|C S Lewis/cs lewis:3|Lewis and Clark/meriwether lewis:2|Jerry Lewis:2|Leona Lewis:2|Huey Lewis:1
Name something you'd take on a long car journey.|Snacks/food:34|Music/playlist:14|Water/drinks:12|Sweets/candy:7|Phone charger/charger:7|Car games/games/i spy:6|Pillow:5|Map/sat nav/gps:4|Book:3|Headphones:3|Sick bag/barf bag:2|Blanket:1
Name a famous puppet.|Kermit:22|Sooty:14|Pinocchio:10|Miss Piggy:8|Elmo:7|Basil Brush:7|Punch and Judy/mr punch:6|Thunderbirds:4|Cookie Monster:4|Big Bird:3|Orville/orville the duck:3|Spitting Image:2|Gonzo:2|Oscar the Grouch/oscar:2|Ernie:2|Lamb Chop:1|Gordon the Gopher:1
Name a famous Taylor.|Taylor Swift/swift:62|Elizabeth Taylor/liz taylor:14|Roger Taylor:6|Taylor Lautner/lautner:5|Phil Taylor/the power:4|James Taylor:3|Taylor Hawkins/hawkins:2|Zachary Taylor:2|Taylor Kitsch/kitsch:1|Taylor Momsen/momsen:1|Taylor Sheridan/sheridan:1
Name a Lord of the Rings character.|Gandalf:34|Frodo:28|Gollum/smeagol:16|Aragorn:8|Legolas:5|Samwise/sam:4|Bilbo:3|Sauron:2|Gimli:2|Saruman:1
Name a famous cowboy.|John Wayne/wayne:34|Woody:22|Clint Eastwood/eastwood:16|Billy the Kid:6|The Lone Ranger:6|Buffalo Bill:4|Roy Rogers:3|Wild Bill Hickok:2|Wyatt Earp:2|Butch Cassidy:2|Jesse James:2|Yosemite Sam:1|Lucky Luke:1
Name a famous ghost.|Casper:44|Moaning Myrtle:10|Beetlejuice:7|Slimer:6|Bloody Mary:6|Nearly Headless Nick:5|The Headless Horseman:4|Jacob Marley/marley:4|Ghost of Christmas Past:3|Sam Wheat/patrick swayze:3|The Canterville Ghost/canterville:2|Anne Boleyn:1|Blinky:1
Name a fictional school.|Hogwarts:50|Grange Hill:8|Rydell High:6|Waterloo Road:5|St Trinian's:5|Springfield Elementary:5|Malory Towers:4|Xavier's School/xaviers:3|East High:3|Bash Street School/bash street:2|Bayside High:2|Sunnydale High:1|Hill Valley High:1|Degrassi:1|Shermer High:1|North Shore High:1
Name something you can't do with your eyes open.|Sneeze:60|Sleep:24|Blink:6|Dream:4|Wink:2|Meditate:2|Kiss:1|Relax:1
Name something people forget.|Keys:28|Birthdays:18|Names:16|Passwords:10|Phone:8|Anniversary:6|Glasses:4|Umbrella:3|Wallet:3|Shopping bags/bag for life:2|Shopping list:2|Lunch:2
Name a famous Mark.|Mark Zuckerberg/zuckerberg:24|Mark Wahlberg/wahlberg:18|Mark Twain/twain:8|Mark Hamill/hamill:8|Mark Ruffalo/ruffalo:6|Mark Wright:5|Mark Ronson/ronson:4|Mark Owen:4|Marc Anthony:3|Mark Cuban/cuban:2|Mark Knopfler/knopfler:2|Mark Rylance/rylance:2|Mark Strong:2|Mark Cavendish/cavendish:2|Marc Bolan/bolan:2|Mark Spitz/spitz:1|Mark Labbett/the beast:1
Name a famous Matt or Matthew.|Matt Damon/damon:32|Matt LeBlanc/leblanc:14|Matt Smith:12|Matt Lucas/lucas:10|Matthew McConaughey/mcconaughey:8|Matthew Perry/perry:8|Matt Groening/groening:4|Matt Hancock/hancock:4|Matt Baker:2|Matty Healy/healy:2|Matt Dillon/dillon:1|Matt Bomer/bomer:1|Matthew Macfadyen/macfadyen:1|Matt Le Tissier/le tissier:1
What's the best gift to receive?|Money/cash:30|Chocolate:12|Jewellery/jewelry:12|Voucher/gift card:8|Holiday/a trip/vacation/experience:8|Flowers:6|Clothes:5|Perfume:5|Book:4|Phone:3|Gadget/tech:2|Puppy:2
Name a famous horse.|Black Beauty:26|Red Rum:16|Seabiscuit:6|Shergar:6|Pegasus:6|Shadowfax:5|Spirit:5|Joey:5|Mr Ed:4|Trigger:4|Silver:3|Bullseye:3|Boxer:3|Secretariat:2|Maximus:2|Desert Orchid:1|Frankel:1
Name a famous Chris.|Chris Hemsworth/hemsworth:20|Chris Evans/evans:20|Chris Martin/martin:14|Chris Pratt/pratt:10|Chris Rock/rock:8|Christopher Columbus/columbus:6|Chris Hoy/hoy:5|Chris Pine/pine:4|Chris Moyles/moyles:3|Chris Tarrant/tarrant:3|Chris Packham/packham:2|Chris Tucker/tucker:1|Chris Farley/farley:1|Chris Hadfield/hadfield:1|Chris Stapleton/stapleton:1
Name something that makes you cry.|Sad film/sad movie/film/movie:28|Onions/chopping onions:20|A breakup/heartbreak:12|Weddings/happy tears:8|Sad song/music:6|Titanic:5|Stubbing your toe/pain:4|Missing family/homesickness:4|The Notebook:3|Marley and Me:3|Sad book/book:2|Stress:2|Christmas adverts/john lewis advert:2|Babies:1
Name a famous Tom.|Tom Cruise/cruise:26|Tom Hanks/hanks:24|Tom Holland/holland:12|Tom Jones:10|Tom Hardy/hardy:8|Tom Daley/daley:5|Tom Hiddleston/hiddleston:4|Tom Brady/brady:3|Tom Selleck/selleck:1|Tom Petty/petty:1|Tom Thumb:1|Tom Ford:1|Tom and Jerry/tom cat:1|Tom Kerridge/kerridge:1|Tom Fletcher:1
What's the best Monopoly piece?|Dog/scottie dog:32|Car/racing car:24|Top hat/hat:14|Boot:8|Iron:6|Battleship/ship:6|Thimble:4|Cat:3|Wheelbarrow:2|Penguin:1|Dinosaur/t rex:1
Name a fairy tale.|Cinderella:28|Snow White:16|Little Red Riding Hood/red riding hood:16|Goldilocks/goldilocks and the three bears:10|Hansel and Gretel:8|Jack and the Beanstalk:6|Sleeping Beauty:6|Rapunzel:5|The Three Little Pigs:3|Rumpelstiltskin:1|The Little Mermaid:1|Dick Whittington:1
Name something you'd find in a shed.|Spiders:26|Lawnmower/mower:20|Tools:18|Bike/bicycle:10|Spade/shovel:6|Paint:4|Junk:4|Plant pots:3|Rake:3|Ladder:3|Hose:2|Wheelbarrow:1|Cobwebs:1
Name a TV talent show.|Britain's Got Talent/bgt:26|The X Factor:26|Strictly Come Dancing/strictly:12|The Voice:10|Pop Idol:6|American Idol:5|The Masked Singer:4|America's Got Talent/agt:3|Stars in Their Eyes:3|Opportunity Knocks:2|Fame Academy:1|Dancing with the Stars:1|New Faces:1
Name a type of sauce.|Ketchup/tomato sauce:30|Mayo/mayonnaise:12|Brown sauce/hp:10|Gravy:10|BBQ/barbecue:8|Mustard:6|Soy sauce/soy:4|Mint sauce:3|Sweet chilli/sweet chili:3|Hot sauce:3|Pesto:2|Worcestershire:2|Tabasco:1|Sriracha:1|Ranch:1|Salsa:1|Bread sauce:1
What do you shout on a rollercoaster?|Aaargh/argh/ahh/ah:38|Wheee/whee:22|Help:12|Woohoo:10|Oh my gosh/oh my god/omg:8|Stop:4|Mum/mom/mummy/mommy:3|Yeehaw:2|Faster:1|No:1
Name a famous Mary.|Mary Poppins/poppins:34|Mary Berry/berry:20|Mary Queen of Scots:12|Mary Had a Little Lamb:8|Mary Shelley/shelley:5|Mary J Blige/blige:4|Mary Jane/mary jane watson:4|Mary Portas/portas:3|Mary-Kate Olsen/mary kate:3|Mary Tyler Moore:2|Mary Beard/beard:2|Bloody Mary/mary i/queen mary:2|Mary Pickford/pickford:1|Mary Lou Retton:1|Mary Earps/earps:1
What's the most useful kitchen gadget?|Kettle:30|Air fryer:22|Microwave:14|Toaster:10|Blender:5|Coffee machine/coffee maker:5|Tin opener/can opener:4|Food processor:3|Dishwasher:3|Peeler:2|Slow cooker/crockpot:2
Name a word you'd use to describe a baby.|Cute:42|Adorable:14|Tiny/small/little:12|Sweet:8|Precious:6|Beautiful:4|Chubby:4|Loud:4|Smelly:3|Innocent:2|Bundle of joy:1
What's the best breakfast drink?|Tea:44|Coffee:32|Orange juice/oj:16|Milk:3|Smoothie:2|Apple juice:1|Water:1|Hot chocolate:1
Name a famous Ben.|Big Ben:26|Ben Affleck/affleck:18|Ben Stiller/stiller:12|Ben and Jerry's:8|Ben 10:6|Ben Stokes/stokes:6|Ben Shephard/shephard:4|Ben Franklin/benjamin franklin/franklin:4|Ben Kingsley/kingsley:4|Ben Kenobi/obi-wan kenobi:3|Ben Fogle/fogle:3|Ben Whishaw/whishaw:2|Ben Nevis:2|Ben Platt:1|Gentle Ben:1
Name a chocolate bar.|Dairy Milk/cadbury dairy milk:22|Mars:14|Kit Kat:14|Twix:10|Snickers/marathon:10|Galaxy:7|Crunchie:4|Wispa:4|Toblerone:3|Twirl:3|Double Decker:2|Milky Way:2|Yorkie:1|Hershey's:1|Reese's/reeses cups:1|Boost:1|Picnic:1
What's the worst thing about Monday?|Work/going to work:48|Waking up/alarm:18|The weekend's over/end of the weekend:12|School:6|Traffic:4|Meetings:4|Being tired/tired:3|Commute:2|Emails:2|Everything:1
Name a type of salad.|Caesar:40|Greek:14|Coleslaw:12|Potato:8|Garden:5|Pasta:5|Fruit:4|Waldorf:3|Chicken:3|Caprese:2|Nicoise:2|Cobb:1
Name something you do before bed.|Brush teeth/teeth:50|Read:14|Scroll on my phone/phone:10|Shower/bath:8|Watch TV/tv:6|Skincare:3|Set an alarm/alarm:3|Drink water/water:2|Lock the doors/lock up:2|Go to the toilet/toilet:2
Name a word that goes before 'ball'.|Foot/football:34|Snow/snowball:12|Basket/basketball:10|Net/netball:6|Meat/meatball:6|Base/baseball:5|Hand/handball:5|Volley/volleyball:5|Eye/eyeball:3|Dodge/dodgeball:3|Pin/pinball:2|Golf/golf ball:2|Cricket/cricket ball:2|Odd/oddball:1
Name a famous Victoria.|Victoria Beckham/beckham/posh:58|Queen Victoria:30|Victoria Wood/wood:6|Victoria Justice/justice:2|Victoria's Secret:1|Victoria Azarenka/azarenka:1|Victoria Coren Mitchell:1|Victoria Pendleton/pendleton:1
Name a famous David.|David Beckham/beckham:30|David Attenborough/attenborough:26|David Bowie/bowie:16|David Tennant/tennant:6|David Walliams/walliams:5|David Hasselhoff/hasselhoff:4|David Copperfield/copperfield:3|David Cameron/cameron:3|David Jason:3|David Schwimmer/schwimmer:2|David Letterman/letterman:2|David Lynch/lynch:1
Name something you'd find on a desk.|Computer/laptop:30|Pen:20|Paper:10|Lamp:8|Stapler:8|Mug/coffee cup:6|Notebook/notepad:5|Pencil:4|Phone:3|Calendar:2|Plant:2|Sticky notes/post-it notes/post-its:2
Name a way to say goodbye.|Bye:26|See you later/see ya/see you:18|Cheerio:10|Ta-ta/ta-ra:8|Goodbye:6|Take care:6|Cheers:4|Later:4|Ciao:4|Adios:4|Farewell:3|Toodles/toodle-oo/toodle pip:2|Peace/peace out:1
What's the best fast food chain?|McDonald's/maccies/maccy d's:46|KFC:16|Burger King:10|Greggs:8|Subway:6|Five Guys:4|Nando's:4|Domino's:2|Taco Bell:1|Wendy's:1|Chick-fil-A:1|In-N-Out:1
Name a famous Anthony or Tony.|Anthony Hopkins/hopkins:32|Ant McPartlin/ant:14|Anthony Joshua/joshua:10|Tony Stark/iron man:8|Tony Blair/blair:8|Tony Hawk/hawk:6|Tony Soprano/soprano:4|Marc Anthony:4|Tony the Tiger:3|Anthony Bourdain/bourdain:2|Tony Bennett/bennett:2|Tony Robinson/baldrick:2|Carmelo Anthony/carmelo:1|Anthony Kiedis/kiedis:1
Name a reason to go to the pub (or a bar).|Drinks/beer/a pint:38|Friends/meet friends:20|Watch the football/watch the game/sports/football:14|Food:8|Quiz/pub quiz/trivia night/trivia:6|Celebration/birthday:6|After work:4|Pool/darts:2|Karaoke:1|Escape:1
Name a famous Pete or Peter.|Peter Pan/pan:30|Peter Kay/kay:14|Peter Rabbit/rabbit:12|Peter Parker/spider man:12|Peter Griffin/griffin:8|Peter Andre/andre:6|Peter Crouch/crouch:4|Pete Davidson/davidson:3|Peter Jackson:3|Pete Doherty/doherty:2|Peter Dinklage/dinklage:2|Peter Sellers/sellers:2|Pete Sampras/sampras:1|Peter Capaldi:1
What's the best way to spend a Friday night?|Pub/drinks/bar:28|Takeaway/takeout:26|Netflix/tv/sofa:18|Movie/film:8|Party:6|Date night/date:4|Dinner out/restaurant:4|Clubbing/dancing:2|Video games/games:2|Sleep:2
Name a type of cookie or biscuit.|Chocolate chip:18|Digestive:16|Custard cream:12|Bourbon:8|Oreo:8|Jaffa Cake:7|Hobnob:6|Shortbread:6|Ginger snap/ginger nut/gingerbread:5|Rich Tea:5|Jammie Dodger:3|Oatmeal raisin:2|Peanut butter:1|Snickerdoodle:1|Sugar cookie:1|Fortune cookie:1|Macaron/macaroon:1
Name a famous Jennifer.|Jennifer Aniston/aniston:32|Jennifer Lopez/jlo/j lo:28|Jennifer Lawrence/lawrence:18|Jennifer Saunders/saunders:6|Jennifer Garner/garner:5|Jennifer Coolidge/coolidge:4|Jennifer Hudson/hudson:3|Jennifer Connelly/connelly:1|Jennifer Love Hewitt/hewitt:1|Jennifer Ellison/ellison:1
Name a Friends character.|Joey:26|Chandler:20|Rachel:18|Ross:14|Phoebe:12|Monica:8|Gunther:1|Janice:1
Name a Star Wars character.|Darth Vader/vader:30|Luke Skywalker/luke:16|Yoda:16|Han Solo/han:10|Chewbacca/chewie:8|Princess Leia/leia:8|R2-D2/r2d2:4|C-3PO/c3po:3|Obi-Wan Kenobi/obi-wan:3|Baby Yoda/grogu:2
Name a Harry Potter character who isn't Harry.|Hermione:30|Ron:20|Dumbledore:14|Snape:10|Voldemort:8|Hagrid:8|Draco/malfoy/draco malfoy:4|Dobby:3|Neville:1|Sirius Black/sirius:1|Luna/luna lovegood:1
Name a Toy Story character.|Woody:40|Buzz Lightyear/buzz:34|Mr Potato Head/potato head:6|Jessie:6|Rex:4|Slinky/slinky dog:3|Hamm:2|Bo Peep:2|Andy:1|Lotso:1|Bullseye:1
Name a soft drink (fizzy drink or soda).|Coke/coca-cola/cola:40|Fanta:12|Pepsi:10|Sprite:10|Irn-Bru:6|Lemonade:6|Dr Pepper:5|Tango:4|7Up/seven up:3|Vimto:2|Lilt:1|Mountain Dew:1|Ginger ale:1
Name something you'd see at a birthday party.|Cake:40|Balloons:20|Presents/gifts:12|Candles:8|Party hats:4|Bouncy castle/bounce house:4|Party bags/goody bags:3|Games:3|Clown:2|Pinata:2|Magician:1|Banner:1
Name something people do on New Year's Eve.|Party:20|Fireworks:18|Drink/champagne:14|Count down/countdown:14|Kiss:10|Sing Auld Lang Syne/auld lang syne:8|Make resolutions/resolutions:6|Watch Big Ben/big ben:3|Stay up late:3|Watch Jools Holland/jools holland/hootenanny:2|Sleep:2|Watch the ball drop/ball drop:1|Dance:1
Name a Halloween costume.|Witch:24|Ghost:16|Vampire/dracula:14|Zombie:8|Skeleton:8|Pumpkin:5|Superhero:4|Cat:4|Mummy:4|Pirate:4|Devil:3|Frankenstein:3|Princess:2
Name something in the fridge.|Milk:40|Cheese:12|Butter:10|Eggs:6|Leftovers:6|Juice:4|Beer:4|Yoghurt/yogurt:4|Vegetables/veg:3|Ham:3|Ketchup:2|Light:2|Wine:2|Water:1
Name a famous rock band.|Queen:24|The Beatles:18|The Rolling Stones/the stones:12|Oasis:8|Led Zeppelin:7|ACDC/ac dc:5|Nirvana:4|Guns N' Roses/guns and roses:4|Pink Floyd:4|Metallica:3|Foo Fighters:3|Coldplay:3|Arctic Monkeys:3|Aerosmith:1|Muse:1
Name a Taylor Swift song.|Shake It Off:30|Love Story:18|Blank Space:10|Anti-Hero:8|You Belong With Me:8|Cruel Summer:6|We Are Never Ever Getting Back Together:6|Bad Blood:4|All Too Well:4|Look What You Made Me Do:3|22:2|Cardigan:1
Name a boy band.|One Direction/1d:32|Take That:18|Backstreet Boys:12|Westlife:10|Boyzone:6|NSYNC/n sync:4|BTS:4|McFly:3|JLS:3|Busted:2|Blue:2|East 17:2|New Kids on the Block:1|Jonas Brothers:1|Five/5ive:1
Name a girl group.|Spice Girls:44|Little Mix:18|Girls Aloud:10|Destiny's Child:7|Sugababes:6|All Saints:4|The Saturdays:2|Bananarama:2|Pussycat Dolls:2|The Supremes:2|Blackpink:2|Atomic Kitten:2|TLC:1|Fifth Harmony:1
Name a Disney princess.|Cinderella:24|Ariel:14|Belle:12|Snow White:12|Elsa:10|Jasmine:8|Aurora/sleeping beauty:6|Rapunzel:5|Moana:4|Mulan:3|Pocahontas:1|Tiana:1
Name a Pixar film.|Toy Story:40|Finding Nemo/nemo:18|Up:8|Monsters Inc:8|Cars:6|The Incredibles:6|Inside Out:4|Coco:3|Ratatouille:3|WALL-E:2|A Bug's Life:1|Brave:1
Name a Tom Hanks film.|Forrest Gump:40|Toy Story:14|Big:10|Cast Away:10|Saving Private Ryan:8|The Green Mile:6|Apollo 13:3|Philadelphia:2|Splash:2|You've Got Mail:2|Sleepless in Seattle:2|The Terminal:1
Name a Christmas film.|Home Alone:24|Elf:18|Love Actually:14|It's a Wonderful Life:6|The Grinch/how the grinch stole christmas:6|The Muppet Christmas Carol:6|The Polar Express:4|Die Hard:4|A Christmas Carol/scrooge:4|Miracle on 34th Street:3|The Snowman:3|Nativity:3|The Santa Clause:2|Jingle All the Way:2|The Holiday:2|Arthur Christmas:1
Name a Christmas decoration.|Tree/christmas tree:26|Fairy lights/lights:18|Tinsel:18|Baubles/ornaments:14|Star:6|Wreath:5|Angel:4|Stockings:3|Mistletoe:2|Candy cane:1|Snowman:1
Name one of Santa's reindeer.|Rudolph:46|Dasher:12|Comet:8|Blitzen:8|Prancer:6|Dancer:6|Cupid:5|Donner/donder:5|Vixen:4
Name something you'd find in a bathroom.|Toilet:30|Toothbrush:16|Bath/bathtub/tub:14|Shower:10|Sink:8|Towel:8|Soap:5|Toilet roll/loo roll/toilet paper:5|Mirror:2|Shampoo:2
Name something in a first aid kit.|Plasters/band-aids/bandaids:40|Bandage:22|Antiseptic/antiseptic wipes:10|Painkillers/paracetamol/tylenol/aspirin:6|Scissors:5|Tweezers:4|Gloves:3|Safety pins:3|Gauze:2|Thermometer:2|Ice pack:2|Sling:2
Name a job where you wear a uniform.|Police officer/police/cop/policeman:32|Nurse:16|Soldier:10|Firefighter/fireman:10|Postman/mail carrier/mailman:6|Pilot:5|Doctor:4|Chef:4|Flight attendant/air hostess:4|Paramedic:3|Security guard:2|Waiter:2|School pupil/pupil/schoolchildren:2|Referee:1
Name something you do at the gym.|Lift weights/weights/lifting/lift/lifting weights/weightlifting/weight lifting/weight training/pump iron:30|Run/treadmill/running:26|Cycle/spin/exercise bike:8|Sweat:6|Squats:6|Swim:4|Yoga:4|Stretch:4|Rowing:3|Sit-ups/crunches:3|Push-ups/press-ups:2|Take selfies/selfie:2
Name a famous Ryan.|Ryan Reynolds/reynolds:38|Ryan Gosling/gosling:32|Ryan Giggs/giggs:6|Ryan Seacrest/seacrest:5|Private Ryan/saving private ryan:4|Ryan Tubridy/tubridy:2|Ryan Tedder/tedder:2|Ryan Phillippe/phillippe:2|Ryan Lochte/lochte:2|Ryan Murphy:2|Ryan Coogler/coogler:2|Ryan Thomas:2|Ryan Garcia:1
Name a famous Emma.|Emma Watson/watson:46|Emma Stone/stone:20|Emma Thompson/thompson:12|Emma Bunton/baby spice:8|Emma Raducanu/raducanu:6|Emma Willis/willis:3|Emma Roberts/roberts:2|Emma Chamberlain/chamberlain:1
Name a famous John.|John Lennon/lennon:30|John Travolta/travolta:12|John Cleese/cleese:8|John Cena/cena:8|John Legend/legend:6|John Wayne/wayne:6|John Wick:5|John Lewis:4|John Bishop/bishop:3|John Candy/candy:3|John Krasinski/krasinski:3|John Bon Jovi/bon jovi:3|John Terry/terry:2|John Mayer/mayer:1|John Malkovich/malkovich:1
Name a famous Kevin.|Kevin Hart/hart:26|Kevin Bacon/bacon:18|Kevin Costner/costner:12|Kevin McCallister/kevin from home alone:12|Kevin the Teenager:6|Kevin Keegan/keegan:6|Kevin De Bruyne/de bruyne:6|Kevin James:4|Kevin Bridges/bridges:3|Kevin Durant/durant:2|Kevin Jonas:2|Kevin Malone:2|Kevin the Carrot:2
Name a famous Will or William.|Will Smith:38|Prince William:30|William Shakespeare/shakespeare:14|Will Ferrell/ferrell:6|Will Young:4|Will.i.am/william i am:3|Will Arnett/arnett:1|William Wallace/wallace:1|Will Poulter/poulter:1|Will Mellor/mellor:1
Name a famous Paul.|Paul McCartney/mccartney:34|Paul Hollywood/hollywood:18|Paul Rudd/rudd:10|Paul O'Grady/ogrady:8|Paul Walker/walker:6|Paul Newman/newman:4|Paul Mescal/mescal:4|Paul Simon/simon:3|Paul Scholes/scholes:3|Paul Pogba/pogba:2|Paul Daniels:2|Paul Weller/weller:2|Paul Gascoigne/gazza:2|Paul Revere/revere:1|Paul Bunyan/bunyan:1
Name a famous Jessica.|Jessica Alba/alba:26|Jessica Rabbit/rabbit:16|Jessica Simpson/simpson:14|Jessica Ennis/ennis/jessica ennis-hill:12|Jessica Biel/biel:8|Jessica Chastain/chastain:6|Jessica Fletcher/fletcher:6|Jessie J:4|Jessica Hynes/hynes:3|Jessica Lange/lange:2|Jessica Jones:2
Name a famous Kate or Katie.|Kate Middleton/princess kate/catherine princess of wales:36|Kate Moss/moss:16|Kate Winslet/winslet:14|Kate Bush/bush:8|Katy Perry/perry:8|Katie Price/price:6|Katie Holmes/holmes:4|Kate Hudson/hudson:3|Kate Garraway/garraway:2|Kate McKinnon/mckinnon:1
Name a famous Sarah.|Sarah Jessica Parker/sjp:34|Sarah Millican/millican:12|Sarah Ferguson/fergie:10|Sarah Michelle Gellar/buffy:10|Sarah Connor:8|Sarah Lancashire/lancashire:6|Sarah Paulson/paulson:4|Sarah Silverman/silverman:4|Sarah Harding/harding:3|Sarah Beeny/beeny:3|Sarah Snook/snook:2|Sarah Hyland/hyland:2|Sarah McLachlan/mclachlan:1|Sara Cox/sarah cox:1
Name a famous Bond villain.|Blofeld:36|Jaws:16|Goldfinger:14|Dr No:12|Oddjob:6|Le Chiffre:4|Scaramanga:4|Silva:3|Rosa Klebb:2|Zorin/max zorin:2|Mr Big:1
Name a type of sandwich.|BLT:22|Cheese toastie/toastie/grilled cheese:14|Club:12|Bacon butty/bacon sandwich/bacon sarnie:8|Ploughman's:6|Chip butty:6|Coronation chicken:4|Panini:4|Tuna melt:4|PB&J/pbj:3|Sub/hoagie/hero:3|Reuben:2|Philly cheesesteak/cheesesteak:2|Croque monsieur:2|Egg and cress:2|Cuban:1|Banh mi:1
Name a burger topping.|Cheese:38|Lettuce:12|Bacon:12|Tomato:9|Onion:8|Gherkins/pickles:8|Ketchup:4|Mayo/mayonnaise:3|Mustard:2|Jalapenos:1|Avocado:1|Fried egg/egg:1|Mushrooms:1
Name a doughnut (or donut) flavour.|Jam/jelly/raspberry:28|Chocolate:22|Glazed:14|Custard/boston cream:10|Sprinkles:8|Cinnamon sugar/cinnamon:6|Sugar/sugared:4|Strawberry:4|Caramel:3|Plain/powdered:2|Maple:1|Apple:1
Name a sitcom.|Friends:26|Only Fools and Horses:14|The Office:12|Fawlty Towers:8|Gavin and Stacey:8|The Big Bang Theory:5|The Simpsons:4|Blackadder:4|Frasier:3|Peep Show:2|The Vicar of Dibley:2|Seinfeld:2|Brooklyn Nine-Nine/brooklyn 99:2|Mrs Brown's Boys:2|How I Met Your Mother/himym:2|Cheers:1|Modern Family:1|Red Dwarf:1|Ghosts:1
Name a reality TV show.|Love Island:24|Big Brother:18|I'm a Celebrity/im a celeb/i'm a celebrity get me out of here:14|The Apprentice:10|The Only Way Is Essex/towie:6|Keeping Up with the Kardashians/the kardashians:6|Made in Chelsea:5|Gogglebox:4|Geordie Shore:3|Married at First Sight:3|The Traitors:3|Survivor:2|The Bachelor:2|Real Housewives:2|Jersey Shore:1
Name a famous comedian.|Peter Kay:12|Michael McIntyre/mcintyre:12|Rowan Atkinson/mr bean:10|Ricky Gervais/gervais:8|Billy Connolly/connolly:6|Jim Carrey/carrey:6|Robin Williams:6|Kevin Hart:6|Lee Evans:5|Jimmy Carr:5|Eddie Murphy/murphy:3|Sarah Millican/millican:3|Romesh Ranganathan/romesh:2|Victoria Wood:2|Eddie Izzard/izzard:2|Jerry Seinfeld/seinfeld:2|Chris Rock:2|Frankie Boyle:1|Dave Chappelle/chappelle:1|Steve Martin:1|Ellen DeGeneres/ellen:1
Name a famous magician.|Harry Houdini/houdini:30|David Copperfield/copperfield:20|Dynamo:14|David Blaine/blaine:12|Paul Daniels:8|Derren Brown:8|Penn and Teller:3|Tommy Cooper:2|Criss Angel:1|Siegfried and Roy:1|Merlin:1
Name a Disney villain.|Scar:22|Ursula:18|Maleficent:16|Cruella de Vil/cruella:14|Jafar:8|Captain Hook/hook:6|The Evil Queen:6|Gaston:4|Hades:2|Mother Gothel:2|Shere Khan:1|Hans:1
Name something you'd take on a camping trip.|Tent:46|Sleeping bag:16|Torch/flashlight:12|Marshmallows:4|Food:4|Camping stove/stove:4|Matches/lighter:3|Water:3|Insect repellent/bug spray:2|Pillow:1|Camping chair/chair:1|Map:1|Firewood:1
Name something you'd find in a toolbox.|Hammer:40|Screwdriver:24|Spanner/wrench:8|Nails:8|Screws:6|Pliers:5|Tape measure:4|Saw:2|Drill:1|Spirit level/level:1|Allen key:1
Name something you plug in.|Phone charger/charger:24|Kettle:14|TV/television:12|Computer/laptop:10|Hair dryer/hairdryer:10|Lamp:7|Toaster:6|Hoover/vacuum:5|Fridge:3|Iron:3|Microwave:3|Christmas lights:2|Hair straighteners/straighteners:2
Name a famous children's author.|Roald Dahl/dahl:40|Julia Donaldson/donaldson:12|J K Rowling/jk rowling/rowling:12|Dr Seuss/seuss:10|Enid Blyton/blyton:8|David Walliams/walliams:5|Beatrix Potter/potter:5|Jacqueline Wilson/wilson:3|A A Milne/aa milne/milne:2|Judy Blume/blume:1|Eric Carle/carle:1|Shel Silverstein/silverstein:1|Maurice Sendak/sendak:1|Lewis Carroll/carroll:1|Michael Morpurgo/morpurgo:1
Name a Roald Dahl book.|Charlie and the Chocolate Factory:38|Matilda:20|The BFG:12|James and the Giant Peach:10|The Witches:8|Fantastic Mr Fox:6|The Twits:4|George's Marvellous Medicine:1|Danny the Champion of the World:1
Name a nursery rhyme.|Twinkle Twinkle Little Star/twinkle twinkle:24|Humpty Dumpty:18|Baa Baa Black Sheep:12|Mary Had a Little Lamb:8|Jack and Jill:8|Hickory Dickory Dock:6|Incy Wincy Spider/itsy bitsy spider:6|Old MacDonald Had a Farm/old macdonald:4|Hey Diddle Diddle:3|Little Miss Muffet:2|The Wheels on the Bus:2|Three Blind Mice:2|The Grand Old Duke of York:2|Ring a Ring o' Roses/ring around the rosie:2|Sing a Song of Sixpence:1
Name a card game.|Snap:18|Poker:14|Uno:12|Rummy/gin rummy:10|Patience/solitaire:8|Blackjack/pontoon/twenty one:8|Cheat/bs:8|Go Fish:6|Bridge:4|Old Maid:3|Whist:2|Crazy Eights:2|Hearts:2|War:1|Spades:1
Name something you associate with Halloween.|Pumpkin:30|Trick or treat/trick or treating:18|Sweets/candy:12|Witch:8|Fancy dress/costume:8|Ghost:6|Bats:4|Skeleton:3|Spiders:3|Black cat:3|Vampire:2|Jack-o'-lantern:2|Apple bobbing/bobbing for apples:2|Haunted house:1
Name a fictional villain.|Darth Vader/vader:28|The Joker:22|Voldemort:16|Hannibal Lecter/hannibal:6|Thanos:6|Freddy Krueger/freddy:4|Scar:4|Cruella de Vil/cruella:4|Sauron:3|Dracula:2|Lex Luthor:2|Captain Hook:2|The Grinch:1
Name a famous duo.|Ant and Dec:22|Batman and Robin:12|Tom and Jerry:12|Laurel and Hardy:10|Wallace and Gromit:10|Morecambe and Wise:6|Bonnie and Clyde:5|Simon and Garfunkel:4|Romeo and Juliet:4|French and Saunders:3|Bert and Ernie:3|Sonny and Cher:2|Mario and Luigi:2|The Chuckle Brothers:2|Thelma and Louise:1|Penn and Teller:1|Hall and Oates:1|Key and Peele:1|Jedward:1
Name something you take on holiday (or vacation).|Passport:38|Suitcase:12|Sun cream/sunscreen:10|Swimming costume/swimsuit:8|Phone:6|Clothes:6|Sunglasses:6|Camera:4|Money/cash:4|Book:3|Toothbrush:2|Charger:1
Name a holiday (or vacation) destination.|Spain:26|Florida:10|Greece:8|Italy:7|Paris:6|Portugal:6|Turkey:5|Tenerife/canaries/canary islands:5|New York:5|Disney World/disneyland/disney:4|Mexico:3|Hawaii:3|Las Vegas/vegas:3|Dubai:3|Maldives:2|Bali:2|Thailand:2|Cornwall:2|Ibiza:2
Name a British seaside town.|Blackpool:30|Brighton:22|Scarborough:8|Bournemouth:7|Skegness:6|Margate:5|Whitby:4|Newquay:4|St Ives:3|Southend/southend-on-sea:3|Weymouth:2|Torquay:2|Great Yarmouth/yarmouth:2|Llandudno:1|Clacton/clacton-on-sea:1
Name a British city.|London:46|Manchester:14|Liverpool:10|Birmingham:7|Edinburgh:6|Glasgow:4|Leeds:3|Bristol:2|Cardiff:2|Oxford:2|Newcastle:2|Cambridge:1|Belfast:1|Sheffield:1
Name an American city.|New York/nyc:40|Los Angeles/la:20|Chicago:8|Las Vegas/vegas:8|Miami:6|San Francisco:6|Washington DC/dc:4|Boston:3|Seattle:2|New Orleans:2|Orlando:1
Name something you'd find in a school.|Teacher:34|Desk:14|Whiteboard/blackboard/board:12|Books:10|Pupils/students/kids:10|Chairs:4|Pens/pencils:4|Headteacher/head teacher/principal/head:4|Playground:3|Canteen/dinner hall/lunch hall/cafeteria:2|Lockers:2|Bell:1|Homework:1
Name a famous Shakespeare play.|Romeo and Juliet:44|Hamlet:20|Macbeth:16|A Midsummer Night's Dream:6|Othello:4|King Lear:3|Julius Caesar:2|The Tempest:2|Much Ado About Nothing:1|Twelfth Night:1|The Merchant of Venice:1
`

const WORLD = `
Name a planet.|Mars:34|Jupiter:18|Saturn:14|Earth:10|Venus:8|Mercury:6|Neptune:4|Uranus:3|Pluto:2|The Sun:1
Name a black and white animal.|Zebra:40|Panda:24|Penguin:14|Cow:7|Badger:5|Magpie:3|Skunk:3|Orca/killer whale:2|Dalmatian:2
Name a type of whale.|Blue whale/blue:42|Killer whale/orca:24|Humpback/humpback whale:16|Sperm whale/sperm:8|Beluga:4|Narwhal:2|Whale shark:2|Minke:1|Grey whale/gray whale/grey:1
Name something that falls from the sky.|Rain:54|Snow:16|Hail:8|Meteor/meteorite/shooting star:6|Leaves:4|Bird poop/bird poo:4|Plane:2|Lightning:2|Coconut:2|Parachute/skydiver:1|Frogs:1
Name a fruit that's red.|Strawberry:38|Apple:22|Cherry:16|Raspberry:8|Pomegranate:5|Watermelon:4|Tomato:2|Lychee:2|Cranberry:1|Dragon fruit:1|Red grapes/grape:1
Name a colour of the rainbow.|Red:32|Blue:20|Green:14|Yellow:12|Orange:8|Purple:5|Violet:5|Indigo:4
Name a famous painter.|Pablo Picasso/picasso:28|Vincent van Gogh/van gogh:28|Leonardo da Vinci/da vinci/leonardo:14|Claude Monet/monet:8|Michelangelo:4|Frida Kahlo/kahlo:4|Banksy:4|Rembrandt:2|Salvador Dali/dali:2|J M W Turner/turner/jmw turner:2|David Hockney/hockney:1|John Constable/constable:1|Hokusai:1|Andy Warhol/warhol:1
Name a sport played with a ball.|Football/soccer:54|Tennis:10|Cricket:10|Rugby:8|Basketball:6|Golf:3|Volleyball:2|Baseball:2|Table tennis/ping pong:2|Netball:2|Handball:1
Name a famous scientist.|Albert Einstein/einstein:46|Isaac Newton/newton:20|Stephen Hawking/hawking:10|Charles Darwin/darwin:8|Marie Curie/curie:6|Nikola Tesla/tesla:3|Galileo:3|Thomas Edison/edison:2|Brian Cox:1|Abdul Kalam/apj abdul kalam:1
Name a type of pasta.|Spaghetti:44|Penne:16|Macaroni:12|Fusilli:8|Lasagne/lasagna:6|Ravioli:4|Fettuccine:4|Tagliatelle:2|Linguine:2|Farfalle/bow tie:1|Tortellini:1
Name something that's yellow.|Banana:40|Sun:26|Lemon:12|Sunflower:5|Corn/sweetcorn:4|Cheese:3|Taxi:2|Mango:2|Egg yolk/yolk:2|Rubber duck/duck:2|School bus:1|Minion:1
Name a dance.|Salsa:20|Tango:16|Waltz:14|Ballet:10|Hip hop:8|Samba:6|Bhangra:4|Belly dance/belly dancing:4|Breakdance/breakdancing:4|Flamenco:4|Bollywood:4|Tap:3|Macarena:2|K-pop dance/kpop:1
Name a farm animal.|Cow:38|Pig:20|Sheep:16|Chicken:12|Horse:6|Goat:5|Duck:2|Buffalo:1
Name an Olympic sport.|Athletics/running/track:24|Swimming:22|Gymnastics:12|Football/soccer:6|Basketball:6|Cycling:5|Boxing:4|Badminton:4|Diving:4|Rowing:3|Table tennis:3|Wrestling:2|Fencing:2|Judo:2|Archery:1
Name a hot drink.|Tea:42|Coffee:34|Hot chocolate/cocoa:14|Chai/masala chai:3|Green tea:3|Matcha:1|Soup:1|Hot water:1|Mulled wine:1
Name something people are scared of.|Spiders:40|Snakes:16|Heights:14|The dark:8|Clowns:6|Ghosts:5|Sharks:3|Needles:3|Flying:2|Public speaking:2|Dogs:1
Name an animal with a tail.|Dog:36|Cat:26|Monkey:10|Horse:6|Mouse:5|Fox:4|Lion:3|Squirrel:3|Fish:2|Lizard:2|Cow:1|Kangaroo:1|Peacock:1
What's the best smell?|Fresh bread/bread:24|Coffee:18|Cut grass/freshly cut grass:12|Flowers:10|Rain:10|Baking/cookies:6|Perfume:4|Vanilla:3|Bacon:3|Lavender:3|Roses:3|Jasmine:2|The sea/ocean:2
Name a famous tower.|Eiffel Tower/eiffel:50|Leaning Tower of Pisa/pisa/leaning tower:16|Big Ben:8|Tower of London:6|Blackpool Tower:5|Burj Khalifa:5|CN Tower:2|Tokyo Tower/tokyo skytree:2|Empire State Building/empire state:2|Petronas Towers/petronas:1|Space Needle:1|BT Tower/post office tower:1|The Shard:1
Name something that's cold.|Ice:40|Snow:18|Ice cream:10|Fridge:8|Freezer:6|Winter:6|Antarctica/north pole/south pole:4|Penguin:2|Glacier:2|Water:2|Wind:2
Name a country in Africa.|Egypt:26|South Africa:20|Nigeria:14|Kenya:12|Morocco:6|Ghana:6|Ethiopia:5|Tanzania:3|Uganda:2|Zimbabwe:2|Madagascar:2|Senegal:1|Algeria:1
Name a famous Italian.|Leonardo da Vinci/da vinci:22|Luciano Pavarotti/pavarotti:12|Julius Caesar/caesar:10|Michelangelo:10|Super Mario/mario:8|Galileo:6|Marco Polo:6|Christopher Columbus/columbus:4|Andrea Bocelli/bocelli:4|Sophia Loren/loren:3|Valentino Rossi/rossi:3|Enzo Ferrari/ferrari:3|Giorgio Armani/armani:3|Francesco Totti/totti:2
Name a Greek god.|Zeus:50|Poseidon:14|Hades:8|Apollo:8|Athena:6|Aphrodite:5|Hermes:4|Ares:3|Hera:1|Hercules:1
Name a type of tree.|Oak:40|Pine:12|Palm:10|Fir/christmas tree:6|Apple:6|Birch:5|Maple:5|Willow:4|Cherry blossom/cherry/sakura:3|Banyan:2|Coconut:2|Mango:2|Baobab:1|Redwood/sequoia:1
Name a famous tennis player.|Roger Federer/federer:24|Andy Murray/murray:16|Rafael Nadal/nadal/rafa:12|Novak Djokovic/djokovic:12|Serena Williams/serena:12|Emma Raducanu/raducanu:6|Venus Williams/venus:3|Maria Sharapova/sharapova:3|Carlos Alcaraz/alcaraz:3|Tim Henman/henman:3|Jannik Sinner/sinner:2|Naomi Osaka/osaka:1|Andre Agassi/agassi:1|Pete Sampras/sampras:1|Billie Jean King:1
Name something that's sticky.|Glue:34|Honey:26|Tape/sellotape/sticky tape:12|Chewing gum/gum:8|Syrup/maple syrup:6|Toffee/caramel:4|Jam:3|Sticky rice:2|Slime:2|Tree sap/sap:2|Post-it note/post-it:1
Name something that's round.|Ball:44|Circle:10|Wheel:8|Moon:8|Sun:6|Earth/globe:6|Orange:5|Coin:4|Plate:3|Pizza:2|Clock:2|Donut/doughnut:1|Roti:1
Name a type of fish.|Salmon:24|Cod:22|Tuna:14|Haddock:8|Goldfish:6|Clownfish/nemo:5|Shark:4|Trout:4|Mackerel:3|Carp:2|Sardine:2|Tilapia:1|Catfish:1|Piranha:1|Swordfish:1|Pufferfish:1|Plaice:1
Name something that's orange.|Orange:42|Carrot:24|Pumpkin:10|Tiger:6|Goldfish:4|Basketball:3|Mango:3|Fire:2|Traffic cone/cone:2|Sunset:2|Fox:1
Name something that comes in pairs.|Socks:44|Shoes:22|Twins:8|Gloves:6|Earrings:6|Eyes:4|Chopsticks:3|Dice:2|Ears:2|Trousers/pants:1|Scissors:1|Glasses:1
What's the best sound?|Rain:24|Laughter/laughing:18|Waves/the sea/ocean:14|Birdsong/birds:10|Music:10|Silence:6|A baby laughing:4|Crackling fire/fire:4|Cat purring/purring:4|Ice cream van/ice cream truck:2|Applause:1|Doorbell:1
Name something in the sea.|Fish:42|Shark:18|Whale:10|Dolphin:8|Seaweed:5|Jellyfish:4|Octopus:3|Crab:3|Coral:2|Turtle:2|Boat:1|Shipwreck:1|Salt:1
Name a breakfast food.|Toast:20|Eggs:18|Cereal:16|Full English/fry up/full breakfast:8|Bacon:8|Porridge/oatmeal/oats:6|Pancakes:6|Fruit:3|Yoghurt/yogurt:3|Croissant:3|Bread:2|Rice:2|Waffles:1|Paratha:1|Idli/dosa:1|Congee:1
Name a car brand.|Ford:18|BMW:14|Toyota:12|Mercedes/mercedes-benz:10|Volkswagen/vw:9|Audi:7|Vauxhall:5|Honda:5|Ferrari:5|Tesla:4|Nissan:3|Kia:2|Land Rover/range rover:2|Hyundai:1|Porsche:1|Lamborghini:1|Tata:1
Name something that flies.|Bird:46|Plane/aeroplane/airplane:30|Kite:5|Butterfly:4|Bee:3|Helicopter:3|Fly:2|Bat:2|Rocket:1|Superman:1|Drone:1|Dragon:1|Mosquito:1
Name an animal with stripes.|Zebra:52|Tiger:32|Bee:5|Skunk:2|Clownfish:2|Chipmunk:2|Wasp:2|Okapi:1|Snake:1|Lemur:1
Name something that's pink.|Flamingo:30|Pig:22|Candyfloss/cotton candy:10|Barbie:6|Rose:6|Bubblegum:6|Pink Panther:5|Cherry blossom:3|Shrimp/prawn:3|Lotus:2|Salmon:2|Tongue:2|Strawberry milkshake:2|Dragon fruit:1
Name a reason to celebrate.|Birthday:46|Wedding:14|New job:8|Graduation:8|New Year:6|Anniversary:4|New baby/baby:4|Promotion:3|Passing exams/exams:2|Christmas:2|Diwali:1|Eid:1|Retirement:1
Name a type of nut.|Peanut:34|Almond:16|Cashew:14|Walnut:10|Hazelnut:6|Pistachio:6|Coconut:4|Brazil nut:3|Macadamia:3|Pecan:3|Chestnut:1
Name a famous mountain.|Mount Everest/everest:50|Ben Nevis:12|Kilimanjaro:10|Snowdon/yr wyddfa:6|Mount Fuji/fuji:6|Mont Blanc:5|K2:5|Matterhorn:3|Table Mountain:1|Mount Olympus/olympus:1|Denali/mount mckinley:1|Mount Etna/etna:1|Scafell Pike:1
Name something that's spicy.|Chilli/chili/chilli pepper:40|Curry:18|Jalapeno:8|Wasabi:6|Hot sauce:6|Pepper:4|Ginger:4|Kimchi:3|Mustard:3|Salsa:3|Ghost pepper:2|Sriracha:2|Tabasco:1
Name something that makes you sneeze.|Pepper:36|Dust:22|Pollen/hay fever:16|A cold:6|Flowers:4|Cats:4|Sunlight/sun:3|Feather:3|Allergies:2|Perfume:2|Dog hair:1|Chilli/chili:1
What's the best way to cook an egg?|Boiled/soft boiled/hard boiled/dippy egg:28|Scrambled:26|Fried:24|Poached:12|Omelette/omelet:8|Sunny side up:1|Baked:1|Devilled/deviled:1
Name something that's green.|Grass:42|Frog:12|Leaves:10|Trees:6|Broccoli:6|Lime:4|Cucumber:3|Peas:3|Shrek:3|Kermit:3|Apple:2|Money/dollar:2|Avocado:2|Hulk:2
Name a type of weather.|Rain:36|Sun/sunny/sunshine:22|Snow:16|Wind/windy:8|Storm/thunderstorm:6|Cloudy/clouds:4|Fog:3|Hail:2|Lightning:1|Hurricane/typhoon/cyclone:1|Monsoon:1
Name an animal that lives in a zoo.|Lion:32|Elephant:18|Giraffe:14|Monkey:10|Tiger:8|Penguin:6|Zebra:4|Panda:3|Gorilla:2|Hippo:2|Bear:1
Name a sport you can do on your own.|Running/jogging:32|Swimming:24|Golf:12|Cycling:8|Weightlifting/gym/lifting/lifting weights/weights/lift weights:4|Yoga:4|Boxing:3|Skiing:3|Surfing:3|Skateboarding:2|Archery:2|Climbing:2
Name something that's hot.|Sun:44|Fire:18|Oven:8|Chilli/chili:6|Lava/volcano:6|Coffee:4|Desert:4|Summer:4|Stove:3|Kettle:2|Sauna:1
Name something that's in space.|Stars:40|Moon:18|Planets:14|Sun:6|Astronaut:6|Rocket:4|Aliens:4|Black hole:3|Satellite:2|Comet:1|Asteroid:1|Galaxy:1
Name a famous bridge.|Tower Bridge:34|Golden Gate Bridge/golden gate:30|London Bridge:12|Brooklyn Bridge:6|Sydney Harbour Bridge/sydney harbor bridge:5|Forth Bridge:3|Clifton Suspension Bridge/clifton:2|Bridge of Sighs:2|Rialto Bridge/rialto:1|Ponte Vecchio:1|Charles Bridge:1|Howrah Bridge/howrah:1|Oresund Bridge:1|Millennium Bridge:1
Name something that's soft.|Pillow:34|Teddy bear/teddy:14|Cotton wool/cotton balls/cotton:10|Feather:8|Blanket:8|Cloud:6|Kitten/cat:4|Marshmallow:4|Bed:4|Baby's skin/baby skin:3|Bread:2|Butter:2|Tofu:1
What's the scariest animal?|Shark:26|Spider:20|Snake:20|Crocodile/alligator:8|Lion:6|Bear:6|Tiger:4|Scorpion:3|Wolf:2|Mosquito:2|Hippo:2|Jellyfish:1
What's the best thing to dip in hummus?|Carrots/carrot sticks:34|Pitta/pita/pita bread:32|Tortilla chips/crisps/chips:8|Cucumber:6|Celery:6|Crackers:4|Peppers/bell peppers:3|Pretzels:3|Breadsticks:2|Falafel:1|Your finger/finger:1
Name an animal you might have as a pet.|Dog:46|Cat:30|Fish/goldfish:7|Hamster:5|Rabbit/bunny:5|Guinea pig:2|Bird/parrot/budgie:2|Snake:1|Tortoise/turtle:1|Horse:1
Name a dinosaur.|T-Rex/tyrannosaurus/tyrannosaurus rex:46|Velociraptor/raptor:12|Triceratops:12|Stegosaurus:10|Brachiosaurus:6|Diplodocus:4|Pterodactyl:4|Spinosaurus:2|Ankylosaurus:2|Barney:1|Dino:1
Name a famous video game.|Super Mario/mario:26|Minecraft:16|Tetris:10|Fortnite:10|Pac-Man/pacman:8|Call of Duty:8|FIFA/ea fc:6|Pokemon:5|Grand Theft Auto/gta:4|Sonic/sonic the hedgehog:3|Zelda/legend of zelda:2|Space Invaders:1|Candy Crush:1
Name a type of bread.|Sourdough:14|Naan:14|Baguette:14|White bread/white:10|Roti/chapati:8|Pitta/pita:8|Tortilla:6|Bagel:5|Brown bread/wholemeal/brown:4|Ciabatta:4|Croissant:3|Focaccia:2|Brioche:2|Rye:1|Injera:1|Soda bread:1
Name a famous festival.|Christmas:28|Diwali:16|Chinese New Year/lunar new year:12|Halloween:10|Eid:8|Carnival/carnaval/notting hill carnival:6|Holi:6|Bonfire Night/guy fawkes night/guy fawkes:4|Easter:3|Oktoberfest:3|Hanukkah:2|Thanksgiving:1|Day of the Dead/dia de los muertos:1
Name a famous landmark.|Eiffel Tower:26|Big Ben:12|Great Wall of China/great wall:10|Taj Mahal:10|Stonehenge:8|Statue of Liberty:8|The Pyramids/pyramids of giza:8|Colosseum:6|Sydney Opera House:4|Christ the Redeemer:2|Machu Picchu:2|Burj Khalifa:2|Petra:1|Tower Bridge:1
Name a country in Asia.|China:28|Japan:24|India:22|Thailand:6|South Korea/korea:6|Vietnam:4|Indonesia:3|Philippines:2|Malaysia:2|Singapore:1|Nepal:1|Pakistan:1
Name a country in Europe.|France:24|Spain:20|Italy:14|Germany:14|Greece:6|Portugal:5|England/uk/united kingdom:4|Ireland:4|Netherlands/holland:3|Switzerland:2|Sweden:2|Belgium:1|Poland:1
Name a country in South America.|Brazil:46|Argentina:20|Peru:8|Colombia:8|Chile:8|Venezuela:3|Ecuador:3|Bolivia:2|Paraguay:1|Uruguay:1
Name a rice dish.|Fried rice:22|Biryani:18|Paella:12|Risotto:12|Sushi:12|Jollof rice/jollof:6|Rice pudding:4|Pilaf/pilau:4|Rice and beans:4|Bibimbap:2|Congee:2|Nasi goreng:2
Name a street food.|Hot dog:16|Tacos:16|Kebab/doner:10|Samosa:8|Pizza:6|Burger:6|Dumplings:6|Pad thai:4|Crepes:4|Churros:4|Fries:4|Pani puri/golgappa:4|Falafel:4|Satay:2|Pretzel:2
Name a tropical fruit.|Mango:30|Pineapple:22|Banana:12|Coconut:10|Papaya:6|Passion fruit:4|Kiwi:4|Guava:3|Dragon fruit:3|Lychee:2|Durian:2|Jackfruit:2
Name a spice.|Pepper/black pepper:24|Cinnamon:18|Cumin:10|Turmeric:10|Paprika:8|Chilli powder/chili powder/chilli:6|Ginger:6|Nutmeg:4|Saffron:4|Cardamom:4|Garlic:2|Cloves:2|Oregano:2
Name a famous footballer (or soccer player).|Lionel Messi/messi:26|Cristiano Ronaldo/ronaldo/cr7:24|David Beckham/beckham:14|Pele:7|Diego Maradona/maradona:5|Harry Kane/kane:5|Wayne Rooney/rooney:4|Mohamed Salah/salah:3|Kylian Mbappe/mbappe:3|Erling Haaland/haaland:3|Steven Gerrard/gerrard:2|Jude Bellingham/bellingham:1|Zinedine Zidane/zidane:1|Neymar:1|Ronaldinho:1
Name a famous athlete.|Usain Bolt/bolt:22|Lionel Messi/messi:8|Cristiano Ronaldo/ronaldo:8|Mo Farah/farah:8|Muhammad Ali/ali:8|Michael Jordan/jordan:6|Serena Williams/serena:6|David Beckham/beckham:6|Michael Phelps/phelps:4|Roger Federer/federer:4|Jessica Ennis/ennis/jessica ennis-hill:3|Tiger Woods/tiger:3|LeBron James/lebron:2|Sachin Tendulkar/sachin:2|Simone Biles/biles:2
Name a famous singer.|Taylor Swift:16|Michael Jackson:12|Adele:12|Ed Sheeran:10|Beyonce:8|Elvis Presley/elvis:6|Rihanna:5|Madonna:5|Freddie Mercury:4|Lady Gaga:4|Harry Styles:3|Elton John:3|Bruno Mars:3|Justin Bieber:3|Shakira:2|Celine Dion:2|Bad Bunny:1
Name a famous film.|Titanic:26|Star Wars:12|The Lion King:8|Avatar:8|Harry Potter:8|Jurassic Park:6|The Godfather:6|The Avengers:6|Frozen:4|Jaws:4|E.T./et:3|Home Alone:3|Forrest Gump:3|Spirited Away:2|3 Idiots:1
Name a famous brand.|Apple:26|Nike:20|Coca-Cola/coke:18|Samsung:10|Google:6|Adidas:6|Amazon:5|McDonald's:4|Toyota:2|Gucci:1|Sony:1|Louis Vuitton:1
Name a language.|English:34|Spanish:20|French:14|Chinese/mandarin:12|Hindi:4|Arabic:4|German:4|Japanese:3|Portuguese:2|Italian:1|Russian:1|Korean:1
Name a musical instrument.|Piano:32|Guitar:30|Drums:12|Violin:10|Flute:4|Trumpet:4|Saxophone/sax:2|Sitar:2|Harp:1|Cello:1|Tabla:1|Ukulele:1
Name a part of the body.|Arm:16|Hand:14|Head:14|Leg:12|Eye:8|Nose:8|Heart:6|Foot:6|Finger:4|Mouth:4|Ear:4|Knee:2|Brain:1|Elbow:1
Name an insect.|Bee:26|Ant:22|Fly:12|Butterfly:10|Ladybird/ladybug:8|Mosquito:8|Spider:4|Beetle:4|Cockroach:2|Grasshopper:2|Dragonfly:1|Wasp:1
Name a vegetable.|Carrot:32|Broccoli:16|Potato:12|Peas:6|Cabbage:5|Tomato:5|Onion:4|Spinach:4|Cauliflower:3|Cucumber:3|Lettuce:3|Aubergine/eggplant/brinjal:2|Pepper:2|Sweetcorn/corn:2|Okra:1
Name a wild animal you'd see in Africa.|Lion:40|Elephant:22|Giraffe:12|Zebra:8|Hippo/hippopotamus:5|Rhino/rhinoceros:4|Cheetah:3|Gorilla:2|Leopard:2|Crocodile:1|Hyena:1
Name a fruit.|Apple:30|Banana:22|Orange:12|Mango:10|Strawberry:8|Grapes:4|Pineapple:3|Watermelon:3|Pear:2|Peach:2|Kiwi:1|Cherry:1|Lychee:1|Papaya:1
Name a colour (or color).|Blue:32|Red:26|Green:12|Yellow:8|Purple:6|Black:4|Pink:4|Orange:3|White:2|Brown:1|Gold:1|Grey/gray:1
Name a noodle dish.|Ramen:26|Pad thai:18|Chow mein:14|Pho:8|Instant noodles/pot noodle/maggi:8|Udon:6|Spaghetti:6|Lo mein:4|Laksa:3|Soba:3|Singapore noodles:2|Hakka noodles:1|Dan dan noodles:1
Name something made of glass.|Window:36|Bottle:14|Mirror:12|Glasses/spectacles:8|Wine glass:6|Vase:6|Light bulb:4|Phone screen/screen:4|Jar:4|Marble:2|Windscreen/windshield:2|Lens:1|Ornament:1
Name something with wheels.|Car:40|Bike/bicycle:20|Bus:8|Skateboard:6|Lorry/truck:6|Train:4|Pram/stroller/buggy:3|Shopping trolley/shopping cart:3|Motorbike/motorcycle:3|Wheelchair:2|Suitcase:2|Rickshaw/tuk tuk:2|Roller skates:1
Name an animal that can swim.|Fish:26|Dolphin:16|Duck:10|Dog:8|Shark:8|Whale:6|Penguin:5|Seal:4|Turtle:4|Polar bear:3|Frog:3|Otter:3|Crocodile:2|Hippo:2
`

export type Region = 'shared' | 'world'
export interface Question extends Prompt {
  region: Region
}

function parse(raw: string, region: Region, start: number): Question[] {
  return raw
    .trim()
    .split('\n')
    .map((line, i) => {
      const [question, ...parts] = line.split('|')
      return {
        id: start + i,
        region,
        question: question!.trim(),
        answers: parts.map((part) => {
          const at = part.lastIndexOf(':')
          const [text, ...aliases] = part.slice(0, at).split('/')
          return { text: text!.trim(), aliases: aliases.map((a) => a.trim()), weight: Number(part.slice(at + 1)) }
        }),
      }
    })
}

/** Adds each question's other fair answers and US weights (extra/). */
function withExtras(q: Question): Question {
  const x = EXTRAS[q.question]
  if (!x) return q
  const listed: Answer[] = q.answers.map((a, i) => ({ ...a, us: x.us[a.text] ?? 0, ...(i === 0 && x.open ? { open: true } : {}) }))
  const also: Answer[] = x.also.map((form) => {
    const [text, ...aliases] = form.split('/')
    return { text: text!.trim(), aliases: aliases.map((a) => a.trim()), weight: 0, us: x.us[text!.trim()] ?? 0, extra: true }
  })
  return { ...q, answers: [...listed, ...also] }
}

const shared = parse(SHARED, 'shared', 0)
export const QUESTIONS: Question[] = [...shared, ...parse(WORLD, 'world', shared.length)].map(withExtras)
