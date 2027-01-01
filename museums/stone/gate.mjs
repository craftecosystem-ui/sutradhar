// Made by scripts/museums/make.mjs from stone's own code at 49ca607e7511f4e41083c22205bb64b88af574ab. Do not edit: change the museum, then make it again.
const NO_ENV = {}

// src/stone/world/collection-2.ts
var O = (id, page, title, place, date, material, slot2, height, credit, license, text, o = {}) => ({ id, title, place, date, material, text, slot: slot2, height, model: `/pieces/${id}`, credit, license, source: `https://sketchfab.com/3d-models/${page}`, confirmed: true, ...o });
var PIECES_2 = [
  // ------------------------------------------------------------ the hall: gods and guardians of the Indian temple
  O("shiva-tribhanga", "shiva-late-10th-c-ce-010fea0fb44442bc8d0c6888b9d03f18", "Shiva", "India", "Late 10th century", "Red sandstone", "hall-w7", 1.7, "Minneapolis Institute of Art", "CC0", "Neck, hips and knees each bend a different way. The pose is called tribhanga, and it comes from the dance. Small celestial couples look on beside him.", { mount: 0.13, real: 1.226, light: 1.35 }),
  O("mother-goddess", "197012-mother-goddess-78133a22b04c44a1bfcfcb9fcd63f3b6", "Mother Goddess", "Udaipur District, Rajasthan, India", "About 600", "Schist", "hall-e7", 1.7, "Cleveland Museum of Art, 1970.12", "CC0", "She has her toddler by the wrist, gently, as one does. Sets of mother goddesses once stood near the doors of temples.", { real: 0.794, light: 1.2 }),
  O("harihara-slab", "harihara-carving-c59d57d280de458f9603e2730aa5c00d", "Harihara", "India, possibly Khajuraho", "About 1000", "Buff sandstone", "hall-w4", 1.8, "Scan by artfletch; British Museum", "CC BY 4.0", "Vishnu and Shiva in one standing body, with a whole crowd of smaller figures, all from a single slab. There is another Harihara, from Java, in the nave.", { light: 1.2 }),
  O("uma-maheshvara", "uma-maheshvara-10th-11th-c-ce-892b7917f41346ceb4cf9bc0bb7d9c33", "Uma and Maheshvara", "India", "10th to 11th century", "Buff sandstone", "hall-e4", 1.75, "Minneapolis Institute of Art", "CC0", "Shiva and Parvati as a married couple, arms round each other. Their sons stand below, the bull rests at their feet, and she holds up a mirror like a moon.", { real: 1.499, light: 1.2 }),
  O("rahu", "rahu-5d5cceed7ca441bfac062e0ed50ce3fe", "Rahu", "Konark, Odisha, India", "13th century", "Schist", "hall-w9", 1.6, "Scan by Daniel Pett (danielpett); British Museum", "CC BY 4.0", "He holds a moon in each hand. Rahu is the one who swallows the light at an eclipse, and he seems to be enjoying it.", { real: 0.99, polish: 0.3, light: 1.6 }),
  O("hoysala-ganesha", "free-3d-scan-12th-century-ganesh-9aa65185b65245a0a56f68e22f947a75", "Ganesha, Hoysaleswara Temple", "Halebidu, Karnataka, India", "Hoysala dynasty, 12th century", "Stone", "hall-e9", 1.65, "Akhanda Setu", "CC BY 4.0", "Under a tall crown and a deep arch, bead lies beside bead. The original is still at its temple. Compare him with the workshop’s own Ganeshas.", { light: 1.25 }),
  O("ravana-kailasa", "1971173-ravana-8007d485d2de4b709f86579028f9539b", "Ravana Shaking Mount Kailasa", "Madhya Pradesh, India", "700s", "Sandstone", "hall-w10", 1.75, "Cleveland Museum of Art, 1971.173", "CC0", "The demon below is trying to carry off the mountain. Shiva, sitting on top of it with Parvati, needs only to press down one toe.", { real: 1.39, light: 1.15 }),
  O("empty-throne", "the-adoration-of-the-empty-throne-f8b4fcf30c3f4277955ea3377d582c6b", "Throne of the Buddha", "Mathura, Uttar Pradesh, India", "2nd to 3rd century", "Red sandstone", "hall-e10", 1.35, "Scan by artfletch; Victoria and Albert Museum, IS.1039-1883", "CC BY 4.0", "Nobody sits here, and that is the point. Early carvers preferred to show the Buddha by a sign: a throne, and two attendants to honour it.", { real: 0.33, light: 1.25 }),
  O("buddha-mihrab", "buddha-and-mihrab-5607edae4e5b4055a272d0d863d4ac0e", "Buddha and Mihrab", "Eastern India", "Buddha 900s, mihrab 1400s", "Stone", "hall-e3", 1.7, "Scan by artfletch; British Museum", "CC BY 4.0", "One slab, two faiths. A Buddha was carved on it in the tenth century; five hundred years later the back became a niche for Muslim prayer. Walk round it.", { polish: 0.25, light: 1.7 }),
  // ------------------------------------------------------------ the cloister: doors, guardians and memorials
  O("mysore-nandi", "nandi-bull-226fe094f08c4485a73ff42468d20755", "Nandi", "Mysore, India", "About 1200 to 1250", "Schist", "hall-axis-3", 1.1, "Scan by Daniel Pett (danielpett); Philadelphia Museum of Art, 1966-123-1", "CC BY 4.0", "Festooned from horn to tail. The garlands were cut in one with the bull, and so was the patience.", { polish: 0.2, light: 1.2 }),
  O("sati-stone", "sandstone-stele-in-british-museum-99b645202f3743d08ca9f12cf0096e0f", "Sati Stone", "India", "18th century", "Sandstone", "cloister-e5", 2.3, "Scan by charlescattelkillick; British Museum", "CC BY 4.0", "Put up for a widow who died on her husband’s funeral pyre. The custom has long been a crime. The stone is shown so that she is remembered, not the custom.", { light: 1.15 }),
  O("aihole-door", "free-3d-scan-6th-century-entrance-carving-3564f6ae12d440f28195fe7792fdad44", "Doorway Carving, Durga Temple", "Aihole, Karnataka, India", "Chalukya dynasty, 6th century", "Stone", "hall-ee1", 3, "Akhanda Setu", "CC BY 4.0", "One side of a temple door: bands of leaf and figure rise in step, and at the bottom a small company waits to meet whoever comes in.", { light: 1.05 }),
  O("kali-palangarai", "kaliamman-stone-sculpture-d4c2779b7cb64f5180259f8a303684b2", "Kaliamman", "Palangarai, Coimbatore District, Tamil Nadu, India", "13th to 14th century", "Stone", "cloister-e6", 1.9, "Scan by Chandhiran_M", "CC BY 4.0", "Found broken in a village. Half of her is gone, and still the arms come round with their weapons and the face has not softened.", { light: 1.45 }),
  O("toledo-mihrab", "mihrab-0875816740ed42c48dc0df7e67418ee7", "Mihrab", "", "", "Stone", "cloister-w7", 2.5, "Scan by freyjona; Toledo Museum of Art", "CC BY 4.0", "A prayer niche. It holds nothing, and it was made to be faced: it gives prayer a direction.", { light: 1.15 }),
  O("buddha-footprints", "stone-platform-with-buddhas-feet-d29b814a69fe48d0945e7c4041249a6f", "Platform with the Buddha’s Feet", "Kantharodai, northern Sri Lanka", "", "Stone", "cloister-e7", 0.48, "Scan by Madeline G.P. Robinson", "CC BY 4.0", "Look down. Two great feet are drawn on the top, side by side: he stood here, and he has gone.", { light: 1.2 }),
  // ------------------------------------------------------------ the descent
  O("stone-lantern", "stone-lantern-a489df53eb1845f19efbf4ba14172901", "Stone Lantern", "Enoki Inari Shrine, Tokyo, Japan", "", "Stone", "well-w8", 2, "Scan by xylnao", "CC BY 4.0", "A small house for one flame. Lanterns like it are given to a shrine as an offering, and the light is the gift.", { light: 1.1 }),
  O("ntadi", "kongo-ntadi-figure-ed621ac5dac146088347992d3c614e30", "Ntadi, the Thinking Chief", "Democratic Republic of the Congo", "19th century", "Soft stone", "well-e8", 1.4, "Minneapolis Institute of Art, 2017.28", "CC0", "A Kongo chief with his cheek on his hand. The pose is called fumani, “thinker of sad things”, and it stood for wisdom, on a border or on a grave.", { real: 0.587, light: 1.3 }),
  O("musicians-capital", "capitell-de-les-joglaresses-i-els-musics-8b32c73c595149f7887dac2f14ae7a51", "Capital of the Musicians", "Sant Cugat, Catalonia, Spain", "Romanesque", "Stone", "well-w9", 1.15, "Giravolt; Museus de Sant Cugat, capital 129", "CC BY 4.0", "Minstrels, women and men, at the foot of the stairs to the monks’ beds. They stand for everything a monk had given up.", { light: 1.15 }),
  O("fiery-pillar", "194372-fiery-pillar-b8a8e6054c5f47e9af73bc11a215b209", "Veneration of the Buddha as a Fiery Pillar", "Nagarjunakonda, Andhra Pradesh, India", "200s", "Limestone", "hall-e2", 1.7, "Cleveland Museum of Art, 1943.72", "CC0", "The Buddha is here as a pillar in a halo of flame, a lotus and a trident at its top. The leaves that sprout from it came from Greece and Rome.", { real: 0.59, light: 1.15 }),
  // ------------------------------------------------------------ the bazaar: small things, made for a hand or a table
  O("temple-model", "1971167-model-of-a-sikhara-63afd3211ec44bd186b20dc47ddafa9e", "Portable Buddhist Temple", "Bihar, India", "900s", "Kaolinite", "hall-well-1", 1.3, "Cleveland Museum of Art, 1971.167", "CC0", "A temple tower to carry in one hand, with a scene from the Buddha’s life on every side. Kaolinite is soft enough to be carved this small.", { real: 0.28, polish: 0.2, light: 1.4 }),
  O("maithuna-shiva", "shiva-with-garland-seated-under-maithuna-couple-01706633673a4392ba1446f9e1a3d813", "Shiva with a Garland, under a Pair of Lovers", "India", "11th to 12th century", "Sandstone", "hall-well-2", 1.2, "Grinnell College Immersive Experiences Lab (GCIEL); Grinnell College Museum of Art, 1980.011.276", "CC BY 4.0", "The god sits below with his garland, and a couple embraces above. Temple walls had room for both.", { light: 1.3 }),
  O("portable-shrine", "197376-section-from-a-portable-shrine-9da5bfc934bb45f3940cd8bf08f41427", "Section of a Portable Shrine", "Gandhara, Pakistan", "100s, Kushan period", "Grey schist", "nave-s4", 1.05, "Cleveland Museum of Art, 1973.76", "CC0", "The gods who look after children, on a leaf of stone made to travel. A very small child kneels at the feet below.", { real: 0.146, polish: 0.3, light: 1.4 }),
  O("winged-atlas", "1924330-winged-atlas-cd78a4dba1254c66b2f68cc3d4d61991", "Winged Atlas", "Gandhara, Pakistan", "100s to 200s, Kushan period", "Grey schist", "nave-s5", 0.95, "Cleveland Museum of Art, 1924.330", "CC0", "A Greek who came a long way east and grew wings. One knee is up, and he is waiting for something heavy.", { real: 0.182, polish: 0.25, light: 1.35 }),
  O("fish-vessel", "recipiente-de-piedra-en-forma-de-pez-afa7dede77834527b3aef98b61086286", "Vessel in the Form of a Fish", "Cogotí, Chile", "Possibly Inca", "Stone", "well-s3", 0.21, "Museo Nacional de Historia Natural de Chile", "CC0", "The fish is the dish. Vessels like it have been found near Cusco, in the heart of the Inca lands far to the north.", { polish: 0.35, light: 1.3 }),
  O("ulua-vase", "tall-vessel-with-two-handles-honduras-800-1000-d2cfe8c46bd445dc830668a6a7fcbce9", "Tall Vessel with Two Handles", "Honduras, Ulúa", "800 to 1000", "Marble", "well-e9", 0.85, "Sainsbury Centre, Norwich, 1043", "CC BY 4.0", "Hollowed from one block of marble, down to a thin wall. The scrolls run all the way round, and a creature climbs each side to serve as a handle.", { polish: 0.25, light: 1.2 }),
  O("kandila", "1991166-kandila-712033252f114936a5afe86007fefa7c", "Kandila", "Cyclades, Greece", "3000 to 2950 BCE", "Marble", "marble-n9", 0.8, "Cleveland Museum of Art, 1991.166", "CC0", "Archaeologists named it after a church lamp, because of the shape. The holes through its four lugs may have been for hanging it, or for tying down a lid.", { real: 0.129, polish: 0.35, light: 1.15 }),
  O("malachite-vessel", "chinese-carved-malachite-vase-56ca585e80954fda8fa9b1d06aed14e7", "Basin with Birds", "China", "Carries a Qianlong seal mark", "Malachite", "nave-s6", 0.85, "Scan by David Antalek", "CC BY 4.0", "The green bands were laid down in the stone, and the carver let them run on through feather, flower and water basin.", { polish: 0.65 }),
  O("shang-jade", "1952573-feline-head-0c27c9ae93174a7cb96c9954d554de38", "Feline Head with Horns and a Trunk", "China", "1300 to 1000 BCE, Shang dynasty", "Jade", "nave-n7", 0.64, "Cleveland Museum of Art, 1952.573", "CC0", "A cat’s head, a bull’s horns, an elephant’s trunk. The real one is four centimetres long, and its mouth was opened with a drill.", { polish: 0.7, light: 1.25 }),
  O("cinerary-box", "1915560-cinerary-box-97d4e16d56434cf5984198512737aff8", "Cinerary Box", "Italy", "1 to 100, Roman", "Marble", "marble-s9", 0.8, "Cleveland Museum of Art, 1915.560", "CC0", "A small marble house for someone’s ashes, with a tiled roof. The panel in front was left for a name, and the name is not there.", { real: 0.29, polish: 0.25, light: 1.1 }),
  O("stone-inkwell", "stone-inkwell-c2b261089c9c4c54b6c01f1ae620d32a", "Inkwell", "", "Medieval", "Stone", "marble-s10", 0.5, "The Hunt Museum, Limerick, DG 039", "CC BY 4.0", "Five round hollows in one block. It may have been an inkwell, and five wells could mean five colours.", { mount: 0.13, light: 1.2 }),
  O("taino-cemi", "taino-face-cemi-9276aebd57374ebb884eb024d2ed94b5", "Face Cemí", "Boca Chica, Dominican Republic", "1200 to 1500, Taíno", "Igneous stone", "well-s4", 0.9, "Princeton University Art Museum, 2020-251", "CC BY 4.0", "Two great ringed eyes and a wide mouth, on a stone that fits in the palm.", { mount: 0.13, real: 0.111, polish: 0.3, light: 1.3 })
];

// src/stone/world/collection-3.ts
var O2 = (id, page, title, place, date, material, slot2, height, credit, license, text, o = {}) => ({ id, title, place, date, material, text, slot: slot2, height, model: `/pieces/${id}`, credit, license, source: `https://sketchfab.com/3d-models/${page}`, confirmed: true, ...o });
var PIECES_3 = [
  // ------------------------------------------------------------ the gallery of reliefs: carved on every side, to be walked round
  O2("dionysos-base", "dionysus-marble-base-a1220d506fe244cd89bde03ea87d04e7", "Base with the Signs of Dionysos", "Naples, Italy", "75 BCE to early 1st century CE, Roman", "White marble", "frieze-c1", 1.5, "Scan by artfletch; Museo Archeologico di Capri", "CC BY 4.0", "The god is not here, only his things: a wine bowl and a staff, a drum hung in a vine, a pair of clappers. Walk round, and his panther is waiting.", { light: 1.1 }),
  O2("two-buddhas-stele", "1993108-stele-with-shakyamuni-and-maitreya-cb4bf4308714484185bd619116aae7c6", "Stele with Shakyamuni and Maitreya", "China", "About the 570s, Northern Qi dynasty", "Marble with traces of colour", "frieze-c2", 1.75, "Cleveland Museum of Art, 1993.108; photogrammetry by Thomas Flynn", "CC0", "In front stands Shakyamuni, the historical Buddha, with a small kind smile. Behind, a Buddha sits under two trees with his head tilted, thinking: Shakyamuni again, or Maitreya, the Buddha to come.", { real: 1.19, light: 1.25 }),
  O2("amazon-sarcophagus", "attic-sarcophagus-with-amazonomachy-fa04b9d64cbb4a608f855ca387edab3a", "Attic Sarcophagus with Amazons", "", "", "Marble", "frieze-c3", 0.78, "Scan by Alfobre; Archaeological Museum of Thessaloniki", "CC BY 4.0", "Greeks fight Amazons on every side of it. The front is so crowded that nobody has room to fall.", { light: 1.1 }),
  // ------------------------------------------------------------ the star chamber: sun, moon, stars, and the ways of counting them
  O2("teocalli", "teocalli-de-la-guerra-sagrada-e91821183f6942338ab96b96163f75ef", "Teocalli of the Sacred War", "Historic centre of Mexico City", "900 to 1520, Mexica", "Basalt", "star-c", 1.6, "Scan by Arturo Montero; Museo Nacional de Antropología, Mexico City", "CC BY 4.0", "A temple in small, or perhaps the seat of Moctezuma himself. Climb the stairs with your eyes: at the top two figures stand either side of a great rayed disc. Behind, an eagle sits on a cactus.", { real: 1.2, light: 1.25 }),
  O2("bull-sundial", "sun-dial-56cdb6ef750b467a83d0fee0373654c5", "Sundial in the Form of a Bull’s Head", "", "", "Stone", "star-2", 1.1, "Global Digital Heritage and GDH-Afrika, Ct-Solar1; with the Institutul Național al Patrimoniului, Romania", "CC BY 4.0", "The bull carries the day between his horns. Eleven lines count the hours, and two curves cross them: one for the equinox, one for midwinter.", { mount: 0.13, light: 1.2 }),
  O2("thoth-baboon", "limestone-statue-of-god-thoth-as-a-baboon-ea511ed3b3b343da892b64656d0d5c21", "Thoth as a Baboon", "Egypt", "Later Period", "Limestone", "star-3", 1, "The Hunt Museum, Limerick, MG 005", "CC0", "Thoth was a god of the moon, and of writing, mathematics and astronomy. The hole in the crown was for a headdress: a sun disc or a moon, in gilded wood.", { real: 0.195, polish: 0.2, light: 1.15 }),
  O2("wahibre-stela", "funerary-stela-of-wahibre-hargm3589-500f4f76f84f4436a921c3149cfe171e", "Stela of Wahibre", "Egypt", "Twenty-sixth Dynasty", "Sandstone", "star-4", 1.35, "The Egypt Centre, Swansea, HARGM3589", "CC BY 4.0", "The top edge is the sky, bent into a vault, and a winged sun hangs under it. Below stand Re-Horakhty, who wears the sun on his head, and Atum, who wears two crowns.", { light: 1.35 }),
  O2("zodiac-cancer", "medieval-cancer-zodiac-stone-relief-8eecb76a6b9f4c9eb2bcf3cb4f220f3d", "Cancer", "Brauweiler, Germany", "12th century", "Stone", "star-5", 1.35, "Scan by AJL", "CC BY 4.0", "The crab of the zodiac, by a carver who seems to have had a crayfish in mind. It fills its frame to the last claw.", { light: 1.15 }),
  O2("khepri-scarab", "monumental-scarab-3684c0427d934653b53d7b38598d2423", "Monumental Scarab", "", "4th century BCE", "Diorite", "star-6", 0.8, "Scan by Daniel Pett (danielpett); British Museum, EA74", "CC BY 4.0", "A beetle a metre and a half long, and probably a god: Khepri, the sun as it comes up in the morning. Look for the small teeth along the front legs.", { real: 0.9, polish: 0.3, light: 1.3 }),
  O2("sun-stone", "aztec-calendar-stone-c5546bcb4b0447e3acf0031df9338ff5", "The Aztec Calendar Stone", "", "Aztec", "Stone", "star-7", 2, "Scan by rmark; National Museum of Anthropology, Mexico City", "CC BY 4.0", "A face looks out of the middle with its tongue showing, and ring after ring goes round it. Follow one ring all the way before you try the next.", { light: 1.1 }),
  O2("zodiac-aquarius", "medieval-aquarius-zodiac-stone-relief-6eae537196824e45910b85ed76505614", "Aquarius", "Brauweiler, Germany", "12th century", "Stone", "star-8", 1.35, "Scan by AJL", "CC BY 4.0", "The water carrier of the zodiac has tipped up his jar, and the water comes out in ropes. He was made in the same place as the crab.", { light: 1.15 }),
  O2("corbridge-sol", "relief-of-sol-from-corbridge-ccc6565d3b49425f90686d5779a3ba9a", "Sol, the Sun God", "Corbridge, England", "Late 2nd to 3rd century, Roman", "Stone", "star-1", 1.25, "Scan by debmayers24", "CC BY 4.0", "Probably cut by a local hand, half classical and half Celtic. His rays are as straight as spokes, and they run on past the halo.", { mount: 0.13, light: 1.2 })
];

// src/stone/world/collection-4.ts
var O3 = (id, page, title, place, date, material, slot2, height, credit, license, text, o = {}) => ({ id, title, place, date, material, text, slot: slot2, height, model: `/pieces/${id}`, credit, license, source: `https://sketchfab.com/3d-models/${page}`, confirmed: true, ...o });
var DA = "Phnom Da, southern Cambodia";
var NMC = "Cleveland Museum of Art; National Museum of Cambodia, Phnom Penh, ";
var GDH = "Global Digital Heritage and GDH-Afrika, ";
var PIECES_4 = [
  // ------------------------------------------------------------ the upper walk: the eight gods of one hill, and a head from Angkor
  O3("krishna-govardhan", "1973106-krishna-lifting-mount-govardhan-7dd6fbb4f9e44f99bf8ca2b7786c0822", "Krishna Lifting Mount Govardhan", DA, "About 600", "Sandstone", "upper-1", 2.03, "Cleveland Museum of Art, 1973.106", "CC0", "Krishna, who grew up among cowherds in northern India, holds a mountain over his village to keep off the storm. He is one of eight great figures found on one hill, Phnom Da. This one is now in Cleveland. His legs are lost; the thin rods that carry him are ours. Walk on: the other seven are here too.", { real: 2.03, light: 1 }),
  O3("krishna-phnom-da", "ka1641-krishna-lifting-mount-govardhan-81872b66cf7544beace1efe6afc127ad", "Krishna Lifting Mount Govardhan, Phnom Penh", DA, "About 600", "Sandstone with remains of lacquer and gilding", "upper-2", 1.88, NMC + "Ka.1641", "CC BY 4.0", "The same god, the same moment and the same hill as the figure before, but this one stayed in Cambodia and is in Phnom Penh. The dark lines are the joins between its broken pieces.", { real: 1.88, light: 1 }),
  O3("balarama", "ka1640-balarama-d8578bcbc66046a3bcbf251a0e215b92", "Balarama", DA, "About 600", "Sandstone", "upper-3", 1.86, NMC + "Ka.1640", "CC BY 4.0", "Krishna’s brother, from the same hill, now in Phnom Penh. Look at the cloth over his thighs: a fan of pleats, each no thicker than a cord.", { real: 1.855, light: 1 }),
  O3("rama", "ka1638-rama-45b3c1edde6d42378a037978aa7ffc94", "Rama", DA, "About 600", "Sandstone", "upper-4", 1.89, NMC + "Ka.1638", "CC BY 4.0", "Rama’s left hand closes round a tall shaft, and a frame of stone left standing behind him holds it up. A god known from India, cut in Cambodian stone. He too comes from Phnom Da and is now in Phnom Penh.", { real: 1.89, light: 1 }),
  O3("vishnu-eight-arms", "ka1639-vishnu-with-eight-arms-fcb8105839064999bd5efb44de4a1817", "Vishnu with Eight Arms", DA, "About 600", "Sandstone", "upper-5", 2.89, NMC + "Ka.1639", "CC BY 4.0", "The tallest of the eight, at nearly three metres. An arch cut from the same block as the god carries his raised hands. Count them: not all eight have come through. He is now in Phnom Penh.", { real: 2.885, light: 1 }),
  O3("harihara-phnom-da", "mg-14899-ka1614-harihara-7cc686bbf01749fdb4be2f21b524155e", "Harihara", DA, "About 650", "Sandstone", "upper-6", 2.02, "Cleveland Museum of Art; body in the National Museum of Cambodia, Phnom Penh, head in the Musée national des arts asiatiques–Guimet, Paris, MG 14899", "CC BY 4.0", "One god who is two: half Vishnu, half Shiva. The body is in Phnom Penh and the head in Paris. In this scan they are one figure again.", { real: 2.02, light: 1 }),
  O3("harihara-guimet", "mg-14910-harihara-282f7d60c01a4fb4a6d51b1c013ac711", "Harihara, Paris", DA, "About 600", "Sandstone with gilding", "upper-7", 1.76, "Cleveland Museum of Art; Musée national des arts asiatiques–Guimet, Paris, MG 14910", "CC BY 4.0", "Half Vishnu, half Shiva, from the same hill as his neighbours, and now in Paris. Part of an arch still curves over his shoulder. His feet are lost; the bronze ring that holds him is ours.", { real: 1.73, mount: 0.1, light: 1.3 }),
  O3("phnom-da-deity", "ka1608-deity-0adb377236c84c55be35878cc4d2a18a", "Deity", DA, "About 600", "Sandstone with remains of lacquer and gilding", "upper-8", 1.76, NMC + "KA.1608", "CC BY 4.0", "The eighth figure from the hill, and the one without a name: the museum calls him only a deity. He is now in Phnom Penh. Go round to the back and look at the hair.", { real: 1.76, light: 1 }),
  O3("deva-head", "2011147-colossal-head-of-a-deva-2413aa3cdb504a368b58b47e5fbefe08", "Colossal Head of a Deva", "Preah Khan, Angkor, Cambodia", "About 1200", "Sandstone", "upper-9", 1.1, "Cleveland Museum of Art, 2011.147", "CC0", "Six hundred years after the gods of Phnom Da, and still a Hindu story: gods and demons churned the Ocean of Milk, with a mountain for a rod and a serpent for a rope, to win the nectar of immortality. This is one of the gods.", { real: 0.713, light: 1.1 }),
  // ------------------------------------------------------------ the cells: one quiet work in each
  O3("mathura-jina", "head-with-radiant-crown-b97e264ac7994c909d490549f51a9d62", "Head with Radiant Crown", "Mathura, Uttar Pradesh, India", "3rd century", "Sandstone", "cell-1", 0.8, "Scan by Daniel Pett (danielpett); British Museum, 1901,1224.5", "CC BY 4.0", "A Tirthankara, one of the great teachers of the Jains. Every hair is a small curl, and the wheel of light behind him was cut as carefully as the face.", { real: 0.34, light: 1.15 }),
  O3("vajravarahi", "1966144-vajravarahi-44dc9749171e4c95a81fb5d8c8226303", "Vajravarahi, a Dancing Goddess", "Nepal", "11th to 12th century", "Stone", "cell-2", 0.85, "Cleveland Museum of Art, 1966.144", "CC0", "The real one is as tall as a finger. She dances on one leg with a cup at her breast and a staff in the crook of her arm, and the whole of it was cut in less than ten centimetres.", { real: 0.096, light: 1.7 }),
  O3("kapisa-buddha", "israel-museum-buddha-3rd-4th-century-85bfafaf034048afa900507fc71fb2b6", "Buddha from Kapisa", "Kapisa, Afghanistan", "3rd to 4th century, Kushan period", "Schist", "cell-3", 0.85, "Scan by Abby Gancz; Israel Museum, extended loan from Rolando and May Schinasi", "CC BY 4.0", "His robe falls like a Greek toga, and his hands lie still in his lap. Half of the halo has broken away and left him leaning out of it."),
  O3("khasarpana", "1991155-bodhisattva-of-compassion-dabfefc53af64e1d8e59b093a36e15aa", "Khasarpana, Bodhisattva of Compassion", "Bihar, India", "Late 11th century, Pala dynasty", "Kaolinite with traces of pigment", "cell-4", 0.85, "Cleveland Museum of Art, 1991.155", "CC0", "In life he fits in the palm of a hand. The bodhisattva of compassion sits at his ease, one foot down on a lotus, and brings relief to hungry ghosts. Look for one in the lower left corner, with a swollen belly, praising him.", { real: 0.077, light: 1.15 }),
  O3("monster-patera", "19561-patera-with-man-riding-monster-9f2a52f689e34ce1a087f43bb8da9521", "Dish with a Man Riding a Monster", "Taxila, Gandhara", "1st to 2nd century", "Grey schist", "cell-5", 0.75, "Cleveland Museum of Art, 1956.1", "CC0", "A small dish, about the width of a hand. The front half of the monster gallops, and the back half is all coils and fins.", { real: 0.118, mount: 0.1, light: 1.2 }),
  O3("gandhara-buddha-head", "head-of-buddha-ca2b12a1efce405b9b6204dc57b24542", "Head of Buddha", "Gandhara, Pakistan", "2nd to 3rd century, Kushan period", "Grey schist", "cell-6", 0.75, "Art Institute of Chicago, 1975.517", "CC BY 4.0", "The eyes are nearly shut. Follow the edge of one eyelid: it is a single line, cut once.", { real: 0.278, mount: 0.13, polish: 0.15, light: 1.3 }),
  O3("bhairava", "bhairava-3bfbab5d5aef4be9aed5763111a989a0", "Bhairava", "Java, Indonesia", "", "Stone", "cell-7", 0.6, "Scan by Daniel Pett (danielpett); Freer and Sackler Galleries, LTS2017.1.1", "CC0", "The fierce form of Shiva. He has fangs at the corners of his mouth, and what lies over his shoulder like a shawl is a snake.", { light: 1.15 }),
  O3("xiangtangshan-buddha", "192397-head-of-buddha-cc6cb1bf176446d8b79ae8ea699ed380", "Head of Buddha, Xiangtangshan", "Northern Xiangtangshan caves, Hebei, China", "About 570, Northern Qi dynasty", "Limestone", "cell-8", 0.85, "Cleveland Museum of Art, 1923.97", "CC BY 4.0", "He comes from a cave shaped like a stupa, with a domed roof. The museum says of his smile that it offers reassurance and consolation. Stay a moment and see.", { mount: 0.14, light: 1.05 }),
  O3("hathor-trial", "prueba-de-escultor-capitel-hathorico-a353409166c3438b98ec9a55989b60f1", "Sculptor’s Trial for a Hathor Capital", "Egypt", "304 to 30 BCE, Ptolemaic period", "Limestone", "cell-9", 0.95, "Scan by luiscoya", "CC BY 4.0", "Practice. An Egyptian carver tried out a column head here before cutting the real one: the goddess Hathor, with a small shrine on her head. Capitals like this stood only in temples of goddesses. The orange on one side and the blue on the other are the lamps it was photographed under.", { light: 1.3 }),
  // ------------------------------------------------------------ the quarry: marks of the tool, work left off, stone used twice
  O3("kerala-nandi", "kulasekaranallur-nandi-sculpture-kerala-20917415b0aa4802ad1bca4bfae3dd74", "Nandi, Kulasekaranallur Temple", "Nedumpura, Cheruthuruty, Kerala, India", "Temple 11th century; the bull thought to be 17th to 18th century", "Laterite and granite", "quarry-1", 0.95, "Scan by Devaki Andy Vadakepat Menon; Factum Foundation workshop, 2025", "CC BY 4.0", "Shiva’s bull, out in the rain of Kerala. You can still see the grooves the masons’ chisels left, and what came after: damp, moss, offerings, and very many hands.", { turn: -25, light: 1.1 }),
  O3("unfinished-sarcophagus", "deva-lapidarium-9-unfinished-sarcophagus-cab2bc6ae12447aaab1137599d395a71", "Unfinished Sarcophagus", "Deva, Romania", "", "Marble", "quarry-2", 0.8, "Scan by Old Cahawba Archaeological Park", "CC BY 4.0", "Dacian, possibly Thracian, and never finished. A figure lies along the side with some kind of tool in his hand. On the other side only half of him was ever there, or is left.", { light: 1.1 }),
  O3("hampi-elephant", "broken-elephant-statue-at-hampi-b62673759c7c4abdb0bbe20b97355a7e", "Broken Elephant", "Hampi, Karnataka, India", "", "Stone", "quarry-3", 1.05, "Scan by renderman47", "CC BY 4.0", "One side is an elephant, with ropes round its belly and a small figure under its leg. Now walk round. The other side is a flat wall of rough stone: nobody was meant to see it.", { light: 1.1 }),
  O3("huaxtec-figure", "huaxtec-figure-af377f2254cd47ceb80c33615424c9ae", "Huaxtec Figure", "Panuco River, Mexico", "900 to 1450", "Stone", "quarry-5", 1.5, "Scan by Daniel Pett (danielpett); British Museum, Am1842,0611.3", "CC BY 4.0", "The headdress has rings and rays, the hands lie softly on the belly, and then the carver stopped: the legs are only blocked out.", { light: 1.3 }),
  O3("scythian-stela", "early-scythian-stela-from-tuva-d97fa007a95145d1a2b81e694a3d030a", "Early Scythian Stela", "Tunnug 1, Tuva", "Early Scythian", "Stone", "quarry-4", 1.2, "Signs of culture project", "CC BY 4.0", "It comes from a burial mound in Inner Asia. There is very little on it: a few shallow lines on a split stone. Stand to one side and let the light find them.", { light: 1.3, mount: 0.18 }),
  // ------------------------------------------------------------ the court of the morning
  O3("guardian-lion", "guardian-lion-38c8c08b63f24485af8df2e2e2818b6f", "Guardian Lion", "", "2nd century BCE", "Limestone, called Palnad marble", "dawn-1", 1.5, "Scan by Daniel Pett (danielpett); British Museum", "CC BY 4.0", "He sat upright on a railing, at the entrance to the path that pilgrims walk round a stupa. In 1892 he appeared in a book of Indian fairy tales: the artist had very likely come to see him.", { real: 1.05, turn: 40, polish: 0.2, light: 1.25 }),
  O3("san-agustin-bird", "bird-pre-colombian-statue-san-agustin-725a058705654ad099024ac5f46a43f4", "Bird from San Agustín", "San Agustín, Colombia", "Pre-Columbian", "Stone", "dawn-2", 1.6, "Scan by pinsel", "CC BY 4.0", "A great bird with a snake in its beak. Follow the snake down from the beak, across the belly to the claws, and round into a neat coil.", {}),
  O3("sekijin", "sekijin-stone-tomb-figure-0ffdab70750f4f71ac5eea6cba2f0f27", "Sekijin, a Stone Tomb Figure", "Iwatoyama Tumulus, Yame, Fukuoka, Japan", "6th century, Kofun period", "Stone", "dawn-3", 1.9, "Scan by Daniel Pett (danielpett)", "CC0", "A warrior who stood on a burial mound. Weather has eaten his coat and most of his face, and he still holds himself like a guard.", { mount: 0.16, light: 1.15 }),
  O3("phrygian-dancers", "19303281-dancers-and-musicians-from-phrygia-012c7aea159b4d53808d55ae2b637ac7", "Dancers and Musicians from Phrygia", "Buner area, Gandhara, Pakistan", "1st century, early Kushan period", "Schist", "dawn-4", 0.38, "Cleveland Museum of Art, 1930.328.1", "CC0", "One plays, one drums, and the rest cannot keep still. Between the figures the ground is cut deep, so that each has a shadow to dance with.", { real: 0.171, light: 1.3 }),
  O3("procession-non-buddhists", "19303283-procession-of-non-buddhists-81a058af6a3b490c969baf9e1445aa1d", "Procession of Non-Buddhists", "Buner area, Gandhara, Pakistan", "1st century, early Kushan period", "Schist", "dawn-5", 0.38, "Cleveland Museum of Art, 1930.328.3", "CC0", "A line of people walks between two pillars. The museum is sure of one thing about them: they were not Buddhists.", { real: 0.16, light: 1.3 }),
  O3("bacchanalian-scene", "19303282-bacchanalian-scene-bd3bbbb7d9234e379a69290c724a02c8", "Bacchanalian Scene", "Buner area, Gandhara, Pakistan", "1st century, early Kushan period", "Schist", "dawn-6", 0.38, "Cleveland Museum of Art, 1930.328.2", "CC0", "A party for the wine god, far to the east of Greece. Turn from this one to its two neighbours: the same pillars, the same leaning figures.", { real: 0.165, light: 1.3 }),
  // ------------------------------------------------------------ the court of the moon: stones that have stood outside
  O3("coimbatore-memorial", "hero-stone-nanjundapuram-cc805406bef44657be8b13c5979e7c8b", "Memorial Stone, Nanjundapuram", "Thannasiyappan Temple, Nanjundapuram, Coimbatore, India", "", "Stone", "moon-1", 1.3, "Scan by ganeshhari37", "CC BY 4.0", "A stone raised in memory of the dead, inside a temple. The dark sheen and the red marks were put there by people who still honour it. Please look at it as a guest.", { light: 1.15 }),
  O3("sinboksa-bodhisattva", "stone-seated-bodhisattva-45e5e13f8a674d5d95f4bfbaff78e7e3", "Seated Bodhisattva of Sinboksa", "Sinboksa Temple Site, Gangneung, Korea", "", "Stone", "moon-2", 2, "Scan by lacomi1975", "CC BY 4.0", "One knee down and one knee up, both hands at the breast: an offering to the stone pagoda that stands in front of him at the temple site.", { light: 1.15 }),
  O3("noninji-bodhisattva", "noinji-bodhisattva-statue-2f4160ec710d4e8cac35853acdb5c0f0", "Bodhisattva of Nonin-ji", "Nonin-ji, Hanno, Saitama, Japan", "19 July of the 11th year of Kanbun, 1671", "Stone", "moon-3", 2, "Scan by TerraPictures", "CC BY 4.0", "Two lines are written on it. One is the date. The other says: daughter of Morita Mobei. It stands among the graves of the temple.", { light: 1.1 }),
  O3("funerary-lion", "funerary-statue-3b52e34754d440ad85abba0cd4dd85e7", "Funerary Lion", "", "", "Limestone", "moon-4", 1.2, GDH + "Ct-Lion; Museum of National History and Archaeology, Constanta", "CC BY 4.0", "He watched over a grave. His front legs are straight, his head is turned to the left, and his mouth is wide open: he is in the middle of a roar.", { real: 0.94, turn: -30, light: 1.05 }),
  // ------------------------------------------------------------ further places: gallery of reliefs, Lotus Court, White Gallery, Ambulatory, court
  O3("birth-drum-slab", "drum-slab-9ed2b0f5da034fa89e4e2a6fe1c6a49c", "Drum Slab with the Birth of the Buddha", "", "", "Limestone", "frieze-c4", 1.22, "Scan by Daniel Pett (danielpett); British Museum", "CC BY 4.0", "Four scenes, and the first is at the top right: Maya’s dream. Beside it the dream is explained, below right the Buddha is born, and at the lower left he is shown to the shrine of the Shakyas.", { light: 1.25 }),
  O3("amaravati-drum-frieze", "drum-frieze-from-amaravati-63ea41533ffa46c4a925a448d294a3f8", "Drum Frieze from Amaravati", "Amaravati, Andhra Pradesh, India", "", "Limestone, called Palnad marble", "frieze-c5", 0.53, "Scan by Daniel Pett (danielpett); British Museum, 1880,0709.77", "CC BY 4.0", "Read it from left to right. In the middle Prince Siddhartha says goodbye to his groom Chandaka and his horse Kanthaka: from there on he goes alone.", { real: 0.4, light: 1.25 }),
  O3("halebidu-ganesha", "scan-2022-12-04t133109821z-b00f8da8d1d14e0e87ddd522f5baa2e3", "Ganesha from Halebidu", "Halebidu, Karnataka, India", "12th century, Hoysala", "Stone", "lotus-1", 1.3, "Scan by ashwin.venkat; Department of Archaeology and Museums, Bangalore", "CC BY 4.0", "Crown, necklaces, arch: there is hardly a finger’s width that the chisel left alone. The place that has lost most is the one everybody touches, the trunk.", { light: 1.3 }),
  O3("bodhisattva-marble", "white-marble-bodhisattva-6th-c-ce-345b666b54004002a19f37265e2b218b", "Bodhisattva of White Marble", "Near Dingzhou, China", "Late 6th century, Northern Qi or Sui dynasty", "White marble", "marble-c1", 1.9, "Minneapolis Institute of Art, 42.4.1", "CC0", "One of a pair from a temple. The robe is almost plain, so that nothing takes you away from the face.", { real: 0.686, mount: 0.1, polish: 0.2 }),
  O3("maitreya-563", "maitreya-the-buddha-of-the-future-6f341339440b4626b42e5c7148470014", "Stele of Maitreya, 563", "China", "563 CE", "Black limestone with traces of pigment", "cloister-w9", 1.3, "Minneapolis Institute of Art", "CC0", "Maitreya is the Buddha still to come. On the lotuses at the feet of his companions sit tiny figures: souls just born in paradise. Then go behind. Sixty-nine characters name the people who paid for it.", { real: 0.641, mount: 0.1, light: 1.25 }),
  O3("maitreya-stele", "stele-c51ec5f075224deb92c1f9a82e366644", "Stele with Maitreya", "Probably Shaanxi, China", "557 to 581", "Marble with traces of pigment", "cloister-e8", 1.5, "Scan by Daniel Pett (danielpett); Freer Gallery of Art, F1911.412", "CC BY 4.0", "Maitreya sits with his ankles crossed. Above him the whole edge of the stone is alive with small flying figures.", { real: 1.024, light: 1.2 }),
  O3("jizo", "jizo-bodhisattva-at-choju-ji-temple-99fe912eda714a76b81b2b441a5e9007", "Jizo of Choju-ji", "Choju-ji, Kamakura, Japan", "", "Stone", "court-n", 2, "Scan by TerraPictures", "CC BY 4.0", "He sits on a lotus to the left of the temple gate with a staff in his hand. Lichen has come and settled on every step below him.", { light: 1.1 })
];

// src/stone/world/collection.ts
var sf = "https://sketchfab.com/3d-models/";
var W = (id, title, slot2, height, text, o = {}) => ({ id, title, place: "", date: "", material: "", text, slot: slot2, height, model: `/pieces/${id}`, credit: "The workshop collection", license: "Workshop", confirmed: false, ...o });
var O4 = (id, uid, title, place, date, material, slot2, height, credit, license, text, o = {}) => ({ id, title, place, date, material, text, slot: slot2, height, model: `/pieces/${id}`, credit, license, source: sf + uid, confirmed: true, ...o });
var PIECES = [
  // ------------------------------------------------------------ the workshop's own collection
  W("durga", "Durga Slaying Mahisha", "sanctum-1", 1.75, "The goddess stands over the buffalo demon, a weapon in every raised hand. The whole struggle has been cut from a single upright slab, and the slab is still there behind it.", { light: 1.25, warmth: 2500 }),
  W("radha-krishna", "Radha and Krishna in a Shrine", "bazaar-c1", 1.9, "Two figures under a cusped arch, against a lattice cut right through. The bands of colour are the stone’s own: the carver had to plan the figures around them.", { polish: 0.35 }),
  W("krishna", "Krishna with the Flute", "bazaar-c2", 2, "The weight rests on one leg and the other crosses it: the pose that says music before you see the flute. The cows at the feet are what hold the thin ankles safe.", {}),
  W("ganesha-reclining", "Reclining Ganesha", "bazaar-n5", 1.35, "Leaning on a bolster, a mouse at one side. Look at the strings of beads: every one was turned out of the same block as the hand beside it.", { polish: 0.25 }),
  W("ganesha-arch", "Ganesha under an Arch", "bazaar-n1", 1.5, "Seated in a frame of scrollwork, one palm raised. The arch is pierced, so light passes behind the crown.", {}),
  W("shiva", "Dancing Shiva", "bazaar-s1", 1.65, "A dancer inside a ring, cut from very dark stone. Walk round it: the ring touches the figure in only a few places.", { polish: 0.55, light: 1.7 }),
  W("ganesha-canopy", "Ganesha beneath a Leaf Canopy", "bazaar-n2", 1.6, "Five long leaves curl over the figure and meet above it. Each stem has been freed from the ground on both sides.", { polish: 0.3, light: 1.3 }),
  W("buddha-earth", "Buddha Touching the Earth", "bazaar-s2", 1.6, "The right hand reaches down over the knee. The back slab is left plain, so that the eye goes to that one gesture.", {}),
  W("ganesha-scribe", "Ganesha at a Tablet", "bazaar-n3", 1.45, "Seated with a tablet across the knees, bent to the work.", {}),
  W("ganesha-red", "Ganesha in Red Stone", "bazaar-s3", 1.6, "The stone runs from cream to deep red, and the carver has let the change fall across the halo.", { polish: 0.25 }),
  W("buddha-meditation", "Buddha in Meditation", "bazaar-n4", 1.6, "Hands folded, robe falling in even ridges, a double lotus below.", {}),
  W("ganesha-lotus", "Ganesha on a Lotus Base", "bazaar-s4", 1.6, "A tall crown, a broken tusk, a bowl of sweets, and a row of petals to carry it all.", {}),
  W("elephant", "Elephant in Openwork", "bazaar-s5", 1.1, "The trunk reaches the ground and helps to carry the weight. Look at the flank: the pattern goes right through, so the body is a shell with light inside it.", { turn: 50, material: "Stone", confirmed: true }),
  W("owl", "Owl in Openwork", "bazaar-n6", 1.2, "Wide round eyes, and a breast of overlapping feathers with the gaps between them cut through. It sits on its perch, and all of it is one piece.", { material: "Stone", confirmed: true }),
  W("peacock", "Peacock", "bazaar-s6", 1.3, "The body is pierced and the train falls to the base, so the thin parts lean on the thick ones. Walk round it to find where the light comes through.", { turn: 50, material: "Stone", confirmed: true }),
  // ------------------------------------------------------------ court: guardians and standing stones
  O4("nandi", "nandi-bull-af7fa7bb03dc46cd87ecf6633fc50700", "Nandi", "Southern Deccan, India", "Late 16th to early 17th century", "Serpentine", "court-axis", 2.3, "Scan by Daniel Pett (danielpett); Victoria and Albert Museum, IS.73-1990", "CC BY 4.0", "Shiva’s bull sits where he always sits: outside, facing the door, waiting. His name means joy.", { real: 0.64, polish: 0.4 }),
  O4("seongdeok-lion", "tomb-of-king-seongdeok-stone-lion-002-254e66fc019e4ff0916d8c3ca07c2585", "Stone Lion, Tomb of King Seongdeok", "Gyeongju, Korea", "Silla dynasty, 8th century", "Stone", "court-sw", 1.9, "Korea Heritage Service (KHS)", "CC BY 4.0", "One of the lions that guard the burial mound of the thirty-third ruler of Silla."),
  O4("seongdeok-guardian", "tomb-of-king-seongdeok-stone-guardian-553c8af39a924e9cb4b6d345171c142e", "Stone Guardian, Tomb of King Seongdeok", "Gyeongju, Korea", "Silla dynasty, 8th century", "Stone", "court-se", 1.8, "Korea Heritage Service (KHS)", "CC BY 4.0", "A second guardian from the same tomb. Twelve centuries of rain have rounded it, and it is still on duty."),
  O4("seongdeok-official", "tomb-of-king-seongdeok-stone-literatus-4b083e30023f42ad8ffb93fb85d74c4a", "Stone Official, Tomb of King Seongdeok", "Gyeongju, Korea", "Silla dynasty, 8th century", "Stone", "court-nw", 2.9, "Korea Heritage Service (KHS)", "CC BY 4.0", "A court official in stone, attending the king after death as in life."),
  O4("seongdeok-zodiac", "tomb-of-king-seongdeok-12zodiac-animal-deities6-8bcca93ad7204dff9ed375cc0252fe1d", "Zodiac Deity, Tomb of King Seongdeok", "Gyeongju, Korea", "Silla dynasty, 8th century", "Stone", "court-ne", 1.7, "Korea Heritage Service (KHS)", "CC BY 4.0", "One of twelve animal deities who stood round the mound, one for each direction and hour."),
  O4("pictish-cross", "pictish-stone-logierait-churchyard-perthshire-ea573a4e86544413bb8707690d5c778c", "Pictish Cross Slab, Logierait", "Perthshire, Scotland", "Early medieval", "Stone", "cloister-w2", 2, "Dundee Howff Conservation Group", "CC BY 4.0", "A knotwork cross on one side; on the other, a horseman with a spear and symbols nobody can now read."),
  O4("rune-stone", "monumental-runic-stone-optimised-20k-d95a850cd9114828a18b5dd72878d9ec", "Runic Stone", "Sweden", "About 1050 to 1100", "Stone", "cloister-w3", 2.2, "Scan by Thomas Flynn; Ashmolean Museum, Oxford", "CC BY 4.0", "A memorial to a father and son, soldiers for hire who served the Byzantine emperor in Greece. The inscription is the body of a serpent: to read it, you follow the animal."),
  O4("khachkar", "khachkar-armenian-cross-stone-b446cf398ff34f2a8cc858ea5d591a65", "Khachkar", "Yerevan, Armenia", "Probably modern, after a khachkar of 1291", "Red stone", "cloister-w4", 2.4, "Scan by Mikhail Volkov", "CC BY 4.0", "A cross-stone: a cross rising from a rosette, every spare inch filled with interlace. Its scanner thinks it follows the famous one that Master Poghos carved at Goshavank."),
  O4("dancing-ganesha", "dancing-ganesha-brit-mus-north-india-408ac4696cdf4a4d9aec6257f568872b", "Dancing Ganesha", "Uttar Pradesh, India", "About 750", "Sandstone", "cloister-e1", 1.7, "Scan by Thomas Flynn; British Museum", "CC BY 4.0", "All that weight, balanced on two bent knees. The sandstone is soft enough to be cut like cheese when fresh, and hardens in the air.", { polish: 0.15 }),
  O4("column-base", "column-base-gujurat-western-india-937a401d910b43f99d906c37661ac42f", "Column Base with Dancers", "Gujarat, India", "11th century", "Marble", "cloister-e2", 1.5, "Scan by Thomas Flynn; British Museum", "CC BY 4.0", "Dancers circle a base that once carried a temple column, of the kind seen at Mount Abu and Ranakpur."),
  O4("one-faced-linga", "197373-one-faced-linga-ekamukhalinga-c21b2f738e274935af18df57f20a7921", "One-Faced Linga", "Bihar, India", "600s to 700s", "Chloritic schist", "cloister-e3", 1.7, "Cleveland Museum of Art, 1973.73", "CC0", "A pillar that is also a presence: a single face looks out of the shaft.", { real: 0.838, polish: 0.3, light: 1.4 }),
  O4("pala-vishnu", "statue-of-vishnu-art2907-8d61f9c8a7b14ab893edecaf835ce485", "Vishnu", "Bengal", "11th century, Pala period", "Dark stone with traces of paint", "cloister-e4", 1.9, "Scan by TerryVallery; Herbert F. Johnson Museum of Art, Cornell", "CC BY 4.0", "Figures crowd the edge of the slab, each smaller than the last, until the stone seems to breathe.", { polish: 0.25, light: 1.3 }),
  // ------------------------------------------------------------ hall: Indian temple stone
  O4("temple-wall", "free-3d-scan-of-9th-century-temple-outer-wall-7ad2f66af45544deaa9465b678bc9f56", "Outer Wall, Bhoga Nandeeshwara Temple", "Karnataka, India", "9th century", "Stone", "hall-ww2", 4.6, "Akhanda Setu", "CC BY 4.0", "A bay of a living temple near Bengaluru, with its pierced window. Not a fragment: the rest is still standing there.", { light: 0.8 }),
  O4("temple-pillar", "free-3dscan-9th-century-pillar-f16d9708a3d84c0d8c36376dc176a9af", "Pillar, Bhoga Nandeeshwara Temple", "Karnataka, India", "9th century", "Stone", "hall-ee2", 4.4, "Akhanda Setu", "CC BY 4.0", "A pillar from the same temple, to compare with the sixty-four around you.", { light: 0.9 }),
  // ------------------------------------------------------------ nave: the Buddhist world and South-East Asia
  O4("gandhara-buddha", "gandharan-sculpture-fragments-seated-buddha-583c20553cc242c690ba31ef0dc47d46", "Seated Buddha", "Gandhara", "1st to 2nd century", "Grey schist", "nave-apse", 1.9, "The University of Edinburgh Open.Ed, EU1336", "CC BY 4.0", "Greek drapery, Indian stillness. In Gandhara the two met, in schist.", { light: 1.35, polish: 0.15 }),
  O4("great-departure", "great-departure-of-the-buddha-229b2f23987c4fe48643a622c5bea542", "The Great Departure", "Gandhara", "2nd to 4th century", "Talcose schist", "nave-n1", 1.2, "Scan by Daniel Pett (danielpett); Victoria and Albert Museum, IM.30-1935", "CC0", "The prince rides out of his palace by night, never to return.", { light: 1.3 }),
  O4("gandhara-head", "gandharan-sculpture-fragments-head-of-buddha-6d4c0725748b48049e9e6e6b665bae23", "Head of the Buddha", "Gandhara", "1st to 2nd century", "Grey schist", "nave-n2", 1.05, "The University of Edinburgh Open.Ed, EU1343", "CC BY 4.0", "The hair falls in waves, as it would on an Apollo.", { polish: 0.35, light: 1.4 }),
  O4("cosmic-buddha", "cosmic-buddha-996c807752934d2f8bca67be04f1e9c9", "Buddha Draped in Robes Portraying the Realms of Existence", "Probably Henan, China", "550 to 577, Northern Qi", "Limestone", "nave-n3", 2, "The Smithsonian Institution; National Museum of Asian Art, F1923.15", "CC0", "The robe is a map. Hells at the hem, heavens at the shoulders, and all of existence in between.", { real: 1.513 }),
  O4("khmer-buddha-head", "head-of-the-buddha-12th-13th-c-ce-d1963b3475e24071b338b1ca782f4d82", "Head of the Buddha", "Cambodia", "12th to 13th century", "Sandstone", "nave-n4", 1.15, "Minneapolis Institute of Art", "CC0", "Eyes lowered, the beginning of a smile. The Khmer carvers of this age needed very little."),
  O4("cham-king", "cham-deified-king-late-10th-c-ce-13bccb9ba9b6471891f01c78145906f5", "Deified King", "Champa, Vietnam", "Late 10th century", "Sandstone", "nave-n5", 1.75, "Minneapolis Institute of Art", "CC0", "King and god in one body, seated against flames."),
  O4("java-ganesha", "ganesha-10th-11th-c-ce-375c670515684977b6ec05be115366ac", "Ganesha", "Java, Indonesia", "10th to 11th century", "Volcanic stone", "nave-n6", 1.6, "Minneapolis Institute of Art", "CC0", "Cut from lava. Compare him with his cousins in the Hall of Pillars."),
  O4("baphuon-relief", "baphuon-bas-relief-22fc260f81f24922adc95053bac52b0a", "Bas-relief, the Baphuon", "Angkor Thom, Cambodia", "Temple of the 11th century", "Sandstone", "nave-s1", 2.3, "Scan by Nicolas Josso", "CC BY 4.0", "Stories stacked one above another, read from the ground up."),
  O4("harihara", "arca-harihara-74f92ebe2bb3422b9be124ee0b847f04", "Harihara", "Candi Sumberjati, East Java", "Majapahit period", "Stone", "nave-s2", 2.1, "PixForge", "CC BY 4.0", "Half Vishnu, half Shiva, from the temple believed to commemorate the first king of Majapahit."),
  O4("bayon-relief", "relief-from-the-bayon-f7c3c3ed862a4978bd4d6a4c4aca852d", "Relief from the Bayon", "Angkor, Cambodia", "Late 12th to early 13th century", "Sandstone", "nave-s3", 0.95, "Scan by Théo Derory", "CC BY 4.0", "A few metres out of more than a kilometre of carved wall.", { light: 1.3 }),
  O4("pala-buddha", "1935146-buddha-calling-on-earth-to-witness-e33fc223cece454bb85f7c8756c3ac37", "Buddha Calling on Earth to Witness", "Tetravan, Bihar, India", "800s, Pala period", "Chloritic schist", "hall-w1", 1.75, "Cleveland Museum of Art, 1935.146", "CC0", "He touches the ground, and the ground answers for him.", { real: 0.94, light: 1.5, polish: 0.3 }),
  // ------------------------------------------------------------ the white gallery: the Nile to the Atlantic
  O4("reserve-head", "reserve-head-w164-0bcde503996c46f58c018c89497aa255", "Reserve Head", "Egypt", "Old Kingdom", "Limestone", "marble-n1", 1, "The Egypt Centre, Swansea, W164", "CC BY 4.0", "No ears, and a deliberate groove cut down the back of the skull. Nobody is sure why."),
  O4("false-door", "false-door-of-ptahshepses-769d78e6c8534bc6aa0692c5f787c208", "False Door of Ptahshepses", "Saqqara, Egypt", "Old Kingdom, 5th Dynasty", "Limestone", "marble-s1", 3.4, "Scan by Daniel Pett (danielpett); British Museum", "CC BY 4.0", "A door that does not open, for someone who no longer needed it to.", { tint: "#d9c9a6" }),
  O4("block-statue", "inscribed-block-statue-7b260d7b26ee4791a1af0c71c0ce57f9", "Inscribed Block Statue", "Egypt", "Late Period, about 644 to 332 BCE", "Black granite", "marble-n2", 1.25, "Harvard Museum of the Ancient Near East, 1902.17.37", "CC BY 4.0", "A man folded into a cube, so that the cube could carry his words.", { polish: 0.5, light: 1.6 }),
  O4("amun-horemheb", "statue-of-amun-and-horemheb-ff5f856d380e46eebada0a3ddfbe2f29", "Amun and Horemheb", "Luxor, Egypt", "1323 to 1293 BCE", "Black granite", "marble-s2", 3.18, "Peter Der Manuelian (pmanuelian); Luxor Museum", "CC BY 4.0", "The god sits; the king, much smaller, stands before his knees.", { polish: 0.55, tint: "#38342f", light: 1.6 }),
  O4("senenmut", "statue-of-senenmut-and-nefrure-3a2d94a380e240d89d7289fbd7e6ac63", "Senenmut and Nefrure", "Karnak, Egypt", "1473 to 1458 BCE", "Black granite", "marble-n3", 1.35, "Peter Der Manuelian (pmanuelian); Egyptian Museum, Cairo, JE 36923", "CC BY 4.0", "A commoner holds a princess inside his cloak. No official had been shown like this before.", { real: 0.6, polish: 0.5, tint: "#3a3632", light: 1.6 }),
  O4("amenhotep", "statue-of-amenhotep-iii-d5c86e05d9e04df3946fbf46a14152e8", "Amenhotep III", "Luxor, Egypt", "1390 to 1352 BCE", "Black granite", "marble-s3", 2.75, "Peter Der Manuelian (pmanuelian); Luxor Museum", "CC BY 4.0", "Granite can hardly be cut. It has to be pounded with harder stone and then rubbed for months.", { polish: 0.55, tint: "#35312d", light: 1.6 }),
  O4("sekhmet", "statue-of-the-goddess-sekhmet-24bb4e64e3124fe793e314c760b297b7", "The Goddess Sekhmet", "Probably Karnak, Thebes, Egypt", "1390 to 1353 BCE, reign of Amenhotep III", "Granodiorite", "marble-n4", 2.3, "Museo Egizio, Turin, Cat. 258", "CC BY 4.0", "Lioness-headed, bringer of plague and patron of physicians.", { real: 2.03, polish: 0.4, light: 1.3 }),
  O4("triad", "triad-d7e9b04a82b54299aaff42f520158005", "Isis, Osiris and Horus", "Egypt", "Late New Kingdom, 1292 to 1075 BCE", "Black granite", "marble-s4", 1.5, "Harvard Museum of the Ancient Near East, 1902.16.1", "CC BY 4.0", "A family of gods on one bench.", { polish: 0.5, light: 1.6 }),
  O4("palmyra-man", "roman-funerary-relief-2nd-or-3rd-c-ce-fe4730a35f8c478194e0897195ca9717", "Funerary Relief", "Palmyra, Syria", "2nd to 3rd century", "Limestone", "marble-n5", 1.45, "Minneapolis Institute of Art", "CC0", "A portrait that once sealed a tomb in Palmyra."),
  O4("tribute-bearer", "basalt-relief-c2423e7effab4e00870b5f3def4ac405", "Tribute Bearer", "Arslan Tash, Syria", "About 740 BCE", "Basalt", "marble-s5", 1.8, "Fitzwilliam Museum, Cambridge, ANE.19.1969", "CC BY 4.0", "Carved over an older relief: the cable pattern of the first one still shows.", { real: 1.07, light: 1.35 }),
  O4("kouros", "1953125-torso-of-a-kouros-384326f9d7a34c14bc4641aa78c90557", "Torso of a Kouros", "Greece", "About 550 BCE", "Marble", "marble-n6", 1.5, "Cleveland Museum of Art, 1953.125", "CC0", "The Greeks learned to carve standing men from Egypt, and then let the stone go from between the limbs.", { real: 0.625, polish: 0.3 }),
  O4("dionysos", "marble-torso-from-a-statue-of-dionysos-de078950bd474c73bb6cd7e1cf31de9b", "Torso of Dionysos", "Salamis, Cyprus", "101 to 200, after a Greek original", "Marble, perhaps Parian", "marble-s6", 1.6, "Scan by Thomas Flynn; Fitzwilliam Museum", "CC BY 4.0", "The god of wine, with a goatskin across the chest.", { real: 1.04, polish: 0.35 }),
  O4("marcus-aurelius", "bust-of-marcus-aurelius-dba064e7f177442c9e20f755042bf662", "Marcus Aurelius", "Rome", "2nd century", "Parian marble", "marble-n7", 1.05, "Fitzwilliam Museum, Cambridge", "CC BY 4.0", "The beard was made with a drill: hundreds of holes, joined into curls.", { real: 0.312, polish: 0.25 }),
  O4("octavia", "1925943-portrait-of-the-empress-claudia-octavia-9b2fbfe552ac4107a3623e19c1ddb4e4", "The Empress Claudia Octavia", "Italy", "50 to 70", "Marble", "marble-s7", 1.15, "Cleveland Museum of Art, 1925.943", "CC0", "Nero’s first wife, remembered here for her hair.", { real: 0.382, polish: 0.35 }),
  O4("male-figure", "statue-of-male-figure-c6b163d1b94d4e5595ee930de8de75fa", "Male Figure", "Europe", "Renaissance, 16th century", "Marble", "marble-dome", 2.1, "The Hunt Museum, Limerick, JB 001", "CC0", "Alone under the eye of the dome. Come back in the evening.", { polish: 0.4 }),
  O4("achilles-sarcophagus", "sarcophagus-6ae90150f27240d09ce2c171569128d9", "Sarcophagus with the Life of Achilles", "Rome", "About 150 to 175, probably recut in the Renaissance", "Proconnesian and Luna marble", "marble-d1", 1.15, "Fitzwilliam Museum, Cambridge", "CC BY 4.0", "A hero’s whole life round the edge of one man’s death.", { polish: 0.2 }),
  O4("herakles", "marble-head-of-herakles-bac6ecaae6974d9597b71e028af53a7b", "Head of Herakles", "Rome", "Roman copy of a Greek original of the 4th century BCE", "Marble", "marble-d2", 1.6, "Scan by Daniel Pett (danielpett); British Museum", "CC BY 4.0", "He has finished the twelve labours and is simply tired.", { polish: 0.3 }),
  O4("parthenon-cavalcade", "cavalcade-parthenon-marbles-ad5cebb387134ff6b73a7697294a3149", "Cavalcade, North Frieze of the Parthenon", "Athens, Greece", "438 to 432 BCE", "Pentelic marble", "marble-d3", 1.22, "Scan by Daniel Pett (danielpett); British Museum", "CC BY 4.0", "Riders overlap six deep in a relief barely as thick as your hand. Take the lamp to this one.", { light: 1.2 }),
  // ------------------------------------------------------------ the descent: across the ocean, and very far back
  O4("olmec-head", "olmec-head-a9ec7d1b19374447869b97a3362e4ee1", "Colossal Head 6, San Lorenzo", "San Lorenzo, Veracruz, Mexico", "Olmec", "Basalt", "well-north", 2.9, "Scan by michael; Museo Nacional de Antropología, Mexico City", "CC BY 4.0", "Eight to ten tonnes, and there is no basalt anywhere near where it was found.", { real: 1.67 }),
  O4("chalchiuhtlicue", "aztec-chalchiuhtlicue-circa-1200-1521-ce-cc716337f8804046a55da0383820ba82", "Chalchiuhtlicue", "Mexico", "Aztec, 1200 to 1521", "Grey basalt with red ochre", "well-w1", 1.7, "Minneapolis Institute of Art", "CC0", "She of the jade skirt: goddess of rivers and still water. She has the best view of the pool.", { real: 0.51 }),
  O4("olmec-man", "polished-green-stone-olmec-man-5df0e70cb0e1466399b459f5fd0f91ab", "Standing Man", "Mexico", "Olmec", "Green serpentine or jade", "well-e1", 1.6, "The Hunt Museum, Limerick, L 003", "CC0", "Shaped without metal: with harder stones, string, wet sand and time.", { real: 0.34, polish: 0.9, light: 1.3 }),
  O4("metate", "flying-panel-metate-a044f043ed454e8d993f9d30511e71ee", "Flying-Panel Metate", "Costa Rica", "", "Stone", "well-w2", 1.1, "Global Digital Heritage and GDH-Afrika; Museum of Archaeology, Paleontology, and Science (MAPS), 1988.01.197", "CC BY 4.0", "A grinding stone on owl legs. The owl belonged to the underworld, so this one was probably made for ceremony."),
  O4("moai", "moai-7099390468214c2dbcf283454e7b5c8a", "Moai", "Rapa Nui", "", "Stone", "well-e2", 2.6, "Museo Nacional de Historia Natural de Chile", "CC BY 4.0", "The first moai to reach the museum in Santiago, in 1870.", { light: 1.5 }),
  O4("hand-axe", "001-faustkeil-hand-axe-5c3afad71506446eb06a6c84d4257b3e", "Hand Axe", "Bad Salzuflen, Germany", "Lower Palaeolithic, about 300,000 years ago", "Lydite", "well-w3", 1.3, "LWL-Archaeologie für Westfalen; Lippisches Landesmuseum Detmold", "CC BY 4.0", "Everything else in this mountain descends from this.", { real: 0.15, light: 1.3 }),
  O4("stone-bowl", "stone-bowl-d1ff403ae06049938224f69dd7670db1", "Stone Bowl", "Dalcharne, Strath of Kildonan, Scotland", "500 BC to AD 500", "Soft stone, similar to soapstone", "well-e3", 0.75, "Northern Heritage Network; Timespan Museum", "CC0", "Found in a cairn in 1853. The blackening at one end may mean that it also served as a lamp.", { tint: "#8d897c" }),
  O4("stecak", "podvelez-stecak-no1-ed339fa6e2c24b419fe079305ddd1e5d", "Stećak", "Podvelež, Bosnia and Herzegovina", "Medieval", "Limestone", "well-w4", 1.7, "Scan by SA_SHAntich", "CC BY 4.0", "One of eighty-eight tombstones on a hillside above Mostar."),
  O4("high-cross", "drumcliff-south-high-cross-sl008-084004-rar-64ea475b0ff240ec8336370ca6a2efbb", "High Cross, Drumcliff South", "Sligo, Ireland", "Early medieval", "Stone", "well-e4", 4.2, "Sligo3D DH_Age", "CC BY 4.0", "Scripture for people who could not read, set by the road where they would pass it.", { tint: "#a39b8b", grey: true }),
  // ------------------------------------------------------------ second gathering: wider in place, period and craft
  O4("lamassu", "lamassu-fb3d891226f1434d806cfc678c4c588a", "Human-Headed Winged Lion", "Nimrud, Iraq", "Reign of Ashurnasirpal II, 883 to 859 BCE", "Alabaster", "cloister-w1", 3, "Scan by Daniel Pett (danielpett)", "CC BY 4.0", "Count the legs: there are five. From the front it stands still, from the side it walks, and it was never meant to be seen from between.", { light: 1.1 }),
  O4("amun-ram", "amun-ram-ashmolean-d29a27f5e2ce483ab3b4d7aae01caa61", "Ram of Amun", "Kawa, Sudan", "About 680 BCE", "Granite gneiss", "court-w", 1.7, "Scan by Daniel Pett (danielpett); Ashmolean Museum, Oxford, AN1931.553", "CC0", "A god as a ram, and between his forelegs, no taller than his chin, a king who has asked to be looked after."),
  O4("amenhotep-lion", "red-granite-lion-of-amenhotep-iii-polycam-bf346465b1f4464cbf1312bed924e717", "Lion of Amenhotep III", "Gebel Barkal, Sudan", "Reign of Amenhotep III, 1390 to 1352 BCE", "Red granite", "court-e", 1.5, "Scan by Thomas Flynn; British Museum, EA2", "CC BY 4.0", "One of two that mirrored each other. The paws are crossed and the head is turned: a lion with nothing to prove.", { real: 1.17, polish: 0.3 }),
  O4("ardhanarishvara", "free-3d-scan-of-6th-century-ardanareeshwara-8657b45e0ee2482b8ca333c35329d0b5", "Ardhanarishvara, Kadasiddheshwara Temple", "Pattadakal, Karnataka, India", "Chalukya dynasty, 6th century", "Sandstone", "hall-ww1", 3.4, "Akhanda Setu", "CC BY 4.0", "One body, half Shiva and half Parvati, in its own niche on the outer wall of a temple that is still standing.", { light: 0.9 }),
  O4("mughal-irises", "relief-with-a-floral-decoration-c-1700-f00af376b5214281b66b848fc4978d5f", "Relief with Irises", "North India", "About 1700, Mughal", "Mottled red sandstone", "hall-ww3", 2.6, "Minneapolis Institute of Art", "CC0", "Irises, banana leaves tossed by the wind, a crown of acanthus: a garden for a wall that would never need water. Its pair is in the Louvre.", { light: 1.1 }),
  O4("temple-column", "india-marble-temple-pillar-ff71713f803d4fa68d2aa6d0f5b6e4b9", "Pillar, perhaps from a Jain Temple", "India", "12th century", "Marble", "hall-ee3", 3.6, "Scan by artfletch; British Museum, 1994,1215.1", "CC BY 4.0", "Figures at the foot, then band upon band of ornament, each cut in the round from one length of marble.", { light: 1.1, polish: 0.15 }),
  O4("yogini", "yogini-with-a-jar-early-10th-century-0508479446c04bd5b943b904959c5fad", "Yogini with a Jar", "India", "Early 10th century", "Igneous stone", "hall-w5", 1.75, "Scan by jerryfisher; Minneapolis Institute of Art", "CC BY 4.0", "A goddess with a warrior’s calm. Yoginis were as fierce as they were kind, and hers is a face that has not decided yet.", { light: 1.3, polish: 0.2 }),
  O4("shiva-shrine", "siva-shrine-model-3f2dc2c068c849d3b5a96031cfc26fe7", "Model of a Shiva Temple", "India", "18th to 19th century", "Sandstone", "hall-axis-1", 1.9, "Scan by artfletch; British Museum, 1880.4081", "CC BY 4.0", "A whole temple small enough to walk round in ten steps, tower and all. Ganesha sits above the door.", { light: 1.2 }),
  O4("cambay-gravestone", "cambay-carved-gravestone-a0d850999f61401bbdb44bc58451d2af", "Gravestone of Abu’l Hasan Ali ibn Uthman", "Cambay, Gujarat, India; found in Aden, Yemen", "1300 to 1500", "Marble", "hall-w3", 1.9, "Scan by artfletch; British Museum, 1840,0302.1", "CC BY 4.0", "Carved in Gujarat, set up across the sea in Aden. Blessings and verses of the Qur’an fill the stone, letter against letter.", { light: 1.2, polish: 0.2 }),
  O4("bharhut-rail", "a-fence-rail-from-bharhut-3d4642b8f12d4b10a2bcd9717506a98c", "Relief from a Stupa Railing", "Bharhut, India", "Early Buddhist", "Sandstone", "hall-w2", 1.3, "Scan by Daniel Pett (danielpett); Freer Gallery of Art, F1932.26", "CC0", "The same couple appears three times, because they are walking round the stupa. An early moving picture, in stone.", { light: 1.3 }),
  O4("amaravati", "amaravati-double-sided-relief-8a89ae6e67174286a29eb3fd33546743", "Drum Slab from Amaravati", "Andhra Pradesh, India", "One face 1st century BCE, the other 3rd century", "Limestone", "hall-e1", 1.75, "Scan by Daniel Pett (danielpett); British Museum", "CC BY 4.0", "A stupa carved on the wall of a stupa. Centuries after the first face was cut, somebody turned the slab over and used the back.", { real: 1.244, light: 1.2 }),
  O4("sarnath-buddha", "sarnath-buddha-539350435cbb4ada9bae412f5b8858b0", "Buddha Teaching", "Sarnath, India", "5th to 6th century", "Sandstone", "hall-axis-2", 1.8, "Scan by artfletch; British Museum", "CC BY 4.0", "The hands turn an invisible wheel. Sarnath is where the first sermon was given, and where the wheel began to turn.", { light: 1.2 }),
  O4("birth-of-buddha", "the-birth-of-the-buddha-c5652dbf6e0a4989ab390c5b5e9a75b5", "The Birth of the Buddha", "Gandhara", "1st to 2nd century", "Schist", "nave-s7", 0.95, "Scan by artfletch; Victoria and Albert Museum, IM.109-1927", "CC BY 4.0", "Queen Maya holds a branch and the prince steps out from her side. The real slab is a little longer than your hand, and a whole crowd fits in it.", { real: 0.238, light: 1.4 }),
  O4("tang-stele", "votive-stele-buddha-and-two-bodhisattvas-e97f95d5781a4359b5a744b0cf0328fa", "Stele with a Buddha and Two Bodhisattvas", "China", "678, Tang dynasty", "Stone", "nave-n8", 1.2, "Minneapolis Institute of Art", "CC0", "The inscription names the emperor and also the empress, Wu. Twelve years later she ruled alone.", { light: 1.35 }),
  O4("wei-stele", "1914567-stele-with-sakyamuni-and-bodhisattvas-ead841ad0125426b8de404924e7dfa9b", "Stele with Shakyamuni and Bodhisattvas", "Hebei, China", "537, Eastern Wei dynasty", "Limestone", "nave-s8", 1.4, "Cleveland Museum of Art, 1914.567", "CC0", "The halo is a flame, and the robes flare as if it had just been lit.", { real: 0.775, light: 1.3 }),
  O4("protective-spirit", "1943246-saluting-protective-spirit-883-859-bc-e059aaa709694929abcd87c2411c1a06", "Saluting Protective Spirit", "Nimrud, Iraq", "883 to 859 BCE", "Gypsum", "marble-n8", 2.3, "Cleveland Museum of Art, 1943.246; photogrammetry by Thomas Flynn", "CC0", "He raises a hand in salute. Straight across his body runs the king’s own account of his victories, as if the figure were only paper.", { real: 2.299, light: 1.2 }),
  O4("gudea", "1963154-statue-of-gudea-d7493b2c823f43bfa1cfc778f68d3ba4", "Statue of Gudea", "Girsu, Iraq", "2143 to 2142 BCE", "Dolerite", "marble-s8", 1.7, "Cleveland Museum of Art, 1963.154", "CC0", "A ruler of Lagash who chose to be shown not fighting but praying, in one of the hardest stones there is.", { real: 1.26, polish: 0.55, light: 1.5 }),
  O4("persepolis-courtiers", "two-persian-courtiers-persepolis-2af5acdf2c1f4fdf8615617ad01fbddb", "Two Persian Courtiers", "Persepolis, Iran", "Palace of Xerxes, Achaemenid", "Stone", "cloister-w5", 1.69, "Fitzwilliam Museum, Cambridge", "CC BY 4.0", "One turns back to the other, and each takes the other by the beard: a greeting between friends. The pink shelf under them is the museum’s.", { light: 1.2 }),
  O4("caryatid", "erechtheion-caryatid-british-museum-7181dd88d9424838882a4629d886177e", "Caryatid from the Erechtheion", "Athens, Greece", "5th century BCE", "Pentelic marble", "cloister-w8", 2.28, "Scan by Daniel Pett (danielpett); British Museum", "CC BY 4.0", "One of six women who held up a porch. The weight goes down one leg, and the folds over it fall as straight as the flutes of a column.", { real: 2.28, polish: 0.15 }),
  O4("cycladic-figure", "cycladic-female-figure-c-2500-2400-bce-fa5d09f1dc934f5cb472ec19d16ff18f", "Female Figure", "Cyclades, Greece", "About 2500 to 2400 BCE", "Marble", "marble-n10", 1.4, "Minneapolis Institute of Art", "CC0", "Four and a half thousand years old, and still looks like tomorrow. The feet point down: she was not made to stand.", { polish: 0.35 }),
  O4("mycenaean-stele", "mycenaean-grave-stele-1f825158d6f1450190b8cb27f0c2b72b", "Mycenaean Grave Stele", "Greece", "Mycenaean", "Stone", "cloister-w6", 1.8, "Scan by freyjona; National Archaeological Museum, Athens", "CC BY 4.0", "A chariot under a sea of running spirals.", { light: 1.2 }),
  O4("opus-sectile", "mosaic-dopus-sectile-mnat-tca-94-124-735c48c4db8644a19a2a6b83e423a162", "Floor in Cut Marble", "Tarragona, Spain", "1st century", "Giallo antico, rosso antico, brocatello and pavonazzetto", "marble-n11", 2, "Museu Nacional Arqueològic de Tarragona, TCA-94-124", "CC BY 4.0", "Not painted and not mosaic: every petal is a slip of coloured marble, sawn to shape and fitted to its neighbour. The ancestor of the inlay under your feet.", { real: 1.97, polish: 0.3 }),
  O4("travertine-jar", "egyptian-travertine-cylindrical-jar-f64c57d647324140add058dcbcafccf9", "Cylindrical Jar", "Egypt", "", "Travertine", "marble-s11", 1, "The Hunt Museum, Limerick, DG 100", "CC0", "The bands were there before the jar. The carver only had to find the angle at which they would go round.", { real: 0.26, polish: 0.45, light: 1.2 }),
  O4("sirens-capital", "capitell-de-les-sirenes-7b53a99a4c8b4d1497377b23521346e6", "Capital of the Sirens", "Sant Cugat, Catalonia, Spain", "Romanesque", "Stone", "marble-n12", 1.1, "Giravolt; Museus de Sant Cugat, capital 67", "CC BY 4.0", "Three sirens with fish tails, on a column where monks walked every day: a warning, and somebody enjoyed carving it."),
  O4("mourner", "195866-mourner-from-the-tomb-of-philip-the-bold-0d89139b17024e378f2882e575531e08", "Mourner from the Tomb of Philip the Bold", "Dijon, Burgundy", "1404 to 1410, Claus de Werve", "Vizille alabaster", "marble-s12", 1.45, "Cleveland Museum of Art, 1958.66", "CC0", "One of a procession that walked for ever beneath a duke’s tomb. Grief is all in the cloth.", { real: 0.41, polish: 0.35 }),
  O4("fish-palette", "cosmetic-fish-palette-ncma-explore-ad2d68bc5dc047a888ac41b8808fdc44", "Palette in the Form of a Fish", "Egypt", "About 3500 to 3150 BCE", "Greywacke", "marble-n13", 0.9, "NCMA Explore, North Carolina Museum of Art", "CC BY 4.0", "Eye paint was ground on this, before there were pharaohs.", { light: 1.5, polish: 0.3 }),
  O4("sharah-stele", "south-arabian-stela-fragment-w953-915d128d71494d1687966f26b588afa0", "Grave Stele of Sharah", "Probably Qataban, Yemen", "Possibly 1st century BCE", "Pink alabaster", "marble-s13", 1.05, "The Egypt Centre, Swansea, W953", "CC BY 4.0", "A face, and above it a name in the script of old South Arabia: Sharah, of a clan whose name is broken off.", { light: 1.4, polish: 0.2 }),
  O4("yaxchilan-lintel", "yaxchilan-lintel-24-9af8e4ddd9c642e69504cad782b43714", "Lintel 24, Yaxchilan", "Chiapas, Mexico", "About 709, Maya", "Limestone", "well-w5", 1.7, "Scan by Daniel Pett (danielpett); British Museum", "CC BY 4.0", "The king holds a torch over his wife, Lady K’ab’al Xook, who draws a thorned rope through her tongue. The weave of her robe is cut thread by thread.", { real: 1.09, light: 1.2 }),
  O4("serpent-yoke", "zoomorphic-yoke-with-intertwined-serpents-018612a70db74a439200fc8afc3b9881", "Yoke with Intertwined Serpents", "Mesoamerica", "", "Stone", "well-e5", 0.42, "Global Digital Heritage and GDH-Afrika; La Ruta Maya Foundation, 1.2.159.0085", "CC BY 4.0", "Shaped like the belt of a ballplayer and far too heavy to play in. Two serpents share it, one head at each end.", { light: 1.2 }),
  O4("hacha-head", "hacha-mexico-600-900-ad-216842da137345caa1354327e1803635", "Hacha in the Form of a Head", "Veracruz, Mexico", "600 to 900", "Greenstone", "well-w6", 1.1, "Sainsbury Centre, Norwich, 698", "CC BY 4.0", "A blade-thin profile, three centimetres from cheek to cheek. Hachas belong to the ballgame, like the yoke across the water.", { real: 0.263, polish: 0.4 }),
  O4("hacha-skull", "hacha-in-the-form-of-a-skull-9d2a70c1d10742e48ccbc057b9f83f35", "Hacha in the Form of a Skull", "North-central Veracruz, Mexico", "About 600 to 1000", "Vesicular basalt", "well-e6", 1.1, "Princeton University Art Museum, 2016-1219", "CC BY 4.0", "The bubbles in the lava do half the work: it already looks like old bone.", { real: 0.268, light: 1.2 }),
  O4("skeletal-stela", "1959334-stela-fragment-600-950-028a09859f96429daf1fb9b9a3090a83", "Fragment of a Stela", "Mexico", "600 to 950", "Limestone", "well-w7", 1.3, "Cleveland Museum of Art, 1959.334; photogrammetry by Thomas Flynn", "CC0", "A skeleton caught in scrolls. The style belongs partly to Oaxaca and partly to the Gulf Coast.", { real: 0.318, light: 1.2 }),
  O4("cabeza-clava", "cabeza-clava-458ff45878b048bca7bb3188e0d02b47", "Tenon Head", "Chavín, Peru", "1500 to 200 BCE", "Stone", "well-e7", 1.2, "Ministerio de Cultura Perú", "CC BY 4.0", "Heads like this were pegged into temple walls, high up, so that the building looked back at you.", { light: 1.2 }),
  O4("carved-ball", "carved-stone-ball-84353442b43643cb8432589080664d56", "Carved Stone Ball", "Scotland or Ireland", "Neolithic", "Stone", "well-s1", 0.7, "The Hunt Museum, Limerick, HCA 207", "CC0", "The size of an orange, four large bosses among circles of small ones. Over four hundred are known, and nobody knows what they were for.", { real: 0.064, light: 1.3 }),
  O4("battle-axe", "boat-shaped-battle-axe-56e6feb2bd4a4b29ab48b381f8f3a01b", "Boat-Shaped Battle Axe", "Austrått, Rogaland, Norway", "2800 to 2300 BCE", "Soapstone", "well-s2", 0.5, "Arkeologisk museum, University of Stavanger, S8110; model by Annette G. Øvrelid", "CC0", "Turned up by a plough. Soapstone is soft, so perhaps this was an axe to be seen with.", { polish: 0.45, light: 1.4 }),
  O4("puddingstone-quern", "ess-ed9f32-roman-rotary-quern-ae2626419a04470db2aa98521800d0f7", "Rotary Quern", "Britain", "About 50 BCE to 200 CE", "Puddingstone", "well-n2", 0.85, "Scan by Mark Jeffcock; Portable Antiquities Scheme, ESS-ED9F32", "CC BY 4.0", "A hand mill, cut from a rock that is itself made of pebbles.", { polish: 0.2 }),
  ...PIECES_2,
  ...PIECES_3,
  ...PIECES_4
];
var PIECE_BY_ID = Object.fromEntries(PIECES.map((p) => [p.id, p]));
var NEAR = new Set("nandi dancing-ganesha column-base one-faced-linga pala-vishnu mysore-nandi sati-stone aihole-door kali-palangarai buddha-footprints temple-wall temple-pillar ardhanarishvara mughal-irises temple-column yogini shiva-shrine cambay-gravestone shiva-tribhanga mother-goddess harihara-slab uma-maheshvara rahu hoysala-ganesha ravana-kailasa empty-throne buddha-mihrab gandhara-buddha great-departure gandhara-head cosmic-buddha khmer-buddha-head cham-king java-ganesha baphuon-relief harihara bayon-relief pala-buddha bharhut-rail amaravati sarnath-buddha birth-of-buddha tang-stele wei-stele temple-model maithuna-shiva portable-shrine winged-atlas malachite-vessel shang-jade fiery-pillar two-buddhas-stele krishna-govardhan krishna-phnom-da balarama rama vishnu-eight-arms harihara-phnom-da harihara-guimet phnom-da-deity deva-head mathura-jina vajravarahi kapisa-buddha khasarpana monster-patera gandhara-buddha-head bhairava xiangtangshan-buddha kerala-nandi hampi-elephant guardian-lion phrygian-dancers procession-non-buddhists bacchanalian-scene coimbatore-memorial birth-drum-slab amaravati-drum-frieze halebidu-ganesha bodhisattva-marble maitreya-563 maitreya-stele".split(" "));

// src/stone/world/outline.ts
var rad = (a) => a * Math.PI / 180;
var polar = (c, r, az) => [c[0] + r * Math.sin(rad(az)), c[1] - r * Math.cos(rad(az))];
var azimuth = (from, to) => (Math.atan2(to[0] - from[0], from[1] - to[1]) * 180 / Math.PI + 360) % 360;
var arc = (c, r, a0, a1, n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 2.5))) => [...Array(n + 1)].map((_, k) => polar(c, r, a0 + (a1 - a0) * k / n));
var round = (c, r) => arc(c, r, 0, 360).slice(0, -1);
var starPoints = (c, r, turns, off = 0) => {
  const n = turns * 4, inn = r * Math.SQRT1_2 / Math.cos(rad(45 - 45 / turns));
  return [...Array(n * 2)].map((_, k) => polar(c, k % 2 ? inn : r, off + k * 180 / n));
};
var box = (x0, z0, x1, z1) => ({ k: "box", x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
var block = (x, z, hx, hz = hx) => ({ k: "block", c: [x, z], hx, hz });
var disc = (x, z, r) => ({ k: "circle", c: [x, z], r });
var toEdge = (x, z, a, b) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
};
var crossed = (q, x, z) => {
  let c = false;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    const a = q[i], b = q[j];
    if (a[1] > z !== b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
};
var boxOf = (p) => {
  const b = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity };
  for (const [x, z] of p) {
    b.x0 = Math.min(b.x0, x);
    b.x1 = Math.max(b.x1, x);
    b.z0 = Math.min(b.z0, z);
    b.z1 = Math.max(b.z1, z);
  }
  return b;
};
var line = (p) => `M${p.map(([x, z]) => `${+x.toFixed(2)} ${+z.toFixed(2)}`).join("L")}Z`;
var rect = (b) => `M${b.x0} ${b.z0}H${b.x1}V${b.z1}H${b.x0}Z`;
var ringed = ([x, z], r, hole = false) => `M${x - r} ${z}a${r} ${r} 0 1 ${hole ? 1 : 0} ${r * 2} 0a${r} ${r} 0 1 ${hole ? 1 : 0} ${-r * 2} 0Z`;
var corners = (b) => [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]];
function polygon(shape, all, d) {
  const b = boxOf(all[0]);
  const near = (x, z) => {
    let m2 = Infinity;
    for (const q of all) for (let i = 0, j = q.length - 1; i < q.length; j = i++) m2 = Math.min(m2, toEdge(x, z, q[j], q[i]));
    return m2;
  };
  const inside2 = (x, z) => crossed(all[0], x, z) && !all.slice(1).some((h) => crossed(h, x, z));
  return {
    shape,
    box: b,
    depth: (x, z) => inside2(x, z) ? near(x, z) : -near(x, z),
    holds: (x, z, pad = 0) => {
      if (x < b.x0 + pad || x > b.x1 - pad || z < b.z0 + pad || z > b.z1 - pad) return false;
      const i = inside2(x, z);
      return pad > 0 ? i && near(x, z) > pad : i || pad < 0 && near(x, z) < -pad;
    },
    rings: () => all.map((q) => [...q]),
    d: () => d ?? all.map(line).join("")
  };
}
function outline(shape) {
  const s = shape;
  switch (s.k) {
    case "box": {
      const b = { x0: s.x0, x1: s.x1, z0: s.z0, z1: s.z1 };
      return { shape, box: b, holds: (x, z, p = 0) => x > s.x0 + p && x < s.x1 - p && z > s.z0 + p && z < s.z1 - p, depth: (x, z) => Math.min(x - s.x0, s.x1 - x, z - s.z0, s.z1 - z), rings: () => [corners(b)], d: () => rect(b) };
    }
    case "block": {
      const [cx, cz] = s.c, b = { x0: cx - s.hx, x1: cx + s.hx, z0: cz - s.hz, z1: cz + s.hz };
      return { shape, box: b, holds: (x, z, p = 0) => Math.abs(x - cx) < s.hx - p && Math.abs(z - cz) < s.hz - p, depth: (x, z) => Math.min(s.hx - Math.abs(x - cx), s.hz - Math.abs(z - cz)), rings: () => [corners(b)], d: () => rect(b) };
    }
    case "circle": {
      const [cx, cz] = s.c;
      return { shape, box: { x0: cx - s.r, x1: cx + s.r, z0: cz - s.r, z1: cz + s.r }, holds: (x, z, p = 0) => Math.hypot(x - cx, z - cz) < s.r - p, depth: (x, z) => s.r - Math.hypot(x - cx, z - cz), rings: () => [round(s.c, s.r)], d: () => ringed(s.c, s.r) };
    }
    case "ring": {
      const [cx, cz] = s.c, depth = (x, z) => {
        const h = Math.hypot(x - cx, z - cz);
        return Math.min(h - s.r0, s.r1 - h);
      };
      return { shape, box: { x0: cx - s.r1, x1: cx + s.r1, z0: cz - s.r1, z1: cz + s.r1 }, depth, holds: (x, z, p = 0) => depth(x, z) > p, rings: () => [round(s.c, s.r1), round(s.c, s.r0)], d: () => ringed(s.c, s.r1) + ringed(s.c, s.r0, true) };
    }
    case "frame": {
      const [cx, cz] = s.c, depth = (x, z) => {
        const m2 = Math.max(Math.abs(x - cx), Math.abs(z - cz));
        return Math.min(m2 - s.r0, s.r1 - m2);
      }, at2 = (r) => ({ x0: cx - r, x1: cx + r, z0: cz - r, z1: cz + r }), i = at2(s.r0);
      return { shape, box: at2(s.r1), depth, holds: (x, z, p = 0) => depth(x, z) > p, rings: () => [corners(at2(s.r1)), corners(i)], d: () => rect(at2(s.r1)) + `M${i.x0} ${i.z0}V${i.z1}H${i.x1}V${i.z0}Z` };
    }
    case "sector": {
      const span = s.a1 - s.a0, mid = (s.a0 + s.a1) / 2, [cx, cz] = s.c, q = [...arc(s.c, s.r1, s.a0, s.a1), ...arc(s.c, s.r0, s.a1, s.a0)];
      const depth = (x, z) => {
        const h = Math.hypot(x - cx, z - cz), off = span / 2 - Math.abs((azimuth(s.c, [x, z]) - mid + 540) % 360 - 180), end = off >= 90 ? h : off <= -90 ? -h : h * Math.sin(rad(off));
        return Math.min(h - s.r0, s.r1 - h, end);
      };
      return { shape, box: boxOf(q), depth, holds: (x, z, p = 0) => depth(x, z) > p, rings: () => [q], d: () => line(q) };
    }
    case "star":
      return polygon(shape, [starPoints(s.c, s.r, s.turns, s.off)]);
    case "poly":
      return polygon(shape, [s.p, ...s.holes ?? []]);
    case "strip": {
      const dx = s.q[0] - s.p[0], dz = s.q[1] - s.p[1], L = Math.hypot(dx, dz), u = dx / L, v = dz / L, h = s.w / 2, [px, pz] = s.p;
      if (!dx || !dz) {
        const b = dz ? { x0: px - h, x1: px + h, z0: Math.min(pz, s.q[1]), z1: Math.max(pz, s.q[1]) } : { x0: Math.min(px, s.q[0]), x1: Math.max(px, s.q[0]), z0: pz - h, z1: pz + h };
        return { shape, box: b, holds: dz ? (x, z, p = 0) => x > b.x0 + p && x < b.x1 - p && z > b.z0 && z < b.z1 : (x, z, p = 0) => z > b.z0 + p && z < b.z1 - p && x > b.x0 && x < b.x1, depth: dz ? (x) => h - Math.abs(x - px) : (_, z) => h - Math.abs(z - pz), rings: () => [corners(b)], d: () => rect(b) };
      }
      const q = [[px + v * h, pz - u * h], [s.q[0] + v * h, s.q[1] - u * h], [s.q[0] - v * h, s.q[1] + u * h], [px - v * h, pz + u * h]], depth = (x, z) => h - Math.abs((x - px) * v - (z - pz) * u);
      return { shape, box: boxOf(q), depth, holds: (x, z, p = 0) => {
        const t = (x - px) * u + (z - pz) * v;
        return t > 0 && t < L && depth(x, z) > p;
      }, rings: () => [q], d: () => line(q) };
    }
    case "cut": {
      const depth = (x, z) => s.half(z) - Math.abs(x - s.mid(z)), edge = (step) => {
        const l = [], r = [];
        for (let z = s.z1; z >= s.z0; z -= step) {
          l.push([s.mid(z) - s.half(z), z]);
          r.unshift([s.mid(z) + s.half(z), z]);
        }
        return [...l, ...r];
      };
      let wide2 = { x0: -Infinity, x1: Infinity };
      if (Number.isFinite(s.z0 + s.z1)) wide2 = boxOf(edge(0.5));
      return { shape, box: { x0: wide2.x0 - 1, x1: wide2.x1 + 1, z0: s.z0, z1: s.z1 }, depth, holds: (x, z, p = 0) => z > s.z0 && z < s.z1 && depth(x, z) > p, rings: () => [edge(1)], d: () => `M${edge(3).map(([x, z]) => `${x.toFixed(1)} ${z}`).join("L")}Z` };
    }
  }
}
function roomLeft(o, x, z, ex, ez) {
  const s = o.shape;
  if (s.k === "box") return Math.min(x - ex - s.x0, s.x1 - x - ex, z - ez - s.z0, s.z1 - z - ez);
  if (s.k === "circle") return s.r - Math.hypot(Math.abs(x - s.c[0]) + ex, Math.abs(z - s.c[1]) + ez);
  let m2 = Infinity;
  for (const a of [-1, -0.5, 0, 0.5, 1]) for (const b of [-1, -0.5, 0, 0.5, 1]) {
    const u = x + a * ex, v = z + b * ez;
    if (Math.abs(a) === 1 || Math.abs(b) === 1) m2 = Math.min(m2, o.holds(u, v) ? o.depth(u, v) : -Math.abs(o.depth(u, v)));
  }
  return m2;
}

// src/stone/world/layout.ts
var NEAR2 = 0.9;
var PAD = 0.45;
var TALL = 1.78;
var CELL = 8;
var HEADROOM = 2.3;
var REST = 30;
var high = (y, x, z) => typeof y === "function" ? y(x, z) : y ?? 0;
var doorIds = (doors) => {
  const n = /* @__PURE__ */ new Map();
  return doors.map((d) => {
    const id = `${d.a}-${d.b}`, k = (n.get(id) ?? 0) + 1;
    n.set(id, k);
    return k > 1 ? `${id}-${k}` : id;
  });
};
var reachOf = (o) => typeof o === "number" ? [o, o] : o ?? [PAD + 0.15, PAD + 0.15];
var longer = (p, q, w, [a, b]) => {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = (q[0] - p[0]) / L, v = (q[1] - p[1]) / L;
  return { k: "strip", p: [p[0] - u * a, p[1] - v * a], q: [q[0] + u * b, q[1] + v * b], w };
};
function turning(s) {
  const core = s.core ?? 0.35, dir = s.anti ? -1 : 1, part = ((s.head - s.foot) * dir % 360 + 360) % 360, rise = s.y1 - s.y0;
  const all = (n2) => part + 360 * n2, headroom = (n2) => all(n2) <= 360 ? Infinity : rise * (360 - 2 * REST) / (all(n2) - 2 * REST);
  let n = s.turns ?? 0;
  if (s.turns === void 0) while (all(n + 1) < 20 * 360 && headroom(n + 1) >= HEADROOM) n++;
  if (all(n) < 4 * REST) n = Math.max(1, n);
  const sweep = all(n), y = (u) => s.y0 + rise * Math.max(0, Math.min(1, (u - REST) / (sweep - 2 * REST)));
  const floors = (x, z) => {
    const t = ((azimuth(s.c, [x, z]) - s.foot) * dir % 360 + 360) % 360, l = [];
    for (let u = t - 360; u <= sweep + REST; u += 360) if (u >= -REST) l.push(y(u));
    return l;
  };
  const m2 = (core + s.r) / 2, k = Math.max(2, Math.ceil(sweep / 20)), line2 = [...Array(k + 1)].map((_, i) => {
    const u = i / k * sweep, [x, z] = polar(s.c, m2, s.foot + dir * u);
    return { x, y: y(u), z };
  });
  return { core, sweep, headroom: headroom(n), floors, line: line2, y, dir };
}
function lay(layout) {
  const rooms = new Map(layout.rooms.map((r) => [r.id, r])), spaces = [], room = (id) => {
    const r = rooms.get(id);
    if (!r) throw new Error(`The plan has no room “${id}”`);
    return r;
  };
  const raised = (level) => (level ?? "ground") !== "ground";
  for (const r of layout.rooms) spaces.push({ id: r.id, kind: "room", zone: r.zone, level: r.level ?? "ground", raised: raised(r.level), inner: !!r.within, out: outline(r.shape), pad: r.pad ?? PAD, h: r.h ?? Infinity, floors: typeof r.y === "function" ? (x, z) => [high(r.y, x, z)] : (() => {
    const l = [r.y ?? 0];
    return () => l;
  })() });
  const names = doorIds(layout.doors), doors = new Map(layout.doors.map((d, i) => [names[i], d]));
  for (const [i, d] of layout.doors.entries()) {
    const A = room(d.a), B = room(d.b), [y0, y1] = d.y ?? [high(A.y, ...d.p), high(B.y, ...d.q)], dx = d.q[0] - d.p[0], dz = d.q[1] - d.p[1], L2 = dx * dx + dz * dz, flat2 = [y0], level = d.level ?? A.level ?? B.level, id = names[i];
    spaces.push({ id, kind: "door", zone: A.zone, other: B.zone, level: level ?? "ground", raised: raised(level), out: outline(longer(d.p, d.q, d.w, reachOf(d.over))), pad: d.pad ?? 0, h: d.h ?? Infinity, floors: y0 === y1 ? () => flat2 : (x, z) => [y0 + (y1 - y0) * Math.max(0, Math.min(1, ((x - d.p[0]) * dx + (z - d.p[1]) * dz) / L2))] });
  }
  const solids = (layout.solids ?? []).map((s) => ({ out: outline(s.shape), gap: s.gap ?? 0, in: s.in === void 0 ? null : new Set(typeof s.in === "string" ? [s.in] : s.in), but: (s.but ?? []).map(([q, p]) => [outline(q), p]) }));
  const climbs = [], wells = /* @__PURE__ */ new Map();
  const holed = (s, x, z) => s.kind === "room" && !!wells.get(s.id)?.some((w) => w.holds(x, z));
  for (const s of layout.stairs ?? []) {
    const t = turning(s), level = `stair ${s.id}`, w = s.w ?? 1.5, ends = [];
    const well = outline({ k: "ring", c: s.c, r0: t.core, r1: s.r });
    for (const id of [s.a, s.b]) wells.set(id, [...wells.get(id) ?? [], well]);
    spaces.push({ id: s.id, kind: "stair", zone: room(s.a).zone, other: room(s.b).zone, level, raised: true, out: well, pad: 0.3, h: t.headroom, floors: t.floors });
    for (const [id, az, y, end] of [[s.a, s.foot, s.y0, "foot"], [s.b, s.head, s.y1, "head"]]) {
      const R = room(id), o = outline(R.shape);
      let far2 = s.r + 0.2;
      while (far2 < 14 && !o.holds(...polar(s.c, far2, az), 0.7)) far2 += 0.1;
      if (far2 >= 14) throw new Error(`The ${end} of stair “${s.id}” does not reach “${id}”`);
      const shape = { k: "strip", p: polar(s.c, (t.core + s.r) / 2, az), q: polar(s.c, far2, az), w }, flat2 = [y], e = polar(s.c, far2, az);
      spaces.push({ id: `${s.id}.${end}`, kind: "door", zone: R.zone, level: R.level ?? "ground", raised: raised(R.level), out: outline(shape), pad: 0.25, h: t.headroom, floors: () => flat2 });
      ends.push({ x: e[0], y, z: e[1] });
      solids.push({ out: outline({ k: "circle", c: s.c, r: s.r }), gap: 0.3, in: /* @__PURE__ */ new Set([id]), but: [] });
    }
    climbs.push({ id: s.id, a: s.a, b: s.b, path: [ends[0], ...t.line, ends[1]] });
  }
  const inCell = /* @__PURE__ */ new Map(), key = (i, j) => (i + 512) * 1024 + j + 512, none = { s: [], q: [] };
  const spread = (b, far2, put2) => {
    for (let i = Math.floor((b.x0 - far2) / CELL); i <= Math.floor((b.x1 + far2) / CELL); i++) for (let j = Math.floor((b.z0 - far2) / CELL); j <= Math.floor((b.z1 + far2) / CELL); j++) {
      const k = key(i, j);
      let c = inCell.get(k);
      if (!c) inCell.set(k, c = { s: [], q: [] });
      put2(c);
    }
  };
  for (const s of spaces) spread(s.out.box, 0, (c) => c.s.push(s));
  for (const q of solids) spread(q.out.box, q.gap, (c) => c.q.push(q));
  const cell = (x, z) => inCell.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? none;
  const lands = (layout.lands ?? []).map((l) => ({ ...l, out: outline(l.shape) }));
  const land = (x, z, y) => {
    for (const l of lands) if ((y === void 0 ? !l.aloft : l.over === void 0 || y >= l.over) && l.out.holds(x, z)) return l;
    return null;
  };
  const blocked = (s, x, z, q) => {
    for (const o of q) if ((o.in ? o.in.has(s.id) : !s.raised) && o.out.holds(x, z, -o.gap) && !o.but.some(([b, p]) => b.holds(x, z, p))) return true;
    return false;
  };
  const under2 = (l, y) => {
    let f = -Infinity;
    for (const v of l) if (v <= y + NEAR2 && v > f) f = v;
    return f;
  };
  const free = (x, z, obstacles2, f) => {
    for (const o of obstacles2) if (Math.hypot(x - o.x, z - o.z) < o.r + 0.3 && (f === void 0 || o.y0 === void 0 || o.y1 === void 0 || f + TALL > o.y0 && f < o.y1)) return false;
    return true;
  };
  function walkable2(x, z, y, obstacles2 = []) {
    const c = cell(x, z);
    for (const s of c.s) {
      if (!s.out.holds(x, z, s.pad)) continue;
      if (y === void 0) {
        if (!blocked(s, x, z, c.q)) return free(x, z, obstacles2, void 0);
        continue;
      }
      const f = under2(s.floors(x, z), y);
      if (y - f < NEAR2 && !blocked(s, x, z, c.q)) return free(x, z, obstacles2, f);
    }
    return false;
  }
  function floorsAt2(x, z, obstacles2 = []) {
    const c = cell(x, z), l = [];
    for (const s of c.s) if (s.out.holds(x, z, s.pad) && !blocked(s, x, z, c.q)) {
      for (const f of s.floors(x, z)) if (!l.some((v) => Math.abs(v - f) < NEAR2) && free(x, z, obstacles2, f)) l.push(f);
    }
    return l.sort((a, b) => a - b);
  }
  const floorOf = (x, z, y) => {
    let f = -Infinity;
    for (const s of cell(x, z).s) if ((s.raised || !lands.length) && s.out.holds(x, z) && !holed(s, x, z)) f = Math.max(f, under2(s.floors(x, z), y));
    return f;
  };
  function groundY2(x, z, y) {
    if (y !== void 0) {
      const f = floorOf(x, z, y), l2 = land(x, z, y), g = l2 ? high(l2.y, x, z) : -Infinity;
      if (f > -Infinity || l2) return g <= y + NEAR2 ? Math.max(f, g) : f > -Infinity ? f : g;
    }
    const l = land(x, z);
    if (l) return high(l.y, x, z);
    let low = Infinity;
    for (const s of cell(x, z).s) if (s.out.holds(x, z)) low = Math.min(low, ...s.floors(x, z));
    return low < Infinity ? low : 0;
  }
  const zoneOf = (s, x, z, f) => {
    if (!s.other || s.zone === s.other) return s.zone;
    if (s.kind === "stair") {
      const t = layout.stairs.find((q2) => q2.id === s.id);
      return f > (t.over ?? (t.y0 + t.y1) / 2) ? s.other : s.zone;
    }
    const q = s.out.shape, dx = q.q[0] - q.p[0], dz = q.q[1] - q.p[1];
    return (x - q.p[0]) * dx + (z - q.p[1]) * dz > (dx * dx + dz * dz) / 2 ? s.other : s.zone;
  };
  function zoneAt2(x, z, y) {
    let best = null, at2 = y === void 0 ? Infinity : -Infinity;
    if (y !== void 0 || !lands.length) for (const s of cell(x, z).s) {
      if (lands.length && !s.raised || !s.out.holds(x, z) || holed(s, x, z)) continue;
      if (y === void 0) {
        const f = s.floors(x, z)[0] ?? 0;
        if (f < at2 || f === at2 && s.inner) {
          at2 = f;
          best = s;
        }
        continue;
      }
      for (const f of s.floors(x, z)) if (y > f - 1 && y < f + s.h && (f > at2 || f === at2 && s.inner)) {
        at2 = f;
        best = s;
      }
    }
    if (best) return zoneOf(best, x, z, at2);
    const l = land(x, z, y);
    if (l) return l.zone;
    let most = -Infinity, zone = layout.rooms[0].zone;
    for (const s of spaces) if (s.kind === "room" && !s.raised) {
      const d = s.out.depth(x, z);
      if (d > most) {
        most = d;
        zone = s.zone;
      }
    }
    return zone;
  }
  const zoneUnder2 = (x, z, y) => zoneAt2(x, z, groundY2(x, z, y - NEAR2));
  const raisedAt = (x, z, y) => cell(x, z).s.some((s) => s.raised && s.out.holds(x, z) && !holed(s, x, z) && s.floors(x, z).some((f) => y > f - 1 && y < f + s.h));
  const between = (x, z, low, y) => cell(x, z).s.some((s) => s.raised && s.out.holds(x, z) && s.floors(x, z).some((f) => f > low && f <= y + 0.1));
  const parted2 = (a, b) => {
    const [low, top] = a.y < b.y ? [a, b] : [b, a];
    return top.y - low.y >= NEAR2 && (between(top.x, top.z, low.y + 0.3, top.y) || between(low.x, low.z, low.y + 0.3, top.y));
  };
  const own = new Map(spaces.map((s) => [s.id, s.id])), root = (id) => {
    const p = own.get(id);
    return p === id ? id : root(p);
  };
  for (const [a, b] of layout.meets ?? []) own.set(root(a), root(b));
  const links = [...climbs.map((c) => ({ ...c, key: `stair ${c.id}` })), ...spaces.flatMap((s) => {
    const d = doors.get(s.id), q = s.out.shape;
    if (!d || q.k !== "strip") return [];
    return [{ id: s.id, key: s.id, a: d.a, b: d.b, path: [q.p, q.q].map(([x, z]) => ({ x, y: s.floors(x, z)[0], z })) }];
  })].map((l) => ({ ...l, a: root(l.a), b: root(l.b) }));
  const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), length = (p) => p.reduce((l, q, i) => i ? l + Math.hypot(flat(q, p[i - 1]), q.y - p[i - 1].y) : 0, 0);
  const whereIs = (p) => {
    let id = null, best = NEAR2;
    for (const s of cell(p.x, p.z).s) if (s.out.holds(p.x, p.z)) for (const f of s.floors(p.x, p.z)) {
      const d = Math.abs(f - p.y) + (s.kind === "room" ? 0 : s.kind === "stair" ? 0.1 : 0.2);
      if (Math.abs(f - p.y) < NEAR2 && d < best) {
        best = d;
        id = s.kind === "stair" ? `stair ${s.id}` : s.id;
      }
    }
    if (id && own.has(id)) return root(id);
    return id && (layout.stairs?.some((s) => id.startsWith(`${s.id}.`)) ? root(id.endsWith(".foot") ? layout.stairs.find((s) => id === `${s.id}.foot`).a : layout.stairs.find((s) => id === `${s.id}.head`).b) : id);
  };
  const bends = new Map(layout.rooms.flatMap((r) => r.shape.k === "ring" || r.shape.k === "sector" ? [[root(r.id), r.shape]] : []));
  const round2 = (on, a, b) => {
    const s = bends.get(on);
    if (!s) return [];
    const p = azimuth(s.c, [a.x, a.z]), turn2 = s.k === "ring" ? (azimuth(s.c, [b.x, b.z]) - p + 540) % 360 - 180 : (azimuth(s.c, [b.x, b.z]) - s.a0 + 360) % 360 - (p - s.a0 + 360) % 360, n = Math.floor(Math.abs(turn2) / 30);
    return [...Array(n > 1 ? n - 1 : 0)].map((_, k) => {
      const [x, z] = polar(s.c, (s.r0 + s.r1) / 2, p + turn2 * (k + 1) / n);
      return { x, y: a.y, z };
    });
  };
  function ways(from, to) {
    if (!climbs.length) return [];
    const a = whereIs(from) ?? root(layout.rooms[0].id), b = whereIs(to);
    if (!b) return [];
    const node = (at2, on) => ({ at: at2, on, cost: Infinity, back: null, by: [], done: false, links: [] }), start = node(from, a), goal = node(to, b), nodes = [start, goal];
    for (const c of links) {
      const n = c.path.length, foot = node(c.path[0], c.a), head = node(c.path[n - 1], c.b), part = (path) => ({ id: c.id, path }), down = [...c.path].reverse();
      nodes.push(foot, head);
      const step = (p) => {
        let m2 = 0, d = Infinity;
        c.path.forEach((q, i) => {
          const e = Math.hypot(flat(q, p), 3 * (q.y - p.y));
          if (e < d) {
            d = e;
            m2 = i;
          }
        });
        return m2;
      };
      foot.links.push([head, part(c.path)]);
      head.links.push([foot, part(down)]);
      if (c.key === a) {
        const i = step(from);
        start.links.push([head, part(c.path.slice(Math.min(n - 1, i + 1)))], [foot, part(c.path.slice(0, Math.max(1, i)).reverse())]);
      }
      if (c.key === b) {
        const i = step(to);
        foot.links.push([goal, part([...c.path.slice(0, i), to])]);
        head.links.push([goal, part([...down.slice(0, n - 1 - i), to])]);
      }
    }
    start.cost = 0;
    for (; ; ) {
      let n = null;
      for (const q of nodes) if (!q.done && q.cost < Infinity && (!n || q.cost < n.cost)) n = q;
      if (!n) return [];
      n.done = true;
      if (n === goal) {
        const out = [];
        for (let q = n; q; q = q.back) out.unshift(...q.by);
        return out;
      }
      const go = (m2, d, by) => {
        if (!m2.done && n.cost + d < m2.cost) {
          m2.cost = n.cost + d;
          m2.back = n;
          m2.by = by;
        }
      };
      for (const m2 of nodes) if (m2 !== n && !m2.done && m2.on === n.on) {
        const via = round2(n.on, n.at, m2.at);
        go(m2, length([n.at, ...via, m2.at]), via.map((p) => ({ id: n.on, path: [p] })));
      }
      for (const [m2, c] of n.links) go(m2, length([n.at, ...c.path]), [c]);
    }
  }
  const meant = { groundY: (x, z) => groundY2(x, z), walkable: (x, z, obstacles2) => walkable2(x, z, void 0, obstacles2), zoneAt: (x, z) => zoneAt2(x, z) };
  return { layout, spaces, groundY: groundY2, walkable: walkable2, zoneAt: zoneAt2, zoneUnder: zoneUnder2, parted: parted2, raisedAt, meant, floorsAt: floorsAt2, between, ways, stairs: climbs.map(({ id, path }) => ({ id, path })) };
}
function flood(g, from, step = 0.5, obstacles2 = []) {
  const key = (i, j, y) => ((i + 1024) * 2048 + j + 1024) * 256 + Math.round(y / NEAR2) + 64, B = 6, discs = /* @__PURE__ */ new Map(), at2 = (x, z) => Math.floor(x / B + 200) * 1e3 + Math.floor(z / B + 200);
  for (const o of obstacles2) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const k = at2(o.x + a * B, o.z + b * B), l = discs.get(k);
    if (l) l.push(o);
    else discs.set(k, [o]);
  }
  const seen = /* @__PURE__ */ new Set(), all = [], ends = g.stairs.flatMap((c) => [[c.path[0], c.path[c.path.length - 1]], [c.path[c.path.length - 1], c.path[0]]]), columns = /* @__PURE__ */ new Map();
  const visit = (i, j, y) => {
    const x = i * step, z = j * step, f = g.groundY(x, z, y);
    if (Math.abs(f - y) > 0.55 || !g.walkable(x, z, f, discs.get(at2(x, z)))) return;
    const k = key(i, j, f), c = (i + 1024) * 2048 + j + 1024, l = columns.get(c);
    if (seen.has(k) || l?.some((v) => Math.abs(v - f) < NEAR2)) return;
    seen.add(k);
    if (l) l.push(f);
    else columns.set(c, [f]);
    all.push({ x, y: f, z });
  };
  const start = (p) => {
    const i = Math.floor(p.x / step), j = Math.floor(p.z / step);
    for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) visit(i + a, j + b, p.y);
  };
  for (const p of from) {
    visit(Math.round(p.x / step), Math.round(p.z / step), p.y);
  }
  if (!all.length) for (const p of from) start(p);
  for (let n = 0; n < all.length; n++) {
    const p = all[n], i = Math.round(p.x / step), j = Math.round(p.z / step);
    visit(i + 1, j, p.y);
    visit(i - 1, j, p.y);
    visit(i, j + 1, p.y);
    visit(i, j - 1, p.y);
    for (const [a, b] of ends) if (Math.abs(p.y - a.y) < 0.5 && Math.hypot(p.x - a.x, p.z - a.z) < step * 1.5) start(b);
  }
  const near = (x, z, r, y) => {
    const n = Math.ceil(r / step), i0 = Math.round(x / step), j0 = Math.round(z / step);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (Math.hypot(i, j) * step <= r) {
      const l = columns.get((i0 + i + 1024) * 2048 + j0 + j + 1024);
      if (l && (y === void 0 || l.some((v) => Math.abs(v - y) < 1.5))) return true;
    }
    return false;
  };
  return { near, places: all };
}

// src/stone/world/base.ts
var C1 = [0, -4];
var on1 = (r, az) => polar(C1, r, az);
var COURT = {
  x: 42,
  z: 42,
  zc: C1[1],
  r: 42,
  turns: 4,
  wall: 36,
  /** the two points without a door: their north-facing sides carry the map of India and the partners' slab */
  shut: [135, 225]
};
var RING = { r0: 43.5, r1: 49.5, h: 6.4, up: 8.2, uh: 5.6 };
var NAVE = { x0: 52, x1: 108, zc: C1[1] - COURT.r * Math.cos(rad(67.5)), half: 7.4, spring: 10.2, col: 4.7, windowY: 11, windowR: 3.4 };
var DOME = on1(64, 309);
var MARBLE = { r0: 55.5, r1: 68.5, a0: 250, a1: 300, x0: on1(55.5, 300)[0], x1: C1[0] - 68.5, zc: (on1(68.5, 250)[1] + on1(68.5, 300)[1]) / 2, half: (on1(68.5, 250)[1] - on1(68.5, 300)[1]) / 2, h: 10, slot: 1.3, domeR: 10, domeX: DOME[0], domeZ: DOME[1] };
var SIDE = {
  x0: 53,
  x1: 89,
  zc: 0,
  half: 8,
  h: 8.6,
  door: 1.9,
  doorH: 4.6,
  /** how high the ceilings go: the quarry's highest cut, the dome of the market */
  top: { workshop: 13, bazaar: 15.6 },
  /** which way each lies from the court */
  workshop: 125,
  bazaar: 235,
  /** the long skylight: centre, half-length, half-width, and half-width where it reaches the mountain's skin */
  sky: [71, 11.5, 1.5, 5.4]
};
var inWing = (w, out, left = 0) => {
  const a = rad(SIDE[w]), u = Math.sin(a), v = -Math.cos(a), k = w === "workshop" ? 1 : -1;
  return [C1[0] + u * out + k * v * left, C1[1] + v * out - k * u * left];
};
var ofWing = (w, x, z) => {
  const a = rad(SIDE[w]), u = Math.sin(a), v = -Math.cos(a), k = w === "workshop" ? 1 : -1, dx = x - C1[0], dz = z - C1[1];
  return [dx * u + dz * v, k * (dx * v - dz * u)];
};

// src/stone/world/north.ts
var CH = [0, -83];
var C2 = [0, -154];
var onH = (r, az) => polar(CH, r, az);
var on2 = (r, az) => polar(C2, r, az);
var on12 = (r, az) => polar(C1, r, az);
var smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
function swell(p, m2) {
  const area = p.reduce((s, a, i) => {
    const b = p[(i + 1) % p.length];
    return s + a[0] * b[1] - b[0] * a[1];
  }, 0), k = area > 0 ? 1 : -1, n = p.length, clean2 = p.filter((a, i) => Math.hypot(a[0] - p[(i + 1) % n][0], a[1] - p[(i + 1) % n][1]) > 1e-6);
  return clean2.map((b, i) => {
    const a = clean2[(i + clean2.length - 1) % clean2.length], c = clean2[(i + 1) % clean2.length], u = Math.hypot(b[0] - a[0], b[1] - a[1]), v = Math.hypot(c[0] - b[0], c[1] - b[1]), n1 = [k * (b[1] - a[1]) / u, -k * (b[0] - a[0]) / u], n2 = [k * (c[1] - b[1]) / v, -k * (c[0] - b[0]) / v], d = Math.max(0.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [b[0] + (n1[0] + n2[0]) * m2 / d, b[1] + (n1[1] + n2[1]) * m2 / d];
  });
}
var HALL = {
  c: CH,
  r: 27,
  x: 27,
  z0: CH[1] + 27,
  z1: CH[1] - 27,
  h: 11,
  pitch: 6,
  rings: [[12, 8.8], [20, 15.4], [32, 22.2]],
  dome: { r: 8.1, top: 17.6 },
  wells: [...Array(8)].map((_, k) => [...onH(18.8, 22.5 + k * 45)]),
  wellHalf: 1.5,
  wellR: 1.5
};
var PILLARS = HALL.rings.flatMap(([n, r]) => [...Array(n)].map((_, k) => [...onH(r, (k + 0.5) * 360 / n)]));
var PILLAR_TURN = PILLARS.map((p) => rad(azimuth(CH, p)));
var courses = (r, h, top, n) => [...Array(n)].map((_, i) => [r * Math.cos(i / n * Math.PI / 2 / 1.1), h + (top - h) * (i + 1) / n]);
var under = (l, h, d) => l.reduce((y, [r, up]) => d < r ? Math.max(y, up) : y, h);
var DOME_COURSES = courses(HALL.dome.r, HALL.h, HALL.dome.top, 9);
var hallTop = (x, z) => under(DOME_COURSES, HALL.h, Math.hypot(x - CH[0], z - CH[1]));
var JALI = { z: [-74, -92], half: 1.5, y0: 1.6, y1: 5.8, pitch: 0.62, bar: 0.17, slope: 0.62, deep: 3 };
var JALIS = [1, -1].flatMap((s) => [62, 71, 109, 118].map((a) => {
  const az = s * a, [x, z] = onH(HALL.r, az);
  return { az, at: [x, JALI.y0, z], out: [Math.sin(rad(az)), -Math.cos(rad(az))], half: JALI.half, y1: JALI.y1 };
}));
var WELL = {
  zc: C2[1],
  half: 35,
  r1: 41,
  h: 9,
  pit: 30,
  turns: 2,
  tiers: 5,
  tierH: 3,
  inset: 2.8 * Math.SQRT2,
  tread: 2.8,
  stair: 2.6,
  wall: 17,
  /** top of the pool's water, and its bed: deep enough to dive into from the lip of the fall; the shelf round the deep one can stand on */
  water: -14.2,
  bed: -20,
  shelf: -15
};
var tierR = (t) => WELL.pit - t * WELL.inset;
var tierStar = (t) => ({ k: "star", c: C2, r: tierR(t), turns: WELL.turns });
var TIERS = [...Array(WELL.tiers)].map((_, t) => tierStar(t));
var DEEP = tierStar(WELL.tiers);
var LANE = { k: "poly", p: [[0, C2[1] - tierR(4)], [2.4, C2[1] - tierR(4) + 2.4], [2.4, C2[1] - 6], [-2.4, C2[1] - 6], [-2.4, C2[1] - tierR(4) + 2.4]] };
var WELL_STAIR = { z0: WELL.zc + WELL.pit, z1: WELL.zc + WELL.pit - 21, drop: WELL.tiers * WELL.tierH - 0.6 };
var flight = (_, z) => -WELL_STAIR.drop * Math.min(1, Math.max(0, (WELL_STAIR.z0 - z) / (WELL_STAIR.z0 - WELL_STAIR.z1)));
var FLIGHT = {
  w: 1.05,
  /** so far its treads go on beyond what one walks on */
  kerb: 0.12,
  /** how far a landing and a flight with its margin stand out from the wall */
  deep: 1.17,
  risers: 13,
  tread: 0.25
};
var CROSSINGS = (() => {
  const out = [], { w, deep: D, risers, tread } = FLIGHT, run = (risers - 1) * tread, E = 0.05, T = Math.tan(rad(22.5));
  for (let t = 0; t < WELL.tiers; t++) {
    const v = starPoints(C2, tierR(t), WELL.turns);
    for (let e = 0; e < 16; e++) {
      const pt = e % 2 ? (e + 1) % 16 : e, A = v[pt], B = v[e % 2 ? e : e + 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], m2 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      let n = [-u[1], u[0]];
      if ((C2[0] - m2[0]) * n[0] + (C2[1] - m2[1]) * n[1] < 0) n = [-n[0], -n[1]];
      const at2 = (s, d) => [A[0] + u[0] * s + n[0] * d, A[1] + u[1] * s + n[1] * d], y0 = -t * WELL.tierH, y1 = y0 - WELL.tierH, south = pt === 8, beside = 5.3, pair = L >= 2 * (D + run) + 0.8;
      const go = (from, s, k, top) => out.push({ tier: t, face: e, from, top, lip: [top[0], top[1]], out: n, p: at2(s - k * tread / 2, w / 2), q: at2(s + k * (run + tread / 2), w / 2), w, y0, y1 });
      const point = () => go("point", D, 1, [at2(-E, -E), at2(D, -E), at2(D, D)]);
      const corner = (whole) => {
        const g = whole ? T : 0;
        go("corner", L - D, -1, [at2(L - E * g, -E), at2(L - D, -E), at2(L - D, D), at2(L + D * g, D)]);
      };
      const alone = e === 6 || e === 9;
      if (south) {
        if (L - beside >= D + run + 0.9) go("main", beside + D, 1, [at2(beside, -E), at2(beside + D, -E), at2(beside + D, D), at2(beside, D)]);
      } else if (pair) {
        point();
        corner(!alone);
      } else if (!(pt === 0 && t === WELL.tiers - 1)) point();
    }
  }
  return out;
})();
var strips = CROSSINGS.map((c) => ({ c, way: outline({ k: "strip", p: c.p, q: c.q, w: c.w }), top: outline({ k: "poly", p: c.top }), l: Math.hypot(c.q[0] - c.p[0], c.q[1] - c.p[1]) }));
var byTier = [...Array(WELL.tiers)].map((_, t) => strips.filter((s) => s.c.tier === t));
var along = (c, x, z) => {
  const dx = c.q[0] - c.p[0], dz = c.q[1] - c.p[1];
  return Math.max(0, Math.min(1, ((x - c.p[0]) * dx + (z - c.p[1]) * dz) / (dx * dx + dz * dz)));
};
var stars = [...TIERS, DEEP].map(outline);
var lane = outline(LANE);
function wellY(x, z) {
  if (Math.abs(x) < WELL.stair && z > WELL_STAIR.z1 && z < WELL_STAIR.z0) return flight(x, z);
  let t = 0;
  while (t < WELL.tiers && stars[t].holds(x, z)) t++;
  if (!t) return 0;
  let y = -t * WELL.tierH;
  for (const s of byTier[t - 1]) if (s.top.holds(x, z)) return s.c.y0;
  else if (s.way.holds(x, z)) y = Math.max(y, s.c.y0 + (s.c.y1 - s.c.y0) * along(s.c, x, z));
  return t === WELL.tiers && y <= WELL.shelf + 1e-6 && (stars[WELL.tiers].holds(x, z) || lane.holds(x, z)) ? WELL.bed : y;
}
var WELL_COLS = [...Array(48)].map((_, k) => [...on2(35.6, 3.75 + k * 7.5)]).filter(([x, z]) => !(z < C2[1] && Math.abs(x) < 8));
var FALL = { x: 0, half: 6.5, top: 46, z: C2[1] - WELL.half, ledgeY: 9.5, ledge: 3.2, wide: 9, back: 3, h: 4, tongue: 8, foot: WELL.water };
var CELLS = [...Array(9)].map((_, k) => 275 + k * 6.25);
var CELL2 = {
  w: 3.2,
  r0: 42.4,
  r1: 45.6,
  h: 3.4,
  door: 1.5,
  doorH: 2.4,
  /** the shelf along the back wall, on which its frame stands: from how far out, how high. With it nobody gets caught behind the work */
  shelf: 44.92,
  shelfH: 0.54
};
var FRIEZE = {
  c: C2,
  r0: 45,
  r1: 57,
  a0: 40,
  a1: 112,
  bays: 9,
  /** of the straight gallery, until the shader knows PANELS */
  bay: 6,
  h: 8.6,
  panel: [2.2, 1, 6.4],
  hollow: 0.35,
  sky: { half: 1.1, rib: 1.1 },
  x0: on2(45, 40)[0],
  x1: C2[0] + 57,
  zc: (on2(57, 40)[1] + on2(57, 112)[1]) / 2,
  half: (on2(57, 112)[1] - on2(57, 40)[1]) / 2,
  door: 1.9,
  doorH: 4.6
};
var BAY = (FRIEZE.a1 - FRIEZE.a0) / FRIEZE.bays;
var PANELS = [...[0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5].map((b) => [FRIEZE.r0, b]).filter(([, b]) => b !== 0.5 && b !== 7.5), ...[...Array(9)].map((_, b) => [FRIEZE.r1, b + 0.5])].map(([r, b]) => {
  const az = FRIEZE.a0 + b * BAY, inner = r === FRIEZE.r0;
  return { az, at: on2(r * Math.cos(rad(BAY / 2)), az), yaw: inner ? az : az + 180, inner };
});
var ANTE = {
  c: [49, -113],
  r: 5,
  h: 5,
  steps: [[3.5, 5.9], [2, 6.7]],
  /** one hole through the rock over its middle, so wide, and so wide where it comes out */
  eye: 0.62,
  mouth: 1.5
};
var COLOSSUS = {
  x0: 58,
  x1: 92,
  zc: -113,
  half: 14,
  /** the niche: half-width, height, back wall */
  niche: 8.2,
  nicheH: 19,
  back: 98,
  /** the base's front edge, its height, half-width; then the figure */
  base: 88.5,
  baseH: 1.6,
  baseHalf: 6.6,
  tall: 15,
  of: "gandhara-buddha",
  arches: { x: [62.4, 68.8, 75.2, 81.6, 88], half: 2.1, h: 7.2, deep: 1.1 },
  channel: [61, 80, 3.4]
};
var APSE = [...Array(17)].map((_, k) => {
  const a = k / 16 * Math.PI;
  return [COLOSSUS.x1 + Math.sin(a) * (COLOSSUS.back - COLOSSUS.x1), COLOSSUS.zc - Math.cos(a) * COLOSSUS.niche];
});
var NICHE = { k: "poly", p: APSE };
var STAR = {
  x: on2(57, 245)[0],
  zc: on2(57, 245)[1],
  r: 12,
  h: 6,
  rise: 6.6,
  door: 1.9,
  doorH: 4.6,
  /** The eye of its dome, and the shaft above it: how far it opens at the top to the west, east, north and south. It leans to the midday sun, so that the beam reaches the sun god. */
  eye: 1.5,
  sky: [4.4, 2.4, 2.4, 6]
};
var STAR_COURSES = courses(STAR.r, STAR.h, STAR.h + STAR.rise, 11);
var starTop = (x, z) => under(STAR_COURSES, STAR.h, Math.hypot(x - STAR.x, z - STAR.zc));
var moonShape = (s) => {
  const out = [], inn = [];
  for (let a = 38; a <= 142; a += 2) {
    let r = 50;
    const free = (q) => {
      const p = onH(q, a);
      return Math.hypot(p[0] - C1[0], p[1] - C1[1]) > RING.r1 + 3 && Math.hypot(p[0] - C2[0], p[1] - C2[1]) > WELL.r1 + 3;
    };
    while (r > 31 && !free(r)) r -= 0.1;
    out.push(onH(r, a));
    inn.push(onH(30, a));
  }
  return [...out, ...inn.reverse()].map(([x, z]) => [s * x, z]);
};
var crescent = (s, m2 = 0) => {
  const a0 = 60 + m2 * 2.6, a1 = 121 - m2 * 2.6, at2 = (r2, a) => {
    const [x, z] = onH(r2, a);
    return [s * x, z];
  }, r = 38.2 + m2, d = 5 - 2 * m2;
  return [...[...Array(31)].map((_, i) => at2(r, a0 + (a1 - a0) * i / 30)), ...[...Array(29)].map((_, i) => {
    const t = (i + 1) / 30;
    return at2(r + d * Math.sin(Math.PI * t), a1 - (a1 - a0) * t);
  })];
};
var WEDGE_E = [...arc(C1, 56, 111, 94), on12(100, 94), inWing("workshop", 95, 11), inWing("workshop", 57, 11)];
var WEDGE_W = [...arc(C1, 71.5, 244, 264), on12(94, 264), inWing("bazaar", 94, 11)];
var SLEDGE = { c: [88.5, 11.4], turn: rad(55), half: [1.02, 0.84], y0: 0.43, h: 0.86 };
var BEDS = (() => {
  const q = outline({ k: "poly", p: WEDGE_E }), l = [];
  for (let i = 0; i < 9; i++) for (let j = 1; j < 4; j++) {
    const x = 63 + i * 3.6, a = 16.2 + j * 3.4, b = 16 + (j + 1) * 3.4 - 0.3, t = (i * 7 + j * 5) % 5, c = inWing("workshop", x, (a + b) / 2);
    if (t < 3 && [[x - 1.6, a], [x + 1.6, a], [x + 1.6, b], [x - 1.6, b]].every(([o, n]) => q.holds(...inWing("workshop", o, n), 0.9)) && Math.hypot(c[0] - 97, c[1] - 4) > 6.5) l.push({ c, hx: 1.6, hz: (b - a) / 2, h: [1.15, 2.3, 3.1][t] });
  }
  l.push({ c: SLEDGE.c, hx: 1.1, hz: 1.8, h: 1.35 }, { c: [79.4, 10.6], hx: 3.2, hz: 0.85, h: 1.5 }, { c: [83.2, 5.4], hx: 1.8, hz: 1.05, h: 1 }, { c: [92.2, 17.2], hx: 1.15, hz: 0.9, h: 0.8 });
  return l;
})();
var bedShape = (b, m2 = 0) => {
  const [o, n] = [rad(125), 0], u = [Math.sin(o + n), -Math.cos(o + n)], v = [u[1], -u[0]], at2 = (x, z) => [b.c[0] + u[0] * x + v[0] * z, b.c[1] + u[1] * x + v[1] * z];
  return { k: "poly", p: [at2(-b.hx + m2, -b.hz + m2), at2(b.hx - m2, -b.hz + m2), at2(b.hx - m2, b.hz - m2), at2(-b.hx + m2, b.hz - m2)] };
};
var LOTUS = { c: [-79.5, 16.4], r: 5.4, kerb: 6.4, flower: 1.15 };
var BENCHED = [["quarry", on12(58, 94), on12(100, 94), inWing("workshop", 95, 11)], ["lotus", on12(75, 264), on12(94, 264), inWing("bazaar", 94, 11)]].flatMap(([zone, a, b, c]) => [[1.3, 5.4], [2.9, 8.8], [4.8, 12.4]].map(([d, from]) => {
  const all = zone === "quarry" ? WEDGE_E : WEDGE_W, big = swell(all, d), at2 = (p) => big.reduce((m2, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(m2[0] - p[0], m2[1] - p[1]) ? q : m2), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], s = outline({ k: "poly", p: all }).holds(a[0] + (b[0] - a[0]) / 2 + n[0] * 0.3, a[1] + (b[1] - a[1]) / 2 + n[1] * 0.3) ? -1 : 1;
  return { zone, from, p: [a, [a[0] + n[0] * s * d, a[1] + n[1] * s * d], at2(b), at2(c), c, b] };
}));
var TREES = [
  ...[1, -1].flatMap((s) => {
    const o = outline({ k: "poly", p: moonShape(s) });
    return [[45.6, 58, 1.9], [47.3, 68, 1.6], [47.4, 112, 1.7], [45.3, 124, 2]].map(([r, a, q]) => {
      let d = r, p = onH(d, a);
      while (!o.holds(s * p[0], p[1], 1.3) && d > 32) {
        d -= 0.1;
        p = onH(d, a);
      }
      return { zone: s > 0 ? "dawn" : "moon", x: s * p[0], z: p[1], r: q };
    });
  }),
  ...[[-88.5, 9.4, 1.9], [-90.4, 14.6, 1.6]].map(([x, z, r]) => ({ zone: "lotus", x, z, r }))
];
var WATERS = [
  { id: "basin", zone: "stepwell", shape: (m2) => ({ k: "sector", c: C2, r0: 30.8 + m2, r1: 34.8 - m2, a0: -14 + m2 * 2, a1: 14 - m2 * 2 }), y: -0.06, steps: [[0, -0.38], [0.8, -0.72]] },
  ...[1, -1].map((s) => ({ id: s > 0 ? "dawn" : "moon", zone: s > 0 ? "dawn" : "moon", shape: (m2) => ({ k: "poly", p: crescent(s, m2) }), y: -0.08, steps: [[0, -0.4], [0.5, -0.8], [1, -1.2]] })),
  { id: "channel", zone: "colossus", shape: (m2) => box(COLOSSUS.channel[0] + m2, COLOSSUS.zc - COLOSSUS.channel[2] + m2, COLOSSUS.channel[1] - m2, COLOSSUS.zc + COLOSSUS.channel[2] - m2), y: -0.08, steps: [[0, -0.4], [0.7, -0.8]] },
  { id: "lotus", zone: "lotus", shape: (m2) => ({ k: "star", c: LOTUS.c, r: LOTUS.r - m2 * 1.2, turns: 2 }), y: -0.08, steps: [[0, -0.4], [0.8, -0.8]] }
];
var PAD2 = 0.45;
var turning2 = (c, r, n, off = 0) => [...Array(n)].map((_, k) => polar(c, r, off + k * 360 / n));
var WEDGE = (id) => ({ id, zone: id, shape: { k: "poly", p: id === "quarry" ? WEDGE_E : WEDGE_W } });
var cellShape = (a) => ({ k: "strip", p: on2(CELL2.r0, a), q: on2(CELL2.r1, a), w: CELL2.w });
var closed = (s) => ({ k: "poly", p: outline(s).rings()[0] });
var F = FALL;
var LEDGE = { k: "poly", p: [[-F.wide, F.z - F.back], [F.wide, F.z - F.back], [F.wide, F.z + F.ledge], [1.5, F.z + F.ledge], [1.1, F.z + F.ledge + F.tongue], [-1.1, F.z + F.ledge + F.tongue], [-1.5, F.z + F.ledge], [-F.wide, F.z + F.ledge]] };
var NORTH_ROOMS = [
  {
    id: "hall",
    zone: "hall",
    shape: { k: "circle", c: CH, r: HALL.r },
    h: HALL.h,
    clear: (x, z) => hallTop(x, z) - 0.8
    /* under the beams */
  },
  { id: "dawn", zone: "dawn", shape: { k: "poly", p: moonShape(1) } },
  { id: "moon", zone: "moon", shape: { k: "poly", p: moonShape(-1) } },
  WEDGE("quarry"),
  WEDGE("lotus"),
  { id: "stepwell", zone: "stepwell", shape: { k: "circle", c: C2, r: WELL.r1 }, y: wellY, roof: { over: { k: "ring", c: C2, r0: WELL.half, r1: WELL.r1 }, h: WELL.h }, clear: (x, z) => Math.hypot(x, z - C2[1]) > WELL.half ? WELL.h - 0.6 : 40 },
  { id: "flight", zone: "stepwell", shape: box(-WELL.stair, WELL_STAIR.z1 + 0.2, WELL.stair, WELL_STAIR.z0 + 1), y: flight, pad: 0.3, within: "stepwell" },
  { id: "ledge", zone: "stepwell", level: "upper", within: "stepwell", shape: LEDGE, y: F.ledgeY, h: F.h, pad: 0.3, drawn: LEDGE },
  ...CELLS.map((a, k) => ({ id: `cell${k + 1}`, zone: "cells", shape: closed(cellShape(a)), h: CELL2.h })),
  { id: "frieze", zone: "frieze", shape: { k: "poly", p: [...arc(C2, FRIEZE.r1, FRIEZE.a0, FRIEZE.a1, FRIEZE.bays), ...arc(C2, FRIEZE.r0, FRIEZE.a1, FRIEZE.a0, FRIEZE.bays)] }, h: FRIEZE.h, clear: () => FRIEZE.h - 1 },
  { id: "ante", zone: "ante", shape: { k: "poly", p: turning2(ANTE.c, ANTE.r, 8) }, h: ANTE.h },
  { id: "colossus", zone: "colossus", shape: { k: "poly", p: [[COLOSSUS.x0, COLOSSUS.zc - COLOSSUS.half], [COLOSSUS.x1, COLOSSUS.zc - COLOSSUS.half], ...APSE, [COLOSSUS.x1, COLOSSUS.zc + COLOSSUS.half], [COLOSSUS.x0, COLOSSUS.zc + COLOSSUS.half]] }, roof: { over: NICHE, h: COLOSSUS.nicheH } },
  { id: "star", zone: "star", shape: disc(STAR.x, STAR.zc, STAR.r), h: STAR.h + STAR.rise, clear: starTop }
];
var way = (a, b, p, q, w, h, o = {}) => ({ a, b, p, q, w, h, pad: 0.35, ...o });
var NORTH_DOORS = [
  way("ring", "hall", [0, -52.8], [0, -57.2], 7, 6.4),
  way("hall", "stepwell", [0, -109.2], [0, -114], 6, 6.4),
  way("hall", "dawn", onH(26.4, 90), onH(30.8, 90), 3.4, 4.6),
  way("hall", "moon", onH(26.4, 270), onH(30.8, 270), 3.4, 4.6),
  way("ring", "dawn", on12(49, 36), on12(54, 36), 3.2, 4.6),
  way("ring", "moon", on12(49, 324), on12(54, 324), 3.2, 4.6),
  way("nave", "quarry", [97, -13.4], [97, 4.2], 3, 4.6),
  way("quarry", "workshop", inWing("workshop", 86, 11.8), inWing("workshop", 86, 7.4), 2.6, 4.6),
  way("bazaar", "lotus", inWing("bazaar", 78.5, 7.4), inWing("bazaar", 78.5, 12.6), 3, 4.6),
  way("lotus", "marble", on12(72.2, 257), on12(68, 257), 3, 4.6),
  way("dome", "moon", [-43, -50.6], [-38, -55.2], 3.2, 4.6),
  way("moon", "star", [-34.4, -118.4], [-42.2, -123.6], 3.2, 4.6),
  way("star", "stepwell", on2(45.8, 245), on2(40.4, 245), 3.8, 4.6),
  way("stepwell", "frieze", on2(40.4, 44), on2(46, 44), 3.8, 4.6),
  way("stepwell", "frieze", on2(40.4, 100), on2(46, 100), 3, 4.6),
  way("frieze", "ante", on2(50.4, 110.4), [48.7, -116.4], 4.4, 4.6),
  way("ante", "colossus", [53.2, COLOSSUS.zc], [58.4, COLOSSUS.zc], 5, 5),
  way("ante", "dawn", onH(54, 58.5), onH(48.4, 58.5), 3, 4.6),
  way("colossus", "dawn", [58.6, -102.6], [47.4, -98.6], 3, 4.6),
  ...CELLS.map((a, k) => way("stepwell", `cell${k + 1}`, on2(40.6, a), on2(42.8, a), CELL2.door, CELL2.doorH, { pad: 0.3 }))
];
var LEDGE_STAIR = on2(43.6, 14);
var NORTH_STAIRS = [{ id: "ledge", a: "stepwell", b: "ledge", c: LEDGE_STAIR, r: 1.7, y0: 0, y1: F.ledgeY, foot: azimuth(LEDGE_STAIR, C2), head: azimuth(LEDGE_STAIR, [6, F.z + 1.6]) }];
var over = ({ lip: [a, b], out: n }) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], e = (p, d, s) => [p[0] + n[0] * d + u[0] * s, p[1] + n[1] * d + u[1] * s];
  return { k: "poly", p: [e(a, -0.5, 0), e(b, -0.5, 0.05), e(b, 0.04, 0.05), e(a, 0.04, 0)] };
};
var lips = TIERS.map((s, t) => {
  const o = outline(s).rings()[0];
  return { in: "stepwell", shape: { k: "poly", p: o, holes: [swell(o, -0.02)] }, gap: 0.36, but: CROSSINGS.filter((c) => c.tier === t).flatMap((c) => [[over(c), 0], [{ k: "poly", p: c.top }, 0]]) };
});
var cheeks = CROSSINGS.flatMap((c) => {
  const on = (k) => [c.p[0] + (c.q[0] - c.p[0]) * k, c.p[1] + (c.q[1] - c.p[1]) * k], top = { k: "poly", p: c.top }, but = [[{ k: "strip", p: on(-0.02), q: on(1.4), w: c.w }, 0], [over(c), 0], ...CROSSINGS.filter((o) => o.tier === c.tier).map((o) => [{ k: "poly", p: o.top }, 0.05])];
  return [{ in: "stepwell", shape: closed({ k: "strip", p: c.p, q: on(1 - 0.42 / WELL.tierH), w: c.w }), gap: 0.3, but }, { in: "stepwell", shape: top, gap: 0.3, but }];
});
var NORTH_SOLIDS = [
  ...lips,
  ...cheeks,
  ...CELLS.map((a, k) => ({ in: `cell${k + 1}`, shape: closed({ k: "strip", p: on2(CELL2.shelf, a), q: on2(CELL2.r1 + 0.1, a), w: CELL2.w }), gap: 0.3 })),
  // the deep water; the main flight is a floor of its own, and one crosses it where a tier comes level with it
  { in: "stepwell", shape: DEEP, gap: PAD2 },
  { in: "stepwell", shape: LANE, gap: 0.2 },
  { in: "stepwell", shape: box(-WELL.stair, WELL_STAIR.z1, WELL.stair, WELL_STAIR.z0 + 0.1), gap: 0.3 },
  ...WATERS.map((w) => ({ in: w.zone, shape: w.shape(0), gap: PAD2 })),
  ...[-1, 1].map((s) => ({ in: "stepwell", shape: box(s * 7.6 - 1, F.z - 0.6, s * 7.6 + 1, F.z + 2.6), gap: PAD2 })),
  ...PILLARS.map(([x, z]) => ({ in: "hall", shape: disc(x, z, 1.16), gap: PAD2 * 0.7 })),
  ...WELL_COLS.map(([x, z]) => ({ in: "stepwell", shape: disc(x, z, 0.6), gap: PAD2 * 0.7 })),
  // the piers between two bays of the reliefs
  ...[...Array(FRIEZE.bays - 1)].flatMap((_, k) => [[FRIEZE.r0 - 0.1, FRIEZE.r0 + 0.4], [FRIEZE.r1 - 0.4, FRIEZE.r1 + 0.1]].map(([p, q]) => ({ in: "frieze", shape: closed({ k: "strip", p: on2(p, FRIEZE.a0 + (k + 1) * BAY), q: on2(q, FRIEZE.a0 + (k + 1) * BAY), w: 0.62 }), gap: 0.3 }))),
  // a lamp on its foot in the loggia of the Lotus Court
  { in: "lotus", shape: disc(...inWing("bazaar", 75, 12.2), 0.22), gap: 0.3 },
  // the giant pilasters beside the niche of the Colossus
  ...[-1, 1].map((s) => ({ in: "colossus", shape: box(COLOSSUS.x1 - 1.36, COLOSSUS.zc + s * (COLOSSUS.niche + 0.84) - 1.15, COLOSSUS.x1 + 0.1, COLOSSUS.zc + s * (COLOSSUS.niche + 0.84) + 1.15), gap: 0.3 })),
  { in: "colossus", shape: box(COLOSSUS.base, COLOSSUS.zc - COLOSSUS.baseHalf, COLOSSUS.back + 0.5, COLOSSUS.zc + COLOSSUS.baseHalf), gap: PAD2 },
  ...BEDS.map((b) => ({ in: "quarry", shape: bedShape(b), gap: PAD2 * 0.8 })),
  ...TREES.map((t) => ({ in: t.zone, shape: disc(t.x, t.z, 0.75), gap: 0.35 }))
];
var NORTH_LANDS = [
  ...CELLS.map((a) => ({ zone: "cells", shape: { k: "strip", p: on2(CELL2.r0 - 0.6, a), q: on2(CELL2.r1 + 1, a), w: CELL2.w + 0.6 } })),
  ...["ante", "colossus", "frieze", "star", "dawn", "moon", "quarry", "lotus"].map((id) => {
    const s = NORTH_ROOMS.find((r) => r.id === id).shape;
    return { zone: id, shape: s.k === "circle" ? { ...s, r: s.r + 2 } : { k: "poly", p: swell(outline(s).rings()[0], id === "ante" ? 1.2 : id === "quarry" || id === "lotus" ? 0.75 : 1.5) } };
  })
];
var NORTH_WAYS = NORTH_DOORS.flatMap((d) => {
  const zone = (id) => NORTH_ROOMS.find((r) => r.id === id)?.zone ?? (id === "dome" ? "marble" : id), m2 = [(d.p[0] + d.q[0]) / 2, (d.p[1] + d.q[1]) / 2];
  return [{ zone: zone(d.a), shape: { k: "strip", p: d.p, q: m2, w: d.w + 1 } }, { zone: zone(d.b), shape: { k: "strip", p: m2, q: d.q, w: d.w + 1 } }];
});
var NORTH_LANDS_LAST = [
  { zone: "hall", shape: { k: "circle", c: CH, r: HALL.r + 1.5 } },
  { zone: "stepwell", shape: { k: "circle", c: C2, r: WELL.r1 + 4.5 }, y: wellY },
  { zone: "stepwell", shape: box(-Infinity, -Infinity, Infinity, HALL.z1 - 1.5) },
  { zone: "hall", shape: box(-HALL.x - 1, -Infinity, HALL.x + 1, HALL.z0 + 2) }
];
var high2 = ([x, z], y) => [x, y, z];
var NORTH_LAMPS = [
  ...[-1, 1].flatMap((s) => [42, 90, 138].map((a) => ({ p: high2(onH(12.1, s * a), 3.4), power: 26 }))),
  ...[0, 180].map((a) => ({ p: high2(onH(12.1, a), 6.4), power: 26, hang: HALL.h })),
  ...[45, 135, 225, 315].map((a) => ({ p: high2(on2(31.4, a), 3.2), power: 16 })),
  ...[78, 163, 197, 262, 288, 313].map((a) => ({ p: high2(on2(38.2, a), 5.4), power: 12, hang: WELL.h })),
  { p: high2(on2(38.4, 16), 5.4), power: 10, hang: WELL.h },
  { p: high2(on2(38.4, 344), 5.4), power: 10, hang: WELL.h },
  ...[56, 72, 88, 104].flatMap((a) => [{ p: high2(on2(FRIEZE.r0 + 1.1, a), 3), power: 13 }, { p: high2(on2(FRIEZE.r1 - 1.2, a), 3), power: 13 }]),
  { p: [ANTE.c[0] - 3, 1.5, ANTE.c[1] + 1.4], power: 4 },
  ...[-1, 1].map((s) => ({ p: [COLOSSUS.base - 1, 3.2, COLOSSUS.zc + s * 8.4], power: 24 })),
  ...[-1, 1].map((s) => ({ p: [COLOSSUS.x0 + 1.2, 3.2, COLOSSUS.zc + s * 5], power: 12 })),
  ...[6, 54, 126, 174, 222, 270, 318].map((a) => ({ p: high2(polar([STAR.x, STAR.zc], STAR.r - 1.2, a), 3), power: 15 })),
  ...[1, -1].flatMap((s) => [84, 96].map((a) => ({ p: high2(onH(31, s * a), 2.8), power: 10 }))),
  { p: high2(inWing("workshop", 82.5, 12.4), 2.8), power: 10 },
  { p: high2([93.6, 1.4], 2.8), power: 10 },
  { p: high2(inWing("bazaar", 75, 12.2), 2.8), power: 10 },
  { p: high2(on12(73, 252), 2.8), power: 10 },
  ...CELLS.map((a) => ({ p: high2(on2(CELL2.r0 + 0.5, a + 1.25), 2.1), power: 4 }))
];
var TIER_DIYAS = TIERS.slice(0, 4).flatMap((s, t) => {
  const q = swell(outline(s).rings()[0], 0.35), tops = byTier[t], out = [];
  q.forEach((a, i) => {
    const b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / (t ? 1.5 : 1.1)));
    for (let k = 0; k < n; k++) {
      const f = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f;
      if (z > C2[1] && Math.abs(x) < WELL.stair + 0.5 || z < C2[1] && Math.abs(x) < 4.4 || tops.some((c) => c.top.holds(x, z, -0.55)) || t && strips.some((c) => c.c.tier === t - 1 && c.way.holds(x, z, -0.2))) continue;
      out.push([x, -t * WELL.tierH, z]);
    }
  });
  return out;
});
var FLANK_DIYAS = [...CROSSINGS.flatMap((c, i) => {
  if (c.from === "main") {
    const [, , a, b2] = c.top;
    return [{ at: [(a[0] + b2[0]) / 2 + c.out[0] * 0.38, c.y1, (a[1] + b2[1]) / 2 + c.out[1] * 0.38] }];
  }
  const J = c.top.at(-1), mate = c.tier < WELL.tiers - 1 && CROSSINGS.find((o, k) => k > i && o.tier === c.tier && o.from === c.from && Math.hypot(o.top.at(-1)[0] - J[0], o.top.at(-1)[1] - J[1]) < 0.01);
  if (!mate) return [];
  const b = [c.out[0] + mate.out[0], c.out[1] + mate.out[1]], l = Math.hypot(b[0], b[1]), on = (d, y) => [J[0] + b[0] / l * d, y, J[1] + b[1] / l * d];
  if (c.from === "point" && Math.abs(J[0]) < 0.5 && J[1] < C2[1]) return [];
  const fans = [];
  if (c.from === "corner") for (const x of [c, mate]) {
    const l2 = Math.hypot(x.q[0] - x.p[0], x.q[1] - x.p[1]), D = [(x.q[0] - x.p[0]) / l2, (x.q[1] - x.p[1]) / l2];
    for (const s of [-0.75, 0.85]) fans.push({ at: [x.p[0] + D[0] * s + x.out[0] * (x.w / 2 + FLIGHT.kerb + 0.4), c.y1, x.p[1] + D[1] * s + x.out[1] * (x.w / 2 + FLIGHT.kerb + 0.4)] });
  }
  return [...fans, c.from === "point" ? { at: on(0.42, c.y1) } : { at: on(0.12, c.y0 - 1.245), bracket: on(0.04, c.y0 - 1.25) }];
}), ...[2, 3].flatMap((t) => [-1, 1].map((k) => {
  const [x, z] = starPoints(C2, tierR(t), WELL.turns)[8], s = 4.6 * Math.SQRT1_2, d = 0.34 * Math.SQRT1_2;
  return { at: [x + k * (s - d), -(t + 1) * WELL.tierH, z - s - d] };
}))];
var NORTH_BENCHES = [
  ...[-1, 1].map((s, i) => ({ id: `hall-${i + 1}`, zone: "hall", at: onH(HALL.r - 0.4, s * 62), yaw: s * 62 + 180 })),
  ...[-1, 1].map((s, i) => ({ id: `stepwell-${i + 1}`, zone: "stepwell", at: on2(WELL.r1 - 0.42, s * 93), yaw: s * 93 + 180 })),
  ...[-1, 1].map((s, i) => ({ id: `stepwell-${i + 3}`, zone: "stepwell", at: on2(WELL.r1 - 0.42, s * 24), yaw: s * 24 + 180 })),
  { id: "frieze-1", zone: "frieze", at: on2(51, 66), yaw: 66 },
  { id: "frieze-2", zone: "frieze", at: on2(51, 82), yaw: 262 },
  ...[-1, 1].map((k, i) => ({ id: `colossus-${i + 1}`, zone: "colossus", at: [COLOSSUS.x0 + 0.4, COLOSSUS.zc + k * 6.6], yaw: 90 })),
  ...[-1, 1].map((k, i) => ({ id: `colossus-${i + 3}`, zone: "colossus", at: [72, COLOSSUS.zc + k * 6.2], yaw: k < 0 ? 180 : 0 })),
  { id: "star-1", zone: "star", at: [STAR.x, STAR.zc + 5], yaw: 0 },
  { id: "star-2", zone: "star", at: [STAR.x, STAR.zc - 5], yaw: 180 },
  ...[1, -1].flatMap((s) => [66.5, 113.5].map((a, i) => ({ id: `${s > 0 ? "dawn" : "moon"}-${i + 1}`, zone: s > 0 ? "dawn" : "moon", at: onH(30.42, s * a), yaw: s * a }))),
  { id: "lotus-1", zone: "lotus", at: polar(LOTUS.c, 7.6, 300), yaw: 120 },
  { id: "lotus-2", zone: "lotus", at: polar(LOTUS.c, 7.6, 30), yaw: 210 }
];
var STOOD = `hall-axis-1:p:.7 hall-axis-2:p:.7 hall-axis-3:l:.8 hall-w1:p:.55 hall-e1:p:.55 hall-w2:p:.55 hall-e2:p:.55 hall-w3:p:.55 hall-e3:p:.55 hall-w4:p:.55 hall-e4:p:.55 hall-ww1:l:.8 hall-ee1:l:.8 hall-ww2:l:.8 hall-ee2:l:.8 hall-ww3:l:.8 hall-ee3:l:.8 hall-well-1:p:.55 hall-well-2:p:.55 well-north:f:1.5 well-w1:l:.9 well-e1:l:.9 well-w2:l:.9 well-e2:l:.9 well-w3:l:.9 well-e3:l:.9 well-w4:l:.9 well-e4:l:.9 hall-w5:p:.6 hall-e5:p:.6 hall-w6:p:.6 well-w5:p:.6 well-e5:p:.6 well-w6:p:.6 well-e6:p:.6 well-w7:p:.6 well-e7:p:.6 well-s1:p:.5 well-s2:p:.5 well-n2:p:.6 hall-w7:p:.55 hall-w8:p:.55 hall-w9:p:.55 hall-w10:p:.55 well-w8:p:.6 well-w9:p:.6 hall-e7:p:.55 hall-e8:p:.55 hall-e9:p:.55 hall-e10:p:.55 well-e8:p:.6 well-e9:p:.6 hall-e6:p:.6 well-s3:p:.5 well-s4:p:.5 frieze-c1:p:.6 frieze-c2:p:.6 frieze-c3:p:.6 star-c:p:.8 star-1:p:.55 star-2:p:.55 star-3:p:.55 star-4:p:.55 star-5:p:.55 star-6:p:.55 star-7:p:.55 star-8:p:.55`.split(" ").map((s) => {
  const [id, k, r] = s.split(":");
  return { id, stand: { p: "plinth", l: "low", f: "floor" }[k], r: +r };
});
var FRIEZE_SILL = { r: 49.86, y: 1.31, half: 1.8 };
var FRIEZE_ROW = [-1.19, 0, 1.175];
var HONOUR = (() => {
  const a = WEDGE_W.at(-1), b = on12(94, 264), l = Math.hypot(a[0] - b[0], a[1] - b[1]), n = [(a[1] - b[1]) / l, -(a[0] - b[0]) / l];
  return { at: [(a[0] + b[0]) / 2 + n[0] * 0.95, (a[1] + b[1]) / 2 + n[1] * 0.95], yaw: azimuth([0, 0], n) };
})();
var NORTH_SLOTS = (() => {
  const put2 = (s, zone, [x, z], yaw) => ({ ...s, zone, x, z, yaw: (yaw % 360 + 360) % 360 }), of = (re) => STOOD.filter((s) => re.test(s.id)), out = [];
  const axis = { "hall-axis-1": CH, "hall-axis-2": [0, CH[1] - 12.1], "hall-axis-3": [0, CH[1] + 12.1] }, outer = [18, 34, 50, 74, 106, 130, 146, 162].flatMap((a) => [a, -a]), inner = [11.25, 33.75, 56.25, 78.75, 101.25, 123.75].flatMap((a) => [a, -a]);
  for (const s of of(/^hall-axis/)) out.push(put2(s, "hall", axis[s.id], 180));
  of(/^hall-/).filter((s) => !axis[s.id]).sort((a, b) => b.r - a.r).forEach((s, i) => {
    const p = i < 16 ? onH(25.5, outer[i]) : onH(18.8, inner[i - 16]);
    out.push(put2(s, "hall", p, azimuth(p, CH)));
  });
  const bays = [67.5, 112.5, 157.5, 202.5, 247.5, 292.5].flatMap((a) => [a - 5, a + 5]), wall = [60, 72, 84, 112, 126, 140, 154, 206, 220, 262];
  for (const s of of(/^well-n/)) out.push(put2(s, "stepwell", [s.id === "well-north" ? -16.5 : 16.5, C2[1] - 27], 180));
  of(/^well-[^n]/).forEach((s, i) => {
    const p = i < 12 ? on2(29.2, bays[i]) : on2(39.4, wall[i - 12]);
    out.push(put2(s, "stepwell", p, azimuth(p, C2)));
  });
  of(/^frieze-c/).forEach((s, i) => {
    const a = [58, 76, 88][i];
    out.push(put2(s, "frieze", on2(51, a), a + 270));
  });
  const sky = [STAR.x, STAR.zc];
  for (const s of of(/^star-c/)) out.push(put2(s, "star", sky, 90));
  of(/^star-\d/).forEach((s, i) => {
    const a = [28, 138, 354, 186, 306, 234, 282, 258][i];
    out.push(put2(s, "star", polar(sky, STAR.r - (i ? 1.7 : 2), a), a + 180));
  });
  const more = (id, zone, p, yaw, r, stand = "plinth", y) => out.push({ ...put2({ id, stand: stand === "wall" ? "low" : stand, r }, zone, p, yaw), stand, ...y === void 0 ? {} : { y } });
  CELLS.forEach((a, k) => more(`cell-${k + 1}`, "cells", on2(44.4, a), a + 180, 0.45));
  [54, 58, 62, 66, 74].forEach((t, i) => more(`quarry-${i + 1}`, "quarry", inWing("workshop", t + 6, 13.4), 35, i < 3 ? 1 : 0.8, i === 3 ? "floor" : "low"));
  for (const s of [1, -1]) [52, 76, 104].forEach((a, i) => more(`${s > 0 ? "dawn" : "moon"}-${i + 1}`, s > 0 ? "dawn" : "moon", onH(32, s * a), s * a, 0.7, "low"));
  FRIEZE_ROW.forEach((d, i) => more(`dawn-${i + 4}`, "dawn", onH(FRIEZE_SILL.r, 90 + d / FRIEZE_SILL.r * (180 / Math.PI)), 270, 0.55, "wall", FRIEZE_SILL.y));
  more("frieze-c4", "frieze", on2(51, 93.7), 94 + 270, 0.6, "low");
  more("frieze-c5", "frieze", on2(51, 94.3), 94 + 90, 1.05, "low", 1.12);
  more("lotus-1", "lotus", HONOUR.at, HONOUR.yaw, 0.55, "plinth", 0.7);
  more("moon-4", "moon", onH(41, -48), 132, 0.75, "low");
  return out;
})();
var SHARED = [
  { ids: ["dawn-4", "dawn-5", "dawn-6"], rounds: [...Array(13)].map((_, i) => {
    const [x, z] = onH(FRIEZE_SILL.r - 0.01, 90 + (i / 6 - 1) * (FRIEZE_SILL.half - 0.13) / FRIEZE_SILL.r * (180 / Math.PI));
    return { x, z, r: 0.13 * 1.15 };
  }) },
  { ids: ["frieze-c4", "frieze-c5"], rounds: [-0.85, 0, 0.85].map((d) => {
    const [x, z] = on2(51 + d, 94);
    return { x, z, r: 0.42 * 1.15 };
  }) }
];
var EMPTY_NORTH = NORTH_SLOTS.filter((s) => ["cells", "quarry", "dawn", "moon", "lotus"].includes(s.zone) || s.id === "frieze-c4" || s.id === "frieze-c5").map((s) => s.id);
var far = (o) => (x, z) => -o.depth(x, z);
var OPEN = ["dawn", "moon", "quarry", "lotus"].map((id) => far(outline(NORTH_ROOMS.find((r) => r.id === id).shape)));
var reliefGap = (x, z) => {
  const h = Math.hypot(x - C2[0], z - C2[1]), a = azimuth(C2, [x, z]), off = Math.max(FRIEZE.a0 - a, a - FRIEZE.a1);
  return Math.max(FRIEZE.r0 - h, h - FRIEZE.r1, off > 0 && off < 180 ? h * Math.sin(rad(Math.min(90, off))) : -1);
};
var northCalm = (x, z) => Math.min(
  smooth(3, 16, Math.hypot(x - C2[0], z - C2[1]) - WELL.half),
  smooth(3, 12, Math.hypot(x - CH[0], z - CH[1]) - HALL.r),
  smooth(2, 12, Math.max(COLOSSUS.x0 - x, x - COLOSSUS.back, Math.abs(z - COLOSSUS.zc) - COLOSSUS.half)),
  smooth(2, 10, reliefGap(x, z)),
  smooth(2, 10, Math.hypot(x - STAR.x, z - STAR.zc) - 3),
  ...OPEN.map((d) => smooth(1, 9, d(x, z)))
);
function northRoof(x, z) {
  const bump = (d2, top) => top - 4 * smooth(0, 14, d2) - 30 * smooth(10, 30, d2), d = Math.hypot(x - CH[0], z - CH[1]);
  return Math.max(bump(d - HALL.r, HALL.h + 3.4), d < 26 ? HALL.dome.top + 2.9 - 8 * smooth(9, 24, d) : -99, bump(reliefGap(x, z), FRIEZE.h + 2.6), bump(Math.hypot(x - STAR.x, z - STAR.zc) - 6, STAR.h + STAR.rise + 2.8), bump(Math.hypot(x - ANTE.c[0], z - ANTE.c[1]) - 5, 9.2), bump(Math.max(COLOSSUS.x1 - 1 - x, x - COLOSSUS.back - 1.5, Math.abs(z - COLOSSUS.zc) - 10, 0), COLOSSUS.nicheH + 5));
}
function eveningGate(x, z, h) {
  const off = Math.abs(z - COLOSSUS.zc);
  if (off > 22 || x > COLOSSUS.x0 + 1) return h;
  const line2 = COLOSSUS.baseH + (COLOSSUS.base - x) * Math.tan(rad(19.1)) - 0.6;
  return h > line2 ? h + (line2 - h) * (1 - smooth(10, 22, off)) : h;
}
var NORTH_SKIES = [
  { shape: disc(...C2, WELL.half), grow: 1 },
  ...["dawn", "moon", "quarry", "lotus", "colossus"].map((id) => ({ shape: NORTH_ROOMS.find((r) => r.id === id).shape, grow: 1 })),
  ...BENCHED.filter((b) => b.from > 12).map((b) => ({ shape: { k: "poly", p: b.p }, grow: 1 })),
  ...HALL.wells.map(([x, z]) => ({ shape: disc(x, z, 3), grow: 1 })),
  { shape: { k: "sector", c: C2, r0: 49, r1: 53, a0: FRIEZE.a0, a1: FRIEZE.a1 }, grow: 1 },
  { shape: disc(STAR.x, STAR.zc, 5), grow: 1 },
  { shape: disc(ANTE.c[0], ANTE.c[1], ANTE.mouth), grow: 1 }
];

// src/stone/world/nightbowls.ts
var NIGHT_BOWLS = [
  [26.67, 1.6, -86.34, 0.8, "hall"],
  [26.76, 1.6, -80.4, 0.95, "hall"],
  [16.97, 1.62, -61.9, 0.7, "hall"],
  [17.53, 1.62, -62.36, 0.8, "hall"],
  [11.16, 1.6, -58.59, 0.8, "hall"],
  [-11.16, 1.6, -58.59, 0.8, "hall"],
  [-16.85, 1.6, -62.11, 0.8, "hall"],
  [-26.67, 1.6, -79.66, 0.9, "hall"],
  [-26.67, 1.6, -86.34, 0.9, "hall"],
  [-17.29, 1.6, -103.55, 1, "hall"],
  [-10.86, 1.6, -107.54, 1, "hall"],
  [-5.05, 1.6, -109.36, 1, "hall"],
  [5.05, 1.6, -109.36, 1, "hall"],
  [10.86, 1.6, -107.54, 1, "hall"],
  [17.29, 1.6, -103.55, 0.8, "hall"],
  [14.94, 1.28, -43.71, 0.26, "court"],
  [17.29, 1.28, -42.05, 0.17, "court"],
  [29, 1.28, -34.97, 0.24, "court"],
  [30.52, 1.28, -32.55, 0.26, "court"],
  [39.72, 1.28, -18.92, 0.25, "court"],
  [38.06, 1.28, 13.27, 0.24, "court"],
  [14.68, 1.28, 35.13, 0.19, "court"],
  [-14.92, 1.28, 35.72, 0.19, "court"],
  [-38.64, 1.28, 13.53, 0.18, "court"],
  [-39.13, 1.28, 10.68, 0.12, "court"],
  [-39.13, 1.28, -18.68, 0.17, "court"],
  [-38.05, 1.28, -21.29, 0.15, "court"],
  [-30.96, 1.28, -32.98, 0.26, "court"],
  [-17.29, 1.28, -42.05, 0.18, "court"],
  [-14.92, 1.28, -43.72, 0.24, "court"],
  [21.54, 1.5, -41.68, 0.15, "ring"],
  [26.21, 1.231, -38.8, 0.43, "ring"],
  [37.44, 1.5, -25.97, 0.18, "ring"],
  [43.35, 1.231, -8.48, 0.71, "ring"],
  [22.14, 1.231, 33.52, 0.6, "ring"],
  [4.34, 1.5, 39.16, 0.18, "ring"],
  [-4.48, 1.231, 39.35, 0.51, "ring"],
  [-21.54, 1.5, 33.68, 0.21, "ring"],
  [-37.45, 1.48, 18.21, 0.15, "ring"],
  [-43.3, 1.48, -8.98, 0.21, "ring"],
  [-42.32, 1.231, -14.39, 0.44, "ring"],
  [-37.58, 1.231, -26.09, 0.37, "ring"],
  [-26.57, 1.5, -38.33, 0.18, "ring"],
  [-21.59, 1.231, -41.85, 0.65, "ring"],
  [-5.05, 1.5, -47.11, 0.15, "ring"],
  [5, 1.231, -47.3, 0.75, "ring"],
  [21.39, 1.48, -48.58, 0.15, "ring"],
  [26.56, 1.251, -45.85, 0.6, "ring"],
  [32.18, 1.5, -41.68, 0.17, "ring"],
  [44.22, 1.231, -25.96, 0.59, "ring"],
  [48.35, 1.231, -14.06, 0.24, "ring"],
  [49.21, 1.48, -7.77, 0.26, "ring"],
  [48.41, 1.48, 6.06, 0.11, "ring"],
  [46.87, 1.231, 11.54, 0.46, "ring"],
  [26.64, 1.48, 37.58, 0.2, "ring"],
  [21.32, 1.231, 40.53, 0.48, "ring"],
  [4.67, 1.5, 45.34, 0.24, "ring"],
  [-4.28, 1.231, 45.19, 0.6, "ring"],
  [-21.39, 1.48, 40.54, 0.26, "ring"],
  [-27.22, 1.231, 37.19, 0.47, "ring"],
  [-49.16, 1.231, -8.58, 0.6, "ring"],
  [-32.26, 1.231, -41.38, 0.32, "ring"],
  [-25.66, 1.48, -46.19, 0.24, "ring"],
  [-12.79, 1.48, -51.71, 0.15, "ring"],
  [-6.14, 1.231, -52.97, 0.54, "ring"],
  [5.55, 1.48, -53.06, 0.23, "ring"],
  [22.31, 9.679, -41.43, 0.13, "upper"],
  [25.58, 9.43, -39.29, 0.49, "upper"],
  [32.15, 9.43, 25.44, 0.36, "upper"],
  [21.59, 9.679, -48.41, 0.13, "upper"],
  [32.3, 9.679, -41.35, 0.15, "upper"],
  [44.45, 9.43, 17.48, 0.35, "upper"],
  [41.03, 9.679, 23.48, 0.15, "upper"],
  [37.15, 9.43, 28.55, 0.44, "upper"],
  [12.21, 9.679, 43.84, 0.12, "upper"],
  [8.69, 9.45, 44.79, 0.52, "upper"],
  [-30.58, 9.43, 34.76, 0.31, "upper"],
  [-47.59, 9.679, 9.13, 0.18, "upper"],
  [-42.96, 9.679, -28.32, 0.16, "upper"],
  [-38.92, 9.43, -34.39, 0.35, "upper"],
  [-12.65, 9.679, -51.73, 0.12, "upper"],
  [-6.65, 9.43, -52.93, 0.32, "upper"],
  [31.53, 9.43, 23.43, 0.31, "upper"],
  [-39.65, 9.43, 9.29, 0.17, "upper"],
  [-13.07, 9.43, -43, 0.27, "upper"]
];

// src/stone/world/plan.ts
var on13 = (r, az) => polar(C1, r, az);
var tenth = ([x, z]) => [+x.toFixed(2), +z.toFixed(2)];
var stood = (p, yaw) => [...tenth(p), yaw];
var CLEFT = {
  z0: 134,
  /** where its winding is measured to */
  z1: 40,
  y0: 6,
  /** where it ends today, at the Ambulatory */
  end: 47
};
var MONO = {
  z: C1[1],
  half: 9,
  h: 31,
  moatIn: 10.5,
  moatOut: 15,
  moatTurns: 2,
  bridge: 2.2,
  /** top of the moat's water, and its bed */
  water: -0.32,
  bed: -3.4,
  cella: 3.6,
  cellaH: 6.5,
  doorW: 1.3,
  doorH: 4.4
};
var moat = (half) => starPoints(C1, half * Math.SQRT2, MONO.moatTurns);
var BRIDGE = {
  w: 2.6,
  y0: RING.up,
  y1: 7.3,
  ledge: 10.8,
  /** where it leaves the balcony */
  from: 38.2,
  deck: 0.42,
  piers: [-34.5, -23.5],
  pier: [0.42, 0.34]
};
var STREET = { half: 5.4, deep: 10, near: 9.4, niche: 6.2, shop: 1.5, behind: [[69.5, 86.5], [57.5, 63.5, 69.5, 75.5, 81.5, 86.5]], rise: 3, mid: 71.5, cross: 7.5, drum: 10.6 };
var STEPS = { left: [[8.15, 0.85]], right: [[8.15, 0.85], [9.2, 1.75], [10.2, 2.8]] };
var WING_SKY = {
  workshop: [[61, 4.6, 1.4, 1.3], [71, 4.6, 1.8, 1], [81, 4.6, 1.4, 1.5], [57.55, -4.6, 0.8, 1.4], [65, -4.6, 1.4, 1.2], [76.2, -4.6, 1.3, 1.4]],
  bazaar: [[59.6, 0, 4.4, 1], [STREET.mid, 0, 1.5, 1.5], [83.6, 0, 3.6, 1]]
};
var turned = (w, yaw) => (yaw + SIDE[w] - (w === "workshop" ? 90 : 270) + 360) % 360;
var ZONES = [
  { id: "cleft", name: "The Cleft", line: "The mountain opens", arrive: [3.2, 129, 358], floor: 6 },
  { id: "court", name: "Court of the Monolith", line: "A tower with no foundations, because it was never put there", arrive: [0, 31, 0], floor: 0 },
  { id: "sanctum", name: "The Sanctum", line: "One flame, one figure", arrive: [0, 0.6, 0], floor: 0 },
  { id: "ring", name: "The Ambulatory", line: "Once round the tower, always turning", arrive: stood(on13(46.5, 197), 287), floor: 0 },
  { id: "upper", name: "The Upper Walk", line: "The same circle, one storey nearer the sky", arrive: stood(on13(45, 180), 0), floor: RING.up },
  { id: "hall", name: "Hall of Pillars", line: "Sixty-four pillars left standing in the dark", arrive: [0, -58.5, 0], floor: 0 },
  { id: "nave", name: "The Nave", line: "Stone that remembers being timber", arrive: stood([55, NAVE.zc], 90), floor: 0 },
  { id: "marble", name: "The White Gallery", line: "From the Nile to the Atlantic", arrive: stood(on13(61, 267.5), 4), floor: 0 },
  { id: "workshop", name: "The Workshop", line: "How a block becomes a figure", arrive: stood(inWing("workshop", 54.5), SIDE.workshop), floor: 0 },
  { id: "bazaar", name: "The Bazaar", line: "The workshop’s own collection", arrive: stood(inWing("bazaar", 54.5), SIDE.bazaar), floor: 0 },
  { id: "stepwell", name: "The Descent", line: "Down to the water, across the ocean", arrive: [0, -118, 0], floor: 0 },
  { id: "frieze", name: "The Gallery of Reliefs", line: "Two walls that tell their stories in shadow", arrive: stood(polar([0, -154], 51, 44), 124), floor: 0 },
  { id: "colossus", name: "Court of the Colossus", line: "A figure as tall as a house, turned to the evening sun", arrive: [60, -113, 90], floor: 0 },
  { id: "star", name: "The Star Chamber", line: "A sky of stone, ring within ring", arrive: stood(polar([STAR.x, STAR.zc], 9.5, 65), 245), floor: 0 },
  { id: "dawn", name: "Court of the Morning", line: "A moon of water that has the light first", arrive: [32, -83, 90], floor: 0 },
  { id: "moon", name: "Court of the Moon", line: "Its twin, for the evening and the night", arrive: [-32, -83, 270], floor: 0 },
  { id: "quarry", name: "The Quarry", line: "Blocks that were cut and never fetched", arrive: [94.4, 5.4, 215], floor: 0 },
  { id: "lotus", name: "The Lotus Court", line: "A star of water, and one flower of stone", arrive: stood(inWing("bazaar", 78.5, 13.6), 325), floor: 0 },
  { id: "cells", name: "The Nine Cells", line: "Nine small rooms, each for one thing", arrive: stood(polar([0, -154], 43.2, 300), 300), floor: 0 },
  { id: "ante", name: "The Dark Room", line: "Wait here until you can see", arrive: [46.4, -113, 60], floor: 0 },
  { id: "rim", name: "The Rim", line: "The whole mountain, and the country it was cut from", arrive: [13.1, 35.94, 340], floor: 43 }
];
var cleftX = (z) => {
  const t = Math.min(1, Math.max(0, (z - CLEFT.z1) / (CLEFT.z0 - CLEFT.z1)));
  return Math.sin(t * Math.PI * 2.5) * 7.5 * Math.sin(t * Math.PI);
};
var cleftHalf = (z) => {
  const t = Math.min(1, Math.max(0, (z - CLEFT.z1) / (CLEFT.z0 - CLEFT.z1)));
  return 2.1 + 0.8 * Math.sin(t * 17) * Math.sin(t * Math.PI) + 5 * Math.max(0, t - 0.86) * 4;
};
var smooth2 = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
var RIM = { x0: 9, x1: 33, z0: 40.4, z1: 58, y: 43, door: [...tenth(on13(48.2, 149.5))] };
var LOOKOUT = { x: 12.5, half: 2.3, z: 35.3, shape: { k: "poly", p: [[10.2, 41], [10.2, 37], [11.5, 35.3], [13.5, 35.3], [14.8, 37], [14.8, 41]] } };
var M = MONO;
var COURT_FALLS = [-11.25, 11.25].map((az) => {
  const [x, z] = on13(33.4, az);
  return { x, z, r: 1.75 };
});
var POINTS = [...Array(16)].map((_, k) => k * 22.5);
var OPEN_POINTS = POINTS.filter((az) => !COURT.shut.includes(az));
var portal = (az) => az % 90 === 0 ? { w: 5.4, h: 6.4, up: 5, r: 38.6 } : { w: 3, h: 5.2, up: 4.4, r: 40.2 };
var NAVE_COLS = [];
for (let i = 0; i < 13; i++) for (const s of [-1, 1]) NAVE_COLS.push([NAVE.x0 + 3.5 + i * 3.7, NAVE.zc + s * NAVE.col]);
var CLOISTER = OPEN_POINTS.flatMap((az) => [-1, 1].map((s) => {
  const [x, z] = on13(RING.r0 + 0.2, az), d = s * (portal(az).w / 2 + 0.6);
  return [x + Math.cos(rad(az)) * d, z + Math.sin(rad(az)) * d];
}));
var STUPA = { x: NAVE.x1 - 3.2, z: NAVE.zc, r: 2.5 };
var FOLDS = POINTS.map((az) => az + 11.25).filter((az) => ![33.75, 146.25, 213.75, 326.25].includes(az));
var PROWS = [56.25, 123.75, 236.25, 303.75];
var FOLD_R = COURT.r * Math.SQRT1_2 / Math.cos(rad(45 - 45 / COURT.turns));
var onFold = (az, side, t) => {
  const a = on13(FOLD_R, az), b = on13(COURT.r, az + side * 11.25);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
};
var WINDOWS = [[33.75, -1], [33.75, 1], [146.25, 1], [213.75, -1], [326.25, -1], [326.25, 1]].map(([az, side]) => {
  const a = onFold(az, side, 0.38), b = onFold(az, side, 0.66), th = rad(az), back = ([x, z]) => {
    const q = (x - C1[0]) * Math.cos(th) + (z - C1[1]) * Math.sin(th), [u, v] = on13(Math.sqrt((RING.r0 + 1.1) ** 2 - q * q), az);
    return [u + Math.cos(th) * q, v + Math.sin(th) * q];
  };
  return { id: `window-${az}-${side < 0 ? "w" : "e"}`, shape: { k: "poly", p: [a, b, back(b), back(a)] }, edge: [a, b] };
});
function fold(az) {
  const reach = [-1, 1].map((s) => (az + s * 11.25) % 90 === 0 ? 0.42 : 0.62), prow = PROWS.includes(az), out = (r, q) => {
    const [x, z] = on13(r, az), a = rad(az);
    return [x + Math.cos(a) * q, z + Math.sin(a) * q];
  };
  const nose = prow ? [onFold(az, -1, 0.17), out(35.1, -1.7), out(34.2, -0.8), out(34.2, 0.8), out(35.1, 1.7), onFold(az, 1, 0.17)] : [on13(FOLD_R, az)];
  const ends = [-1, 1].map((s, i) => onFold(az, s, reach[i])), edge = [ends[0], ...nose, ends[1]], back = [1, 0].map((i) => {
    const w = (azimuth(C1, ends[i]) - az + 540) % 360 - 180;
    return on13(RING.r0 + 1.1, az + w);
  });
  const inner = (p) => {
    const a = azimuth(C1, p), r = Math.hypot(p[0] - C1[0], p[1] - C1[1]);
    return on13(r + 0.55, a);
  };
  const pillars = [...[-1, 1].flatMap((s, i) => (prow ? [onFold(az, s, 0.2)] : []).concat(reach[i] > 0.5 ? [onFold(az, s, 0.4)] : [])), ...prow ? [] : [on13(FOLD_R + 0.1, az)]].map(inner);
  return { shape: { k: "poly", p: [...edge, ...back] }, edge, pillars };
}
function balcony(az) {
  const great = az % 90 === 0, w = (great ? 5.4 : 3) / 2, k = Math.round(az / 22.5) % 3, a = rad(az), at2 = (r, q) => {
    const [x, z] = on13(r, az);
    return [x + Math.cos(a) * q, z + Math.sin(a) * q];
  };
  const root = COURT.r - w, r1 = great ? 38 : root - 1.2 - 0.25 * k, wide2 = great ? w + 0.35 : w + 0.3, nose = great ? w - 0.5 : 0.75 + 0.2 * k, mid = root - (great ? 0.35 : 0.3);
  const edge = [at2(root, -w), at2(mid, -wide2), at2(r1, -nose), at2(r1, nose), at2(mid, wide2), at2(root, w)];
  return { shape: { k: "poly", p: [...edge, at2(RING.r0 + 1.1, w), at2(RING.r0 + 1.1, -w)] }, edge, out: [...edge, at2(COURT.r, 0)], posts: [at2(r1 + 0.12, -nose + 0.12), at2(r1 + 0.12, nose - 0.12)] };
}
var PORTAL = [-1, 1].map((s) => [s * 4, C1[1] - 35.6]);
var gap = (p, y1, m2 = 1.6) => [Math.min(...p.map((q) => q[0])) - m2, -1, Math.min(...p.map((q) => q[1])) - m2, Math.max(...p.map((q) => q[0])) + m2, y1 + 1.2, Math.max(...p.map((q) => q[1])) + m2];
var beam = (w, a, b, half) => [inWing(w, a, half), inWing(w, a, -half), inWing(w, b, half), inWing(w, b, -half)];
var EAST = gap([[46.6, NAVE.zc - NAVE.windowR], [NAVE.x0 + 0.3, NAVE.zc + NAVE.windowR]], NAVE.windowY + NAVE.windowR);
var WEST = gap([on13(49, 266.5), on13(56, 273.5)], 6);
var WORK = gap(beam("workshop", 49, SIDE.x0, SIDE.door), SIDE.doorH);
var SHOP = gap(beam("bazaar", 49, SIDE.x0, SIDE.door), SIDE.doorH);
var INNER = gap([inWing("bazaar", 59, SIDE.half), inWing("bazaar", 62, SIDE.half), inWing("bazaar", 59, 16.4), inWing("bazaar", 62, 16.4)], SIDE.doorH);
var through = (a, b, k = 0) => {
  const d = NORTH_DOORS.filter((q) => q.a === a && q.b === b)[k];
  return gap(outline({ k: "strip", p: d.p, q: d.q, w: d.w }).rings()[0], d.h);
};
var both = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[3], b[3]), Math.max(a[4], b[4]), Math.max(a[5], b[5])];
var only = (to, b) => Object.fromEntries(to.map((z) => [z, b]));
var DAWN = both(through("ring", "dawn"), through("hall", "dawn"));
var MOON = both(through("ring", "moon"), through("hall", "moon"));
var OPENINGS = {
  cleft: { hall: through("ring", "hall") },
  court: { nave: EAST, workshop: WORK, bazaar: SHOP, marble: both(WEST, SHOP), stepwell: through("ring", "hall"), dawn: DAWN, moon: MOON },
  ring: { nave: EAST, workshop: WORK, bazaar: SHOP, marble: both(WEST, SHOP), stepwell: through("ring", "hall"), dawn: DAWN, moon: MOON },
  upper: { nave: EAST, workshop: WORK, bazaar: SHOP, marble: both(WEST, SHOP), dawn: DAWN, moon: MOON },
  hall: { ...only(["court", "sanctum", "cleft"], through("ring", "hall")), stepwell: through("hall", "stepwell"), dawn: through("hall", "dawn"), moon: through("hall", "moon") },
  stepwell: { ...only(["hall", "ring", "court"], through("hall", "stepwell")), star: through("star", "stepwell") },
  star: { stepwell: through("star", "stepwell"), moon: through("moon", "star") },
  ante: { colossus: through("ante", "colossus"), frieze: through("frieze", "ante"), dawn: through("ante", "dawn") },
  frieze: { ante: through("frieze", "ante") },
  quarry: { nave: through("nave", "quarry"), workshop: through("quarry", "workshop") },
  lotus: { bazaar: through("bazaar", "lotus"), marble: through("lotus", "marble") },
  nave: { ...only(["ring", "court", "upper"], EAST), quarry: through("nave", "quarry") },
  workshop: { ...only(["ring", "court"], WORK), quarry: through("quarry", "workshop") },
  bazaar: {
    ...only(["ring", "court"], SHOP),
    marble: INNER,
    lotus: both(through("bazaar", "lotus"), through("lotus", "marble"))
    /* its own door, and the White Gallery's through the inner one */
  },
  marble: { ...only(["ring", "court", "upper"], WEST), bazaar: INNER, lotus: through("lotus", "marble"), moon: through("dome", "moon") }
};
var sunDir = (azDeg, elDeg) => {
  const a = azDeg * Math.PI / 180, e = elDeg * Math.PI / 180;
  return [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)];
};
var SUN_DAY = sunDir(208, 47.9);
var SUN_GOLD = sunDir(270, 19.1);
var high3 = ([x, z], y) => [x, y, z];
var RING_LAMPS = [20.5, 46, 73, 97, 118, 163, 197, 222.5, 247.5, 260, 292, 312, 339];
var BRACKETS = {
  workshop: [[63.15, 9.25, 3.1], [68.95, 8.2, 3.1], [78.85, 9.25, 3.1], [59.75, -7.75, 2.9], [70.4, -11.55, 5], [67.15, -11.25, 5], [78.15, -8.2, 3.05], [88.95, -2.5, 3.1, "end"]],
  bazaar: [66.5, 72.5, 84].flatMap((x) => [[x + (x < 71 ? -0.84 : 0.84), 7.68, 2.9], [x + (x < 71 ? 0.84 : -0.84), -7.68, 2.9]]).concat([[60.5 + 0.84, -7.68, 2.9], [78.5 - 0.84, -7.68, 2.9]])
};
var LOW_LAMP = [-2.3, 0.55, M.z - 0.9];
var LAMPS = [
  { p: [2.35, 1.6, M.z - 0.9], power: 11 },
  { p: LOW_LAMP, power: 8 },
  // low, one before each of the two lords: light from beside and below brings their relief out, and still reaches the lotus overhead
  ...[-29.1, -20.4, 22.7, 26.9].map((x) => ({ p: [x, 2.6, 24.1], power: 12 })),
  // before the map wall and the partners' slab
  ...[-1, 1].flatMap((s) => [10.9, 25.7, s < 0 ? 40.5 : 39.85].map((x) => ({ p: [NAVE.x0 + x, 3.2, NAVE.zc + s * 6.6], power: 11, wall: [NAVE.x0 + x, NAVE.zc + s * (NAVE.half - 0.16)] }))),
  // on arms from the half pillars of the aisles, clear of every work
  // on the ledge at the foot of the Nave's vault, whose stone would else lie in the dark; set down by hand, no two alike
  ...[-1, 1].flatMap((s) => Array.from({ length: 10 }, (_, k) => {
    const a = Math.sin(k * 2.3 + s * 1.9), b = Math.sin(k * 3.7 + s * 0.8);
    return { p: [56.4 + 4.4 * k + 0.55 * a, 10.33 + 0.02 * b, NAVE.zc + s * (4.225 + 0.012 * a)], power: 5.5 + 1.7 * b, ledge: 10.12 };
  })),
  { p: [NAVE.x1 - 7.5, 5.6, NAVE.zc], power: 18, hang: 14.4 },
  ...[257, 273, 289].map((az) => ({ p: high3(on13(62, az), 5.6), power: 22, hang: 10 })),
  { p: [MARBLE.domeX, 8.2, MARBLE.domeZ], power: 40, hang: 16.4 },
  // both galleries round the court: on the outer wall below, over the way above
  ...RING_LAMPS.map((az) => ({ p: high3(on13(RING.r1 - 0.8, az), 3.2), power: 16 })),
  ...[0, 45, 90, 135, 180, 225, 270, 315].map((az) => ({ p: high3(on13(47, az + 11.25), RING.up + 3.4), power: 34, hang: RING.up + RING.uh })),
  ...["workshop", "bazaar"].flatMap((w) => [[66.5, 10.7, 14.4], [75.5, 11.7, 14.8]].map(([out, quarry, dome]) => ({ p: high3(inWing(w, out), 5), power: 24, hang: w === "workshop" ? quarry : dome }))),
  ...["workshop", "bazaar"].flatMap((w) => BRACKETS[w].map(([out, left, y, end]) => ({ p: high3(inWing(w, out, left), y), power: 15, wall: end ? inWing(w, out + 0.8, left) : inWing(w, out, left + Math.sign(left) * 0.8) }))),
  ...NORTH_LAMPS,
  // small bowls on the sills of the two guardians in the way into the Sanctum; at the end, for others are known by their number
  ...[-1, 1].map((s) => ({ p: [s * (MONO.doorW - 0.1), 1.35, 1.29], power: 0.8, ledge: 1.22 })),
  ...[-1, 1].map((s) => ({ p: [s * 3.75, 2.4, -59], power: 9 }))
  // beside the great reliefs that one meets on coming into the Hall, so that their light grazes them
];
var FLAMES = [];
var CHANDELIER_R = 0.95;
var flame = (l) => {
  if (!l.hang) FLAMES.push([...l.p, l.ledge ? Math.max(0.36, 0.05 + 0.085 * l.power) : 1]);
  else for (let k = 0; k < 12; k++) FLAMES.push([l.p[0] + Math.sin(k * Math.PI / 6) * CHANDELIER_R, l.p[1], l.p[2] + Math.cos(k * Math.PI / 6) * CHANDELIER_R, 0.62]);
};
LAMPS.forEach(flame);
var WALK_BOWLS = [
  [27.25, 9.45, -45.43],
  [39.6, 9.45, -17.48],
  [48.53, 9.7, -14.25],
  [49.53, 9.45, -7.48],
  [41, 9.45, -6.81],
  [40.26, 9.45, 0.18],
  [33.28, 9.7, 32.71],
  [18.27, 9.45, 42.17],
  [13.48, 9.45, 35.6],
  [4.06, 9.45, 39.19],
  [2.81, 9.45, 37.72],
  [1.2, 9.7, 45.54],
  [-4.18, 9.45, 36.26],
  [-6.13, 9.45, 45.27],
  [-13.66, 9.7, 43.63],
  [-24.88, 9.7, 38.91],
  [-28.19, 9.45, 28.96],
  [-39.53, 9.45, 25.88],
  [-43.2, 9.7, 20.46],
  [-36.89, 9.45, 14.15],
  [-49.22, 9.45, 2.54],
  [-39.6, 9.45, -17.48],
  [-30.88, 9.45, -31.14],
  [-25.45, 9.7, -39.12],
  [-22.19, 9.45, -41.27]
];
var alongWater = (id, at2, power) => {
  const q = swell(outline(WATERS.find((w) => w.id === id).shape(0)).rings()[0], 0.26), long = q.map((a, i) => {
    const b = q[(i + 1) % q.length];
    return Math.hypot(b[0] - a[0], b[1] - a[1]);
  }), all = long.reduce((a, b) => a + b, 0);
  return at2.map((t, k) => {
    let d = t * all, i = 0;
    while (d > long[i]) d -= long[i++];
    const a = q[i], b = q[(i + 1) % q.length], f = d / long[i];
    return [a[0] + (b[0] - a[0]) * f, 0, a[1] + (b[1] - a[1]) * f, power + 0.4 * (k * 0.618 % 1)];
  });
};
var DAWN_RIM = alongWater("dawn", [0.03, 0.075, 0.16, 0.19, 0.27, 0.345, 0.37, 0.45, 0.53, 0.56, 0.655, 0.7, 0.73, 0.82, 0.9, 0.955], 1);
var DAWN_SILLS = [
  [25.05, 1.32, -51.1, 0.7],
  [36.86, 1.28, -49.41, 0.8],
  [40.21, 1.32, -53.49, 0.6],
  [45.1, 1.32, -61.71, 0.7],
  [47.14, 1.32, -66.72, 0.65],
  [49.38, 1.32, -76.02, 0.75],
  [49.32, 1.32, -90.4, 0.65],
  [48.32, 1.28, -95.36, 0.8],
  [45.13, 1.32, -104.23, 0.7],
  [39.02, 1.32, -114.05, 0.6],
  [28.49, 1.28, -119.3, 0.75]
];
var DAWN_BOWLS = [...DAWN_RIM, ...DAWN_SILLS];
var MOON_BOWLS = [[-36.91, 1.33, -116.54, 0.6], [-46.31, 1.33, -101.5, 0.7], [-49.8, 1.33, -85.62, 0.6], [-47.56, 1.33, -68.02, 0.65], ...alongWater("moon", [0.31], 0.9)];
var ALTAR_BOWLS = [[-0.78, 0.06, -4.8, 0.5], [-0.41, 0.06, -4.71, 0.6], [0.02, 0.06, -4.68, 0.6], [0.4, 0.06, -4.7, 0.6], [0.79, 0.06, -4.79, 0.5], [-0.88, 3.087, M.z - MONO.cella + 0.18, 0.5], [0.88, 3.087, M.z - MONO.cella + 0.18, 0.5], [-3.655, 1.46, M.z - 0.215, 0.6], [3.655, 1.46, M.z + 0.22, 0.6]];
var DIYAS = [...TIER_DIYAS, ...FLANK_DIYAS.map((d) => d.at), ...ALTAR_BOWLS, ...WALK_BOWLS.map(([x, y, z]) => [x, y, z, 0.2]), ...DAWN_BOWLS, ...MOON_BOWLS, ...NIGHT_BOWLS.map(([x, y, z, k]) => [x, y, z, k])];
{
  const q = moat(MONO.moatIn - 0.3), L = q.map((a, i) => {
    const b = q[(i + 1) % q.length];
    return Math.hypot(b[0] - a[0], b[1] - a[1]);
  }), all = L.reduce((a, b) => a + b, 0), n = 38;
  for (let k = 0; k < n; k++) {
    let d = (k + 0.5) / n * all, i = 0;
    while (d > L[i]) d -= L[i++];
    const a = q[i], b = q[(i + 1) % q.length], x = a[0] + (b[0] - a[0]) * d / L[i], z = a[1] + (b[1] - a[1]) * d / L[i];
    if (z < MONO.z || Math.abs(x) > MONO.bridge + 0.4) DIYAS.push([x, 0, z]);
  }
}
var CARVED_BOWLS = { upper: WALK_BOWLS, dawn: DAWN_BOWLS, moon: MOON_BOWLS, sanctum: ALTAR_BOWLS.filter((b) => b[1] > 1), court: DIYAS.filter((d) => d[1] === 0 && Math.hypot(d[0] - C1[0], d[2] - C1[1]) < MONO.moatOut * Math.SQRT2) };
{
  const small = new Map(NIGHT_BOWLS.map(([x, y, z, k]) => [`${x} ${y} ${z}`, 0.28 + 0.14 * k]));
  for (const d of DIYAS) FLAMES.push([d[0], d[1] + 0.13, d[2], small.get(`${d[0]} ${d[1]} ${d[2]}`) ?? 0.42]);
}
var SLOTS = [];
var slot = (id, zone, x, z, yaw, stand = "plinth", r = 0.42, y = stand === "plinth" ? 1 : stand === "low" ? 0.45 : stand === "altar" ? 1.1 : stand === "wall" ? 1.15 : 0.12, sunk = 0) => SLOTS.push({ id, zone, x, z, yaw, stand, y, r, ...sunk && { sunk } });
slot("sanctum-1", "sanctum", 0, M.z - 1.9, 180, "altar", 0.8);
slot("court-axis", "court", 0, 24, 0, "low", 1.5);
slot("court-sw", "court", -20, 20, 135, "low", 1);
slot("court-se", "court", 20, 20, 225, "low", 1);
slot("court-nw", "court", -20.5, -28, 45, "low", 1);
slot("court-ne", "court", 20.5, -28, 315, "low", 1);
var cloister = (id, az, r) => slot(id, "ring", ...on13(48.4, az), (az + 540) % 360, "low", r);
for (const [i, az] of [11.25, 56.25, 82, 105].entries()) {
  cloister(`cloister-w${i + 1}`, i === 2 ? 281 : -az, 0.75);
  cloister(`cloister-e${i + 1}`, az, 0.75);
}
for (let i = 0; i < 6; i++) {
  const x = NAVE.x0 + 5.35 + i * 7.4;
  slot(`nave-n${i + 1}`, "nave", x, NAVE.zc - NAVE.half + 0.75, 180, "plinth", 0.5);
  slot(`nave-s${i + 1}`, "nave", x, NAVE.zc + NAVE.half - 0.75, 0, "plinth", 0.5);
}
slot("nave-apse", "nave", NAVE.x1 - 7.6, NAVE.zc, 270, "altar", 0.7);
var CRESCENT = [...[252, 260.6, 264.2, 267.8, 271.4, 275, 278.6, 282.2, 285.8, 289.4, 293, 296.6].map((az) => [67.4, az, az - 180]), ...[257.5, 261.5, 278.5, 282, 285.5, 289, 292.5, 296].map((az) => [56.6, az, az]), ...[259, 264, 276, 282, 287.5, 293].map((az) => [62, az, az])];
var crescent2 = (id, k, r) => {
  const [d, az, yaw] = CRESCENT[k];
  slot(id, "marble", ...on13(d, az), yaw, "plinth", r);
};
for (let i = 0; i < 7; i++) {
  crescent2(`marble-n${i + 1}`, i * 2, 0.55);
  crescent2(`marble-s${i + 1}`, i * 2 + 1, 0.55);
}
slot("marble-c1", "marble", ...on13(62, 270), 90, "plinth", 0.5);
slot("marble-dome", "marble", ...DOME, 90, "plinth", 0.8);
for (const [i, a] of [215, 325, 270].entries()) {
  const [x, z] = polar(DOME, 8, a);
  slot(`marble-d${i + 1}`, "marble", x, i ? z : z - 3.4, (a + 180) % 360, "low", 0.9);
}
slot("court-w", "court", -27, 6, 90, "low", 1.1);
slot("court-e", "court", 27, 6, 270, "low", 1.1);
for (const [i, x] of [NAVE.x0 + 16.45, NAVE.x0 + 31.25].entries()) {
  slot(`nave-n${i + 7}`, "nave", x, NAVE.zc - NAVE.half + 0.75, 180, "plinth", 0.5);
  slot(`nave-s${i + 7}`, "nave", x, NAVE.zc + NAVE.half - 0.75, 0, "plinth", 0.5);
}
for (let i = 0; i < 6; i++) {
  crescent2(`marble-n${i + 8}`, 14 + i * 2, 0.5);
  crescent2(`marble-s${i + 8}`, 15 + i * 2, 0.5);
}
var inside = (id, w, out, left, yaw, r = 0.5) => slot(id, w, ...inWing(w, out, left), turned(w, yaw), "plinth", r);
var SHELF = SIDE.half - 1.3;
for (const [i, out] of [57.5, 63.5, 69.5, 75.5, 81.5, 86.5].entries()) {
  inside(`bazaar-n${i + 1}`, "bazaar", out, SHELF, 180);
  inside(`bazaar-s${i + 1}`, "bazaar", out, -SHELF, 0);
}
for (const s of [-1, 1]) {
  const d = s < 0 ? "w" : "e";
  for (const [i, az] of [140, 157.5, 168.75].entries()) cloister(`cloister-${d}${i + 5}`, s * az, 0.7);
}
inside("bazaar-c1", "bazaar", 66.5, 0, 90, 0.6);
inside("bazaar-c2", "bazaar", 76.5, 0, 90, 0.6);
cloister("cloister-w8", -24, 0.7);
slot("cloister-e8", "ring", ...on13(48.4, 90), 270, "plinth", 0.55);
slot("cloister-w9", "ring", ...on13(47.2, 292.5), 112.5, "plinth", 0.5);
slot("court-n", "court", ...on13(29.4, 287), 140, "low", 1.05, 0.14);
for (const [i, out] of [56.9, 66, 76].entries()) inside(`workshop-n${i + 1}`, "workshop", out, SHELF, 180);
for (const [i, out] of [61.5, 70.5, 81.5].entries()) inside(`workshop-s${i + 1}`, "workshop", out, -SHELF, 0);
for (const [i, x] of [12.5, 21, 29.5].entries()) slot(`rim-${i + 1}`, "rim", x, RIM.z1 - 2, i < 2 ? 90 : 0, "plinth", 0.5, RIM.y + 1, i === 1 ? 0.3 : 0);
inside("bazaar-c3", "bazaar", 71.5, 0, 90, 0.6);
for (const q of NORTH_SLOTS) slot(q.id, q.zone, q.x, q.z, q.yaw, q.stand, q.r, q.y);
for (const [i, az] of [11.25, 56.25, 101.25, 174, 191.25, 258.75, 281.25, 303.75, 348.75].entries()) slot(`upper-${i + 1}`, "upper", ...on13(48.4, az), (az + 180) % 360, "plinth", i === 4 ? 0.75 : 0.6, RING.up + (i === 4 ? 0.4 : 1));
for (const [id, d] of [["hall-ee2", 0.25], ["nave-n1", 0.18], ["marble-s3", 0.12]]) {
  const s = SLOTS.find((q) => q.id === id);
  s.x += Math.sin(rad(s.yaw)) * d;
  s.z -= Math.cos(rad(s.yaw)) * d;
}
var SLOT_BY_ID = Object.fromEntries(SLOTS.map((s) => [s.id, s]));
var at = (id, kind, zone, x, z, yaw, r, name, line2, y = 0) => ({ id, kind, zone, x, z, y, yaw, r, name, line: line2 });
var wing = (id, kind, w, out, left, yaw, r, name, line2) => at(id, kind, w, ...inWing(w, out, left), turned(w, yaw), r, name, line2);
var STATIONS = [
  wing("making-quarry", "making", "workshop", 61, 4.9, 180, 1.7, "Splitting the rock", "A row of wedges and a great deal of patience"),
  wing("making-figure", "making", "workshop", 71, 4.9, 180, 1.7, "Block to figure", "Everything that is not the sculpture is taken away"),
  wing("making-jali", "making", "workshop", 81, 4.9, 180, 1.7, "The pierced screen", "A slab becomes lace"),
  wing("making-lathe", "making", "workshop", 65, -4.9, 0, 1.7, "The turned vessel", "Stone on a lathe"),
  wing("making-inlay", "making", "workshop", 76, -4.9, 0, 1.7, "Stone set in stone", "Flowers cut from carnelian and lapis"),
  wing("making-gold", "making", "workshop", 57.6, -4.9, 0, 1.7, "Gold set in stone", "A jade cup, rubies and pure gold"),
  wing("game-carve", "game", "workshop", 86.2, -2.6, 270, 0.8, "Carve", "Take up the chisel yourself"),
  at("game-hunt", "game", "court", 7, 27, 180, 0.7, "The Mason’s Eye", "Find a sculpture from one small detail"),
  at("game-mend", "game", "nave", NAVE.x0 + 42.6, NAVE.zc + 2.6, 0, 0.8, "Mend", "Put a broken sculpture back together"),
  at("game-inlay", "game", "marble", MARBLE.domeX + 3.8, MARBLE.domeZ + 3.8, 45, 0.8, "The Inlay Table", "Design a flower in coloured stone"),
  at("game-atlas", "game", "stepwell", ...polar([0, WELL.zc], 32, 158), 180, 0.8, "Where in the World", "Send each sculpture home"),
  wing("market-desk", "market", "bazaar", 86.4, 0, 90, 0.9, "The Bazaar", "Browse, and ask the workshop")
];
var STATION_BY_ID = Object.fromEntries(STATIONS.map((s) => [s.id, s]));
var BLOCKS = [[88.5, 6.6, 0.85, 0.6, 1.25, 0.12], [83.4, 6.9, 0.55, 0.5, 0.75, -0.3], [87.8, -6.6, 0.7, 0.7, 0.95, 0.2], [54.3, 6.7, 0.6, 0.55, 0.8, 0.25], [54.4, -6.7, 0.7, 0.6, 1.1, -0.15]].map(([out, left, w, d, h, turn2]) => [...inWing("workshop", out, left), w, d, h, turn2 - rad(SIDE.workshop - 90)]);
var NAVE_BEAM = sunDir(270, 7.2);
var WINDOW = { x: C1[0] + Math.sqrt(RING.r1 ** 2 - (NAVE.zc + NAVE.windowR - C1[1]) ** 2) + 0.12, y: NAVE.windowY, z: NAVE.zc, r: NAVE.windowR };
var pool = (id, y, bed, x, z, half, shape, over2) => {
  const o = outline(shape), b = over2 && outline(over2);
  return { id, y, bed, x, z, half, shape, inside: (px, pz) => o.holds(px, pz) && !b?.holds(px, pz) };
};
var POOLS = [
  pool("moat", MONO.water, MONO.bed, 0, MONO.z, MONO.moatOut * Math.SQRT2, { k: "poly", p: moat(MONO.moatOut), holes: [moat(MONO.moatIn)] }, box(-MONO.bridge, MONO.z, MONO.bridge, Infinity)),
  pool("pool", WELL.water, WELL.bed, 0, WELL.zc, WELL.pit - (WELL.tiers - 1) * WELL.inset, TIERS[WELL.tiers - 1]),
  ...COURT_FALLS.map((f, i) => pool(i ? "bowl-e" : "bowl-w", 0.6, 0.22, f.x, f.z, f.r, disc(f.x, f.z, f.r - 0.12))),
  ...WATERS.map((w) => {
    const s = w.shape(0), b = outline(s).box;
    return pool(w.id, w.y, w.steps[w.steps.length - 1][1], (b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, Math.max(b.x1 - b.x0, b.z1 - b.z0) / 2, s);
  })
];
var hash2 = (i, j) => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
var noise2 = (x, z) => {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash2(i, j) * (1 - a) + hash2(i + 1, j) * a) * (1 - b) + (hash2(i, j + 1) * (1 - a) + hash2(i + 1, j + 1) * a) * b;
};
function slickrock(x, z) {
  const wx = x + 26 * (noise2(x * 0.017 + 5, z * 0.017) - 0.5), wz = z + 26 * (noise2(x * 0.017, z * 0.017 + 9) - 0.5);
  const back = noise2(wx * 0.011, wz * 0.016 + 3), ridge = 1 - Math.abs(2 * noise2(wx * 0.026 + 11, wz * 0.019) - 1), fine = noise2(wx * 0.075, wz * 0.06 + 7);
  const h = 1.5 * (back - 0.5) + 0.75 * (ridge * ridge - 0.45) + 0.22 * (fine - 0.5), bed = h * 5.5, k = Math.floor(bed), f = bed - k;
  return (0.45 * bed + 0.55 * (k + smooth2(0.55, 0.95, f))) / 5.5;
}
var crescentOut = outline({ k: "sector", c: C1, r0: MARBLE.r0, r1: MARBLE.r1, a0: MARBLE.a0, a1: MARBLE.a1 });
var white = (x, z) => Math.min(-crescentOut.depth(x, z), Math.hypot(x - MARBLE.domeX, z - MARBLE.domeZ) - MARBLE.domeR);
var wingGap = (x, z) => {
  const [out, left] = ofWing(x > 0 ? "workshop" : "bazaar", x, z);
  return Math.max(SIDE.x0 - out, out - SIDE.x1, Math.abs(left) - (x > 0 ? 12 : STREET.deep), 0);
};
var CROSSING = inWing("bazaar", STREET.mid);
function mountainY(x, z) {
  const round2 = Math.hypot(x - C1[0], z - C1[1]) - RING.r1;
  let h = 17 + (COURT.wall - 17) * (1 - smooth2(1, 13 + smooth2(-26, 12, x) * (34 + 34 * noise2(z * 0.031, 4.2)) * smooth2(-48, -30, z), round2));
  h -= 8 * smooth2(60, 118, z);
  h = CLEFT.y0 + (h - CLEFT.y0) * (1 - smooth2(124, 146, z + 15 * (1 - smooth2(11, 30, Math.abs(x - cleftX(CLEFT.z0))))));
  const ax = Math.abs(x), away = smooth2(WELL.half - 1, WELL.half + 55, ax), front = FALL.z + 0.05 - 2.6 * smooth2(WELL.half - 11, WELL.half - 0.5, ax) - 48 * away - 5 * away * Math.sin(x * 0.13);
  h += (FALL.top - 17 + (5 * Math.sin(x * 0.083 + 1.1) + 2.6 * Math.sin(x * 0.23 + z * 0.05)) * smooth2(9, 26, ax) + 1.9 * smooth2(FALL.half - 0.8, FALL.half + 2.2, ax)) * smooth2(front + 2.45 + 22 * away, front, z) * (1 - smooth2(44, 125, ax)) * (x > 0 ? smooth2(2, 16, reliefGap(x, z)) : 1);
  const n = slickrock(x, z);
  const calm = Math.min(smooth2(3, 22, round2), northCalm(x, z), smooth2(3, 12, white(x, z)), z > CLEFT.z1 ? smooth2(4, 20, Math.abs(x - cleftX(z))) : 1);
  const bump = (d, top) => top - 4 * smooth2(0, 14, d) - 30 * smooth2(10, 30, d), over2 = (x0, x1, z0, z1, top) => bump(Math.max(x0 - x, x - x1, z0 - z, z - z1, 0), top);
  const roof = Math.max(over2(NAVE.x0, NAVE.x1 + 2, NAVE.zc - NAVE.half, NAVE.zc + NAVE.half, NAVE.spring + NAVE.col + 2.6), northRoof(x, z), bump(white(x, z), MARBLE.h + 3.4), bump(Math.hypot(x - MARBLE.domeX, z - MARBLE.domeZ) - 6, MARBLE.h + MARBLE.domeR * 0.8 + 2.4), bump(wingGap(x, z), x > 0 ? SIDE.top.workshop + 2.3 : SIDE.h + STREET.rise + 2.3), bump(Math.hypot(x - CROSSING[0], z - CROSSING[1]) - 8, SIDE.top.bazaar + 2.3));
  const t = Math.max(RIM.x0 - x, x - RIM.x1, RIM.z0 - z, z - RIM.z1), brim = 0.7 + 3.4 * noise2(x * 0.17 + 5, z * 0.17), flat = 1 - smooth2(brim, brim + 2.6, t);
  if (t < 60) {
    const far2 = Math.hypot(Math.max(RIM.x0 - x, x - RIM.x1, 0), Math.max(RIM.z0 - z, z - RIM.z1, 0)), wild = smooth2(1, 9, far2);
    const away2 = Math.max(0, far2 - brim + wild * (13 * (noise2(x * 0.052 + 7, z * 0.052) - 0.5) + 1.1 * (noise2(x * 0.27, z * 0.27 + 3) - 0.5))) * (0.5 + 0.55 * (1 - smooth2(3, 14, round2)) + 0.16 * noise2(x * 0.05, z * 0.05 + 11));
    const bed = 3.4 + 1.2 * noise2(x * 0.014 + 31, z * 0.014), q = away2 / bed, k = Math.floor(q), ledge = bed * (k + smooth2(0.52, 0.94, q - k)), worn = 0.12 + 0.5 * smooth2(0.45, 0.8, noise2(x * 0.075, z * 0.075 + 19));
    h = Math.max(h, RIM.y - 0.06 - ledge * (1 - worn) - away2 * worn);
    if (flat > 0) h = h * (1 - flat) + (RIM.y - 0.06) * flat;
  }
  return eveningGate(x, z, Math.max(roof, h + n * 5.5 * calm * (1 - flat) * (1 - 0.75 * smooth2(110, 200, Math.max(Math.abs(x), Math.abs(z))))));
}
var PAD3 = 0.45;
var COURTYARD = { k: "star", c: C1, r: COURT.r, turns: COURT.turns };
var cleft = (z0, z1) => ({ k: "cut", z0, z1, mid: cleftX, half: cleftHalf });
var slope = (_, z) => CLEFT.y0 * smooth2(CLEFT.z1 + 4, CLEFT.z0 - 6, z);
var vault = (_, z) => Math.abs(z - NAVE.zc) < NAVE.col ? NAVE.spring + Math.sqrt(Math.max(0, NAVE.col ** 2 - (z - NAVE.zc) ** 2)) - 0.4 : 7.2;
var PIT = [[53, -8], [62, -8.1], [62.8, -11.4], [73.4, -12], [74.2, -8.4], [79, -8.6], [79.6, -11.3], [87.2, -11], [87.8, -8.1], [89.6, -8], [89.2, 8.05], [84.4, 8.4], [83.6, 9.5], [73.8, 9.7], [73, 8.5], [68.2, 8.6], [67.4, 9.7], [59.6, 9.5], [58.8, 8.1], [53, 8]];
var MARKET = (() => {
  const { deep, near, shop, behind } = STREET, b = SIDE.half, row = (at2, d) => at2.flatMap((x) => [[x - shop, b], [x - shop, d], [x + shop, d], [x + shop, b]]);
  return [[SIDE.x0, b], ...row(behind[0], near), [SIDE.x1, b], ...[[SIDE.x0, b], ...row(behind[1], deep), [SIDE.x1, b]].reverse().map(([x, z]) => [x, -z])];
})();
var POSTS = [58.7, 62.3, 66.3, 76.7, 80.3, 84.5];
var MARKET_POSTS = POSTS.flatMap((out) => [-1, 1].map((k) => inWing("bazaar", out, k * STREET.half)));
var LOWEST = SIDE.h;
var CUTS = [[52, 58.4, -13, 12, LOWEST], [84.6, 90, -13, 12, LOWEST], [58.4, 66.8, -3, 12, 10.8], [66.8, 74.4, -13, 3.4, 13], [66.8, 74.4, 3.4, 12, 9.8], [74.4, 84.6, -2.2, 12, 11.8], [74.4, 84.6, -13, -2.2, 9], [58.4, 66.8, -13, -3, 9.4]];
var quarryTop = (out, left) => {
  for (const [a, b, l, r, h] of CUTS) if (out >= a && out < b && left >= l && left < r) return h;
  return LOWEST;
};
var flared = /* @__PURE__ */ new Map();
var skyTop = ([out, left, a, b]) => {
  let v = flared.get(out);
  if (v) return v;
  const room = Math.min(...WING_SKY.workshop.filter(([o]) => o !== out).map(([o, l, p, q]) => (Math.max(Math.abs(o - out) - a - p, Math.abs(l - left) - b - q) - 1.2) / 2)), h = quarryTop(out, left);
  let low = Infinity;
  for (const p of [-1, -0.5, 0, 0.5, 1]) for (const q of [-1, -0.5, 0, 0.5, 1]) low = Math.min(low, mountainY(...inWing("workshop", out + p * (a + 3), left + q * (b + 3))));
  const wider = (foot2) => Math.min(room, 0.15 * (low - foot2 - 0.5)), w = wider(h) + 0.4, beside = Math.max(...CUTS.filter(([x0, x1, l, r]) => x0 < out + a + w && x1 > out - a - w && l < left + b + w && r > left - b - w).map((q) => q[4])), foot = beside > h ? beside + 0.4 : h, wide2 = wider(foot);
  flared.set(out, v = { wide: wide2, rate: wide2 / (low - foot - 0.5), foot });
  return v;
};
var marketTop = (out, left) => {
  const { half, niche, rise, mid, cross, drum } = STREET, x = Math.abs(out - mid), z = Math.abs(left);
  if (x < cross && z < cross && x + z < cross * Math.SQRT2) return drum + (SIDE.top.bazaar - drum) * Math.sqrt(Math.max(0, 1 - ((out - mid) ** 2 + left ** 2) / (cross * 1.0824) ** 2));
  return z < half ? SIDE.h + rise * Math.sqrt(1 - (z / half) ** 2) : z <= SIDE.half ? SIDE.h : niche;
};
var wingRoom = (w) => {
  const top = w === "workshop" ? quarryTop : marketTop;
  return { id: w, zone: w, shape: { k: "poly", p: (w === "workshop" ? PIT : MARKET).map(([out, left]) => inWing(w, out, left)) }, h: SIDE.top[w], clear: (x, z) => top(...ofWing(w, x, z)) };
};
var RINGED = { k: "ring", c: C1, r0: RING.r0, r1: RING.r1 };
var WHITE = { k: "sector", c: C1, r0: MARBLE.r0, r1: MARBLE.r1, a0: MARBLE.a0, a1: MARBLE.a1 };
var wide = (w, north, south = SIDE.half + 1.5) => ({ k: "poly", p: [[SIDE.x0 - 1.6, -south], [SIDE.x1 + 1.5, -south], [SIDE.x1 + 1.5, north], [SIDE.x0 - 1.6, north]].map(([out, left]) => inWing(w, out, left)) });
var turn = (id, a, b, c, r, y0, y1, foot, head) => ({ id, a, b, c, r, y0, y1, foot, head });
var STAIRS = [
  ...[33.75, 146.25, 213.75, 326.25].map((az, k) => turn(`up${k + 1}`, "ring", "upper", on13(39.7, az), 2, 0, RING.up, az, az)),
  ...[["rim-up", 152], ["rim-down", 168]].map(([id, az]) => {
    const c = on13(53.6, az);
    return { ...turn(id, "upper", "rim", c, 2.1, RING.up, RIM.y, azimuth(c, C1), azimuth(c, [21, 50])), over: RIM.y - 3 };
  }),
  // in the rock up to the last turn, which lies open to the sky: only there the eye has to be used to daylight
  turn("tower", "sanctum", "terrace", [0, C1[1] - 6.35], 1.5, 0, BRIDGE.y1, 180, 0),
  ...NORTH_STAIRS
];
var COURSE = 7.5;
var course = (s) => {
  const tall = s.y1 - s.y0 + 2.35;
  return tall / Math.ceil(tall / 1.2) / 4;
};
var NICHES = [...STAIRS.filter((s) => s.id !== "tower"), ...STAIRS.filter((s) => s.id === "tower")].flatMap((s) => {
  const [from, on] = s.id === "tower" ? [75, 150] : [90, 172.5], t = turning(s), q = course(s), l = [], top = s.b === "rim" ? s.y1 - 3.5 : Infinity;
  for (let u = from; u < t.sweep - 60 && t.y(u) < top; u += on) {
    const up = (t.y(u) - s.y0 + 1.17) / q, k = s.id === "ledge" || s.id === "tower" ? Math.ceil(up + 0.1) : Math.round(up);
    l.push({ stair: s.id, az: (Math.round((s.foot + t.dir * u) / COURSE) * COURSE % 360 + 360) % 360, y0: s.y0 + k * q, y1: s.y0 + (k + 2) * q });
  }
  return l;
});
for (const n of NICHES) {
  const s = STAIRS.find((q) => q.id === n.stair), l = { p: high3(polar(s.c, s.r - 0.02, n.az), n.y0 + 0.135), power: 2, wall: polar(s.c, s.r + 0.08, n.az), ledge: n.y0 + 4e-3, reach: 6, ...s.id === "tower" ? { room: s.a } : {} };
  LAMPS.push(l);
  flame(l);
}
{
  const l = { p: high3(on13(RING.r1 - 0.8, 137.5), 3.2), power: 16 };
  LAMPS.push(l);
  flame(l);
}
var SLITS = (() => {
  const wall = outline({ k: "star", c: C1, r: COURT.r, turns: COURT.turns }).rings()[0];
  return STAIRS.slice(0, 4).flatMap((s) => wall.flatMap((a, i) => {
    const b = wall[(i + 1) % wall.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), along2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], u = (s.c[0] - a[0]) * along2[0] + (s.c[1] - a[1]) * along2[1], at2 = [a[0] + along2[0] * u, a[1] + along2[1] * u];
    if (u < 0 || u > l || Math.hypot(at2[0] - s.c[0], at2[1] - s.c[1]) > s.r + 2) return [];
    const az = Math.round(azimuth(s.c, at2) / COURSE) * COURSE % 360, q = course(s), t = turning(s), first = t.y(((az - s.foot) * t.dir % 360 + 360) % 360);
    if (az === 0) return [];
    return [[1, 5.62, 6.5], [2, 7.94, 8.54]].map(([n, lo, hi]) => {
      const k = Math.round((Math.min(first + n * 360 * (s.y1 - s.y0) / (t.sweep - 60) + 1.2, 8.2) - s.y0) / q);
      return { stair: s.id, az, y0: s.y0 + k * q, y1: s.y0 + (k + 3) * q, at: at2, along: along2, out: [lo, hi] };
    });
  }));
})();
var BENCH = { deep: 0.24, h: 0.44 };
var bench = (id, zone, [x, z], yaw, along2 = 0.9, y = 0) => ({ id, zone, x, z, y, yaw: (yaw % 360 + 360) % 360, along: along2 });
var BENCHES = [
  ...[56.25, 101.25, 258.75, 303.75].map((az, i) => bench(`ring-${i + 1}`, "ring", on13(RING.r0 + 0.4, az), az)),
  // upstairs with one's back to the rock, looking out through a balcony
  ...[45, 90, 270, 315].map((az, i) => bench(`upper-${i + 1}`, "upper", on13(RING.r1 - 0.42, az), az + 180, 0.9, RING.up)),
  ...[56.25, 78.75, 281.25, 303.75].map((az, i) => bench(`court-${i + 1}`, "court", on13(34.6, az), az + 180)),
  ...[-1, 1].map((k, i) => bench(`nave-${i + 1}`, "nave", [NAVE.x0 + 0.4, NAVE.zc + k * 5], 90)),
  bench("marble-1", "marble", on13(62, 254.8), 74.8),
  bench("marble-2", "marble", on13(62, 290.2), 110.2),
  bench("marble-3", "marble", polar(DOME, 9.4, 90), 270),
  bench("marble-4", "marble", polar(DOME, 9.4, 30), 210),
  ...["workshop", "bazaar"].flatMap((w) => [bench(`${w}-1`, w, inWing(w, SIDE.x0 + 0.4, -5), SIDE[w])]),
  bench("bazaar-2", "bazaar", inWing("bazaar", SIDE.x0 + 0.4, 5), SIDE.bazaar),
  bench("workshop-2", "workshop", inWing("workshop", 71.6, 0), SIDE.workshop - 90),
  ...NORTH_BENCHES.map((b) => bench(b.id, b.zone, b.at, b.yaw)),
  bench("rim-1", "rim", [18.4, RIM.z0 + 1], 0, 0.9, RIM.y),
  bench("rim-2", "rim", [RIM.x1 - 1, 47], 90, 0.9, RIM.y)
];
var seat = (b) => {
  const a = rad(b.yaw), u = Math.cos(a), v = Math.sin(a), at2 = (l, d) => [b.x + u * l - v * -d, b.z + v * l - u * d];
  return { k: "poly", p: [at2(-b.along, -BENCH.deep), at2(b.along, -BENCH.deep), at2(b.along, BENCH.deep), at2(-b.along, BENCH.deep)] };
};
var way2 = (a, b, p, q, w, h, o = {}) => ({ a, b, p, q, w, h, pad: 0.35, ...o });
var LAYOUT = {
  rooms: [
    { id: "cleft", zone: "cleft", shape: cleft(CLEFT.end, CLEFT.z0 - 3), y: slope, drawn: cleft(CLEFT.end, CLEFT.z0) },
    { id: "court", zone: "court", shape: COURTYARD },
    { id: "ring", zone: "ring", shape: RINGED, h: RING.h, clear: () => RING.h - 0.6 },
    { id: "nave", zone: "nave", shape: box(NAVE.x0, NAVE.zc - NAVE.half, NAVE.x1, NAVE.zc + NAVE.half), h: NAVE.spring + NAVE.col, clear: vault },
    { id: "dome", zone: "marble", shape: { k: "circle", c: DOME, r: MARBLE.domeR }, h: MARBLE.h + MARBLE.domeR * 0.8, clear: (x, z) => MARBLE.h + Math.sqrt(Math.max(0, MARBLE.domeR ** 2 - Math.hypot(x - MARBLE.domeX, z - MARBLE.domeZ) ** 2)) * 0.8 },
    { id: "marble", zone: "marble", shape: WHITE, h: MARBLE.h },
    wingRoom("workshop"),
    wingRoom("bazaar"),
    { id: "upper", zone: "upper", level: "upper", shape: RINGED, y: RING.up, h: RING.uh, clear: () => RING.uh - 0.5 },
    ...FOLDS.map((az) => ({ id: `fold-${az}`, zone: "upper", level: "upper", within: "court", shape: fold(az).shape, y: RING.up, h: 5, clear: () => 4.4, drawn: fold(az).shape })),
    ...WINDOWS.map(({ id, shape }) => ({ id, zone: "upper", level: "upper", within: "court", shape, y: RING.up, h: 4, clear: () => 3.6, pad: 0.4, drawn: shape })),
    ...OPEN_POINTS.map((az) => ({ id: `balcony-${az}`, zone: "upper", level: "upper", within: "court", shape: balcony(az).shape, y: RING.up, h: portal(az).up, pad: 0.4, drawn: balcony(az).shape })),
    { id: "terrace", zone: "upper", level: "upper", within: "court", shape: { k: "frame", c: C1, r0: MONO.half, r1: BRIDGE.ledge }, y: BRIDGE.y1, pad: 0.3, drawn: { k: "frame", c: C1, r0: MONO.half, r1: BRIDGE.ledge } },
    { id: "rim", zone: "rim", level: "rim", shape: box(RIM.x0, RIM.z0, RIM.x1, RIM.z1), y: RIM.y },
    { id: "rim-lookout", zone: "rim", level: "rim", shape: { k: "poly", p: LOOKOUT.shape.p.map(([x, z]) => [x, z > RIM.z0 ? RIM.z0 + 1.6 : z]) }, y: RIM.y, drawn: LOOKOUT.shape },
    { id: "sanctum", zone: "sanctum", shape: block(0, MONO.z, MONO.cella), h: MONO.cellaH, within: "court", drawn: block(0, MONO.z, MONO.half) },
    { id: "bridge", zone: "court", shape: box(-MONO.bridge, MONO.z + MONO.half, MONO.bridge, MONO.z + MONO.moatOut * Math.SQRT2 + 1), within: "court" },
    ...NORTH_ROOMS
  ],
  doors: [
    way2("cleft", "ring", [cleftX(CLEFT.end + 2), CLEFT.end + 2], [0, 44.8], 4.2, RING.h),
    ...OPEN_POINTS.map((az) => {
      const { w, h, r } = portal(az);
      return way2("court", "ring", on13(r, az), on13(44.2, az), w, h);
    }),
    way2("ring", "nave", [46, NAVE.zc], [NAVE.x0 + 0.6, NAVE.zc], 4, 5),
    way2("ring", "marble", on13(49, 270), on13(56, 270), 6, RING.h),
    way2("marble", "dome", on13(62, 299), [DOME[0] - 1.6, DOME[1] + 7], 7.4, 9, { seen: false }),
    ...["workshop", "bazaar"].map((w) => way2("ring", w, on13(49, SIDE[w]), on13(SIDE.x0 + 0.6, SIDE[w]), 2 * SIDE.door, SIDE.doorH)),
    way2("bazaar", "marble", inWing("bazaar", 60.5, 7.4), inWing("bazaar", 60.5, 16.8), 3, 4.6),
    { a: "court", b: "sanctum", p: [0, MONO.z + MONO.half], q: [0, MONO.z + MONO.cella], w: 2 * (MONO.doorW - 0.25), h: MONO.doorH, over: [2, 1], seen: false },
    ...NORTH_DOORS,
    // through the air: it falls a little towards the tower
    way2("balcony-0", "terrace", [0, C1[1] - BRIDGE.from], [0, C1[1] - BRIDGE.ledge], BRIDGE.w, 4.4, { y: [BRIDGE.y0, BRIDGE.y1] })
  ],
  stairs: STAIRS,
  meets: [["rim", "rim-lookout"], ...WINDOWS.map(({ id }) => ["upper", id]), ...FOLDS.map((az) => ["upper", `fold-${az}`]), ...OPEN_POINTS.map((az) => ["upper", `balcony-${az}`]), ["bridge", "court"], ["flight", "stepwell"], ["ledge", "stepwell"], ["marble", "dome"]],
  solids: [
    // the monolith and its moat; the bridge and the cella are floors of their own
    { in: "court", shape: { k: "star", c: C1, r: MONO.moatOut * Math.SQRT2, turns: MONO.moatTurns }, gap: PAD3, but: [[{ k: "star", c: C1, r: MONO.moatIn * Math.SQRT2, turns: MONO.moatTurns }, 0.3]] },
    { in: "court", shape: block(0, MONO.z, MONO.half), gap: PAD3 },
    { in: "court", shape: block(0, BRIDGE.piers[0], ...BRIDGE.pier), gap: PAD3 },
    ...NORTH_SOLIDS,
    { in: "rim", shape: disc(RIM.x1 - 4, RIM.z1 - 4, 0.4) },
    ...COURT_FALLS.map((f) => ({ in: "court", shape: disc(f.x, f.z, f.r + 0.25), gap: PAD3 })),
    ...PORTAL.map(([x, z]) => ({ in: "court", shape: block(x, z, 0.9), gap: PAD3 })),
    ...NAVE_COLS.map(([x, z]) => ({ shape: disc(x, z, 0.62), gap: PAD3 * 0.7 })),
    { shape: disc(STUPA.x, STUPA.z, STUPA.r), gap: 0.5 },
    ...FOLDS.flatMap((az) => fold(az).pillars.map(([x, z]) => ({ in: ["upper", `fold-${az}`], shape: disc(x, z, 0.32), gap: PAD3 * 0.7 }))),
    ...MARKET_POSTS.map(([x, z]) => ({ in: "bazaar", shape: disc(x, z, 0.3), gap: PAD3 * 0.7 })),
    // the lowest bench of the quarry is too high for a step
    ...[-1, 1].map((k) => ({
      in: "workshop",
      shape: { k: "poly", p: [[SIDE.x0 - 1, STEPS.left[0][0]], [SIDE.x1 + 1, STEPS.left[0][0]], [SIDE.x1 + 1, 13], [SIDE.x0 - 1, 13]].map(([out, left]) => inWing("workshop", out, k * left)) },
      gap: 0.3,
      but: k > 0 ? [[{ k: "strip", p: inWing("workshop", 86, 11.8), q: inWing("workshop", 86, 7), w: 2.6 }, 0.35]] : void 0
      /* the way to the Quarry */
    })),
    ...CLOISTER.map(([x, z]) => ({ in: "ring", shape: disc(x, z, 0.5), gap: PAD3 * 0.7 })),
    ...BLOCKS.map((b) => ({ shape: disc(b[0], b[1], Math.max(b[2], b[3])), gap: 0.45 })),
    ...STATIONS.map((s) => ({ shape: disc(s.x, s.z, s.r), gap: 0.3 })),
    ...BENCHES.map((b) => ({ in: b.zone === "marble" ? ["marble", "dome"] : b.zone, shape: seat(b), gap: 0.3 }))
  ],
  lands: [
    { zone: "rim", shape: box(RIM.x0 - 0.5, RIM.z0 - 0.5, RIM.x1 + 0.5, RIM.z1 + 0.5), y: RIM.y, over: RIM.y - 2 },
    { zone: "rim", shape: box(LOOKOUT.x - LOOKOUT.half - 0.4, LOOKOUT.z - 0.4, LOOKOUT.x + LOOKOUT.half + 0.4, RIM.z0), y: RIM.y, over: RIM.y - 2 },
    { zone: "upper", shape: { k: "ring", c: C1, r0: RING.r0 - 0.5, r1: RING.r1 + 0.8 }, y: RING.up, over: RING.up - 0.9, aloft: true },
    ...WINDOWS.map(({ shape }) => ({ zone: "upper", shape, y: RING.up, over: RING.up - 0.9, aloft: true })),
    ...FOLDS.map((az) => ({ zone: "upper", shape: fold(az).shape, y: RING.up, over: RING.up - 0.9, aloft: true })),
    ...OPEN_POINTS.map((az) => ({ zone: "upper", shape: balcony(az).shape, y: RING.up, over: RING.up - 0.9, aloft: true })),
    { zone: "ring", shape: { k: "ring", c: C1, r0: 42.2, r1: 50.9 } },
    { zone: "workshop", shape: wide("workshop", 10.9, 13.5) },
    { zone: "bazaar", shape: wide("bazaar", SIDE.half + 2.95, STREET.deep + 1.5) },
    { zone: "marble", shape: { k: "sector", c: C1, r0: 50.9, r1: MARBLE.r1 + 1.5, a0: 243, a1: MARBLE.a1 + 4 } },
    { zone: "marble", shape: disc(...DOME, MARBLE.domeR + 1.2) },
    { zone: "nave", shape: box(NAVE.x0 - 3.2, NAVE.zc - NAVE.half - 1.5, NAVE.x1 + 1.5, NAVE.zc + NAVE.half + 1.5) },
    { zone: "cleft", shape: box(-Infinity, CLEFT.end - 0.5, Infinity, Infinity), y: slope },
    ...NORTH_LANDS,
    ...NORTH_WAYS,
    ...NORTH_LANDS_LAST,
    { zone: "sanctum", shape: block(0, MONO.z, MONO.cella + 0.2, MONO.half) },
    { zone: "court", shape: box(-Infinity, -Infinity, Infinity, Infinity) }
  ]
};
var MUSEUM = lay(LAYOUT);
var { walkable, groundY, zoneAt, zoneUnder, parted, floorsAt } = MUSEUM;
var MEANT = MUSEUM.meant;
var FLIGHTS = CROSSINGS.flatMap((c) => {
  const at2 = (k) => [c.p[0] + (c.q[0] - c.p[0]) * k, c.p[1] + (c.q[1] - c.p[1]) * k], [a, b] = c.lip, l = Math.hypot(c.q[0] - c.p[0], c.q[1] - c.p[1]), wet = c.y1 < WELL.water, good = (list, y) => list.find(([x, z]) => MUSEUM.walkable(x, z, y)), spot = ([x, z], y) => ({ x, y, z });
  const top = good([0.5, 0.65, 0.8, 0.35, 0.2].flatMap((t) => [0.75, 0.6, 0.5, 1, 1.3].map((d) => [a[0] + (b[0] - a[0]) * t - c.out[0] * d, a[1] + (b[1] - a[1]) * t - c.out[1] * d])), c.y0), head = good([at2(-0.06)], c.y0), ends = [0.4, 0.3, 0.55, 0.7].map((d) => at2(1 + d / l)), foot = wet ? ends[0] : good(ends, c.y1);
  return top && head && foot ? [[spot(top, c.y0), spot(head, c.y0), spot(foot, c.y1)]] : [];
});
var REACH = MUSEUM.spaces.reduce((b, { out: { box: q } }) => ({ x0: Math.min(b.x0, q.x0), x1: Math.max(b.x1, q.x1), z0: Math.min(b.z0, q.z0), z1: Math.max(b.z1, q.z1) }), { x0: 0, x1: 0, z0: 0, z1: 0 });
var LEVELS = [...new Set(LAYOUT.rooms.flatMap((r) => r.level && typeof r.y === "number" ? [r.y] : []))];
var SKIES = [
  { shape: COURTYARD, grow: 1 },
  { shape: cleft(CLEFT.end - 3, CLEFT.z0 + 4), grow: 0.6 },
  ...["workshop", "bazaar"].flatMap((w) => WING_SKY[w].map((s) => {
    const [out, left, a, b] = s, f = 1 + (w === "workshop" ? skyTop(s).wide : 0);
    return { shape: { k: "strip", p: inWing(w, out - a - f, left), q: inWing(w, out + a + f, left), w: b * 2 + 2 * f }, grow: 1 };
  })),
  ...NORTH_SKIES,
  { shape: { k: "sector", c: C1, r0: 57, r1: 67, a0: MARBLE.a0, a1: MARBLE.a1 }, grow: 1 },
  { shape: disc(MARBLE.domeX, MARBLE.domeZ, 4.8), grow: 1 }
];
var GREAT_CUTS = [COURTYARD, cleft(CLEFT.end, CLEFT.z0), ...NORTH_SKIES.slice(0, 6 + BENCHED.filter((b) => b.from > 12).length).map((s) => s.shape)];
var skies = SKIES.map(({ shape, grow }) => ({ out: outline(shape), grow }));
var skin = (under2) => (x, z) => mountainY(x, z) - under2;
var AIRS = [
  { zone: "cleft", shape: box(-Infinity, CLEFT.z0 - 4, Infinity, Infinity), top: Infinity },
  { zone: "cleft", shape: cleft(CLEFT.end, Infinity), pad: -1, top: skin(1.5) },
  { zone: null, shape: COURTYARD, top: COURT.wall - 1 },
  { zone: "stepwell", shape: disc(0, WELL.zc, WELL.half), top: WELL.wall - 1 },
  ...["colossus", "dawn", "moon", "quarry", "lotus"].map((id) => ({ zone: id, shape: NORTH_ROOMS.find((r) => r.id === id).shape, top: skin(1) })),
  ...BENCHED.map((b) => ({ zone: b.zone, shape: { k: "poly", p: b.p }, top: skin(1) }))
].map((a) => ({ ...a, out: outline(a.shape) }));
var terrace = outline(LAYOUT.lands[0].shape);

// src/stone/content/film.ts
var FILM_STOPS = [
  { t: 0, p: [150, 118, 190], l: [0, 6, -20], hour: "day", id: "1", say: "This palace is imagined. The stone carving inside it is real." },
  { t: 7, p: [84, 92, 128], l: [0, 6, -24], id: "2", say: "Picture one mountain, and rooms made only by taking stone away." },
  { t: 14, p: [22, 66, 112], l: [0, 2, 6], id: "3", say: "That is how rock-cut temples are made: from the top down, with nothing added." },
  { t: 20, p: [3.6, 24, 144], l: [0.6, 12, 96] },
  { t: 25, p: [2.5, 8, 127.4], l: [0, 9.6, 105] },
  { t: 29, p: [-0.5, 7.4, 114], l: [-6, 6.9, 99] },
  { t: 31, p: [-3, 7, 109], l: [-7, 6.6, 95], id: "4", say: "The way in is a narrow cleft. The walls keep the sun off, and the sound changes." },
  { t: 33, p: [-5.1, 6.6, 104], l: [-6.6, 6.2, 90] },
  { t: 37, p: [-7.2, 5.7, 95], l: [-3.4, 5.6, 81] },
  { t: 41, p: [-4.8, 4.8, 86], l: [2, 5, 72] },
  { t: 45, p: [0.4, 3.9, 77], l: [5, 4.6, 62] },
  { t: 48, p: [4.3, 3, 68], l: [3.5, 6, 50] },
  { t: 51, p: [4.4, 2.3, 59], l: [0.5, 10, 24], id: "5", say: "Then the mountain opens." },
  { t: 54.5, p: [1.5, 1.9, 49], l: [0, 15, 4] },
  { t: 58, p: [0, 1.9, 34], l: [0, 17, -4] },
  { t: 67, p: [18, 2.6, 26], l: [0, 13, -4], id: "6", say: "The tower was never raised. It is what was left when the court was cut away around it." },
  { t: 74, p: [4.2, 1.8, 22.5], l: [0, 3.4, 4] },
  { t: 80, p: [0, 1.75, 13], l: [0, 2.6, -6], id: "7", say: "Inside it there is one room, one flame and one figure." },
  { t: 87, p: [0, 1.75, -1.2], l: [0, 2.05, -6] },
  { t: 94, p: [0.4, 1.8, -2.3], l: [0, 2.1, -6], id: "8", say: "Durga, standing over the buffalo demon." },
  { t: 97.5, p: [0.1, 1.75, 4.6], l: [0, 2.6, 18] },
  { t: 101, p: [0, 1.8, 12], l: [12, 3, 20], hour: "gold" },
  { t: 107, p: [17, 1.9, 15], l: [39.7, 3, 12.5] },
  { t: 112, p: [32.3, 1.9, 9.4], l: [44.6, 2.4, 18.7] },
  { t: 115.5, p: [41.1, 1.9, 13.9], l: [45.9, 2.2, 28.1] },
  { t: 118, p: [39.6, 1.9, 21.3], l: [50.8, 2, 31.6] },
  { t: 120, p: [44.6, 1.9, 27.3], l: [60.7, 1.7, 33], id: "9", say: "The Workshop. Here you can watch a block become a figure, one stage at a time." },
  { t: 128, p: [56.1, 1.9, 35.4], l: [61, 1.5, 32.7] },
  { t: 135, p: [51.4, 2.1, 32.4], l: [57.6, 1.7, 34] },
  { t: 139.5, p: [45.9, 1.9, 28.1], l: [39.9, 2.4, 14.6] },
  { t: 141, p: [41.4, 1.9, 25], l: [37.1, 2.6, 11] },
  { t: 142.5, p: [40.2, 1.9, 18.3], l: [36.1, 2.8, 7.7] },
  { t: 144.2, p: [41.9, 1.95, 14.5], l: [21.3, 2.8, 10.9] },
  { t: 145.5, p: [39.3, 1.95, 12.3], l: [10, 3, 13.3] },
  { t: 147.3, p: [30.4, 2, 8.9], l: [-6, 3, 18] },
  { t: 151.8, p: [2, 2, 20.5], l: [-30, 3, 14] },
  { t: 156.5, p: [-32.3, 1.95, 9.4], l: [-44.6, 2.4, 18.7] },
  { t: 157.8, p: [-37.7, 1.95, 11.7], l: [-43.7, 2.4, 20.2] },
  { t: 159, p: [-41.3, 1.9, 14.4], l: [-47.5, 2.2, 29.3], id: "10", say: "The Bazaar. Every piece in this room is the workshop’s own." },
  { t: 160.2, p: [-40.3, 1.9, 20.7], l: [-54.1, 2, 33.9] },
  { t: 161, p: [-41.4, 1.9, 25], l: [-54.1, 2, 33.9] },
  { t: 164, p: [-49.3, 1.95, 32], l: [-55.1, 1.9, 34.2] },
  { t: 167, p: [-45.9, 1.95, 28.1], l: [-39.9, 2.6, 14.6] },
  { t: 168.7, p: [-41.4, 1.9, 25], l: [-37.6, 3, 9.7] },
  { t: 170, p: [-40.6, 1.9, 18], l: [-36.1, 3.5, 7.7] },
  { t: 172.5, p: [-39.7, 2.1, 12.5], l: [-19.8, 6, -1.2] },
  { t: 176, p: [-30.1, 6, 6.9], l: [0, 8, -26] },
  { t: 181, p: [-17, 12.5, -25], l: [2, 8, -31] },
  { t: 187, p: [15, 10.5, -29], l: [44.6, 4, -26.7] },
  { t: 192, p: [31.9, 2.4, -17.2], l: [60, 3.6, -20.1], id: "11", say: "The nave is stone shaped like timber. Its ribs hold nothing up." },
  { t: 195, p: [42.8, 1.9, -20.9], l: [74, 4, -20.1] },
  { t: 200, p: [59, 1.9, -20.1], l: [102, 3.6, -20.1] },
  { t: 208.5, p: [92, 1.9, -20.1], l: [104, 3, -20.1], id: "12", say: "In the evening the sun comes in at the west window and reaches the far end of the room." },
  { t: 215.5, p: [78, 2.6, -20.1], l: [48, 9, -20.1] },
  { t: 223, p: [52, 2, -20.1], l: [30, 4, -18] },
  { t: 225, p: [42.9, 2, -20.5], l: [20, 5, -18] },
  { t: 228, p: [30.3, 2, -17.2], l: [0, 5, -34] },
  { t: 232, p: [14.7, 2.1, -29.5], l: [0, 4.5, -52], id: "13", say: "North, into the dark." },
  { t: 235.5, p: [0.6, 2, -37], l: [0, 4, -62] },
  { t: 245, p: [0.2, 1.85, -61.4], l: [0, 3, -84], hour: "day", id: "14", say: "Sixty-four pillars, left standing. The carving between them is from India." },
  { t: 249, p: [0.9, 1.9, -70.2], l: [0, 3.4, -84] },
  { t: 255, p: [0.4, 2, -74.8], l: [-1, 7, -84] },
  { t: 259, p: [2.6, 2.1, -79.4], l: [-2, 11, -85], id: "15", say: "Look at the beads and the openwork. Each hollow was cut out by hand or tool." },
  { t: 263, p: [3.2, 2, -84.4], l: [-3, 5, -96] },
  { t: 266.5, p: [0.4, 1.95, -91.2], l: [-1, 2.2, -108] },
  { t: 268.5, p: [0.9, 1.9, -95.2], l: [0, 2, -112] },
  { t: 273, p: [0, 1.9, -106], l: [0, 1.6, -136], hour: "night" },
  { t: 278, p: [0, 1.9, -119], l: [0, -4, -154], id: "16", say: "Beyond the hall, the ground steps down to water." },
  { t: 289, p: [13.6, 3.4, -152], l: [24, 1, -178] },
  { t: 298, p: [27.6, 1.9, -182.6], l: [40, 3, -188] },
  { t: 301, p: [33.6, 1.9, -187.8], l: [47, 3.6, -184], id: "17", say: "The Gallery of Reliefs. Sixteen works from this museum, carved again across two walls." },
  { t: 314, p: [47, 1.9, -169], l: [55, 3.7, -152] },
  { t: 331.5, p: [47.6, 1.9, -127], l: [49, 2.6, -112] },
  { t: 338, p: [51.2, 1.9, -113.2], l: [70, 5, -113], hour: "gold" },
  { t: 342, p: [58.6, 1.95, -113], l: [92, 8, -113], id: "18", say: "And at its end, a Buddha from Gandhara, grown to fifteen metres." },
  { t: 347, p: [68, 4.6, -111.6], l: [93, 10, -113] },
  { t: 355, p: [62, 44, -118], l: [30, 6, -150] },
  { t: 366, p: [3, 7, -129], l: [0, -9, -158], hour: "day" },
  { t: 379, p: [0, -9.5, -148], l: [0, -13.4, -162], id: "19", say: "Twenty-one places, and carving from many countries and centuries. Walk where you like." },
  { t: 389, p: [0, -11.3, -149.5], l: [0, 6, -182] }
];
var LINE_ID = /^[\w-]{1,40}$/;
var nameFor = (s) => {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0;
  return `x${h.toString(36)}`;
};
function named(stops) {
  const taken = /* @__PURE__ */ new Set(), out = stops.map((s) => {
    const { id, ...rest } = s;
    if (!id || !LINE_ID.test(id) || taken.has(id)) return rest;
    taken.add(id);
    return { ...rest, id };
  });
  const give = (s, id) => {
    let free = id;
    for (let n = 2; taken.has(free); n++) free = `${id}-${n}`;
    taken.add(free);
    s.id = free;
  };
  const bare = out.filter((s) => s.say && !s.id);
  if (!bare.length) return out;
  const made = FILM_STOPS.filter((s) => s.say), at2 = bare.map((s) => made.findIndex((m2) => m2.say === s.say && !taken.has(m2.id)));
  at2.forEach((m2, i) => {
    if (m2 >= 0 && !taken.has(made[m2].id)) give(bare[i], made[m2].id);
  });
  for (let i = 0; i < bare.length; i++) if (!bare[i].id) {
    let to = i;
    while (to < bare.length && !bare[to].id) to++;
    const from = i ? made.findIndex((m2) => m2.id === bare[i - 1].id) : -1, end = to < bare.length ? made.findIndex((m2) => m2.id === bare[to].id) : made.length, fits = (!i || from >= 0) && end - from - 1 === to - i;
    for (let k = i; k < to; k++) {
      const id = fits ? made[from + 1 + k - i].id : "";
      give(bare[k], id && !taken.has(id) ? id : nameFor(bare[k].say));
    }
  }
  return out;
}

// src/stone/world/beds.ts
var OF = new Map(SHARED.flatMap((b) => b.ids.map((id) => [id, b])));
var bedOf = (slot2) => OF.get(slot2) ?? null;

// src/stone/world/stand.ts
var RIM2 = 0.1;
function standOf(s, radius, foot) {
  const side = Math.max(s.r, Math.min(radius * 1.12, s.r * 1.9)) / 1.09, long = foot ? Math.abs(foot[0]) + foot[2] + RIM2 : 0;
  if (long <= side) return { along: side, across: side };
  return { along: long, across: Math.max(s.r / 1.09, Math.min(side, Math.abs(foot[1]) + foot[3] + RIM2 * 2)) };
}
var GAP = 0.7;
function wallBehind(s) {
  const room = MUSEUM.spaces.filter((q) => q.kind === "room" && !q.raised && q.out.holds(s.x, s.z)).sort((a2, b) => a2.h - b.h)[0], a = s.yaw * Math.PI / 180;
  if (!room) return Infinity;
  for (let d = 0; d < 4; d += 0.02) if (!room.out.holds(s.x - Math.sin(a) * d, s.z + Math.cos(a) * d)) return d;
  return Infinity;
}
function rounds(s, { along: along2, across }, wall = along2 > across + 0.01 ? wallBehind(s) : Infinity) {
  const r = across * 1.09 * 1.15, reach = along2 - across;
  if (reach <= 0.01) return [{ x: s.x, z: s.z, r }];
  const n = Math.ceil(reach / (across * 0.6)), th = Math.PI - s.yaw * Math.PI / 180, c = Math.cos(th), sn = Math.sin(th);
  const row = (z) => Array.from({ length: 2 * n + 1 }, (_, i) => {
    const x = (i - n) / n * reach;
    return { x: s.x + x * c + z * sn, z: s.z - x * sn + z * c, r };
  }), slit = wall - r;
  return slit > 0.02 && slit < GAP ? [...row(0), ...row(-slit)] : row(0);
}

// src/stone/content/dims.json
var dims_default = {
  "achilles-sarcophagus": { w: 3.17, h: 1.15, d: 1.086, triangles: 119998, bytes: 1458436, foot: [[1.372, -0.29], [1.343, -0.048], [-1.337, 0.247], [-1.338, 0.121], [-1.291, -0.411]] },
  "aihole-door": { w: 1.165, h: 3, d: 0.437, triangles: 119998, bytes: 3134952, foot: [[0.192, 0.072], [-0.127, 0.06], [-0.194, -0.073], [0.192, -0.073]] },
  "amaravati-drum-frieze": { w: 2.025, h: 0.53, d: 0.129, triangles: 119997, bytes: 2729420, foot: [[1.884, -0.116], [1.876, -0.09], [-1.771, 0.089], [-1.879, 0.07], [-1.911, -0.089], [-1.906, -0.121], [-1.89, -0.121]] },
  amaravati: { w: 1.417, h: 1.75, d: 0.281, triangles: 119990, bytes: 2327920, foot: [[0.405, -0.079], [0.405, 0.079], [-0.405, 0.079], [-0.405, -0.04], [-0.405, -0.079]] },
  "amazon-sarcophagus": { w: 1.825, h: 0.78, d: 0.849, triangles: 119999, bytes: 1763668, foot: [[1.169, -0.529], [1.129, 0.496], [0.67, 0.52], [-1.125, 0.517], [-1.131, -0.519], [-1.129, -0.524], [1.151, -0.534], [1.166, -0.534]] },
  "amenhotep-lion": { w: 2.875, h: 1.5, d: 2.018, triangles: 119999, bytes: 1874984, foot: [[0.958, -0.128], [0.847, 0.144], [-0.637, 0.673], [-0.833, 0.546], [-0.958, 0.305], [-0.778, -0.079], [0.553, -0.673], [0.799, -0.561]] },
  amenhotep: { w: 1.179, h: 2.748, d: 1.669, triangles: 119979, bytes: 1679968, foot: [[0.214, 0.281], [0.203, 0.299], [0.123, 0.303], [-0.196, 0.301], [-0.215, -0.294], [-0.207, -0.304], [0.186, -0.29]] },
  "amun-horemheb": { w: 0.876, h: 3.18, d: 1.607, triangles: 119961, bytes: 1757796, foot: [[0.132, -0.206], [0.088, 0.222], [-1e-3, 0.253], [-0.127, 0.21], [-0.138, 0.193], [-0.097, -0.253], [0.131, -0.223]] },
  "amun-ram": { w: 0.952, h: 1.7, d: 2.622, triangles: 119999, bytes: 1862480, foot: [[0.28, -0.615], [0.261, 0.059], [-0.25, -0.08], [-0.232, -0.763], [0.055, -0.77], [0.265, -0.765]] },
  ardhanarishvara: { w: 3.887, h: 3.4, d: 0.934, triangles: 119984, bytes: 3201188, foot: [[0.569, -0.137], [0.569, 0], [-0.071, 0.137], [-0.566, 0.041], [-0.568, -0.137]] },
  "bacchanalian-scene": { w: 0.898, h: 0.38, d: 0.123, triangles: 119993, bytes: 1847628, foot: [[1.164, -0.046], [1.159, 0.024], [-0.865, 0.159], [-1.114, 0.11], [-1.118, 0.094], [-1.094, -0.032], [-0.291, -0.121], [1.152, -0.069]] },
  balarama: { w: 0.713, h: 1.86, d: 0.374, triangles: 49999, bytes: 1254900, foot: [[0.146, -0.022], [0.143, 0.095], [0.073, 0.097], [-0.178, 0.094], [-0.18, 0.038], [-0.178, -0.095], [0.049, -0.1], [0.144, -0.097]] },
  "baphuon-relief": { w: 1.4, h: 2.3, d: 0.861, triangles: 119997, bytes: 2095140, foot: [[0.148, -0.012], [0.144, -4e-3], [-0.286, -0.035], [-0.287, -0.039], [-0.28, -0.06], [0.057, -0.062], [0.117, -0.046]] },
  "battle-axe": { w: 1.417, h: 0.5, d: 0.511, triangles: 119996, bytes: 1571992, foot: [[1.295, 0.102], [1.235, 0.236], [1.211, 0.239], [-0.089, 0.094], [-0.173, -0.038], [-0.048, -0.167], [0.119, -0.206], [1.254, -0.013]] },
  "bayon-relief": { w: 4.445, h: 0.95, d: 0.103, triangles: 119998, bytes: 2367544, foot: [[2.341, -0.036], [-1.378, 0.054], [-2.339, 0.043], [2.337, -0.037]] },
  bhairava: { w: 0.792, h: 0.75, d: 0.644, triangles: 119973, bytes: 2287600, foot: [[0.515, -0.141], [0.278, 0.42], [0.258, 0.42], [-0.505, 0.06], [-0.525, -0.02], [-0.462, -0.129], [0.079, -0.279], [0.469, -0.202]] },
  "bharhut-rail": { w: 1.45, h: 1.3, d: 0.59, triangles: 119998, bytes: 1994508, foot: [[0.538, 0.168], [-0.424, 0.215], [-0.517, 0.214], [-0.553, -0.066], [-0.544, -0.181], [0.5, -0.22], [0.508, -0.213]] },
  "birth-drum-slab": { w: 0.948, h: 1.219, d: 0.104, triangles: 119961, bytes: 1992188, foot: [[0.359, -0.011], [0.349, 0.03], [0.316, 0.032], [-0.373, -5e-3], [-0.379, -0.034], [-0.377, -0.043], [-0.367, -0.043], [0.359, -0.043]] },
  "birth-of-buddha": { w: 1.406, h: 0.95, d: 0.247, triangles: 119996, bytes: 2263512, foot: [[0.648, 0.041], [0.642, 0.05], [-0.351, 0.129], [-0.678, 0.069], [-0.675, -0.086], [-0.577, -0.13], [0.635, -0.094]] },
  "block-statue": { w: 0.724, h: 1.25, d: 0.952, triangles: 119986, bytes: 1363108, foot: [[0.28, 0.196], [0.231, 0.307], [0.031, 0.367], [-0.229, 0.32], [-0.274, -0.067], [-0.224, -0.316], [0.112, -0.377], [0.228, -0.357]] },
  "bodhisattva-marble": { w: 0.523, h: 1.9, d: 0.381, triangles: 12e4, bytes: 1499532, foot: [[0.135, -0.053], [0.077, 0.039], [-0.013, 0.083], [-0.108, 0.073], [-0.111, 0.064], [-0.075, 0.02], [0.131, -0.057], [0.134, -0.055]] },
  "buddha-earth": { w: 0.953, h: 1.6, d: 0.752, triangles: 119998, bytes: 1496896, foot: [[0.296, 0.156], [0.295, 0.194], [1e-3, 0.234], [-0.294, 0.196], [-0.296, 0.173], [-0.291, -0.231], [-0.223, -0.233], [0.293, -0.231]] },
  "buddha-footprints": { w: 0.91, h: 0.48, d: 1.089, triangles: 119999, bytes: 1266768, foot: [[0.943, -0.655], [0.848, 0.653], [-0.701, 1.066], [-0.758, 1.059], [-0.894, -0.553], [-0.753, -0.941], [-0.133, -1.112], [0.875, -0.958]] },
  "buddha-meditation": { w: 1.126, h: 1.6, d: 0.633, triangles: 119994, bytes: 1551896, foot: [[0.351, 0.135], [0.346, 0.178], [0.275, 0.195], [-0.347, 0.177], [-0.352, 0.138], [-0.257, -0.085], [-0.012, -0.198], [0.253, -0.09]] },
  "buddha-mihrab": { w: 1.19, h: 1.7, d: 0.481, triangles: 12e4, bytes: 1378284, foot: [[0.347, -0.093], [0.311, 0.035], [0.046, 0.12], [-0.266, 0.045], [-0.349, -0.08], [-0.345, -0.098], [0.232, -0.126]] },
  "bull-sundial": { w: 0.815, h: 1.1, d: 0.574, triangles: 12e4, bytes: 1509796, foot: [[0.129, 2e-3], [0.118, 0.19], [-0.161, 0.135], [-0.169, 0.04], [-0.148, -0.045], [0.085, -0.074], [0.112, -0.061]] },
  "cabeza-clava": { w: 1.129, h: 1.2, d: 1.393, triangles: 78308, bytes: 1542696, foot: [[0.301, -0.252], [0.15, 0.321], [-0.038, 0.396], [-0.222, 0.329], [-0.3, 0.148], [-0.199, -0.527], [-0.09, -0.541], [0.282, -0.306]] },
  "cambay-gravestone": { w: 0.887, h: 1.9, d: 0.291, triangles: 90988, bytes: 1517972, foot: [[0.229, -1e-3], [0.224, 0.064], [-0.197, 0.07], [-0.227, 0.066], [-0.23, -0.015], [-0.225, -0.072], [0.016, -0.073], [0.226, -0.043]] },
  "carved-ball": { w: 0.703, h: 0.7, d: 0.698, triangles: 19192, bytes: 602960, foot: [[0.237, -0.062], [0.129, 0.224], [0.098, 0.24], [-0.125, 0.176], [-0.197, 3e-3], [-0.135, -0.145], [0.075, -0.2], [0.211, -0.106]] },
  caryatid: { w: 0.785, h: 2.28, d: 0.755, triangles: 120904, bytes: 1948916, foot: [[0.172, -0.058], [0.076, 0.164], [0.071, 0.165], [-0.17, 0.06], [-0.171, 0.058], [-0.078, -0.162], [-0.073, -0.165], [0.172, -0.059]] },
  chalchiuhtlicue: { w: 0.678, h: 1.7, d: 0.712, triangles: 68346, bytes: 844928, foot: [[0.187, -0.188], [0.176, 0.175], [0.173, 0.176], [-0.198, 0.165], [-0.199, 0.164], [-0.188, -0.208], [-0.162, -0.209], [0.187, -0.196]] },
  "cham-king": { w: 0.889, h: 1.75, d: 0.832, triangles: 63369, bytes: 1124468, foot: [[0.253, 0.023], [0.24, 0.068], [-0.159, 0.237], [-0.239, 0.236], [-0.253, 0.208], [-0.248, -0.233], [0, -0.234], [0.251, -0.228]] },
  "cinerary-box": { w: 0.838, h: 0.8, d: 0.684, triangles: 119998, bytes: 1851008, foot: [[0.52, -0.297], [0.506, 0.419], [-0.519, 0.41], [-0.524, 0.355], [-0.492, -0.417], [0.189, -0.424], [0.51, -0.41]] },
  "coimbatore-memorial": { w: 1.516, h: 1.3, d: 0.316, triangles: 72417, bytes: 1051144, foot: [[0.583, 0.017], [0.555, 0.109], [0.518, 0.122], [-0.574, 0.061], [-0.583, 0.029], [-0.577, -0.02], [0.373, -0.093], [0.558, -0.07]] },
  "column-base": { w: 1.101, h: 1.5, d: 1.08, triangles: 73735, bytes: 1234124, foot: [[0.331, -0.08], [0.172, 0.289], [-0.096, 0.335], [-0.303, 0.184], [-0.346, -0.022], [-0.238, -0.267], [-0.021, -0.342], [0.244, -0.242]] },
  "corbridge-sol": { w: 1.382, h: 1.25, d: 0.146, triangles: 119983, bytes: 1879824, foot: [[0.228, 0.044], [-0.09, 0.059], [-0.354, 0.049], [-0.356, 0.041], [-0.305, -0.059], [-0.304, -0.059], [0.228, -0.059]] },
  "cosmic-buddha": { w: 0.839, h: 2, d: 0.419, triangles: 12e4, bytes: 1878364, foot: [[0.148, -0.012], [0.118, 0.091], [-0.11, 0.105], [-0.135, 0.095], [-0.16, -0.025], [-0.15, -0.058], [-0.015, -0.076], [0.128, -0.05]] },
  "cycladic-figure": { w: 0.356, h: 1.4, d: 0.203, triangles: 64e3, bytes: 753440, foot: [[0.115, 0.023], [0.112, 0.028], [0.058, 0.044], [-0.065, 0.02], [-0.066, 0.017], [-0.048, -0.014], [0.018, -0.036], [0.1, -6e-3]] },
  "dancing-ganesha": { w: 0.706, h: 1.7, d: 0.551, triangles: 12e4, bytes: 1719380, foot: [[0.208, 0.11], [0.203, 0.13], [0.168, 0.133], [-0.174, 0.089], [-0.191, -0.035], [-0.19, -0.072], [0.016, -0.154], [0.196, -0.07]] },
  "deva-head": { w: 0.744, h: 1.1, d: 0.743, triangles: 12e4, bytes: 1893172, foot: [[0.288, 1e-3], [0.084, 0.254], [0.047, 0.265], [-0.086, 0.205], [-0.214, -0.059], [-0.155, -0.22], [0.018, -0.286], [0.168, -0.248]] },
  "dionysos-base": { w: 1.003, h: 1.5, d: 0.837, triangles: 119996, bytes: 1656308, foot: [[0.334, -0.261], [0.317, 0.277], [0.304, 0.278], [-0.332, 0.265], [-0.334, 0.246], [-0.323, -0.275], [0.031, -0.278], [0.333, -0.276]] },
  dionysos: { w: 1.221, h: 1.6, d: 0.659, triangles: 74378, bytes: 832484, foot: [[-0.116, 0.076], [-0.128, 0.117], [-0.193, 0.16], [-0.257, 0.133], [-0.289, 0.037], [-0.288, 0.028], [-0.222, 0.014]] },
  durga: { w: 1.024, h: 1.75, d: 0.441, triangles: 12e4, bytes: 1607200, foot: [[0.292, 0.111], [0.287, 0.122], [0.26, 0.126], [-0.288, 0.118], [-0.29, 0.094], [-0.279, -0.123], [-0.264, -0.126], [0.277, -0.124]] },
  elephant: { w: 0.733, h: 1.1, d: 1.268, triangles: 119992, bytes: 1678776, foot: [[0.258, 0.03], [0.015, 0.435], [-0.013, 0.459], [-0.215, 0.293], [-0.255, 0.212], [-0.205, -0.289], [0.139, -0.54], [0.215, -0.518]] },
  "empty-throne": { w: 0.901, h: 1.35, d: 0.331, triangles: 12e4, bytes: 1806288, foot: [[0.324, -0.047], [0.315, 0.073], [0.248, 0.091], [-0.318, 0.063], [-0.328, -0.013], [-0.328, -0.014], [0.323, -0.11]] },
  "false-door": { w: 3.85, h: 3.4, d: 0.649, triangles: 119980, bytes: 1800320, foot: [[0.557, 0.06], [-0.211, 0.096], [-0.481, 0.052], [-0.566, -0.067], [0.553, -0.095]] },
  "fiery-pillar": { w: 0.737, h: 1.7, d: 0.257, triangles: 12e4, bytes: 1637584, foot: [[0.216, 0.068], [0.215, 0.071], [-0.062, 0.074], [-0.202, 0.042], [-0.207, -0.027], [-0.207, -0.029], [0.047, -0.071], [0.21, -0.028]] },
  "fish-palette": { w: 1.332, h: 0.9, d: 0.091, triangles: 5e4, bytes: 760856, foot: [[0.362, -0.026], [0.361, -8e-3], [0.219, 3e-3], [-0.25, -0.018], [-0.247, -0.033], [0.038, -0.047]] },
  "fish-vessel": { w: 1.215, h: 0.21, d: 0.561, triangles: 52092, bytes: 1029908, foot: [[2.635, -0.122], [2.604, 0.037], [2.514, 0.079], [1.988, -0.183], [1.909, -0.589], [2.236, -0.862], [2.358, -0.805]] },
  "funerary-lion": { w: 1.261, h: 1.2, d: 0.524, triangles: 119995, bytes: 1537052, foot: [[0.526, -0.166], [0.518, 0.164], [-0.49, 0.219], [-0.513, 0.209], [-0.524, -0.141], [-0.517, -0.161], [0.488, -0.216], [0.505, -0.21]] },
  "gandhara-buddha-head": { w: 0.46, h: 0.75, d: 0.608, triangles: 119997, bytes: 1842604, foot: [[0.195, 0.064], [0.122, 0.198], [-7e-3, 0.241], [-0.137, 0.186], [-0.188, 0.088], [0.121, 0.055]] },
  "gandhara-buddha": { w: 1.309, h: 1.9, d: 0.65, triangles: 119997, bytes: 2202384, foot: [[0.336, 0.092], [0.307, 0.157], [0.256, 0.164], [-0.326, 0.131], [-0.334, 0.106], [0.212, -0.018], [0.316, 0.028]] },
  "gandhara-head": { w: 0.647, h: 1.05, d: 0.638, triangles: 12e4, bytes: 1326352, foot: [[0.046, 0.081], [0.037, 0.092], [0.018, 0.099], [-0.135, 0], [-0.152, -0.074], [-0.146, -0.095], [-0.048, -0.055]] },
  "ganesha-arch": { w: 0.946, h: 1.5, d: 0.429, triangles: 12e4, bytes: 1602156, foot: [[0.311, 0.034], [0.295, 0.079], [0.02, 0.136], [-0.294, 0.081], [-0.311, 0.05], [-0.28, -0.142], [-0.037, -0.143], [0.282, -0.143]] },
  "ganesha-canopy": { w: 0.917, h: 1.6, d: 0.43, triangles: 12e4, bytes: 1552492, foot: [[0.285, -0.033], [0.255, 0.043], [-4e-3, 0.095], [-0.261, 0.044], [-0.283, -0.013], [-0.251, -0.127], [0.167, -0.135], [0.258, -0.125]] },
  "ganesha-lotus": { w: 0.956, h: 1.6, d: 0.654, triangles: 12e4, bytes: 1598572, foot: [[0.295, 0.021], [0.259, 0.138], [-0.043, 0.196], [-0.252, 0.16], [-0.295, 0.031], [-0.256, -0.094], [0.132, -0.181], [0.232, -0.155]] },
  "ganesha-reclining": { w: 1.559, h: 1.35, d: 0.677, triangles: 12e4, bytes: 1610380, foot: [[0.549, 6e-3], [0.501, 0.22], [-0.025, 0.226], [-0.451, 0.215], [-0.497, 0.164], [-0.462, -0.203], [-0.441, -0.208], [0.515, -0.196]] },
  "ganesha-red": { w: 0.946, h: 1.6, d: 0.579, triangles: 119998, bytes: 1592748, foot: [[0.296, -0.011], [0.242, 0.111], [8e-3, 0.162], [-0.246, 0.112], [-0.295, -0.014], [-0.264, -0.101], [0.023, -0.177], [0.258, -0.108]] },
  "ganesha-scribe": { w: 1.162, h: 1.45, d: 0.8, triangles: 12e4, bytes: 1569736, foot: [[0.308, -5e-3], [0.269, 0.123], [-0.014, 0.2], [-0.261, 0.164], [-0.321, -0.012], [-0.251, -0.145], [-0.016, -0.199], [0.232, -0.177]] },
  "great-departure": { w: 1.339, h: 1.199, d: 0.402, triangles: 119996, bytes: 1808512, foot: [[0.438, -0.091], [0.396, 0.144], [0.349, 0.147], [-0.399, 0.067], [-0.42, -0.038], [-0.415, -0.072], [-0.278, -0.134]] },
  "guardian-lion": { w: 0.505, h: 1.399, d: 0.933, triangles: 119974, bytes: 2381484, foot: [[0.175, -0.06], [0.144, 0.317], [0.093, 0.321], [-0.127, 0.293], [-0.18, -0.042], [-0.173, -0.288], [0.06, -0.3], [0.118, -0.255]] },
  gudea: { w: 0.744, h: 1.7, d: 0.517, triangles: 66586, bytes: 1520872, foot: [[0.19, -0.086], [0.174, 0.083], [-0.037, 0.149], [-0.138, 0.109], [-0.198, -0.044], [-0.169, -0.116], [0.041, -0.152], [0.188, -0.096]] },
  "hacha-head": { w: 0.852, h: 1.1, d: 0.223, triangles: 60984, bytes: 730020, foot: [[0.152, 0.029], [0.142, 0.09], [0.132, 0.093], [-0.273, 4e-3], [-0.285, -0.02], [-0.278, -0.05], [-0.242, -0.063]] },
  "hacha-skull": { w: 0.858, h: 1.1, d: 0.319, triangles: 12e4, bytes: 1885228, foot: [[0.297, -0.013], [0.283, 0.021], [-0.185, 0.096], [-0.247, 0.084], [-0.291, -4e-3], [0.212, -0.086], [0.273, -0.068]] },
  "halebidu-ganesha": { w: 0.973, h: 1.299, d: 0.387, triangles: 12e4, bytes: 3317232, foot: [[0.374, -0.149], [0.365, -0.042], [-0.072, 0.143], [-0.187, 0.11], [-0.357, -0.067], [-0.344, -0.149]] },
  "hampi-elephant": { w: 1.742, h: 1.05, d: 0.589, triangles: 119998, bytes: 1467940, foot: [[0.684, 0.053], [0.652, 0.103], [-0.257, 0.281], [-0.821, 0.125], [-0.828, 0.115], [-0.768, -0.165], [0.448, -0.227], [0.611, -0.183]] },
  "hand-axe": { w: 0.745, h: 1.3, d: 0.384, triangles: 119988, bytes: 2151940, foot: [[0.115, -0.058], [0.081, 0.097], [0.039, 0.104], [-0.097, 0.054], [-0.118, 0.011], [-0.104, -0.047], [-1e-3, -0.075]] },
  "harihara-guimet": { w: 0.661, h: 1.76, d: 0.31, triangles: 75e3, bytes: 1144484, foot: [[0.047, -0.026], [0.037, -9e-3], [-0.069, 5e-3], [-0.075, 2e-3], [-0.087, -0.011], [-0.078, -0.045], [0.029, -0.057], [0.046, -0.045]] },
  "harihara-phnom-da": { w: 0.79, h: 2.02, d: 0.566, triangles: 64992, bytes: 1360244, foot: [[0.187, 0.045], [0.165, 0.105], [-0.15, 0.11], [-0.155, 0.109], [-0.169, -0.08], [0.178, -0.086], [0.181, -0.085]] },
  "harihara-slab": { w: 0.993, h: 1.8, d: 0.342, triangles: 12e4, bytes: 1542824, foot: [[0.275, -0.069], [0.265, 0.012], [1e-3, 0.091], [-0.265, 0.028], [-0.274, -2e-3], [-0.27, -0.095], [0.267, -0.095]] },
  harihara: { w: 1.041, h: 2.1, d: 0.46, triangles: 119997, bytes: 2468936, foot: [[0.215, -0.042], [0.206, 0.021], [0.01, 0.092], [-0.206, 0.028], [-0.217, -0.042], [-0.213, -0.107], [-0.206, -0.11], [0.211, -0.109]] },
  "hathor-trial": { w: 0.575, h: 0.95, d: 0.598, triangles: 12e4, bytes: 1538232, foot: [[0.271, 0.082], [0.205, 0.215], [-0.108, 0.276], [-0.182, 0.253], [-0.283, -0.1], [-0.209, -0.245], [0.074, -0.289], [0.231, -0.202]] },
  herakles: { w: 1.01, h: 1.6, d: 1.157, triangles: 119998, bytes: 1818608, foot: [[0.316, -0.175], [0.157, 0.236], [0.153, 0.236], [-0.316, 0.053], [-0.317, 0.048], [-0.157, -0.357], [-0.153, -0.36]] },
  "high-cross": { w: 1.36, h: 4.199, d: 1.157, triangles: 119999, bytes: 1552156, foot: [[0.162, 0.038], [0.158, 0.096], [-0.137, 0.137], [-0.161, -0.011], [-0.146, -0.112], [0.084, -0.138], [0.14, -0.12]] },
  "hoysala-ganesha": { w: 0.942, h: 1.65, d: 0.486, triangles: 119998, bytes: 2093680, foot: [[0.282, -0.13], [0.208, 0.093], [0.039, 0.147], [-0.233, 0.064], [-0.278, -0.1], [-0.275, -0.147], [-0.256, -0.147], [0.282, -0.147]] },
  "huaxtec-figure": { w: 0.639, h: 1.5, d: 0.269, triangles: 12e4, bytes: 1726860, foot: [[0.113, -0.03], [0.105, 0.034], [-0.058, 0.055], [-0.138, 0.046], [-0.101, -0.084], [-0.054, -0.09], [0.108, -0.078]] },
  "java-ganesha": { w: 0.94, h: 1.6, d: 0.781, triangles: 63950, bytes: 1524564, foot: [[0.278, 0.054], [0.221, 0.193], [0.021, 0.236], [-0.256, 0.147], [-0.285, 0.066], [-0.204, -0.142], [-0.05, -0.194], [0.2, -0.135]] },
  jizo: { w: 1.347, h: 2, d: 1.33, triangles: 119999, bytes: 2297296, foot: [[0.334, 0.182], [0.325, 0.309], [-0.149, 0.332], [-0.311, 0.32], [-0.337, -0.263], [-0.327, -0.296], [0.27, -0.332], [0.306, -0.321]] },
  "kali-palangarai": { w: 1.035, h: 1.9, d: 0.687, triangles: 119988, bytes: 2884024, foot: [[0.18, -0.117], [0.159, 0.122], [-0.013, 0.133], [-0.113, 0.102], [-0.114, 0.071], [-0.114, -0.013], [0.162, -0.159], [0.167, -0.159]] },
  kandila: { w: 0.589, h: 0.8, d: 0.581, triangles: 74200, bytes: 1101676, foot: [[0.161, -0.016], [0.128, 0.094], [0.012, 0.143], [-0.089, 0.104], [-0.134, -6e-3], [-0.11, -0.08], [0.011, -0.162], [0.119, -0.119]] },
  "kapisa-buddha": { w: 0.793, h: 0.85, d: 0.327, triangles: 119999, bytes: 1824032, foot: [[0.354, 0.141], [-6e-3, 0.181], [-0.354, 0.098], [-0.361, 0.088], [-0.361, -0.193], [-0.275, -0.193], [0.354, -0.193]] },
  "kerala-nandi": { w: 1.765, h: 0.95, d: 1.097, triangles: 12e4, bytes: 3103080, foot: [[0.93, -0.433], [0.893, 0.572], [0.803, 0.578], [-0.653, 0.563], [-0.677, 0.166], [-0.642, -0.568], [-0.585, -0.577], [0.922, -0.545]] },
  khachkar: { w: 1.067, h: 2.4, d: 0.464, triangles: 119997, bytes: 1747832, foot: [[0.221, -0.087], [0.218, 0.09], [-3e-3, 0.095], [-0.219, 0.092], [-0.214, -0.097], [0.218, -0.093]] },
  khasarpana: { w: 0.623, h: 0.85, d: 0.401, triangles: 84995, bytes: 1513460, foot: [[0.355, 0.018], [0.353, 0.032], [0.173, 0.194], [-0.291, 0.163], [-0.343, -0.014], [-0.32, -0.179], [-0.253, -0.184], [0.335, -0.17]] },
  "khepri-scarab": { w: 1.147, h: 0.8, d: 1.436, triangles: 119998, bytes: 1763352, foot: [[0.717, 0.328], [0.707, 0.365], [-0.101, 0.899], [-0.717, -0.551], [-0.636, -0.872], [-0.302, -0.899], [0.543, -0.282]] },
  "khmer-buddha-head": { w: 0.699, h: 1.15, d: 0.701, triangles: 64e3, bytes: 1503288, foot: [[0.26, -0.044], [0.244, -0.012], [-3e-3, 0.139], [-0.244, -0.022], [-0.25, -0.03], [-0.246, -0.043], [0.01, -0.196], [0.255, -0.055]] },
  kouros: { w: 0.754, h: 1.5, d: 0.568, triangles: 85e3, bytes: 1182804, foot: [[0.15, -1e-3], [0.102, 0.134], [0.044, 0.142], [-0.03, 0.078], [-0.031, 0.058], [-0.02, -0.032], [0.041, -0.063], [0.139, -0.027]] },
  "krishna-govardhan": { w: 0.69, h: 2.03, d: 0.551, triangles: 12e4, bytes: 1808140, foot: [[0.093, 0.027], [0.092, 0.031], [-0.066, 0.049], [-0.078, 0.025], [-0.068, -0.109], [0.065, -0.115], [0.068, -0.113]] },
  "krishna-phnom-da": { w: 0.698, h: 1.88, d: 0.479, triangles: 85821, bytes: 1401936, foot: [[0.185, 0.082], [0.185, 0.094], [-0.043, 0.104], [-0.16, 0.048], [-0.176, -0.099], [-0.176, -0.115], [0.171, -0.127], [0.177, -0.126]] },
  krishna: { w: 0.925, h: 2, d: 0.45, triangles: 119998, bytes: 1626704, foot: [[0.217, -0.018], [0.198, 0.088], [0.072, 0.112], [-0.18, 0.09], [-0.199, 0.056], [-0.194, -0.101], [0.086, -0.112], [0.203, -0.108]] },
  lamassu: { w: 2.753, h: 3, d: 0.842, triangles: 119998, bytes: 2088360, foot: [[0.457, -0.052], [0.439, 0.139], [0.417, 0.14], [-0.437, 0.103], [-0.441, 0.031], [-0.441, 0.03], [0.183, -0.106]] },
  "maithuna-shiva": { w: 0.682, h: 1.2, d: 0.343, triangles: 119999, bytes: 1361360, foot: [[0.235, 0.032], [0.174, 0.102], [-0.058, 0.125], [-0.063, 0.121], [-0.084, -0.028], [-0.069, -0.128], [0.077, -0.139], [0.149, -0.137]] },
  "maitreya-563": { w: 0.661, h: 1.3, d: 0.396, triangles: 100686, bytes: 1596128, foot: [[0.194, -0.013], [0.193, 0.016], [-6e-3, 0.135], [-0.071, 0.107], [-0.139, 0.013], [-0.096, -0.077], [6e-3, -0.113], [0.167, -0.086]] },
  "maitreya-stele": { w: 0.759, h: 1.5, d: 0.21, triangles: 119996, bytes: 2234160, foot: [[0.238, -0.057], [0.234, 0.059], [-0.063, 0.066], [-0.235, 0.064], [-0.238, 0.049], [-0.233, -0.055], [0.058, -0.07]] },
  "malachite-vessel": { w: 0.963, h: 0.85, d: 0.639, triangles: 119990, bytes: 2334464, foot: [[0.419, -0.133], [0.272, 0.299], [0.161, 0.346], [-0.412, 0.164], [-0.471, 0.075], [-0.321, -0.293], [-0.071, -0.355], [0.381, -0.246]] },
  "male-figure": { w: 1.245, h: 2.1, d: 1.114, triangles: 68724, bytes: 756896, foot: [[0.255, 0.166], [0.209, 0.222], [-0.154, 0.265], [-0.22, 0.237], [-0.253, 0.126], [-0.207, -0.232], [0.172, -0.265], [0.229, -0.223]] },
  "marcus-aurelius": { w: 0.849, h: 1.05, d: 0.921, triangles: 119996, bytes: 1592408, foot: [[0.232, 0.062], [0.197, 0.164], [0, 0.284], [-0.152, 0.195], [-0.181, -0.021], [-0.142, -0.113], [0.051, -0.183], [0.167, -0.119]] },
  "mathura-jina": { w: 0.727, h: 0.8, d: 0.328, triangles: 119996, bytes: 1792360, foot: [[0.135, 0.013], [0.088, 0.11], [7e-3, 0.138], [-0.36, 0.029], [-0.369, 9e-3], [-0.36, -0.01], [-0.03, -0.204], [0.011, -0.198]] },
  metate: { w: 1.892, h: 1.1, d: 2.288, triangles: 119996, bytes: 1828872, foot: [[0.481, -0.561], [0.035, 0.758], [-0.011, 0.772], [-0.198, 0.77], [-0.512, -0.65], [0.421, -0.683], [0.44, -0.678]] },
  moai: { w: 1.512, h: 2.6, d: 1.173, triangles: 119999, bytes: 1244480, foot: [[0.29, 0.172], [-0.275, 0.223], [-0.289, 0.222], [-0.291, 0.216], [-0.262, -0.195], [0.267, -0.226], [0.269, -0.225]] },
  "monster-patera": { w: 0.738, h: 0.75, d: 0.097, triangles: 12e4, bytes: 1459272, foot: [[0.2, 0.018], [-0.055, 0.046], [-0.204, 0.027], [-0.206, 0.021], [-0.016, -0.019]] },
  "mother-goddess": { w: 0.593, h: 1.7, d: 0.322, triangles: 12e4, bytes: 1654816, foot: [[0.151, -0.012], [0.141, 9e-3], [0.026, 0.035], [-0.113, 0.019], [-0.085, -0.045], [0.091, -0.078], [0.11, -0.068]] },
  mourner: { w: 0.513, h: 1.45, d: 0.425, triangles: 84996, bytes: 1282912, foot: [[0.124, -5e-3], [0.116, 0.013], [-0.013, 0.104], [-0.115, 0.044], [-0.146, -0.051], [-0.13, -0.079], [0.048, -0.146], [0.104, -0.121]] },
  "mughal-irises": { w: 1.462, h: 2.6, d: 0.059, triangles: 64e3, bytes: 1083112, foot: [[0.279, -5e-3], [0.279, -4e-3], [-0.273, 9e-3], [-0.276, 9e-3], [-0.277, 4e-3], [-0.277, 2e-3], [0.159, -0.01]] },
  "musicians-capital": { w: 0.862, h: 1.15, d: 0.863, triangles: 12e4, bytes: 2265252, foot: [[0.298, 0.027], [0.231, 0.205], [4e-3, 0.31], [-0.198, 0.234], [-0.288, 0.024], [-0.197, -0.199], [-0.02, -0.278], [0.247, -0.156]] },
  "mycenaean-stele": { w: 1.278, h: 1.8, d: 0.287, triangles: 119996, bytes: 2360164, foot: [[0.346, 0.05], [0.273, 0.08], [-0.341, 0.055], [-0.342, 0.052], [-0.341, 0.045], [-0.307, 0.042]] },
  "mysore-nandi": { w: 0.728, h: 1.1, d: 1.619, triangles: 119986, bytes: 1858308, foot: [[0.331, 0.292], [0.251, 0.618], [-0.065, 0.711], [-0.218, 0.623], [-0.33, -0.139], [-0.255, -0.663], [-0.021, -0.732], [0.186, -0.675]] },
  nandi: { w: 1.511, h: 2.3, d: 3.23, triangles: 119998, bytes: 1851692, foot: [[0.311, 0.571], [0.297, 0.695], [0.209, 0.703], [-0.323, 0.648], [-0.328, 0.457], [-0.297, -0.691], [-0.26, -0.703], [0.046, -0.674]] },
  "noninji-bodhisattva": { w: 0.731, h: 2, d: 0.751, triangles: 119990, bytes: 1160724, foot: [[0.182, 0.13], [0.18, 0.135], [0.076, 0.184], [-0.148, 0.169], [-0.181, -0.137], [-0.178, -0.152], [0.137, -0.188], [0.144, -0.186]] },
  ntadi: { w: 0.614, h: 1.4, d: 0.394, triangles: 100142, bytes: 1418244, foot: [[0.107, -0.035], [0.099, 0.058], [0.019, 0.066], [-0.194, 6e-3], [-0.167, -0.099], [2e-3, -0.133], [0.066, -0.121]] },
  octavia: { w: 0.646, h: 1.15, d: 0.545, triangles: 8e4, bytes: 1374988, foot: [[0.034, -4e-3], [0.032, 3e-3], [0.023, 9e-3], [8e-3, 6e-3], [1e-3, -9e-3], [4e-3, -0.018], [0.02, -0.024], [0.026, -0.022]] },
  "olmec-head": { w: 2.414, h: 2.9, d: 2.068, triangles: 119995, bytes: 1896744, foot: [[0.409, -0.221], [0.269, 0.219], [-0.028, 0.352], [-0.256, 0.251], [-0.336, 0.162], [0.406, -0.223]] },
  "olmec-man": { w: 0.594, h: 1.6, d: 0.465, triangles: 12e4, bytes: 1579144, foot: [[0.125, -0.023], [0.125, -0.01], [0.041, 5e-3], [-0.111, -0.037], [-0.124, -0.064], [-0.116, -0.103], [-0.045, -0.133], [0.103, -0.097]] },
  "one-faced-linga": { w: 0.548, h: 1.7, d: 0.755, triangles: 85e3, bytes: 1492200, foot: [[0.161, -0.135], [0.154, 0.108], [0.02, 0.115], [-0.137, 0.108], [-0.139, 0.103], [-0.133, -0.157], [-0.032, -0.182], [0.157, -0.168]] },
  "opus-sectile": { w: 1.977, h: 2, d: 0.059, triangles: 119973, bytes: 1942984, foot: [[0.492, 0.013], [-0.025, 0.015], [-0.494, 0.011], [-0.493, 0.011], [-0.385, 5e-3]] },
  owl: { w: 0.641, h: 1.2, d: 0.503, triangles: 12e4, bytes: 1498116, foot: [[0.201, -0.014], [0.148, 0.123], [-0.053, 0.184], [-0.198, 0.092], [-0.225, 1e-3], [-0.149, -0.148], [-0.01, -0.193], [0.147, -0.125]] },
  "pala-buddha": { w: 1.072, h: 1.75, d: 0.56, triangles: 69324, bytes: 1545356, foot: [[0.279, -0.068], [0.217, 0.076], [-0.052, 0.121], [-0.215, 0.093], [-0.255, -0.03], [0.276, -0.092]] },
  "pala-vishnu": { w: 0.991, h: 1.9, d: 0.369, triangles: 1e5, bytes: 1409820, foot: [[0.249, -0.03], [0.206, 0.044], [0.036, 0.088], [-0.218, 0.02], [-0.261, -0.089], [0.248, -0.097]] },
  "palmyra-man": { w: 1.053, h: 1.45, d: 0.582, triangles: 64e3, bytes: 1333760, foot: [[0.24, -0.129], [0.129, 0.041], [0.102, 0.057], [-0.227, 0.016], [-0.289, -0.079], [-0.263, -0.178], [0.229, -0.192]] },
  "parthenon-cavalcade": { w: 4.323, h: 1.22, d: 0.273, triangles: 119996, bytes: 1953688, foot: [[1.73, 1e-3], [-1.332, 0.09], [-1.747, 0.073], [-1.761, 0.047], [-1.751, 0.033], [1.671, -0.026], [1.729, -0.018]] },
  peacock: { w: 0.529, h: 1.3, d: 0.898, triangles: 119998, bytes: 1566700, foot: [[0.203, 0.014], [0.1, 0.289], [-0.011, 0.326], [-0.13, 0.261], [-0.203, 0.029], [-0.09, -0.3], [-0.043, -0.344], [0.05, -0.344]] },
  "persepolis-courtiers": { w: 0.915, h: 1.69, d: 0.28, triangles: 12e4, bytes: 1370212, foot: [[0.262, -0.072], [0.258, 0.051], [0.109, 0.058], [-0.161, 0.049], [-0.164, -0.035], [-0.161, -0.083], [0.261, -0.083]] },
  "phnom-da-deity": { w: 0.598, h: 1.76, d: 0.403, triangles: 65e3, bytes: 1428016, foot: [[0.17, -0.104], [0.165, 0.079], [-0.121, 0.082], [-0.168, 0.08], [-0.168, 0.041], [-0.163, -0.108], [0.155, -0.114], [0.168, -0.113]] },
  "phrygian-dancers": { w: 0.944, h: 0.38, d: 0.139, triangles: 119998, bytes: 1848308, foot: [[1.157, -0.123], [1.149, -0.016], [-0.833, 0.18], [-1.202, 0.178], [-1.234, -0.055], [-1.2, -0.122], [-0.324, -0.168]] },
  "pictish-cross": { w: 1.752, h: 2, d: 1.062, triangles: 119993, bytes: 2822236, foot: [[0.439, 0.03], [0.391, 0.131], [-0.28, 0.266], [-0.366, 0.236], [-0.439, 0.054], [-0.31, -0.162], [0.084, -0.266], [0.368, -0.165]] },
  "portable-shrine": { w: 0.474, h: 1.05, d: 0.149, triangles: 12e4, bytes: 1522952, foot: [[0.226, 0.048], [0.22, 0.059], [-0.165, 0.07], [-0.215, 0.046], [-0.225, 6e-3], [-0.22, -0.02], [-0.027, -0.07], [0.212, -0.021]] },
  "procession-non-buddhists": { w: 1.122, h: 0.38, d: 0.13, triangles: 119995, bytes: 2139920, foot: [[1.169, 0.032], [1.123, 0.122], [0.426, 0.168], [-1.477, 0.153], [-1.414, -0.081], [-1.13, -0.128]] },
  "protective-spirit": { w: 1.351, h: 2.3, d: 0.046, triangles: 12e4, bytes: 1359888, foot: [[0.294, 0.01], [-0.294, 0.01], [-0.294, -0.01], [0.294, -0.01]] },
  "puddingstone-quern": { w: 1.746, h: 0.85, d: 1.608, triangles: 12e4, bytes: 2010640, foot: [[0.956, 0.349], [0.763, 0.647], [0.381, 0.868], [-0.686, 0.596], [-0.984, 0.037], [-0.657, -0.611], [0.204, -0.903], [0.722, -0.719]] },
  "radha-krishna": { w: 0.997, h: 1.9, d: 0.468, triangles: 119994, bytes: 1822512, foot: [[0.262, -0.033], [0.167, 0.062], [-9e-3, 0.121], [-0.112, 0.12], [-0.262, -0.033], [-0.247, -0.118], [-0.218, -0.119], [0.242, -0.115]] },
  rahu: { w: 0.953, h: 1.6, d: 0.511, triangles: 119998, bytes: 2276136, foot: [[0.248, -0.043], [0.24, 0.114], [-0.292, 0.05], [-0.293, 0.048], [-0.172, -0.155], [0.246, -0.155]] },
  rama: { w: 0.698, h: 1.89, d: 0.412, triangles: 5e4, bytes: 1263772, foot: [[0.154, -0.074], [0.149, 0.107], [-0.019, 0.109], [-0.171, 0.106], [-0.177, -0.034], [-0.175, -0.078], [0.125, -0.082], [0.152, -0.08]] },
  "ravana-kailasa": { w: 0.935, h: 1.75, d: 0.325, triangles: 16685, bytes: 1335160, foot: [[0.265, 0.041], [0.265, 0.05], [0.174, 0.092], [-0.197, 0.054], [-0.267, -0.03], [-0.261, -0.093], [-0.251, -0.093], [0.241, -0.088]] },
  "reserve-head": { w: 0.628, h: 1, d: 0.814, triangles: 85294, bytes: 1689724, foot: [[0.244, 0.012], [0.176, 0.168], [0.016, 0.24], [-0.163, 0.135], [-0.2, 1e-3], [-0.136, -0.16], [0.026, -0.192], [0.191, -0.124]] },
  "rune-stone": { w: 1.887, h: 2.2, d: 0.733, triangles: 19998, bytes: 1277272, foot: [[0.247, 0.052], [0.209, 0.121], [-0.073, 0.164], [-0.392, 0.122], [-0.397, 0.064], [-0.335, -0.061], [-9e-3, -0.167], [0.18, -0.136]] },
  "san-agustin-bird": { w: 1.345, h: 1.6, d: 0.404, triangles: 12e4, bytes: 1544128, foot: [[0.298, -0.059], [0.229, 0.068], [0.051, 0.113], [-0.35, 0.062], [-0.353, 0.016], [-0.324, -0.047], [0.221, -0.112], [0.288, -0.099]] },
  "sarnath-buddha": { w: 0.846, h: 1.8, d: 0.54, triangles: 119999, bytes: 1331200, foot: [[0.221, -0.105], [0.21, 0.037], [5e-3, 0.15], [-0.229, 0.049], [-0.234, 0.019], [-0.228, -0.134], [-0.21, -0.15], [0.208, -0.15]] },
  "sati-stone": { w: 0.631, h: 2.3, d: 0.196, triangles: 107655, bytes: 990964, foot: [[0.137, -3e-3], [0.135, 0.022], [-0.127, 0.043], [-0.134, 0.041], [-0.137, 5e-3], [-0.136, -0.014], [0.116, -0.029], [0.134, -0.027]] },
  "scythian-stela": { w: 0.568, h: 1.2, d: 0.246, triangles: 12e4, bytes: 1801504, foot: [[0.215, 0.037], [0.215, 0.04], [-0.076, 0.083], [-0.126, 0.076], [-0.126, 0.07], [-0.124, 0.051], [0.103, -0.028], [0.205, 0.014]] },
  sekhmet: { w: 0.569, h: 2.3, d: 0.703, triangles: 119998, bytes: 1993092, foot: [[0.105, -0.122], [0.081, 0.151], [0.07, 0.152], [-0.102, 0.138], [-0.118, 0.109], [-0.108, -0.137], [0.096, -0.153]] },
  sekijin: { w: 1.029, h: 1.9, d: 0.35, triangles: 119998, bytes: 2158396, foot: [[0.141, 0.066], [0.137, 0.08], [-0.101, 0.091], [-0.11, 0.086], [-0.145, -0.048], [-0.141, -0.079], [-0.101, -0.091], [0.129, -0.057]] },
  senenmut: { w: 0.679, h: 1.35, d: 0.811, triangles: 119982, bytes: 1613912, foot: [[0.246, -0.135], [0.21, 0.191], [-0.056, 0.286], [-0.199, 0.237], [-0.247, 0.14], [-0.184, -0.244], [0.012, -0.3], [0.215, -0.231]] },
  "seongdeok-guardian": { w: 1.43, h: 1.8, d: 2.07, triangles: 17379, bytes: 1435944, foot: [[0.397, 0.223], [0.343, 0.54], [0.031, 0.575], [-0.31, 0.545], [-0.397, -0.19], [-0.358, -0.424], [0.258, -0.575], [0.358, -0.57]] },
  "seongdeok-lion": { w: 1.161, h: 1.9, d: 1.808, triangles: 54737, bytes: 1052168, foot: [[0.284, 0.437], [0.273, 0.454], [-0.114, 0.476], [-0.278, 0.39], [-0.305, 0.127], [-0.276, -0.329], [-0.248, -0.34]] },
  "seongdeok-official": { w: 1.472, h: 2.9, d: 1.366, triangles: 20276, bytes: 981636, foot: [[0.254, -0.186], [0.252, 0.195], [0.169, 0.236], [-0.254, 0.231], [-0.24, -0.2], [-0.161, -0.236], [0.222, -0.226]] },
  "seongdeok-zodiac": { w: 0.762, h: 1.7, d: 0.826, triangles: 50655, bytes: 1247592, foot: [[0.205, 0.052], [0.1, 0.243], [-0.171, 0.099], [-0.196, 0.042], [-0.152, -0.048], [0.2, -0.012]] },
  "serpent-yoke": { w: 1.442, h: 0.42, d: 1.138, triangles: 12e4, bytes: 1330448, foot: [[1.359, -1.137], [1.304, 0.995], [0.215, 1.17], [-1.011, 0.973], [-1.513, -0.28], [-1.364, -0.77], [0.104, -1.18]] },
  "shang-jade": { w: 1.01, h: 0.64, d: 0.904, triangles: 6e4, bytes: 1020668, foot: [[0.362, 0.088], [-0.611, 0.576], [-0.632, 0.551], [-0.594, 0.497], [0.284, -0.109]] },
  "sharah-stele": { w: 1.088, h: 1.05, d: 0.345, triangles: 12e4, bytes: 1326592, foot: [[0.162, 0.083], [0.157, 0.105], [-0.021, 0.154], [-0.401, 0.105], [-0.414, 0.032], [-0.4, 1e-3], [0.098, -0.047], [0.141, -0.012]] },
  "shiva-shrine": { w: 0.743, h: 1.899, d: 0.737, triangles: 119992, bytes: 3130680, foot: [[0.188, 0.08], [0.166, 0.159], [-0.078, 0.188], [-0.159, 0.165], [-0.19, -0.084], [-0.165, -0.153], [0.081, -0.188], [0.158, -0.163]] },
  "shiva-tribhanga": { w: 0.783, h: 1.7, d: 0.382, triangles: 64e3, bytes: 1512672, foot: [[-0.015, 7e-3], [-0.074, 0.017], [-0.084, 0.014], [-0.074, -0.025], [-0.026, -0.054]] },
  shiva: { w: 1.105, h: 1.65, d: 0.454, triangles: 119998, bytes: 1655700, foot: [[0.333, -0.135], [0.331, 0.134], [0.283, 0.137], [-0.323, 0.135], [-0.333, -0.117], [-0.333, -0.135], [0.251, -0.138]] },
  "sinboksa-bodhisattva": { w: 0.951, h: 2, d: 0.987, triangles: 119981, bytes: 1997284, foot: [[0.148, -6e-3], [0.102, 0.092], [-7e-3, 0.137], [-0.125, 0.087], [-0.163, -0.021], [-0.115, -0.132], [0, -0.175], [0.122, -0.111]] },
  "sirens-capital": { w: 0.823, h: 1.1, d: 0.827, triangles: 12e4, bytes: 2323188, foot: [[0.277, 0.018], [0.235, 0.161], [-0.114, 0.251], [-0.183, 0.219], [-0.272, 0.022], [-0.194, -0.181], [0.023, -0.267], [0.203, -0.185]] },
  "skeletal-stela": { w: 1.241, h: 1.3, d: 0.524, triangles: 12e4, bytes: 1727204, foot: [[0.467, -0.097], [0.44, 0.167], [-0.042, 0.175], [-0.409, 0.144], [-0.411, 0.131], [-0.406, -0.145], [0.268, -0.178], [0.46, -0.146]] },
  stecak: { w: 1.092, h: 1.7, d: 0.638, triangles: 35841, bytes: 677456, foot: [[0.264, -0.071], [0.233, 0.154], [0.221, 0.159], [-0.306, 0.118], [-0.318, -0.016], [-0.3, -0.188], [0.26, -0.076]] },
  "stone-bowl": { w: 1.583, h: 0.75, d: 1.759, triangles: 119855, bytes: 1517396, foot: [[0.64, -0.059], [0.346, 0.553], [-0.293, 0.709], [-0.445, 0.627], [-0.657, 0.262], [-0.25, -0.519], [0.043, -0.718], [0.442, -0.573]] },
  "stone-inkwell": { w: 0.789, h: 0.5, d: 0.688, triangles: 12e4, bytes: 1467676, foot: [[0.503, 0.135], [0.463, 0.324], [0.201, 0.236], [0.324, -0.418], [0.394, -0.439]] },
  "stone-lantern": { w: 0.841, h: 2, d: 0.81, triangles: 12e4, bytes: 2092172, foot: [[0.203, -0.11], [0.19, 0.19], [0.152, 0.202], [-0.183, 0.185], [-0.188, 0.159], [-0.179, -0.189], [-0.021, -0.198], [0.193, -0.188]] },
  "sun-stone": { w: 2.114, h: 2, d: 0.298, triangles: 47763, bytes: 1010660, foot: [[0.275, 0.054], [-0.091, 0.062], [-0.394, 8e-3], [-0.36, -0.074], [0.196, -0.074]] },
  "taino-cemi": { w: 0.632, h: 0.9, d: 0.534, triangles: 12e4, bytes: 1574928, foot: [[0.134, -0.159], [0.075, -0.042], [0.012, -0.029], [-0.064, -0.042], [-0.115, -0.149], [-0.096, -0.183], [0.069, -0.224], [0.106, -0.204]] },
  "tang-stele": { w: 1.013, h: 1.2, d: 0.385, triangles: 64e3, bytes: 1416008, foot: [[0.411, 0.099], [0.409, 0.117], [-0.371, 0.159], [-0.387, 0.11], [-0.376, -0.144], [-0.019, -0.149], [0.346, -0.148]] },
  "temple-column": { w: 1.13, h: 3.6, d: 1.124, triangles: 119996, bytes: 2606288, foot: [[0.155, 0.026], [0.084, 0.138], [2e-3, 0.156], [-0.136, 0.081], [-0.157, -0.029], [-0.115, -0.096], [-0.024, -0.155], [0.138, -0.082]] },
  "temple-model": { w: 0.434, h: 1.3, d: 0.441, triangles: 85e3, bytes: 1674404, foot: [[0.166, 0.07], [0.139, 0.135], [-0.048, 0.166], [-0.081, 0.156], [-0.166, -0.024], [-0.142, -0.123], [0.029, -0.169], [0.134, -0.134]] },
  "temple-pillar": { w: 2.38, h: 4.4, d: 2.439, triangles: 110561, bytes: 2105960, foot: [[0.072, -0.023], [0.026, 0.183], [0.022, 0.183], [-0.103, 0.172], [-0.132, 0.015], [-0.121, -0.101], [-0.081, -0.108], [0.061, -0.091]] },
  "temple-wall": { w: 4.558, h: 4.6, d: 0.523, triangles: 12e4, bytes: 2966844, foot: [[0.496, 0.052], [0.496, 0.056], [-0.496, 0.056], [-0.496, -0.057], [0.496, -0.057]] },
  teocalli: { w: 1.192, h: 1.6, d: 1.317, triangles: 119982, bytes: 1504092, foot: [[0.369, -0.359], [0.364, 0.387], [0.317, 0.412], [-0.356, 0.353], [-0.373, 0.315], [-0.365, -0.393], [-0.316, -0.409], [0.357, -0.385]] },
  "thoth-baboon": { w: 0.639, h: 1, d: 0.646, triangles: 12e4, bytes: 1425456, foot: [[0.187, -0.24], [0.125, 0.086], [-0.188, 0.189], [-0.208, 0.177], [-0.234, 0.12], [-0.166, -0.271], [-0.157, -0.274], [0.184, -0.255]] },
  "toledo-mihrab": { w: 0.877, h: 2.5, d: 0.298, triangles: 119999, bytes: 1660584, foot: [[0.174, 0.032], [0.173, 0.043], [-0.173, 0.059], [-0.173, 0.046], [-0.173, 0.045], [0.173, 0.027]] },
  "travertine-jar": { w: 0.63, h: 1, d: 0.625, triangles: 119999, bytes: 1169912, foot: [[0.277, -0.033], [0.192, 0.203], [-0.039, 0.29], [-0.202, 0.213], [-0.297, -4e-3], [-0.186, -0.218], [-0.038, -0.275], [0.185, -0.214]] },
  triad: { w: 0.98, h: 1.5, d: 0.958, triangles: 119998, bytes: 1724576, foot: [[0.284, -0.062], [0.227, 0.244], [0.112, 0.274], [-0.241, 0.231], [-0.267, -0.138], [-0.237, -0.22], [-0.102, -0.241], [0.258, -0.209]] },
  "tribute-bearer": { w: 0.734, h: 1.8, d: 0.58, triangles: 119998, bytes: 1743192, foot: [[0.199, 0.018], [0.174, 0.149], [0.148, 0.156], [-0.194, 0.08], [-0.203, 0.07], [-0.138, -0.094], [-0.061, -0.119], [0.184, -0.033]] },
  "two-buddhas-stele": { w: 0.949, h: 1.75, d: 0.504, triangles: 120028, bytes: 1600656, foot: [[0.211, -0.029], [0.083, 0.107], [4e-3, 0.138], [-0.105, 0.087], [-0.214, -0.061], [-0.194, -0.102], [-0.028, -0.118], [0.186, -0.097]] },
  "ulua-vase": { w: 0.985, h: 0.85, d: 0.602, triangles: 119999, bytes: 1263764, foot: [[0.315, -3e-3], [0.23, 0.223], [-2e-3, 0.317], [-0.234, 0.233], [-0.341, 8e-3], [-0.256, -0.243], [-0.01, -0.33], [0.221, -0.237]] },
  "uma-maheshvara": { w: 0.967, h: 1.75, d: 0.436, triangles: 99999, bytes: 2049776, foot: [[0.267, -0.075], [0.173, 0.083], [0.052, 0.114], [-0.154, 0.082], [-0.275, -0.049], [-0.271, -0.102], [0.24, -0.116], [0.258, -0.113]] },
  "unfinished-sarcophagus": { w: 2.022, h: 0.8, d: 1.495, triangles: 119997, bytes: 1259600, foot: [[1.262, -0.56], [1.21, 0.813], [1.003, 0.935], [-1.213, 0.872], [-1.261, 0.715], [-1.211, -0.87], [-1.089, -0.907], [1.149, -0.842]] },
  vajravarahi: { w: 0.479, h: 0.85, d: 0.262, triangles: 75002, bytes: 1260444, foot: [[0.264, -0.082], [0.253, 0.056], [-0.045, 0.094], [-0.261, 0.043], [-0.272, -0.104], [-0.264, -0.145], [-0.256, -0.148]] },
  "vishnu-eight-arms": { w: 1.451, h: 2.89, d: 0.666, triangles: 74999, bytes: 1534e3, foot: [[0.147, 0.103], [0.145, 0.107], [4e-3, 0.115], [-0.18, 0.042], [-0.182, 0.036], [-0.18, -0.034], [-0.078, -0.04], [0.141, -0.037]] },
  "wahibre-stela": { w: 0.948, h: 1.35, d: 0.247, triangles: 119998, bytes: 1644392, foot: [[0.351, -6e-3], [0.323, 0.052], [-0.316, 0.091], [-0.334, 0.087], [-0.351, -7e-3], [-0.336, -0.059], [0.01, -0.086], [0.347, -0.032]] },
  "wei-stele": { w: 0.787, h: 1.4, d: 0.29, triangles: 32363, bytes: 1192332, foot: [[0.241, -0.012], [1e-3, 0.103], [-0.254, -0.014], [-0.256, -0.034], [-0.254, -0.044], [5e-3, -0.088], [0.237, -0.047]] },
  "winged-atlas": { w: 0.823, h: 0.95, d: 0.471, triangles: 100066, bytes: 1342876, foot: [[0.433, 0.024], [0.405, 0.211], [0.258, 0.248], [-0.384, 0.213], [-0.403, -0.021], [-0.384, -0.133], [-0.202, -0.174], [0.382, -0.143]] },
  "xiangtangshan-buddha": { w: 0.71, h: 0.85, d: 0.5, triangles: 119998, bytes: 2333740, foot: [[0.185, -0.028], [0.035, 0.171], [-0.01, 0.171], [-0.159, 0.059], [-0.181, -0.034], [0.173, -0.034]] },
  "yaxchilan-lintel": { w: 1.224, h: 1.7, d: 0.112, triangles: 119999, bytes: 2010172, foot: [[0.357, 1e-3], [0.351, 0.014], [0.049, 0.031], [-0.33, 8e-3], [-0.331, 7e-3], [-0.317, -5e-3]] },
  yogini: { w: 1.141, h: 1.75, d: 0.612, triangles: 12e4, bytes: 1875660, foot: [[0.305, -0.117], [0.263, 0.019], [0.044, 0.081], [-0.263, 0.018], [-0.317, -0.105], [-0.316, -0.153], [-0.313, -0.154], [0.304, -0.135]] },
  "zodiac-aquarius": { w: 0.933, h: 1.35, d: 0.228, triangles: 57713, bytes: 883964, foot: [[0.346, 0.063], [0.342, 0.068], [0.326, 0.069], [-0.326, 0.037], [-0.334, -0.056], [-0.334, -0.085], [-0.33, -0.085], [0.346, -0.085]] },
  "zodiac-cancer": { w: 0.973, h: 1.35, d: 0.182, triangles: 12e4, bytes: 1398652, foot: [[0.356, 0.051], [0.352, 0.063], [0.343, 0.064], [-0.335, 0.012], [-0.354, -0.022], [-0.354, -0.067], [0.356, -0.067]] }
};

// src/stone/content/fit.ts
var BUNDLED = dims_default;
var dimsOf = (p) => p.model.startsWith("/pieces/") ? BUNDLED[p.model.slice(8).replace(/\.glb$/, "")] ?? null : p.dims ?? null;
function footprint(p, s) {
  const d = dimsOf(p);
  if (!d) return null;
  const k = p.height / d.h, a = (s.yaw + (p.turn ?? 0)) * Math.PI / 180, c = Math.abs(Math.cos(a)), n = Math.abs(Math.sin(a)), w = d.w * k / 2, z = d.d * k / 2;
  return { ex: c * w + n * z, ez: n * w + c * z, r: Math.min(3, Math.max(w, z)), w, d: z, a };
}
function footOf(p) {
  const l = dimsOf(p)?.foot;
  if (!l?.length || p.model.endsWith(".glb")) return null;
  const a = (p.turn ?? 0) * Math.PI / 180, c = Math.cos(a) * p.height, n = Math.sin(a) * p.height, X = l.map(([x, z]) => x * c - z * n), Z = l.map(([x, z]) => x * n + z * c), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z);
  return [(x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2];
}
var standUnder = (p, s) => standOf(s, footprint(p, s)?.r ?? s.r, footOf(p));
var obstacles = (p, s) => (bedOf(s.id)?.rounds ?? rounds(s, standUnder(p, s))).map((o) => ({
  ...o,
  /** from its foot to its top: another floor may lie over it */
  y0: s.y - 1.2,
  y1: s.y + p.height
}));
var ROOMS = LAYOUT.rooms.map((room) => ({ ...room, out: outline(room.shape) }));
var roomOf = (s) => ROOMS.find((r) => r.zone === s.zone && r.out.holds(s.x, s.z)) ?? ROOMS.find((r) => r.zone === s.zone);
function ceilingAt(s) {
  const r = roomOf(s);
  return (typeof r.y === "number" ? r.y : 0) + (r.clear?.(s.x, s.z) ?? r.h ?? Infinity);
}
function wallRoom(s, f) {
  const { out } = roomOf(s);
  if (Math.abs(Math.sin(2 * f.a)) < 0.01) return roomLeft(out, s.x, s.z, f.ex, f.ez);
  const c = Math.cos(f.a), n = Math.sin(f.a);
  let left = Infinity;
  for (let i = -4; i <= 4; i++) for (const k of [-1, 1]) for (const [u, v] of [[i / 4 * f.w, k * f.d], [k * f.w, i / 4 * f.d]]) left = Math.min(left, out.depth(s.x + c * u - n * v, s.z + n * u + c * v));
  return left;
}
var boxGap = (a, f, x, z, hx, hz) => Math.max(Math.abs(a.x - x) - f.ex - hx, Math.abs(a.z - z) - f.ez - hz);
var m = (v) => `${v.toFixed(2)} m`;
function checkFit(p, others) {
  const out = [], add = (level, field, message) => out.push({ level, on: p.id, field, message }), s = SLOT_BY_ID[p.slot];
  if (!s) {
    add("block", "slot", p.slot ? `“${p.slot}” is not a place in this building.` : "Choose where it stands.");
    return out;
  }
  for (const o of others) if (o.id !== p.id && o.slot === p.slot) add("block", "slot", `“${o.title}” already stands here.`);
  const top = ceilingAt(s) - s.y - p.height;
  if (top < 0.05) add("block", "height", `Too tall here: the stone overhead leaves ${m(Math.max(0, ceilingAt(s) - s.y - 0.05))}.`);
  else if (top < 0.35) add("warn", "height", `Only ${m(top)} left above it.`);
  const f = footprint(p, s);
  if (!f) {
    add("block", "model", "The size of this model is unknown. Upload it again.");
    return out;
  }
  const wall = wallRoom(s, f);
  if (wall < -0.12) add("block", "height", `It goes ${m(-wall)} into the wall. Make it smaller, turn it, or choose another place.`);
  const foot = footOf(p), st = standUnder(p, s), over2 = foot ? Math.max(Math.abs(foot[0]) + foot[2] - st.along, Math.abs(foot[1]) + foot[3] - st.across) : f.r > s.r * 1.9 ? f.r - st.along : 0;
  if (over2 > 0.02) add("warn", "height", `Wider than its stand can be, so its edges hang ${m(over2)} in the air.`);
  const cols = s.zone === "hall" ? PILLARS.map(([x, z]) => [x, z, 0.82]) : s.zone === "nave" ? NAVE_COLS.filter(([x, z]) => Math.hypot(x - STUPA.x, z - STUPA.z) > 3).map(([x, z]) => [x, z, 0.6]) : [];
  if (cols.some(([x, z, h]) => boxGap(s, f, x, z, h, h) < -0.05)) add("block", "height", "It runs into a pillar. Make it smaller, turn it, or choose another place.");
  for (const o of others) {
    const t = SLOT_BY_ID[o.slot], g = t && o.id !== p.id && o.slot !== p.slot && t.zone === s.zone ? footprint(o, t) : null;
    if (g && boxGap(s, f, t.x, t.z, g.ex, g.ez) < 0.05) add("block", "height", `It touches “${o.title}”.`);
  }
  return out;
}
function unreachable(pieces, also = []) {
  const near = walkFrom([...also, ...pieces.flatMap((p) => SLOT_BY_ID[p.slot] ? obstacles(p, SLOT_BY_ID[p.slot]) : [])]);
  empty ??= walkFrom([]);
  const shut = (x, z, y) => empty(x, z, 1, y) && !near(x, z, 1, y);
  return {
    rooms: ZONES.filter((z) => shut(z.arrive[0], z.arrive[1], z.floor) || z.id === "rim" && shut(...RIM.door, 0)).map((z) => z.name),
    pieces: pieces.filter((p) => {
      const s = SLOT_BY_ID[p.slot];
      return s && !obstacles(p, s).some((o) => near(o.x, o.z, o.r + 3, groundY(s.x, s.z, s.y)));
    }).map((p) => p.id)
  };
}
var empty;
var walkFrom = (obs) => {
  const { arrive: [x, z], floor } = ZONES[0];
  return flood(MUSEUM, [{ x, y: groundY(x, z, floor), z }], 0.5, obs).near;
};

// src/stone/content/types.ts
var LICENSES = ["CC0", "CC BY 4.0", "Workshop"];

// src/stone/content/check.ts
var FieldError = class extends Error {
  constructor(field, message) {
    super(message);
    this.field = field;
  }
  field;
};
var no = (field, message) => {
  throw new FieldError(field, message);
};
var isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var finite = (v) => typeof v === "number" && Number.isFinite(v);
var HOURS = ["day", "gold", "night"];
var OPENINGS2 = [...HOURS, "local"];
var isOpening = (v) => OPENINGS2.includes(v);
var TEXT_MAX = { title: 120, place: 120, date: 120, material: 120, text: 1200, credit: 240, source: 500, releaseNote: 600 };
var RANGE = { height: [0.1, 8], real: [5e-3, 40], turn: [-180, 180], warmth: [1800, 9e3], light: [0, 3], polish: [0, 1], mount: [0.02, 1] };
var MODEL_RE = /^(\/pieces\/[a-z0-9][a-z0-9-]*|(\/media\/|https:\/\/)[^\s?#]+\.glb)$/i;
var isBundledModel = (m2) => m2.startsWith("/pieces/");
var heldModels = new Set(PIECES.filter((p) => p.held).map((p) => p.model));
function readDims(v) {
  if (!isObj(v)) return void 0;
  const { w, h, d, triangles, bytes } = v;
  return [w, h, d, triangles, bytes].every((x) => finite(x) && x > 0) ? { w, h, d, triangles, bytes } : void 0;
}
function normalizePiece(v) {
  if (!isObj(v)) return no("", "A piece must be an object.");
  if (typeof v.id !== "string" || !/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(v.id)) return no("id", "The id may use letters, digits, “-” and “_”.");
  const s = (k) => {
    const x = v[k] ?? "";
    if (typeof x !== "string") return no(k, "This must be text.");
    const t = x.trim();
    return t.length > TEXT_MAX[k] ? no(k, `Too long: at most ${TEXT_MAX[k]} characters.`) : t;
  };
  const n = (k) => {
    const x = v[k];
    if (x === void 0 || x === null || x === "") return void 0;
    const [a, b] = RANGE[k];
    return finite(x) && x >= a && x <= b ? x : no(k, `This must be between ${a} and ${b}.`);
  };
  const flag = (k, d) => v[k] === void 0 ? d : typeof v[k] === "boolean" ? v[k] : no(k, "This must be on or off.");
  const title = s("title") || no("title", "Give it a title.");
  const model = typeof v.model === "string" ? v.model.trim() : "";
  if (model && (!MODEL_RE.test(model) || model.includes(".."))) no("model", "Choose a model from the media library.");
  if (v.license !== void 0 && v.license !== "" && !LICENSES.includes(v.license)) no("license", `The licence must be one of ${LICENSES.join(", ")}.`);
  const source = s("source");
  if (source && !/^https:\/\/[^\s]+$/i.test(source)) no("source", "The source must be an https address.");
  if (v.tint !== void 0 && v.tint !== "" && !/^#[0-9a-f]{6}$/i.test(String(v.tint))) no("tint", "The tint must be a colour like #8a8378.");
  const slot2 = v.slot === void 0 || v.slot === null ? "" : typeof v.slot === "string" ? v.slot : no("slot", "Choose where it stands.");
  if (slot2 && !SLOT_BY_ID[slot2]) no("slot", `“${slot2}” is not a place in this building.`);
  const p = {
    id: v.id,
    kind: "stone-piece",
    title,
    place: s("place"),
    date: s("date"),
    material: s("material"),
    text: s("text"),
    slot: slot2,
    model,
    height: n("height") ?? no("height", "Set the height it is shown at."),
    credit: s("credit"),
    confirmed: flag("confirmed", false),
    visible: flag("visible", true)
  };
  for (const k of ["real", "turn", "warmth", "light", "polish", "mount"]) {
    const x = n(k);
    if (x !== void 0) p[k] = x;
  }
  if (v.license) p.license = v.license;
  if (source) p.source = source;
  if (v.tint) p.tint = String(v.tint).toLowerCase();
  if (flag("grey", false)) p.grey = true;
  if (flag("held", false)) p.held = true;
  const note = s("releaseNote"), dims = isBundledModel(model) ? void 0 : readDims(v.dims);
  if (note) p.releaseNote = note;
  if (dims) p.dims = dims;
  return p;
}
function holdReason(p) {
  if (!p.material) return { field: "material", message: "Say what it is made of before lifting the hold." };
  if (!p.confirmed) return { field: "confirmed", message: "Mark the details as confirmed before lifting the hold." };
  if ((p.releaseNote ?? "").length < 10) return { field: "releaseNote", message: "Write who confirmed the material, and how, before lifting the hold." };
  return null;
}
function guardPiece(prev, next, restoring) {
  const p = normalizePiece({ ...next, kind: "stone-piece" });
  if (p.held) return p;
  if (heldModels.has(p.model) && prev?.model !== p.model) return { ...p, held: true };
  if (prev?.held !== true) return p;
  if (restoring) return { ...p, held: true };
  const why = holdReason(p);
  if (why) no(why.field, why.message);
  return p;
}
var NOT_STONE = /\b(ivory|tusk|bone|horn|antler|tortoise ?shell|coral)\b/i;
var block2 = (on, field, message) => ({ level: "block", on, field, message });
var warn = (on, field, message) => ({ level: "warn", on, field, message });
function checkRecord(p) {
  const out = [];
  if (!p.model) out.push(block2(p.id, "model", "It has no 3D model."));
  if (!p.license) out.push(block2(p.id, "license", "Choose its licence."));
  if (!p.credit) out.push(block2(p.id, "credit", "Credit whoever made or scanned it."));
  if (p.license === "CC BY 4.0" && !p.source) out.push(block2(p.id, "source", "CC BY needs a link to the original."));
  if (p.license === "CC0" && !p.source) out.push(warn(p.id, "source", "Add a link to the original, so others can find it."));
  if (NOT_STONE.test(p.material)) out.push(block2(p.id, "material", `“${p.material}” is not stone, so it cannot be shown here.`));
  if (heldModels.has(p.model)) {
    const why = holdReason(p);
    if (why) out.push(block2(p.id, why.field, why.message));
  }
  if (p.license === "Workshop" && (p.place || p.date || p.material) && !p.confirmed) out.push(warn(p.id, "confirmed", "The label states facts nobody has confirmed yet."));
  if (!p.text) out.push(warn(p.id, "text", "It has no story."));
  if (p.dims && p.dims.bytes > 6e7) out.push(block2(p.id, "model", `The model is ${Math.round(p.dims.bytes / 1e6)} MB. Visitors need it under 60 MB.`));
  else if (p.dims && p.dims.bytes > 2e7) out.push(warn(p.id, "model", `The model is ${Math.round(p.dims.bytes / 1e6)} MB, which is slow on a phone.`));
  return out;
}
var isShown = (p) => p.visible && !p.held;
function checkContent(c, opts = {}) {
  const shown = c.pieces.filter(isShown), out = shown.flatMap((p) => [...checkRecord(p), ...checkFit(p, shown)]);
  if (!shown.length) out.push(block2("collection", "pieces", "Nothing would be on show."));
  try {
    normalizeFilm(c.film);
  } catch (e) {
    out.push(block2("film", e instanceof FieldError ? e.field : "", e.message));
  }
  if (opts.routes !== false) {
    const u = unreachable(shown);
    for (const r of u.rooms) out.push(block2("route", "slot", `Visitors could no longer walk to ${r}.`));
    for (const id of u.pieces) out.push(block2(id, "slot", "Visitors could not get close to it."));
  }
  return out;
}
var FILM_MAX = 80;
var EYE_MIN = 0.4;
function normalizeFilm(v) {
  if (!Array.isArray(v)) return no("film", "A film is a list of stops.");
  if (v.length < 2 || v.length > FILM_MAX) return no("film", `A film has between 2 and ${FILM_MAX} stops.`);
  let last = -1;
  return named(v.map((s, i) => {
    const at2 = `film[${i}]`, name = `Stop ${i + 1}`;
    if (!isObj(s)) return no(at2, `${name} cannot be read.`);
    const vec = (k) => {
      const a = s[k];
      if (!Array.isArray(a) || a.length !== 3 || !a.every((x) => finite(x) && Math.abs(x) <= 400)) return no(`${at2}.${k}`, `${name}: the ${k === "p" ? "camera" : "view"} position must be three numbers within 400 m.`);
      return a;
    };
    const t = finite(s.t) ? s.t : no(`${at2}.t`, `${name} needs a time.`);
    if (i === 0 && t !== 0) no(`${at2}.t`, "The first stop is at 0 seconds.");
    if (i > 0 && t - last < 0.5) no(`${at2}.t`, `${name} must come at least half a second after the one before.`);
    if (t > 1800) no(`${at2}.t`, "A film lasts at most 30 minutes.");
    last = t;
    const p = vec("p"), l = vec("l");
    if (Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]) < 0.1) no(`${at2}.l`, `${name} must look at something other than itself.`);
    if (p[1] < 14 && p[1] < groundY(p[0], p[2], p[1] - NEAR2) + EYE_MIN) no(`${at2}.p`, `${name} is under the floor.`);
    const out = { t, p, l };
    if (s.say !== void 0 && s.say !== "") out.say = typeof s.say === "string" && s.say.trim().length <= 240 ? s.say.trim() : no(`${at2}.say`, `${name}: the line may have at most 240 characters.`);
    if (s.hour !== void 0 && s.hour !== "") out.hour = HOURS.includes(s.hour) ? s.hour : no(`${at2}.hour`, `${name}: the hour is day, gold or night.`);
    if (!out.say) delete out.say;
    if (out.say && typeof s.id === "string") out.id = s.id;
    return out;
  }));
}

// src/stone/content/seed.ts
var bundledPieces = () => PIECES.map((p) => ({ ...p, kind: "stone-piece", visible: true })).filter((p) => dimsOf(p));

// src/stone/i18n/languages.ts
var LANGUAGES = [
  { id: "en", name: "English", native: "English", tag: "en-IN", script: "Latn", digits: "latn", dir: "ltr", draft: false, shown: true },
  { id: "as", name: "Assamese", native: "অসমীয়া", tag: "as-IN", script: "Beng", digits: "beng", dir: "ltr", draft: true, shown: true },
  { id: "bn", name: "Bengali", native: "বাংলা", tag: "bn-IN", script: "Beng", digits: "beng", dir: "ltr", draft: true, shown: true },
  { id: "brx", name: "Bodo", native: "बर’", tag: "brx-IN", script: "Deva", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "doi", name: "Dogri", native: "डोगरी", tag: "doi-IN", script: "Deva", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "gu", name: "Gujarati", native: "ગુજરાતી", tag: "gu-IN", script: "Gujr", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "hi", name: "Hindi", native: "हिन्दी", tag: "hi-IN", script: "Deva", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "kn", name: "Kannada", native: "ಕನ್ನಡ", tag: "kn-IN", script: "Knda", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "ks", name: "Kashmiri", native: "کٲشُر", tag: "ks-Arab-IN", script: "Arab", digits: "latn", dir: "rtl", draft: true, shown: true },
  { id: "kok", name: "Konkani", native: "कोंकणी", tag: "kok-IN", script: "Deva", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "mai", name: "Maithili", native: "मैथिली", tag: "mai-IN", script: "Deva", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "ml", name: "Malayalam", native: "മലയാളം", tag: "ml-IN", script: "Mlym", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "mni", name: "Manipuri", native: "ꯃꯤꯇꯩꯂꯣꯟ", tag: "mni-Mtei-IN", script: "Mtei", digits: "mtei", dir: "ltr", draft: true, shown: true },
  { id: "mr", name: "Marathi", native: "मराठी", tag: "mr-IN", script: "Deva", digits: "deva", dir: "ltr", draft: true, shown: true },
  { id: "ne", name: "Nepali", native: "नेपाली", tag: "ne-IN", script: "Deva", digits: "deva", dir: "ltr", draft: true, shown: true },
  { id: "or", name: "Odia", native: "ଓଡ଼ିଆ", tag: "or-IN", script: "Orya", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", tag: "pa-Guru-IN", script: "Guru", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "sa", name: "Sanskrit", native: "संस्कृतम्", tag: "sa-IN", script: "Deva", digits: "deva", dir: "ltr", draft: true, shown: true },
  { id: "sat", name: "Santali", native: "ᱥᱟᱱᱛᱟᱲᱤ", tag: "sat-Olck-IN", script: "Olck", digits: "olck", dir: "ltr", draft: true, shown: true },
  { id: "sd", name: "Sindhi", native: "سنڌي", tag: "sd-Arab-IN", script: "Arab", digits: "latn", dir: "rtl", draft: true, shown: true },
  { id: "ta", name: "Tamil", native: "தமிழ்", tag: "ta-IN", script: "Taml", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "te", name: "Telugu", native: "తెలుగు", tag: "te-IN", script: "Telu", digits: "latn", dir: "ltr", draft: true, shown: true },
  { id: "ur", name: "Urdu", native: "اردو", tag: "ur-IN", script: "Arab", digits: "latn", dir: "rtl", draft: true, shown: true }
];
var isLanguage = (v) => LANGUAGES.some((l) => l.id === v);
var OTHERS = LANGUAGES.filter((l) => l.id !== "en");

// src/stone/i18n/more/market.ts
var market = {
  // what things are called
  "market.category.sculpture": "Sculpture",
  "market.category.vessel": "Vessels",
  "market.category.architecture": "For buildings",
  "market.category.inlay": "Inlay",
  "market.category.gift": "Small gifts",
  "market.category.commission": "Made for you",
  "market.state.ask": "Ask the workshop",
  "market.state.available": "Available",
  "market.state.order": "Made to order",
  "market.state.sold": "Sold",
  "market.state.none": "Not for sale",
  "market.purpose.buy": "I would like to buy",
  "market.purpose.commission": "I would like something made",
  "market.purpose.ask": "I have a question",
  "market.kind.figure": "A figure",
  "market.kind.animal": "An animal",
  "market.kind.vessel": "A bowl or vessel",
  "market.kind.screen": "A pierced screen",
  "market.kind.panel": "A carved panel",
  "market.kind.tablet": "A tablet with words",
  "market.kind.other": "Something else",
  "market.stone.sandstone": "Sandstone",
  "market.stone.marble": "Marble",
  "market.stone.granite": "Granite",
  "market.stone.soapstone": "Soapstone",
  "market.stone.advise": "Please advise me",
  "market.finish.tooled": "Tool marks left showing",
  "market.finish.smooth": "Rubbed smooth",
  "market.finish.polished": "Polished",
  "market.finish.advise": "Please advise me",
  "market.price.none": "Price on request",
  "market.price.about": "About {price}",
  "market.guide": "This is a guide price, worked out by the museum from what similar work sells for. The workshop has not confirmed it, and gives the real price when it replies.",
  "market.payable": "You can pay for this now, on the payment company’s own page. This museum never sees a card number. Delivery is agreed with the workshop.",
  "market.promise": "Nothing is paid here. Send what you are interested in, and the workshop replies with price and delivery.",
  // the shelves
  "market.lead": "Carved stone from the workshop.",
  "market.about": "Carved stone from the workshop. Turn a piece in 3D, gather what you like, or have something made, and send one enquiry.",
  "market.all": "All pieces",
  "market.basket": "Basket",
  "market.basket.one": "Basket, 1 thing",
  "market.basket.many": "Basket, {n} things",
  "market.find": "Find a piece",
  "market.kinds": "Kind",
  "market.everything": "Everything",
  "market.piece": "1 piece",
  "market.pieces": "{n} pieces",
  "market.nothing": "Nothing here matches. Try another word, or ask the workshop to make it.",
  "market.nothing.for": "Nothing here matches “{q}”. Try another word, or ask the workshop to make it.",
  "market.empty": "The shelves are empty at the moment. You can still ask the workshop to make something for you.",
  "market.make": "Have something made",
  "market.make.line": "Choose a kind, a stone and a size",
  "market.front": "{title}, from the front",
  "market.nopicture": "No picture yet",
  "market.loading": "Laying out the pieces…",
  "market.unreached": "The bazaar could not be reached.",
  "market.retry": "Try again",
  "market.shut": "The bazaar is closed for a moment",
  "market.shut.text": "Its shelves could not be read. Please try again in a minute.",
  "market.shut.read": "Read about the works meanwhile",
  "market.back": "Back to the bazaar",
  // one piece
  "market.page": "{title}, in the Bazaar",
  "market.price": "Price",
  "market.availability": "Availability",
  "market.time": "Lead time",
  "market.size": "Size",
  "market.maker": "Maker",
  "market.photo": "Photograph {n}: {about}",
  "market.unconfirmed": "Its stone, size and maker are not stated here because the workshop has not confirmed them yet.",
  "market.inside": "In your basket: go and ask",
  "market.add": "Add to basket",
  "market.ask": "Ask about this piece",
  "market.full": "The basket holds {n} things. Send this one first, or take something out.",
  "market.added": "Added.",
  "market.turn": "Turn it in 3D",
  "market.turning": "{title}, turning. Left and right arrow keys turn it.",
  "market.bringing": "Bringing the piece…",
  "market.flat": "The 3D view could not open here. The picture shows the same piece.",
  "market.hold": "Hold still",
  "market.spin": "Keep turning",
  // the basket
  "basket.title": "Your basket",
  "basket.lost.one": "One thing is no longer offered and has been taken out.",
  "basket.lost.many": "{n} things are no longer offered and have been taken out.",
  "basket.empty": "Nothing yet. You can still ask a question here.",
  "basket.look": "Look round the bazaar",
  "basket.count": "How many: {title}",
  "basket.fewer": "One fewer",
  "basket.more": "One more",
  "basket.out": "Take out",
  "basket.out.title": "Take out {title}",
  "basket.wish": "Something made for you",
  "basket.wish.change": "Change",
  "basket.wish.out": "Take out the commission",
  "basket.wish.make": "Have something made for you",
  // the wish
  "wish.about": "Choose a kind of piece, a stone, a size next to a person, a finish and words to carve, and ask the workshop.",
  "wish.lead": "Say what you have in mind. The workshop answers whether it can be done, and what it would cost.",
  "wish.what": "What is it?",
  "wish.which": "Which stone would you like?",
  "wish.which.note": "This is your wish, not a list of what the workshop has.",
  "wish.feel": "How should it feel?",
  "wish.words": "Words to carve (you may leave this empty)",
  "wish.height": "Height",
  "wish.scale": "A piece {height} tall, next to a person {person} tall",
  "wish.person": "The person is {person} tall. The shape is only a sketch of the size.",
  "wish.keep": "Keep these changes",
  "wish.put": "Put it in my basket",
  "wish.line.stone": "Stone: {stone}.",
  "wish.line.stone.advise": "Stone: to be advised.",
  "wish.line.height": "Height: about {height}.",
  "wish.line.finish": "Finish: {finish}.",
  "wish.line.finish.advise": "Finish: to be advised.",
  "wish.line.words": "Words: “{words}”.",
  // the form
  "form.title": "Write to the workshop",
  "form.purpose": "What you would like",
  "form.name": "Your name",
  "form.answer": "How to answer you. One is enough.",
  "form.phone": "or phone",
  "form.question": "Your question",
  "form.message": "Anything the workshop should know (you may leave this empty)",
  "form.consent": "The museum may keep my name, contact details and message so that the workshop can answer me. They are used for nothing else, and are deleted if I ask.",
  "form.sending": "Sending…",
  "form.pay": "Send, then pay",
  "form.send": "Send to the workshop",
  "thanks.title": "Thank you. The workshop has it.",
  "thanks.number": "Your number is",
  "thanks.reply": "It is how the workshop finds your enquiry. They will reply with price and delivery, by the email or phone you gave. Nothing has been paid or promised yet. No automatic email is sent, so please note the number.",
  "thanks.pay": "You can pay now. Please note the number as well: no automatic email is sent, and the workshop writes to you about delivery.",
  "thanks.go": "Go and pay",
  // what may be wrong with it
  "form.unsent": "The form could not be sent. Please try again.",
  "form.unreached": "The museum could not be reached, so nothing was sent. Check the connection and try again.",
  "form.failed": "Something went wrong and nothing was sent. Please try again.",
  "form.no.wish": "The commission could not be read.",
  "form.no.height": "The height must be between {min} and {max} centimetres.",
  "form.no.words": "The words may have at most {n} characters.",
  "form.no.kind": "Choose a kind of piece.",
  "form.no.stone": "Choose a stone.",
  "form.no.finish": "Choose a finish.",
  "form.no.enquiry": "The enquiry could not be read.",
  "form.no.purpose": "Say what you would like.",
  "form.no.name": "Please give a name to answer to.",
  "form.no.long": "At most {n} characters.",
  "form.no.contact": "Please give an email address or a phone number, so the workshop can answer.",
  "form.no.email": "This email address does not look complete.",
  "form.no.phone": "This phone number does not look complete. Digits, spaces and + are fine.",
  "form.no.basket": "The basket could not be read.",
  "form.no.many": "At most {n} different things in one enquiry.",
  "form.no.items": "Your basket is empty. Add something, or choose “I have a question”.",
  "form.no.made": "Tell the workshop what you would like made.",
  "form.no.question": "Write your question here.",
  "form.no.consent": "Please tick this, or the workshop may not keep your details to answer you.",
  "form.no.gone": "Something in your basket is no longer offered. It has been taken out; please look again before sending.",
  "form.no.sold": "“{title}” has been sold. You can still ask about it: choose “I have a question” or “I would like something made”.",
  "form.no.sale": "“{title}” is not for sale. You can still ask about it: choose “I have a question” or “I would like something made”.",
  "form.no.tries": "That was a lot of tries. Please wait a few minutes.",
  "form.no.several": "You have sent several enquiries already. Please wait a few minutes.",
  "form.no.room": "The workshop has more enquiries than it can answer at the moment. Please try again another day.",
  "form.no.kept": "Your enquiry could not be kept. Nothing was sent. Please try again.",
  // the bill
  "pay.page": "Payment",
  "pay.open": "Your bill",
  "pay.paid": "Paid. Thank you.",
  "pay.refunded": "The money was returned",
  "pay.cancelled": "This bill was cancelled",
  "pay.number": "Number {ref}",
  "pay.sum": "Together",
  "pay.paid.text": "The payment company has confirmed it. The workshop writes to you about delivery. Please keep your number.",
  "pay.refunded.text": "The payment company sends it back the way it came, usually within a few days.",
  "pay.cancelled.text": "Nothing can be paid on it. If you did not expect this, please write to the workshop.",
  "pay.asking": "Asking the payment company whether it has been paid…",
  "pay.notyet": "No payment has arrived. If you have paid, open this page again in a few minutes; do not pay twice.",
  "pay.trial": "This is a trial.",
  "pay.trial.text": "No real money moves, and nothing is sold.",
  "pay.choose": "Choose how to pay. You are taken to that company’s own page, and this museum never sees a card number.",
  "pay.opening": "Opening…",
  "pay.none": "Paying is not possible here at the moment. Please write to the workshop and give your number.",
  "pay.razorpay": "UPI, Indian cards and net banking",
  "pay.stripe": "Cards from anywhere",
  "pay.paypal": "A PayPal account or a card",
  "pay.down": "Please try again in a minute",
  "pay.down.text": "The bill could not be read. Nothing has been charged by opening this page.",
  "pay.missing": "This payment link does not exist",
  "pay.missing.text": "Please check that the whole address was copied, or ask the workshop for a new one.",
  "pay.no.wrong": "Something went wrong. Nothing was paid. Please try again.",
  "pay.no.reached": "The museum could not be reached. Nothing was paid. Please try again.",
  "pay.no.wait": "Please wait a few minutes.",
  "pay.no.link": "This payment link does not exist. Please check that the whole address was copied.",
  "pay.no.already": "This has been paid already. Thank you.",
  "pay.no.closed": "This can no longer be paid. Please write to the workshop.",
  "pay.no.way": "Choose one of the ways to pay.",
  "pay.no.sold": "“{title}” has been sold meanwhile, so it cannot be paid for. Please write to the workshop.",
  "pay.no.answer": "That way of paying does not answer at the moment. Nothing was paid. Please try again, or choose another."
};

// src/stone/market/types.ts
var named2 = (group, ids) => ids.map((id) => {
  const key = `market.${group}.${id}`;
  return { id, key, label: market[key] };
});
var CATEGORIES = named2("category", ["sculpture", "vessel", "architecture", "inlay", "gift", "commission"]);
var AVAILABILITY = named2("state", ["ask", "available", "order", "sold", "none"]);
var CURRENCIES = ["INR", "USD", "EUR", "GBP"];
var PURPOSES = named2("purpose", ["buy", "commission", "ask"]);
var KINDS = named2("kind", ["figure", "animal", "vessel", "screen", "panel", "tablet", "other"]);
var STONES = named2("stone", ["sandstone", "marble", "granite", "soapstone", "advise"]);
var FINISHES = named2("finish", ["tooled", "smooth", "polished", "advise"]);
var LIMITS = { title: 120, description: 2e3, material: 120, size: 120, leadTime: 120, photos: 8, alt: 200, name: 80, email: 200, phone: 30, message: 2e3, inscription: 120, items: 20, qty: 99, note: 2e3 };

// src/stone/market/form.ts
var FieldError2 = class extends Error {
  constructor(field, message, key, vars) {
    super(message);
    this.field = field;
    this.key = key;
    this.vars = vars;
  }
  field;
  key;
  vars;
};
var no2 = (field, message) => {
  throw new FieldError2(field, message);
};
var isObj2 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function clean(v, lines = false) {
  if (typeof v !== "string") return "";
  const s = v.normalize("NFC").replace(/\r\n?/g, "\n").replace(/[\p{Cc}\u200b-\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/gu, (c) => c === "\n" || c === "	" ? c : "");
  return (lines ? s.replace(/[^\S\n]+/g, " ").replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ")).trim();
}
var pick = (field, v, list, message) => list.find((x) => x.id === v)?.id ?? no2(field, message);
var LISTING_ID = /^[a-z0-9][a-z0-9-]{0,79}$/;

// src/stone/market/rules.ts
var RESERVED = ["basket", "commission"];
var IVORY = /ivory|\btusks?\s+carv|hathi\s*dant/i;
var NOT_STONE2 = /\b(ivory|tusk|bone|horn|antler|tortoise ?shell|coral)\b/i;
var saysIvory = (s) => IVORY.test(s.replace(/[_-]+/g, " "));
function pieceRefusal(id, now) {
  if (!now) return "That piece is not in the collection.";
  const born = PIECES.filter((p) => p.id === id || !!now.model && p.model === now.model);
  if (now.held || born.some((p) => p.held)) return "This piece is on hold, so it cannot be offered.";
  if (now.license !== "Workshop" || born.some((p) => p.license !== "Workshop")) return "This is a museum’s work, shown under its licence. Only the workshop’s own pieces can be offered.";
  if (NOT_STONE2.test(now.material) || saysIvory(`${now.title} ${now.credit}`)) return "The bazaar offers stone only.";
  return null;
}
function readPrice(v) {
  if (v === void 0 || v === null) return void 0;
  if (!isObj2(v) || !CURRENCIES.includes(v.currency)) return no2("price", `The currency must be one of ${CURRENCIES.join(", ")}.`);
  if (!Number.isSafeInteger(v.minor) || v.minor < 1 || v.minor > 1e12) return no2("price", "Write a price above zero, or leave it empty for “Price on request”.");
  return { minor: v.minor, currency: v.currency };
}
function normalizeListing(v) {
  if (!isObj2(v)) return no2("", "A listing must be an object.");
  if (typeof v.id !== "string" || !LISTING_ID.test(v.id) || RESERVED.includes(v.id)) return no2("id", "The address may use small letters, digits and “-”.");
  const s = (k) => {
    const t = clean(v[k], k === "description");
    return t.length > LIMITS[k] ? no2(k, `Too long: at most ${LIMITS[k]} characters.`) : t;
  };
  const photos = v.photos ?? [];
  if (!Array.isArray(photos) || photos.length > LIMITS.photos) return no2("photos", `At most ${LIMITS.photos} photographs.`);
  const l = {
    id: v.id,
    title: s("title") || no2("title", "Give it a title."),
    description: s("description"),
    category: pick("category", v.category, CATEGORIES, "Choose what kind of thing it is."),
    photos: photos.map((p, i) => {
      const src = isObj2(p) ? clean(p.src) : "", alt = isObj2(p) ? clean(p.alt) : "";
      return /^(\/media\/|https:\/\/)[^\s"'<>]+$/.test(src) && !src.includes("..") ? { src, alt: alt.slice(0, LIMITS.alt) } : no2(`photos[${i}]`, "Choose photographs from the media library.");
    }),
    material: s("material"),
    size: s("size"),
    confirmed: v.confirmed === true,
    availability: pick("availability", v.availability, AVAILABILITY, "Say whether it can be bought."),
    leadTime: s("leadTime")
  };
  const price = readPrice(v.price), piece = clean(v.piece), maker = clean(v.maker);
  if (price) l.price = price;
  if (price && v.guide === true) l.guide = true;
  if (piece) l.piece = piece;
  if (maker) l.maker = maker;
  if (NOT_STONE2.test(l.material)) no2("material", `“${l.material}” is not stone, so it cannot be offered here.`);
  for (const k of ["title", "description", "size", "leadTime"]) if (saysIvory(l[k])) no2(k, "Nothing described as ivory can be offered here. If you mean the colour, say “pale” or “cream”.");
  l.photos.forEach((p, i) => {
    if (saysIvory(`${p.src} ${p.alt}`)) no2(`photos[${i}]`, "Nothing named ivory can be offered here.");
  });
  return l;
}
function problems(l) {
  const out = [], add = (field, message) => out.push({ field, message });
  if (!l.description) add("description", "Describe it.");
  if (!l.piece && !l.photos.length && l.category !== "commission") add("photos", "Add a photograph, or choose a piece from the collection.");
  l.photos.forEach((p, i) => {
    if (!p.alt) add(`photos[${i}]`, `Say what photograph ${i + 1} shows, for people who cannot see it.`);
  });
  if ((l.material || l.size) && !l.confirmed) add("confirmed", "The material and size must be confirmed by the workshop, or left empty.");
  return out;
}

// .sutradhar/server.mjs
// @__NO_SIDE_EFFECTS__
function route(handler) {
  return handler;
}
var API_VERSION = 0;
var DEFAULT_DELETED_KEY = "";
var ITEMS_ONLY = "";
var nowIso = () => "";
var siteId = () => "stone";
var metaKey = (k) => k;
var currentSite = () => ({ defaultExhibitionId: "" });
var parseJson = (v) => typeof v === "string" ? JSON.parse(v) : v;
var hasRole = () => true;
var isCollection = () => true;
var findExhibition = (db) => db.row ?? { id: "exhibition", title: "" };
var toExhibition = () => ({});
var putItem = (db, _collection, item) => {
  db.saved = item;
  return { item };
};
var putMetaJson = (db, _key, value) => {
  db.saved = value;
};
var upsertArtisan = (db, id, row) => {
  db.saved = { id, ...row };
  return true;
};
var toArtisan = () => void 0;
var nothing = () => void 0;

// src/server/util.ts
var HttpError = class extends Error {
  status;
  body;
  constructor(status, message, body) {
    super(message);
    this.status = status;
    this.body = body;
  }
};
var fail = (status, message, field) => {
  throw new HttpError(status, message, field === void 0 ? void 0 : { field });
};
function decodeParam(v) {
  try {
    return decodeURIComponent(v);
  } catch {
    return fail(400, "Invalid path");
  }
}
function isRecord(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
var ITEM_KINDS = ["artwork", "exhibit", "infographic", "video", "object"];
var isItemKind = (v) => typeof v === "string" && ITEM_KINDS.includes(v);
var ID_RE = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/;

// src/server/handlers/artisans.ts
var TEXT_FIELDS = [
  ["name", "name", 120],
  ["cluster", "cluster", 200],
  ["craft", "craft", 120],
  ["bio", "bio", 5e3],
  ["portrait", "portrait", 1e3],
  ["contact", "contact", 300]
];
var URL_FIELDS = [
  ["website", "website"],
  ["shopUrl", "shop_url"],
  ["commissionUrl", "commission_url"]
];
var findArtisan = (db, id) => db.one("SELECT * FROM artisans WHERE id = $1 AND site = $2", [id, siteId()]);
var publicArtisans = route(({ db }) => nothing(db));
var publicArtisan = route((c) => {
  const r = findArtisan(c.db, decodeParam(c.params.id));
  return r ? toArtisan(r) : fail(404, "Maker not found");
});
var adminListArtisans = route((c) => {
  c.requireCurator();
  return nothing(c.db);
});
var adminPutArtisan = route((c) => {
  const user = c.requireCurator();
  const id = decodeParam(c.params.id);
  if (!ID_RE.test(id)) return fail(400, 'Invalid id (letters, digits, "_", "-", "." — max 100)');
  const b = c.json({ maxBytes: 64 * 1024 });
  if (!isRecord(b)) return fail(400, "Body must be a JSON object");
  if (b.id !== void 0 && b.id !== id) return fail(400, "Body id does not match URL id");
  const v = {};
  for (const [key, col, max] of TEXT_FIELDS) {
    const x = b[key] ?? "";
    if (typeof x !== "string") return fail(400, `"${key}" must be a string`);
    if (x.length > max) return fail(400, `"${key}" is too long (max ${max})`);
    v[col] = x.trim();
  }
  if (!v.name) return fail(400, '"name" is required');
  for (const [key, col] of URL_FIELDS) {
    const x = b[key] ?? "";
    if (typeof x !== "string" || x.length > 1e3) return fail(400, `"${key}" must be a URL string`);
    const s = x.trim();
    if (s && !/^https?:\/\/[^\s]+$/i.test(s)) return fail(400, `"${key}" must start with http:// or https://`);
    v[col] = s;
  }
  const portrait = String(v.portrait);
  if (portrait && !/^(https?:\/\/|\/)[^\s]*$/i.test(portrait)) return fail(400, '"portrait" must be an http(s) URL or a /path');
  v.verified = b.verified === true ? 1 : 0;
  v.placeholder = b.placeholder === true ? 1 : 0;
  v.sort = typeof b.sort === "number" && Number.isFinite(b.sort) ? Math.round(b.sort) : 0;
  const existed = !!findArtisan(c.db, id);
  c.db.tx((q) => {
    if (!upsertArtisan(q, id, v)) fail(409, "This id is already used by a maker of the other museum that shares this database. Choose another id.");
    nothing(q, user, {
      action: existed ? "artisan.update" : "artisan.create",
      targetKind: "artisan",
      targetId: id,
      summary: `${existed ? "Saved" : "Added"} maker profile “${String(v.name)}”`
    });
    nothing(q);
  });
  const r = findArtisan(c.db, id);
  return toArtisan(r);
});
var adminDeleteArtisan = route((c) => {
  const user = c.requireCurator();
  const id = decodeParam(c.params.id);
  const row = findArtisan(c.db, id);
  if (!row) return fail(404, "Maker not found");
  c.db.tx((q) => {
    const k = q.run("DELETE FROM artisans WHERE id = $1 AND site = $2", [id, siteId()]);
    if (!k) return;
    nothing(q, user, { action: "artisan.delete", targetKind: "artisan", targetId: id, summary: `Deleted maker profile “${row.name}”` });
    nothing(q);
  });
  return { ok: true };
});
function artisanUsage(db, id) {
  const rows = db.query(
    `SELECT ci.exhibition_id, ci.collection, ci.json FROM content_items ci JOIN exhibitions e ON e.id = ci.exhibition_id
     WHERE e.site = $1 ORDER BY e.is_default DESC, e.sort, ci.collection, ci.sort`,
    [siteId()]
  );
  return rows.flatMap((r) => {
    const item = parseJson(r.json);
    if (item.artisanId !== id) return [];
    const itemId = String(item.id ?? "");
    return [{ exhibitionId: r.exhibition_id, collection: r.collection, id: itemId, title: typeof item.title === "string" && item.title ? item.title : itemId }];
  });
}
var adminArtisanUsage = route((c) => {
  c.requireCurator();
  const id = decodeParam(c.params.id);
  if (!findArtisan(c.db, id)) return fail(404, "Maker not found");
  return { usage: artisanUsage(c.db, id) };
});

// src/server/handlers/content.ts
var EXHIBITION_KEYS = ["kicker", "title", "subtitle", "intro"];
var SINGULAR = { artworks: "artwork", exhibits: "exhibit", infographics: "infographic", videos: "video", objects: "object" };
var titleOf = (item, id) => typeof item?.title === "string" && item.title.trim() ? item.title.trim() : id;
function cleanI18n(v, fields) {
  if (!isRecord(v)) return void 0;
  const out = {};
  for (const { id: lang } of OTHERS) {
    const l = v[lang];
    if (!isRecord(l)) continue;
    const o = {};
    for (const f of fields) if (typeof l[f] === "string" && l[f].trim()) o[f] = l[f].slice(0, 5e3);
    if (Object.keys(o).length) out[lang] = o;
  }
  return Object.keys(out).length ? out : void 0;
}
function adminExhibition(c) {
  const ex = findExhibition(c.db, c.url.searchParams.get("exhibition"));
  return ex ?? fail(404, "Exhibition not found");
}
var health = route(({ db }) => ({ ok: true, version: API_VERSION, contentVersion: nothing(db), db: db.dialect, commit: NO_ENV.VERCEL_GIT_COMMIT_SHA ?? null }));
var publicContent = route((c) => {
  const slug = c.url.searchParams.get("exhibition");
  const forReader = (doc) => {
    if (!doc.objects.some((o) => o.kind === "stone-piece")) return doc;
    const u = c.user();
    return u && hasRole(u.role, "curator") ? doc : { ...doc, objects: doc.objects.filter((o) => o.kind !== "stone-piece") };
  };
  if (!slug) return forReader(nothing(c.db));
  const ex = findExhibition(c.db, slug);
  if (!ex) return fail(404, "Exhibition not found");
  if (ex.status !== "published") {
    const u = c.user();
    if (!u || !hasRole(u.role, "curator")) return fail(404, "Exhibition not found");
  }
  return forReader(nothing(c.db, ex.id));
});
var textAudit = (actor, ex, action, summary) => (q) => nothing(q, actor, { action, targetKind: "exhibition", targetId: ex.id, exhibitionId: ex.id, summary });
var putExhibition = route((c) => {
  const user = c.requireCurator();
  const ex = adminExhibition(c);
  const b = c.json();
  if (!isRecord(b)) return fail(400, "Body must be an object");
  const text = {};
  for (const k of EXHIBITION_KEYS) {
    if (typeof b[k] !== "string") return fail(400, `"${k}" must be a string`);
    text[k] = b[k];
  }
  const i18n = cleanI18n(b.i18n, EXHIBITION_KEYS);
  if (i18n) text.i18n = i18n;
  putMetaJson(c.db, "exhibition", text, ex.id, textAudit(user, ex, "content.exhibitionText", `Edited the gallery introduction of “${ex.title}”`));
  return text;
});
var putWelcome = route((c) => {
  const user = c.requireCurator();
  const ex = adminExhibition(c);
  const b = c.json();
  if (!isRecord(b) || typeof b.title !== "string" || typeof b.body !== "string") return fail(400, "Body must be { title: string, body: string }");
  const i18n = cleanI18n(b.i18n, ["title", "body"]);
  const welcome = { title: b.title, body: b.body, ...i18n ? { i18n } : {} };
  putMetaJson(c.db, "welcome", welcome, ex.id, textAudit(user, ex, "content.welcome", `Edited the welcome text of “${ex.title}”`));
  return welcome;
});
var num = (v) => typeof v === "number" && Number.isFinite(v);
var bad = (field, message) => {
  throw new HttpError(400, message, { field });
};
var TOUR_MAX_STOPS = 80;
function validateTour(input) {
  if (!Array.isArray(input)) return bad("stops", "A tour is a list of stops.");
  if (input.length > TOUR_MAX_STOPS) return bad("stops", `A tour has at most ${TOUR_MAX_STOPS} stops.`);
  const ids = /* @__PURE__ */ new Set();
  return input.map((s, i) => {
    const at2 = `stops[${i}]`;
    const n = i + 1;
    if (!isRecord(s)) return bad(at2, `Stop ${n} couldn’t be read as a stop.`);
    if (typeof s.id !== "string" || !ID_RE.test(s.id)) return bad(`${at2}.id`, `Stop ${n} needs an “id” of letters, digits, “-” or “_”.`);
    if (ids.has(s.id)) return bad(`${at2}.id`, `Stop ${n} has the same id as an earlier stop (“${s.id}”).`);
    ids.add(s.id);
    const out = { id: s.id };
    for (const [k, max] of [["place", 120], ["title", 200], ["text", 4e3]]) {
      if (typeof s[k] !== "string") return bad(`${at2}.${k}`, `Stop ${n} needs a “${k}”.`);
      if (s[k].length > max) return bad(`${at2}.${k}`, `Stop ${n}: “${k}” is too long (at most ${max} characters).`);
      out[k] = s[k];
    }
    const v = s.view;
    if (!isRecord(v)) return bad(`${at2}.view`, `Stop ${n} needs a “view” with x, z and yawDeg.`);
    for (const k of ["x", "z", "yawDeg"]) {
      if (!num(v[k])) return bad(`${at2}.view.${k}`, `Stop ${n}: “view.${k}” must be a number.`);
    }
    if (Math.abs(v.x) > 200 || Math.abs(v.z) > 200) return bad(`${at2}.view`, `Stop ${n}: the standing point is outside the building.`);
    if (v.pitchDeg !== void 0 && (!num(v.pitchDeg) || Math.abs(v.pitchDeg) > 90)) return bad(`${at2}.view.pitchDeg`, `Stop ${n}: “view.pitchDeg” must be a number between -90 and 90.`);
    out.view = { x: v.x, z: v.z, yawDeg: v.yawDeg, ...v.pitchDeg !== void 0 ? { pitchDeg: v.pitchDeg } : {} };
    if (s.dwellSec !== void 0) {
      if (!num(s.dwellSec) || s.dwellSec < 1 || s.dwellSec > 600) return bad(`${at2}.dwellSec`, `Stop ${n}: “dwellSec” must be between 1 and 600 seconds.`);
      out.dwellSec = s.dwellSec;
    }
    if (s.item !== void 0 && s.item !== null) {
      if (!isRecord(s.item)) return bad(`${at2}.item`, `Stop ${n}: “item” needs a kind and an id.`);
      if (!isItemKind(s.item.kind)) return bad(`${at2}.item.kind`, `Stop ${n}: “item.kind” must be one of ${ITEM_KINDS.join(", ")}.`);
      if (typeof s.item.id !== "string" || !ID_RE.test(s.item.id)) return bad(`${at2}.item.id`, `Stop ${n}: “item.id” must be an item id.`);
      out.item = { kind: s.item.kind, id: s.item.id };
    }
    const i18n = cleanI18n(s.i18n, ["place", "title", "text"]);
    if (i18n) out.i18n = i18n;
    if (s.narrationAudio !== void 0) {
      if (!isRecord(s.narrationAudio)) return bad(`${at2}.narrationAudio`, `Stop ${n}: “narrationAudio” maps a language to an audio address.`);
      const audio = {};
      for (const [lang, url] of Object.entries(s.narrationAudio)) {
        if (!isLanguage(lang)) return bad(`${at2}.narrationAudio.${lang}`, `Stop ${n}: “${lang}” is not one of the museum’s languages.`);
        if (typeof url !== "string" || url.length > 1e3 || !/^(https?:\/\/|\/)\S*$/i.test(url)) {
          return bad(`${at2}.narrationAudio.${lang}`, `Stop ${n}: the ${lang} narration must be an http(s) address or a /path.`);
        }
        audio[lang] = url;
      }
      if (Object.keys(audio).length) out.narrationAudio = audio;
    }
    return out;
  });
}
var putTour = route((c) => {
  const user = c.requireCurator();
  const ex = adminExhibition(c);
  const b = c.json({ maxBytes: 256 * 1024 });
  if (!isRecord(b) || !("stops" in b)) return fail(400, "Body must be { stops: TourStop[] | null }");
  if (b.stops === null || Array.isArray(b.stops) && b.stops.length === 0) {
    putMetaJson(c.db, "tour", null, ex.id, textAudit(user, ex, "content.tour", `Went back to the bundled tour in “${ex.title}”`));
    return { stops: null };
  }
  const stops = validateTour(b.stops);
  putMetaJson(c.db, "tour", stops, ex.id, textAudit(user, ex, "content.tour", `Saved the tour of “${ex.title}” (${stops.length} stops)`));
  return { stops };
});
var resetContent = route((c) => {
  const user = c.requireAdmin();
  const ex = adminExhibition(c);
  nothing(c.db, nothing(), false, ex.id, user);
  nothing(c.db, user, {
    action: "content.reset",
    targetKind: "exhibition",
    targetId: ex.id,
    exhibitionId: ex.id,
    summary: `Reset “${ex.title}” to the bundled content (replaced items are in the trash)`
  });
  return { ok: true };
});
var listCollection = route((c) => {
  c.requireCurator();
  const { collection } = c.params;
  if (!isCollection(collection)) return fail(404, `Unknown collection "${collection}"`);
  const ex = adminExhibition(c);
  return nothing(c.db, collection, ex.id);
});
var expectedOf = (c) => c.req.headers.get("x-expected-updated-at")?.trim() || void 0;
var STAMP_KEYS = ["updatedAt", "updatedBy"];
var putContentItem = route((c) => {
  const user = c.requireCurator();
  const { collection } = c.params;
  const id = decodeURIComponent(c.params.id);
  if (!isCollection(collection)) return fail(404, `Unknown collection "${collection}"`);
  if (!ID_RE.test(id)) return fail(400, 'Invalid id (letters, digits, "_", "-", "." — max 100)');
  const ex = adminExhibition(c);
  const b = c.json({ maxBytes: 512 * 1024 });
  if (!isRecord(b)) return fail(400, "Body must be a JSON object");
  if (b.id !== void 0 && b.id !== id) return fail(400, "Body id does not match URL id");
  if (typeof b.title !== "string" || !b.title.trim()) return fail(400, '"title" is required');
  const item = { ...b, id };
  for (const k of STAMP_KEYS) delete item[k];
  const r = putItem(c.db, collection, item, ex.id, {
    actor: user,
    expectedUpdatedAt: expectedOf(c),
    onWrite: (q, w) => nothing(q, user, {
      action: w.op === "create" ? "content.create" : "content.update",
      targetKind: collection,
      targetId: id,
      exhibitionId: ex.id,
      summary: `${w.op === "create" ? "Added" : "Saved"} ${SINGULAR[collection]} “${titleOf(item, id)}”`
    })
  });
  return { ...r.item ?? item, updatedAt: r.updatedAt, updatedBy: r.updatedBy };
});
var deleteContentItem = route((c) => {
  const user = c.requireCurator();
  const { collection } = c.params;
  if (!isCollection(collection)) return fail(404, `Unknown collection "${collection}"`);
  const id = decodeURIComponent(c.params.id);
  const ex = adminExhibition(c);
  const r = nothing(c.db, collection, id, ex.id, {
    actor: user,
    expectedUpdatedAt: expectedOf(c),
    onWrite: (q, w) => nothing(q, user, {
      action: "content.delete",
      targetKind: collection,
      targetId: id,
      exhibitionId: ex.id,
      summary: `Deleted ${SINGULAR[collection]} “${titleOf(w.previous, id)}”`
    })
  });
  if (!r) return fail(404, "Item not found");
  return { ok: true };
});
var contentStamps = route((c) => {
  c.requireCurator();
  const ex = adminExhibition(c);
  return { stamps: nothing(c.db, ex.id) };
});
function itemParams(c) {
  const { collection } = c.params;
  if (!isCollection(collection)) return fail(404, `Unknown collection "${collection}"`);
  const id = decodeURIComponent(c.params.id);
  if (!ID_RE.test(id)) return fail(400, "Invalid id");
  return { collection, id };
}
var contentHistory = route((c) => {
  c.requireCurator();
  const { collection, id } = itemParams(c);
  const ex = adminExhibition(c);
  return { revisions: nothing(c.db, ex.id, collection, id) };
});
var contentRestore = route((c) => {
  const user = c.requireCurator();
  const { collection, id } = itemParams(c);
  const ex = adminExhibition(c);
  const b = c.json();
  if (!isRecord(b) || typeof b.rev !== "number" || !Number.isInteger(b.rev) || b.rev < 1) return fail(400, "Body must be { rev: number }");
  const rev = b.rev;
  const { item, result } = nothing(c.db, ex.id, collection, id, rev, {
    actor: user,
    expectedUpdatedAt: expectedOf(c),
    onWrite: (q, w) => nothing(q, user, {
      action: "content.restore",
      targetKind: collection,
      targetId: id,
      exhibitionId: ex.id,
      summary: `${w.previous ? "Restored an earlier version of" : "Brought back"} ${SINGULAR[collection]} “${titleOf(w.item, id)}”`,
      detail: { rev }
    })
  });
  return { item, updatedAt: result.updatedAt };
});
var contentTrash = route((c) => {
  c.requireCurator();
  const ex = adminExhibition(c);
  return { items: nothing(c.db, ex.id) };
});
var apiNotFound = route((c) => fail(404, `Not found: ${c.req.method} ${c.url.pathname}`), { crossOrigin: true });

// src/server/handlers/exhibitions.ts
var SLUG_RE = /^[a-z0-9][a-z0-9-]{1,59}$/;
var HEX_RE = /^#[0-9a-f]{6}$/i;
var withPath = (e) => ({ ...e, path: e.isDefault ? "/gallery" : `/gallery/${e.slug}` });
function counts(db) {
  const rows = db.query(
    `SELECT ci.exhibition_id, COUNT(*) AS n FROM content_items ci JOIN exhibitions e ON e.id = ci.exhibition_id
     WHERE e.site = $1 AND ci.${ITEMS_ONLY} GROUP BY ci.exhibition_id`,
    [siteId()]
  );
  return new Map(rows.map((r) => [r.exhibition_id, Number(r.n)]));
}
function mustFind(db, idOrSlug) {
  const row = findExhibition(db, decodeURIComponent(idOrSlug));
  return row ?? fail(404, "Exhibition not found");
}
function readTheme(v) {
  if (v === void 0 || v === null) return {};
  if (!isRecord(v)) return fail(400, '"theme" must be an object');
  const out = {};
  if (v.accent !== void 0 && v.accent !== "") {
    if (typeof v.accent !== "string" || !HEX_RE.test(v.accent)) return fail(400, '"theme.accent" must be a #rrggbb colour');
    out.accent = v.accent.toLowerCase();
  }
  return out;
}
var str = (v, name, max, required = false) => {
  if (v === void 0) return required ? fail(400, `"${name}" is required`) : void 0;
  if (typeof v !== "string") return fail(400, `"${name}" must be a string`);
  const s = v.trim();
  if (required && !s) return fail(400, `"${name}" is required`);
  if (s.length > max) return fail(400, `"${name}" is too long (max ${max})`);
  return s;
};
function slugFree(db, slug, exceptId) {
  const hit = db.one("SELECT id, site FROM exhibitions WHERE (slug = $1 OR id = $1) AND id <> $2", [slug, exceptId ?? ""]);
  if (!hit) return;
  if (hit.site !== siteId()) fail(409, `The web address /gallery/${slug} is already used by the other museum that shares this database. Choose another.`);
  fail(409, `The web address /gallery/${slug} is already used`);
}
var exAudit = (q, actor, action, row, summary, detail) => nothing(q, actor, { action, targetKind: "exhibition", targetId: row.id, exhibitionId: row.id, summary, detail });
var publicExhibitions = route(({ db }) => {
  const rows = db.query("SELECT * FROM exhibitions WHERE site = $1 AND status = 'published' ORDER BY is_default DESC, sort, created_at", [siteId()]);
  return rows.map((r) => {
    const e = withPath(toExhibition(r));
    return { id: e.id, slug: e.slug, title: e.title, subtitle: e.subtitle, isDefault: e.isDefault, theme: e.theme, path: e.path };
  });
});
var adminListExhibitions = route((c) => {
  c.requireCurator();
  const [rows, n] = Promise.all([c.db.query("SELECT * FROM exhibitions WHERE site = $1 ORDER BY is_default DESC, sort, created_at", [siteId()]), counts(c.db)]);
  return rows.map((r) => ({ ...withPath(toExhibition(r)), items: n.get(r.id) ?? 0, hasTour: r.tour != null }));
});
function insertExhibition(c, actor, b, from) {
  const slug = str(b.slug, "slug", 60, true).toLowerCase();
  if (!SLUG_RE.test(slug)) return fail(400, 'Web address: 2–60 lower-case letters, digits and "-"');
  const title = str(b.title, "title", 120) || (from ? `${from.title} (copy)` : fail(400, '"title" is required'));
  const subtitle = str(b.subtitle, "subtitle", 200) ?? from?.subtitle ?? "";
  const theme = b.theme !== void 0 ? readTheme(b.theme) : from ? typeof from.theme === "string" ? JSON.parse(from.theme) : from.theme : {};
  slugFree(c.db, slug);
  const now = nowIso();
  const emptyText = { kicker: "", title, subtitle, intro: "" };
  c.db.tx((q) => {
    const max = q.one("SELECT MAX(sort) AS m FROM exhibitions WHERE site = $1", [siteId()]);
    const j = (v, fb) => v === void 0 || v === null ? JSON.stringify(fb) : typeof v === "string" ? v : JSON.stringify(v);
    q.run(
      `INSERT INTO exhibitions (id, slug, title, subtitle, status, is_default, theme, exhibition_text, welcome, tour, sort, created_at, updated_at, site)
       VALUES ($1, $2, $3, $4, 'draft', 0, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [
        slug,
        slug,
        title,
        subtitle,
        JSON.stringify(theme ?? {}),
        from ? j(from.exhibition_text, {}) : JSON.stringify(emptyText),
        from ? j(from.welcome, { title: "", body: "" }) : JSON.stringify({ title: `Welcome to ${title}`, body: "" }),
        from && from.tour != null ? j(from.tour, null) : null,
        (max?.m ?? 0) + 1,
        now,
        now,
        siteId()
      ]
    );
    if (from) {
      q.run(
        `INSERT INTO content_items (exhibition_id, collection, id, json, sort, updated_at, updated_by)
         SELECT $1, collection, id, json, sort, updated_at, updated_by FROM content_items WHERE exhibition_id = $2 AND collection NOT IN ('stone-releases', 'stone-state')`,
        [slug, from.id]
      );
    }
    exAudit(
      q,
      actor,
      from ? "exhibition.duplicate" : "exhibition.create",
      { id: slug },
      from ? `Duplicated “${from.title}” as “${title}” (draft)` : `Created exhibition “${title}” (draft)`,
      from ? { from: from.id } : void 0
    );
    nothing(q);
  });
  c.status = 201;
  return withPath(toExhibition(findExhibition(c.db, slug)));
}
var adminCreateExhibition = route((c) => {
  const user = c.requireAdmin();
  const b = c.json();
  if (!isRecord(b)) return fail(400, "Body must be an object");
  const from = typeof b.duplicateFrom === "string" && b.duplicateFrom ? mustFind(c.db, b.duplicateFrom) : void 0;
  return insertExhibition(c, user, b, from);
});
var adminDuplicateExhibition = route((c) => {
  const user = c.requireAdmin();
  const from = mustFind(c.db, c.params.id);
  const b = c.json();
  if (!isRecord(b)) return fail(400, "Body must be { slug, title? }");
  return insertExhibition(c, user, b, from);
});
var adminPatchExhibition = route((c) => {
  const user = c.requireAdmin();
  const row = mustFind(c.db, c.params.id);
  const b = c.json();
  if (!isRecord(b)) return fail(400, "Body must be an object");
  const sets = [];
  const params = [];
  const add = (col, v) => {
    params.push(v);
    sets.push(`${col} = $${params.length}`);
  };
  if (b.title !== void 0) add("title", str(b.title, "title", 120, true));
  if (b.subtitle !== void 0) add("subtitle", str(b.subtitle, "subtitle", 200) ?? "");
  if (b.slug !== void 0) {
    const slug = str(b.slug, "slug", 60, true).toLowerCase();
    if (!SLUG_RE.test(slug)) return fail(400, 'Web address: 2–60 lower-case letters, digits and "-"');
    if (slug !== row.slug) slugFree(c.db, slug, row.id);
    add("slug", slug);
  }
  if (b.theme !== void 0) add("theme", JSON.stringify(readTheme(b.theme)));
  if (b.status !== void 0) {
    if (b.status !== "draft" && b.status !== "published") return fail(400, '"status" must be "draft" or "published"');
    if (b.status === "draft" && Number(row.is_default) === 1) return fail(409, "The default exhibition cannot be unpublished — make another exhibition the default first");
    add("status", b.status);
  }
  if (b.sort !== void 0) {
    if (typeof b.sort !== "number" || !Number.isFinite(b.sort)) return fail(400, '"sort" must be a number');
    add("sort", Math.round(b.sort));
  }
  if (!sets.length) return withPath(toExhibition(row));
  add("updated_at", nowIso());
  params.push(row.id);
  const changed = Object.keys(b).filter((k) => ["title", "subtitle", "slug", "theme", "status", "sort"].includes(k));
  const summary = b.status !== void 0 && b.status !== row.status ? `${b.status === "published" ? "Published" : "Unpublished"} “${row.title}”` : `Edited “${row.title}” (${changed.join(", ")})`;
  c.db.tx((q) => {
    q.run(`UPDATE exhibitions SET ${sets.join(", ")} WHERE id = $${params.length}`, params);
    exAudit(q, user, "exhibition.update", row, summary, { fields: changed });
    nothing(q);
  });
  return withPath(toExhibition(findExhibition(c.db, row.id)));
});
var adminSetDefaultExhibition = route((c) => {
  const user = c.requireAdmin();
  const row = mustFind(c.db, c.params.id);
  if (row.status !== "published") return fail(409, "Publish the exhibition before making it the default");
  c.db.tx((q) => {
    q.run("UPDATE exhibitions SET is_default = 0 WHERE site = $1 AND is_default = 1 AND id <> $2", [siteId(), row.id]);
    q.run("UPDATE exhibitions SET is_default = 1, updated_at = $1 WHERE id = $2", [nowIso(), row.id]);
    exAudit(q, user, "exhibition.default", row, `Made “${row.title}” the exhibition at /gallery`);
    nothing(q);
  });
  return withPath(toExhibition(findExhibition(c.db, row.id)));
});
var adminDeleteExhibition = route((c) => {
  const user = c.requireAdmin();
  const row = mustFind(c.db, c.params.id);
  if (Number(row.is_default) === 1) return fail(409, "The default exhibition cannot be deleted");
  if (row.id === currentSite().defaultExhibitionId && !c.url.searchParams.has("force")) return fail(409, "This exhibition holds the original content and can’t be deleted here.");
  const site = siteId();
  c.db.tx((q) => {
    const n = q.one("SELECT COUNT(*) AS n FROM content_items WHERE exhibition_id = $1", [row.id]);
    q.run("DELETE FROM content_items WHERE exhibition_id = $1", [row.id]);
    const revisions = q.run("DELETE FROM content_revisions WHERE site = $1 AND exhibition_id = $2", [site, row.id]);
    const events = q.run("DELETE FROM analytics_events WHERE site = $1 AND exhibition_id = $2", [site, row.id]);
    const cells = q.run("DELETE FROM analytics_heat WHERE site = $1 AND exhibition_id = $2", [site, row.id]);
    q.run("DELETE FROM exhibitions WHERE id = $1 AND site = $2", [row.id, site]);
    if (row.id === currentSite().defaultExhibitionId) nothing(q, metaKey(DEFAULT_DELETED_KEY), nowIso());
    exAudit(q, user, "exhibition.delete", row, `Deleted exhibition “${row.title}” and its ${Number(n?.n ?? 0)} items`, {
      items: Number(n?.n ?? 0),
      revisions,
      analyticsEvents: events,
      heatCells: cells
    });
    nothing(q);
  });
  return { ok: true };
});

// .sutradhar/gate.mjs
var Refused = class extends Error {
  constructor(field, message, adminOnly) {
    super(message);
    this.refusal = { field, message, ...adminOnly ? { adminOnly: true } : {} };
  }
};
var refuse = (field, message, adminOnly) => {
  throw new Refused(field, message, adminOnly);
};
var isRecord2 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var plain = (v) => JSON.parse(JSON.stringify(v));
function fieldOf(e, other) {
  if (typeof e.body?.field === "string") return e.body.field;
  const m2 = e.message;
  if (/^"([\w.]+)"/.test(m2)) return /^"([\w.]+)"/.exec(m2)[1];
  if (/^Web address/.test(m2)) return "slug";
  if (/^(Invalid id|Body id|Invalid path)/.test(m2)) return "id";
  if (/cannot be unpublished/.test(m2)) return "status";
  return other;
}
function ask(run, field = "") {
  try {
    return run();
  } catch (e) {
    if (e instanceof Refused) throw e;
    if (typeof e?.field === "string") return refuse(e.field, e.message);
    if (typeof e?.status === "number" && e.status < 500) return refuse(fieldOf(e, field), e.message, e.status === 403);
    throw e;
  }
}
function put(handler, body, { params = {}, row, one } = {}) {
  const writes = [];
  const db = { row, writes, one: () => one, query: () => [], run: (sql, values) => {
    writes.push([sql, values]);
    return 1;
  } };
  db.tx = (fn) => fn(db);
  const who = () => ({ email: "", role: "admin" });
  ask(() => handler({ db, params, url: { searchParams: { get: () => null, has: () => false } }, req: { headers: { get: () => null } }, requireCurator: who, requireAdmin: who, json: () => body }));
  return db;
}
var idOf = (item) => encodeURIComponent(typeof item.id === "string" ? item.id : "");
var COLUMNS = { name: "name", cluster: "cluster", craft: "craft", bio: "bio", portrait: "portrait", contact: "contact", website: "website", shopUrl: "shop_url", commissionUrl: "commission_url" };
var shared = {
  item: (collection) => (item) => put(putContentItem, item, { params: { collection, id: idOf(item) } }).saved,
  introduction: (item) => ({ id: "introduction", ...put(putExhibition, item).saved }),
  welcome: (item) => ({ id: "welcome", ...put(putWelcome, item).saved }),
  /** No stops: the museum's own tour. */
  tour(item) {
    if (item.stops === null || Array.isArray(item.stops) && !item.stops.length) return { id: "tour", stops: [] };
    return { id: "tour", stops: ask(() => validateTour(item.stops)) };
  },
  makers(item) {
    const s = put(adminPutArtisan, item, { params: { id: idOf(item) } }).saved;
    return { id: s.id, ...Object.fromEntries(Object.entries(COLUMNS).map(([k, c]) => [k, s[c]])), verified: s.verified === 1, placeholder: s.placeholder === 1, sort: s.sort };
  },
  /** The row of the exhibition itself. Which one is the default is changed by another button, not by saving. */
  exhibitions(item, previous) {
    const row = previous ? { id: previous.id, slug: previous.slug, title: previous.title, subtitle: previous.subtitle, status: previous.status, is_default: previous.isDefault ? 1 : 0 } : { id: item.slug, slug: item.slug, status: "draft", is_default: 0 };
    if (previous && item.id !== previous.id) refuse("id", "The id of an exhibition cannot be changed.");
    const out = previous ? plain(previous) : { id: "", slug: "", title: "", subtitle: "", theme: {}, status: "draft", sort: 0, isDefault: false };
    if (!previous) put(adminCreateExhibition, item, { row });
    const { writes } = put(adminPatchExhibition, item, { params: { id: row.id }, row });
    for (const [sql, values] of writes) for (const [, column, n] of sql.matchAll(/(\w+) = \$(\d+)/g)) if (["slug", "title", "subtitle", "theme", "status", "sort"].includes(column)) out[column] = column === "theme" ? JSON.parse(values[n - 1]) : values[n - 1];
    if (!previous) out.id = out.slug;
    return out;
  }
};
function gate(types, check) {
  return Object.freeze({
    about: Object.freeze({ museum: "stone", commit: "49ca607e7511f4e41083c22205bb64b88af574ab" }),
    types: Object.freeze(Object.keys(types)),
    normalise(type, item, previous = null, writer = {}) {
      if (!Object.hasOwn(types, type)) throw new Error(`This museum has no “${type}”.`);
      if (!isRecord2(item)) return refuse("", "A record must be an object.");
      return plain(types[type](plain(item), previous ? plain(previous) : null, writer));
    },
    check: (content, options = {}) => plain(check(plain(content), options))
  });
}

// .sutradhar/gate-stone.mjs
function sculpture(item, previous, writer) {
  const out = ask(() => guardPiece(previous, item, writer.restoring === true));
  if (previous?.held === true && !out.held && !writer.admin) refuse("held", "Only an admin can lift a hold.", true);
  return out;
}
var film = (item) => ({ id: "film", title: "Film", stops: renamed(() => normalizeFilm(item.stops)) });
function renamed(run) {
  try {
    return ask(run);
  } catch (e) {
    if (e.refusal) refuse(e.refusal.field.replace(/^film/, "stops"), e.refusal.message);
    throw e;
  }
}
var opening = (item) => isOpening(item.hour) ? { id: "opening", title: "Opening hour", hour: item.hour } : refuse("hour", "The opening hour is day, gold, night or local.");
var listing = (item) => ask(() => normalizeListing(item));
var gate_stone_default = gate({ sculptures: sculpture, film, opening, introduction: shared.introduction, listings: listing, makers: shared.makers, exhibitions: shared.exhibitions }, (content, { quick = false }) => {
  const out = [], pieces = [];
  for (const p of content.sculptures ?? bundledPieces()) {
    try {
      pieces.push(normalizePiece(p));
    } catch (e) {
      out.push({ level: "block", on: String(p.id), type: "sculptures", ...e.field ? { field: e.field } : {}, message: e.message });
    }
  }
  const stops = content.film?.[0]?.stops ?? FILM_STOPS;
  for (const p of checkContent({ pieces, film: stops }, { routes: !quick })) {
    const single = p.on === "film", whole = p.on === "route" || p.on === "collection";
    out.push({ ...p, ...single ? { type: "film", field: p.field?.replace(/^film/, "stops") } : whole ? {} : { type: "sculptures" } });
  }
  const now = new Map(pieces.map((p) => [p.id, p])), makers = content.makers && new Set(content.makers.map((m2) => m2.id));
  for (const l of content.listings ?? []) {
    const add = (field, message, level = "block") => out.push({ level, on: l.id, type: "listings", field, message });
    for (const p of problems(l)) add(p.field, p.message);
    if (l.piece) {
      const why = pieceRefusal(l.piece, now.get(l.piece));
      if (why) add("piece", why);
      else if (!isShown(now.get(l.piece))) add("piece", "It is not on show in the museum now, so visitors will not see its model.", "warn");
    }
    if (l.maker && makers && !makers.has(l.maker)) add("maker", "Choose a maker from the Makers page.");
  }
  return out;
});
export {
  gate_stone_default as default
};
