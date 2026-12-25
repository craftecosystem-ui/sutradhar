// Made by scripts/museums/make.mjs from metal's own code at 683ea27ea646112cb3b5b060b861d0a03628b497. Do not edit: change the museum, then make it again.
const NO_ENV = {}

// src/metal/world/collection.json
var collection_default = [
  { id: "00263509", title: "Krishna as a child, dancing", place: "Tamil Nadu, India", date: "12th to 14th century", material: "Copper, by the museum's catalogue", text: "Images like this one were shaped in wax and covered with clay; the wax was melted out and metal was poured into the space it left. Krishna, a form of the god Vishnu, dances as a small child. His open right hand is a sign of protection. Very similar figures from the same region show the child saint Sambandar, but he points to the sky. The museum's catalogue calls the metal copper; the page of the 3D model says bronze.", slot: "copper-1", height: 0.4919, real: 0.4919, model: "/pieces/00263509", credit: "Giravolt, Museu Etnològic i de Cultures del Món, Barcelona (loan of the Folch collection), MEB CF 4668", source: "https://sketchfab.com/3d-models/002635095eb14f929d74333806ab47d2", license: "CC BY 4.0", confirmed: true, sacred: true },
  { id: "55a10e60", title: "Jagiellonian Globe, with a clock inside", place: "France and perhaps Italy", date: "About 1510; the rings first half of the 16th century", material: "Copper, steel, bronze, gilding", text: "The globe and its rings were made of copper, bronze and steel, then engraved and gilded. A clockwork inside the globe moves a pointer that shows the place of the Sun, the date and the hour. The map shows the world as people in Europe knew it about 1510. A land south-east of India bears the words America noviter reperta, newly found America. The museum says that this is the first globe with the name America.", slot: "copper-2", height: 0.4292, real: 0.4292, model: "/pieces/55a10e60", credit: "Virtual Museums of Małopolska, Jagiellonian University Museum, Collegium Maius, MUJ-798-I", source: "https://sketchfab.com/3d-models/55a10e6015af4447a66f34b272d4bf1a", license: "CC BY 4.0", confirmed: true },
  { id: "b6b1ea06", title: "Copper coin of King Kanishka", place: "Kushan Empire", date: "127 to 150", material: "Copper", text: "It is a small disc of copper with a picture and words in relief on each side. On the front King Kanishka stands at a small altar and makes an offering. On the back the wind god Oado runs; he holds his cloak above him like a sail. The words are in the Bactrian language.", slot: "copper-3", height: 0.0257, real: 0.0257, model: "/pieces/b6b1ea06", credit: "Frank McMains, private collection, KBT2501", source: "https://sketchfab.com/3d-models/b6b1ea06d0094796bb5d93c1503257c8", license: "CC BY 4.0", confirmed: true },
  { id: "88b3bd9c", title: "Tinned copper basin", place: "Iran", date: "1800 to 1805, or 1600 to 1750", material: "Copper, tin, niello", text: "The copper basin was covered with tin; pictures and letters were engraved and filled with niello, a black metal paste. Angels, dancers and demons stand between lines of Arabic letters. A stamp under the base gives a date and a maker's mark. The museum in Hamburg bought the basin at the World's Fair in Vienna in 1873.", slot: "copper-4", height: 0.15, real: 0.15, model: "/pieces/88b3bd9c", credit: "Museum für Kunst und Gewerbe Hamburg, 1873.192", source: "https://sketchfab.com/3d-models/88b3bd9c38cc474e8738916f237e4d96", license: "CC0", confirmed: true },
  { id: "396bb981", title: "Vase in cloisonné", place: "China", date: "18th century", material: "Copper alloy, enamel, gilding", text: "Thin strips of metal were fixed on the vase, the small cells between them were filled with coloured glass powder, and it was fired and polished. This work is called cloisonné. It came to China from Byzantium, today Istanbul, between 1200 and 1400. The form is that of a much older bronze vessel, the hu. Lotus flowers and clouds stand on a turquoise ground; the foot and the rim are gilded.", slot: "copper-5", height: 0.2794, real: 0.2794, model: "/pieces/396bb981", credit: "Minneapolis Institute of Art, 2012.22.2", source: "https://sketchfab.com/3d-models/396bb981dc4d47d080d5af127826d206", license: "CC0", confirmed: true },
  { id: "46a7d32c", title: "Two small vases with flying cranes", place: "Japan", date: "Late 19th or early 20th century", material: "Copper, wire that may be silver, enamel", text: "Thin wires were fixed on the copper in the lines of the drawing; the small cells were filled with glass powder, fired and polished smooth. In Japan this work is called shippo, seven precious stones. The crane is a sign of long life in many countries of Asia. At the end of the 19th century vases like these were sent to the West in large numbers.", slot: "copper-6", height: 0.1852, real: 0.1852, model: "/pieces/46a7d32c", credit: "Virtual Museums of Małopolska, Manggha Museum of Japanese Art and Technology, MSITJM1142/1-2", source: "https://sketchfab.com/3d-models/46a7d32cb6a646f6a780a2c585773608", license: "CC BY 4.0", confirmed: true },
  { id: "42514874", title: "Snuff bottle with people from Europe", place: "China", date: "1736 to 1795", material: "Copper, enamel", text: "The picture was painted with enamel colours on a small bottle of copper. Such bottles held snuff, which is powdered tobacco, or medicine, and were carried along. The bottle bears the mark of the emperor Qianlong. The stopper is decorated with bats: in Chinese the words for bat and for good luck sound the same.", slot: "copper-7", height: 0.0703, real: 0.0703, model: "/pieces/42514874", credit: "Cleveland Museum of Art, 1991.126", source: "https://sketchfab.com/3d-models/4251487410334d168c7e1f6d8113c703", license: "CC0", confirmed: true },
  { id: "712d1e5c", title: "Cooking cauldron", place: "Kraków, Poland", date: "1996", material: "Copper sheet, iron", text: "It was forged from copper sheet; two rivets hold each of the two iron handles. A Romani craftsman from Romania made it in Kraków in 1996, and it was used for cooking. Copper pots need a thin coat of tin inside, because bare copper can poison food. In this one the tin was later polished away.", slot: "copper-8", height: 0.47, real: 0.47, model: "/pieces/712d1e5c", credit: "Virtual Museums of Małopolska, Museum of Tarnów Land, MT-E/2312", source: "https://sketchfab.com/3d-models/712d1e5c3a944dfba95bafcf92e0aeb2", license: "CC0", confirmed: true },
  { id: "4393d15c", title: "Percolator from a pharmacy", place: "", date: "19th century", material: "Copper", text: "Percolators were made of glass, pottery, copper sheet or steel; this one is of copper. A liquid ran slowly through plants in the vessel and took out of them what was needed for a medicine. In 1833 two pharmacists in Paris, Polydor Boullay and Pierre Jean Robiquet, showed why this works and built the first percolator. The cone shape comes from the making of sugar.", slot: "copper-9", height: 1.46, real: 1.46, model: "/pieces/4393d15c", credit: "Virtual Museums of Małopolska, Pharmacy Museum, Jagiellonian University Medical College in Kraków, KGZ 3896", source: "https://sketchfab.com/3d-models/4393d15c3ae94fde890cf9a9cff77bcf", license: "CC0", confirmed: true },
  { id: "de43d186", title: "Walking Buddha", place: "Thailand", date: "15th century", material: "Bronze, traces of paint", text: "In Thailand such bronzes were shaped over a core of clay around an iron frame. The Buddha walks and teaches, with lowered eyes. Walking Buddhas were made above all in the kingdom of Sukhothai, in the 14th and 15th centuries. Traces of paint are left on the bronze.", slot: "bronze-1", height: 1.2827, real: 1.2827, model: "/pieces/de43d186", credit: "Minneapolis Institute of Art, 31.115", source: "https://sketchfab.com/3d-models/de43d1860fe24ad0878c357d253df58b", license: "CC0", confirmed: true, sacred: true },
  { id: "05a8ca5e", title: "Two serpent heads from a litter", place: "Cambodia, probably Angkor", date: "12th century", material: "Bronze", text: "They were cast in bronze as fittings for the ends of poles. Poles with such heads carried a palanquin, a covered litter. Members of the royal family, priests and holy images travelled in it to a temple or in a procession. Naga is the Sanskrit word for serpent. The Khmer people tell that they descend from a naga princess and a prince from Java.", slot: "bronze-2", height: 0.269, real: 0.269, model: "/pieces/05a8ca5e", credit: "Cleveland Museum of Art, 1987.14", source: "https://sketchfab.com/3d-models/05a8ca5e91bd468eb07726086627b906", license: "CC0", confirmed: true },
  { id: "39a6a95b", title: "Set of bells with a diamond sign", place: "Southern borders of China", date: "4th to 2nd century BCE", material: "Bronze", text: "The bells were cast in one and the same size, and yet each gives a different tone. They have no clapper: they were struck from outside. A rope was perhaps tied around the two horns to hang them. The diamond on each bell is probably the sign of the people who made them, on the southern borders of China.", slot: "bronze-3", height: 0.2535, real: 0.2535, model: "/pieces/39a6a95b", credit: "Cleveland Museum of Art, 1998.77", source: "https://sketchfab.com/3d-models/39a6a95bf0da45b8961061432327b200", license: "CC0", confirmed: true },
  { id: "8f45c5ab", title: "Shengding, a vessel for cooked meat", place: "Xu, China", date: "6th century BCE", material: "Bronze", text: "The body was cast in a mould of several pieces; the six openwork dragons were made apart, by the lost-wax method. Cooked meat was put into it at ceremonies. It was one of seven vessels, each larger than the next, made for the ruler of the state of Xu in the east of China. The six dragons climb up towards the lid.", slot: "bronze-4", height: 0.5487, real: 0.5487, model: "/pieces/8f45c5ab", credit: "Minneapolis Institute of Art, 2005.92", source: "https://sketchfab.com/3d-models/8f45c5ab58794f4faca0c242f89fdf22", license: "CC0", confirmed: true },
  { id: "af15e798", title: "Ding, a vessel on three legs", place: "China", date: "About 1250 to 1046 BCE", material: "Bronze", text: "Vessels of this time were cast between a clay core and a clay mould made of several parts. Such vessels were used in rites. The mask with the staring eyes is called taotie. The museum says that the animals on these vessels stood for messengers to another world.", slot: "bronze-5", height: 0.2457, real: 0.2457, model: "/pieces/af15e798", credit: "Cleveland Museum of Art, 1962.281", source: "https://sketchfab.com/3d-models/af15e7980f9b4f718094fc2e16205d89", license: "CC0", confirmed: true },
  { id: "399da740", title: "Mirror with Ci Fei and the sea monsters", place: "China or Korea", date: "10th to 14th century", material: "Bronze", text: "The picture stands in relief on the back of a bronze disc with eight lobes; the plain side was the mirror. The hero Ci Fei travels on the Yangzi River and lifts his sword against sea monsters. The large words at the top say: Great and Resplendent is the Heaven.", slot: "bronze-6", height: 0.1723, real: 0.1723, model: "/pieces/399da740", credit: "Cleveland Museum of Art, 1995.376", source: "https://sketchfab.com/3d-models/399da740c8e844a6b998db53aaf511b6", license: "CC0", confirmed: true },
  { id: "21495772", title: "Gong, a vessel for wine", place: "China", date: "13th to 12th century BCE", material: "Bronze", text: "Vessels of this time were cast between a clay core and a clay mould made of several parts. People of high rank used it for wine in rites for their ancestors. The lid is a mythical beast; the long body of a dragon runs over it and curls at the end.", slot: "bronze-7", height: 0.1818, real: 0.1818, model: "/pieces/21495772", credit: "Minneapolis Institute of Art, 50.46.104a, b", source: "https://sketchfab.com/3d-models/21495772026148c8b7967aef3ea425fe", license: "CC0", confirmed: true },
  { id: "322c07af", title: "Animal that is lion and bull", place: "Iran", date: "1500 to 1000 BCE", material: "Bronze", text: "It was cast in bronze. The animal has the strength of the lion and the fertility of the bull. The museum thinks that it was worshipped in a temple or shrine.", slot: "bronze-8", height: 0.1515, real: 0.1515, model: "/pieces/322c07af", credit: "Cleveland Museum of Art, 1969.122", source: "https://sketchfab.com/3d-models/322c07af1caf4679a16b19475a405158", license: "CC0", confirmed: true, sacred: true, below: 0.0324 },
  { id: "f7343740", title: "Mule's head from a couch", place: "Greece", date: "2nd century BCE", material: "Bronze", text: "The bronze head was made as a fitting for the armrest of a couch. People lay on such couches at banquets. The mule wears ivy and a cloth of panther skin. Both belong to Dionysos, the god of wine.", slot: "bronze-9", height: 0.1847, real: 0.1847, model: "/pieces/f7343740", credit: "Cleveland Museum of Art, 1943.68", source: "https://sketchfab.com/3d-models/f7343740a0b749b38ba32dbf80397246", license: "CC0", confirmed: true },
  { id: "e78b31c8", title: "Celestial globe of Marcin Bylica", place: "Buda, today Budapest, Hungary", date: "1480", material: "Brass, bronze, gilding", text: "Hans Dorn forged this globe of brass and bronze in 1480, engraved it and gilded it. The ball turns on its axis. It shows 48 groups of stars and the Milky Way as a band of dots. A compass and a sundial lie on the square plate; an astrolabe, a flat map of the sky, stands on top. The globe belonged to Marcin Bylica, astrologer at the court of King Matthias Corvinus in Buda, who left it to the university in Kraków.", slot: "brass-1", height: 1.343, real: 1.343, model: "/pieces/e78b31c8", credit: "Virtual Museums of Małopolska, Jagiellonian University Museum, Collegium Maius, MUJ-1572-I", source: "https://sketchfab.com/3d-models/e78b31c82b33448792e3ec2ff78d394e", license: "CC BY 4.0", confirmed: true },
  { id: "d68c2760", title: "Ring of a Banjara woman", place: "Hampi, Karnataka, India", date: "About 2000", material: "Brass", text: "The ring was cast, cut, bent and soldered. Women of the Banjara people wear such rings. This one comes from Hampi. A student of ethnology brought it to Poland, and the museum bought it in 2001.", slot: "brass-2", height: 0.0203, real: 0.0203, model: "/pieces/d68c2760", credit: "Virtual Museums of Małopolska, Museum of Tarnów Land, MT-E/3684", source: "https://sketchfab.com/3d-models/d68c276066074a65b0f4af766120bfa2", license: "CC0", confirmed: true },
  { id: "bf101cec", title: "Signal trumpet", place: "Russia", date: "Before 1915", material: "Brass sheet", text: "It was pressed from brass sheet, and an eagle was engraved on it. Every company of soldiers had a trumpeter. The calls gathered the soldiers and sent them forward or back; one call asked the other side for a short truce. The trumpet was also played at feasts and at funerals.", slot: "brass-3", height: 0.0829, real: 0.0829, model: "/pieces/bf101cec", credit: "Virtual Museums of Małopolska, Ignacy Łukasiewicz Regional Museum in Gorlice, MRG PTTK, KW nr 2019", source: "https://sketchfab.com/3d-models/bf101cece57745799de0a5af62d1a9de", license: "CC BY 4.0", confirmed: true },
  { id: "530bd21e", title: "Astrolabe of a church treasurer", place: "", date: "14th century", material: "Brass", text: "Flat plates of brass were cut out, engraved with lines and signs, and held together by a pin and a wedge. An astrolabe is a map of the sky that can be turned. On the open plate 21 pointers stand for 21 stars. The plate below was made for places at 50 degrees north. With the scale on the back one measures how high a star stands. Its owner was Ludolf de Scicte, treasurer of the church at Einbeck in Germany.", slot: "brass-4", height: 0.2822, real: 0.2822, model: "/pieces/530bd21e", credit: "Virtual Museums of Małopolska, Jagiellonian University Museum, Collegium Maius, 4043; 41/V", source: "https://sketchfab.com/3d-models/530bd21edcdf4c4695cc4c8af856d6bf", license: "CC0", confirmed: true },
  { id: "385fa9f0", title: "Reflecting telescope", place: "London, United Kingdom", date: "Second half of the 18th century, before 1780", material: "Brass, glass, iron", text: "It comes from the workshop of Jesse Ramsden in London and is made of brass, glass and iron. Two curved mirrors stand in the tube. The large one gathers the light, the small one sends it back through a hole in the large one to the eye. James Gregory described this kind of telescope in 1663. King Stanisław August Poniatowski gave this one to the observatory in Kraków in 1780.", slot: "brass-5", height: 0.6814, real: 0.6814, model: "/pieces/385fa9f0", credit: "Virtual Museums of Małopolska, Jagiellonian University Museum, Collegium Maius, 4044; 42/V", source: "https://sketchfab.com/3d-models/385fa9f09a064c8b8d81e5085e2d76f4", license: "CC0", confirmed: true },
  { id: "4b8e1759", title: "Quintant, to measure the height of stars", place: "Munich, Germany", date: "First half of the 19th century, before 1820", material: "Brass, glass, iron", text: "It comes from the workshop of Joseph von Utzschneider and Joseph Liebherr in Munich and is made of brass, glass and iron. Mirrors bring the picture of a star down to the horizon; the scale on the arc then shows how high the star stands. The arc is the fifth part of a circle, and the name comes from that. Józef Łęski, head of the observatory in Kraków, brought the instrument there in 1820.", slot: "brass-6", height: 0.3955, real: 0.3955, model: "/pieces/4b8e1759", credit: "Virtual Museums of Małopolska, Jagiellonian University Museum, Collegium Maius, 4103; 103/V", source: "https://sketchfab.com/3d-models/4b8e17593bd5457aaa958a85c1e5440d", license: "CC BY 4.0", confirmed: true },
  { id: "si-c7c58", title: "Alto saxophone of Charlie Parker", place: "Cleveland, Ohio, United States", date: "About 1947", material: "Brass, silver, mother of pearl, cork", text: "The body is of brass; the bell is of silver, engraved with flowers and with the name of the player. The H. N. White Company in Cleveland made it for the jazz musician Charlie Parker, after an agreement of December 1947. It was the last saxophone that Parker owned. Some of the keys are inlaid with mother of pearl.", slot: "brass-7", height: 0.6643, real: 0.6643, model: "/pieces/si-c7c58", credit: "Smithsonian Institution, National Museum of African American History and Culture", source: "https://nmaahc.si.edu/object/nmaahc_2019.10.1a-g", license: "CC0", confirmed: true },
  { id: "fd59ac58", title: "Two bells for a horse or a donkey", place: "Bulgaria", date: "1990s", material: "Brass, lead", text: "Each bell was cast in brass in one piece and then worked; the clapper is of lead. The bells hung on the collar of the animal and told people that a cart was coming. Each bell swings in a ring, and a bird with open wings sits on the ring. The museum bought the pair in 1998 from a Romani brass worker in Bulgaria.", slot: "brass-8", height: 0.12, real: 0.12, model: "/pieces/fd59ac58", credit: "Virtual Museums of Małopolska, Museum of Tarnów Land, MT-E/3506/1-2", source: "https://sketchfab.com/3d-models/fd59ac589cd7446e85a9661d77367066", license: "CC0", confirmed: true },
  { id: "36abcaca", title: "Sheet with peacocks", place: "A Roman province, probably in the east of what is now France", date: "3rd century", material: "Brass", text: "It is a sheet of brass; how the peacocks were worked into it is not told. It was made in the 3rd century in a province of the Roman Empire, probably in the east of what is now France. It came into a river at Castrop-Rauxel in Germany between 300 and 370. The river arm filled with mud, and the sheet was found there in 2009.", slot: "brass-9", height: 0.0669, real: 0.0669, model: "/pieces/36abcaca", credit: "LWL-Archaeologie, Zentrales Fundarchiv der LWL-Archäologie für Westfalen, Münster", source: "https://sketchfab.com/3d-models/36abcaca380d40acaedf48b3dbf2ec51", license: "CC0", confirmed: true },
  { id: "8aed0978", title: "Openwork throne with a sun and the sign Om", place: "India", date: "", material: "A golden metal, not named", text: "It is openwork in a golden metal; how it was made is not told. Rays stand around a disc with the sign Om, and the disc rises above a throne. The state of India gave the work to the museum in Gothenburg.", slot: "thread-1", height: 0.2047, real: 0.2047, model: "/pieces/8aed0978", credit: "Världskulturmuseerna, Världskulturmuseet, Gothenburg, 1989.04.0030", source: "https://sketchfab.com/3d-models/8aed09780cf840de8ba7634b2f7174f7", license: "CC BY 4.0", confirmed: true, sacred: true },
  { id: "8dec5f5b", title: "Two small pillars from a stupa", place: "Densatil Monastery, Tibet", date: "15th century", material: "Bronze, gilding", text: "The openwork pillars were made of bronze and gilded. They stood between the steps of a stupa, a sacred Buddhist monument, in the monastery of Densatil. Bodhisattvas with four arms looked out at the visitors. Behind them, where no visitor could see it, a goddess plays a drum and another holds a lotus for the stupa. A Tibetan syllable at the top tells where each pillar belongs.", slot: "thread-2", height: 0.4129, real: 0.4129, model: "/pieces/8dec5f5b", credit: "Cleveland Museum of Art, 2011.144", source: "https://sketchfab.com/3d-models/8dec5f5b64db4252894aaa34f69a1528", license: "CC0", confirmed: true, sacred: true, below: 0.0187 },
  { id: "pit-1987.33.1", title: "Gold weight in the form of two sandals", place: "Ghana", date: "", material: "Brass", text: "The sandals were shaped in wax, the wax was covered with clay and melted out, and brass was poured in. With such weights Asante traders weighed gold dust on a small scale. Gold dust was the money of the region until 1899. The weights have the forms of animals, people and things of every day; this one weighs 29 grams.", slot: "thread-3", height: 0.0253, real: 0.0253, model: "/pieces/pit-1987.33.1", credit: "Louisa Minkin, Thomas Allison, Pitt Rivers Museum, Oxford, 1987.33.1", source: "https://figshare.arts.ac.uk/articles/media/Pitt_Rivers_Museum_1987_33_1_Copper_alloy_weight_for_weighing_gold_in_the_shape_of_a_pair_of_sandals/25020770", license: "CC BY 4.0", confirmed: true },
  { id: "pit-1987.33.19", title: "Gold weight in the form of a stool", place: "Ghana", date: "", material: "Copper alloy", text: "The stool was shaped in wax, the wax was covered with clay and melted out, and a copper alloy was poured in. The owner knew the value of every weight, even in a set of more than a hundred. When a weight came out too light, a little brass was added; when it was too heavy, some was taken away. This one weighs 38 grams.", slot: "thread-4", height: 0.0291, real: 0.0291, model: "/pieces/pit-1987.33.19", credit: "Louisa Minkin, Thomas Allison, Pitt Rivers Museum, Oxford, 1987.33.19", source: "https://figshare.arts.ac.uk/articles/media/Pitt_Rivers_Museum_Object_number1987_33_19_Copper_alloy_weight_for_weighing_gold_in_the_shape_of_a_stool/25021121", license: "CC BY 4.0", confirmed: true },
  { id: "ed831937", title: "Bracelet of a Banjara woman", place: "Hampi, Karnataka, India", date: "About 2000", material: "Brass, cotton", text: "Pieces of brass were cut, bent and soldered into beads, and the beads were sewn on a band of cotton. Women of the Banjara people wear such bracelets. This one comes from Hampi. A student of ethnology brought it to Poland, and the museum bought it in 2001. It lies open here, as it was scanned; its string is not tied.", slot: "thread-5", height: 0.0208, real: 0.0208, model: "/pieces/ed831937", credit: "Virtual Museums of Małopolska, Museum of Tarnów Land, MT-E/3693", source: "https://sketchfab.com/3d-models/ed8319373e6c4254ac0b398866fde6fb", license: "CC0", confirmed: true },
  { id: "db9e1456", title: "Garuda, an end piece", place: "Cambodia", date: "12th to 13th century", material: "Bronze", text: "It is an end piece of bronze in the form of Garuda; how it was made is not told. Garuda is part human and part bird, and carries the god Vishnu. The museum calls the style of the piece Bayon.", slot: "thread-6", height: 0.1778, real: 0.1778, model: "/pieces/db9e1456", credit: "Minneapolis Institute of Art, 70.11", source: "https://sketchfab.com/3d-models/db9e1456641a4a31bef13e34da9021d5", license: "CC0", confirmed: true, sacred: true },
  { id: "ab195eaf", title: "Bell in the form of an insect", place: "Coclé, Panama", date: "400 to 1100", material: "Gold", text: "It was cast in gold. The small pendant is a bell. The insect has fourteen legs; it may join an animal of the sea with a beetle. People in Panama began to work gold almost 2,000 years ago.", slot: "thread-7", height: 0.0245, real: 0.0245, model: "/pieces/ab195eaf", credit: "Cleveland Museum of Art, 2015.12", source: "https://sketchfab.com/3d-models/ab195eaf070b43f2b647c96a70a169f0", license: "CC0", confirmed: true },
  { id: "bb5d1a75", title: "Pendant of a man with antlers", place: "Darién or Venado Beach, Panama", date: "400 to 700", material: "Gold", text: "The figure was shaped in wax, covered with clay and cast in gold: the lost-wax method. The figure has the body of a man, the antlers of a stag and a snout that may be that of a wild cat. The hair is made of plaited snakes, whose heads lie on the shoulders. The tongue hangs out; the museum thinks of anger or of death.", slot: "thread-8", height: 0.0769, real: 0.0769, model: "/pieces/bb5d1a75", credit: "Cleveland Museum of Art, 1946.80", source: "https://sketchfab.com/3d-models/bb5d1a75ed0e4068b9b965e4b6eb5945", license: "CC0", confirmed: true },
  { id: "zen4560326", title: "Round ornament from a monastery", place: "Probably Iceland", date: "Shortly before 1300", material: "Metal, not named; gilding", text: "Its parts are tied together with wire; it was engraved, cut through and gilded in some places. Such a round ornament is called a kinga. It was found at Skriðuklaustur, the place of an old monastery, before the excavation there began.", slot: "thread-9", height: 0.043, real: 0.043, model: "/pieces/zen4560326", credit: "Catherine Anne Cassidy, Skúli Gunnarsson, Alan Miller, Iain Oliver, National Museum of Iceland, 7229", source: "https://zenodo.org/records/4560326", license: "CC BY 4.0", confirmed: true },
  { id: "b18ec4cc", title: "Screen with a violin player", place: "Cleveland, Ohio, United States", date: "1930", material: "Steel, brass, silver and gold plating, velvet", text: "The Rose Iron Works in Cleveland made the screen of steel and brass and plated parts of it with silver and gold. The designer Paul Fehér drew it. Martin Rose, who founded the works, had learned ornamental metalwork in Vienna. The museum finds that the figure in the middle recalls the jazz singer Josephine Baker.", slot: "iron-1", height: 1.568, real: 1.568, model: "/pieces/b18ec4cc", credit: "Cleveland Museum of Art, 2020.216", source: "https://clevelandart.org/art/2020.216", license: "CC0", confirmed: true },
  { id: "de271b80", title: "Kacip, scissors for areca nuts", place: "Java, Indonesia", date: "Early 20th century", material: "Steel", text: "The scissors are of steel; how they were worked is not told. They cut the nut of the areca palm into thin slices. The slices are wrapped with lime in a betel leaf, and the leaf is chewed. To offer betel is a sign of welcome and respect. The zoologist Michał Siedlecki, who stayed on Java in 1907 and 1908, brought them to Poland.", slot: "iron-2", height: 0.0527, real: 0.0527, model: "/pieces/de271b80", credit: "Virtual Museums of Małopolska, Ethnographic Museum in Kraków, 36174/MEK", source: "https://sketchfab.com/3d-models/de271b808cfe4e398b0c5770ff6603a0", license: "CC0", confirmed: true },
  { id: "f8914000", title: "Mace with a dagger in its handle", place: "Persia, today Iran", date: "First half of the 17th century", material: "Steel, gilding", text: "The mace was forged of steel, cut through with a pattern of plants, and partly gilded. The head has six blades. The handle is hollow and hides a dagger. In the Polish army of the 17th and 18th centuries such a mace showed the rank of an officer. By tradition this one belonged to the commander Stefan Czarniecki, who died in 1665.", slot: "iron-3", height: 0.6546, real: 0.6546, model: "/pieces/f8914000", credit: "Virtual Museums of Małopolska, Wawel Royal Castle – National Art Collection, ZKWawel 167", source: "https://sketchfab.com/3d-models/f8914000ccfe413298c332c4e43dcd83", license: "CC0", confirmed: true },
  { id: "05ba93c6", title: "Sword guard with a plum tree", place: "", date: "", material: "", text: "It is a flat plate of metal with a hole for the blade; how it was made is not told. The guard sits between the handle and the blade of a sword. This one was most probably made for a katana, a long sword that was worn in the belt with the edge upwards. The picture shows Yoshitsune, Benkei and a plum tree.", slot: "iron-4", height: 0.075, real: 0.075, model: "/pieces/05ba93c6", credit: "Museum für Kunst und Gewerbe Hamburg, 1885.1057", source: "https://sketchfab.com/3d-models/05ba93c652524bd3a31d57306e84835b", license: "CC BY 4.0", confirmed: true },
  { id: "0bc8645f", title: "Two candelabra of cut steel", place: "Tula, Russia", date: "About 1790 to 1795", material: "Steel, gold, silver", text: "Beads of steel were cut with many small faces, like diamonds, and polished; other parts were covered with gold and silver. Gun makers in the town of Tula made such things beside their weapons. Empress Catherine the Great sent some of them to England to study this work. She ordered pieces from Tula as gifts for rulers and envoys.", slot: "iron-5", height: 0.4072, real: 0.4072, model: "/pieces/0bc8645f", credit: "Cleveland Museum of Art, 2010.2", source: "https://sketchfab.com/3d-models/0bc8645f4e6c4289a666d258f39f816a", license: "CC0", confirmed: true },
  { id: "zen17749998", title: "Iron for clothes, with a rooster", place: "", date: "Second half of the 19th or first half of the 20th century", material: "Cast iron", text: "It was cast in iron. Glowing coals were put inside to heat it, and it pressed clothes smooth. A rooster sits on the top. It stands in Raykova House, a museum in the town of Tryavna in Bulgaria.", slot: "iron-6", height: 0.2148, real: 0.2148, model: "/pieces/zen17749998", credit: "Miladinov, Peter, Kamburov, Cyril, Specialized Museum of Carving and Iconography, Tryavna, Bulgaria (Raykova House)", source: "https://zenodo.org/records/17749998", license: "CC BY 4.0", confirmed: true },
  { id: "f79b558e", title: "Ploughshare", place: "Found at Büren-Steinhausen, Germany", date: "First half of the 14th century", material: "Iron", text: "It is of iron; how the smith worked it is not told. The share is the part of a plough that cuts the soil. It weighs almost three kilograms. It was found in 1986 or 1987 at Diderikeshusen, a village in Germany that its people had left long ago.", slot: "iron-7", height: 0.0486, real: 0.0486, model: "/pieces/f79b558e", credit: "LWL-Archaeologie, LWL-Museum für Archäologie, Herne", source: "https://sketchfab.com/3d-models/f79b558e193c42d3959617deda1b848e", license: "CC0", confirmed: true },
  { id: "0fc3feb7", title: "Helmet of the Civic Guard of Bologna", place: "Italy", date: "About 1580 to 1600", material: "Steel, black paint", text: "It was made of steel, and parts of it were painted black. The black paint and the bare steel together make the pattern. A helmet of this form is called a burgonet. The Civic Guard of the town of Bologna wore it.", slot: "iron-8", height: 0.2881, real: 0.2881, model: "/pieces/0fc3feb7", credit: "Cleveland Museum of Art, 1916.891", source: "https://sketchfab.com/3d-models/0fc3feb792c6464ca744e5e6548894e9", license: "CC0", confirmed: true },
  { id: "82596352", title: "Chisanji, an instrument for the thumbs", place: "Democratic Republic of the Congo or Angola", date: "Late 19th century", material: "Wood, iron, wire", text: "Keys of iron were fixed with wire on a carved body of wood. The player plucks the keys with the thumbs. A man rides on an animal with four legs. His hat tells that he is probably a trader who travelled far.", slot: "iron-9", height: 0.2021, real: 0.2021, model: "/pieces/82596352", credit: "Cleveland Museum of Art, 1915.495", source: "https://sketchfab.com/3d-models/82596352e4c849508593bf8c6e37340b", license: "CC0", confirmed: true },
  { id: "81a15818", title: "Bidri box for paan", place: "Bidar, Karnataka, India", date: "About 1700", material: "Zinc alloy, silver", text: "The box was cast in an alloy of zinc, silver was laid over it in zigzag bands, and the ground was turned black. Bidri has its name from the town of Bidar. The box is a pandan; it holds paan: areca nut with lime and spices, wrapped in a betel leaf and chewed after a meal. Paan has been eaten in India for more than 2,000 years. The other works in this bell are not bidri: they show how other lands set one metal into another.", slot: "bidri-1", height: 0.1081, real: 0.1081, model: "/pieces/81a15818", credit: "Cleveland Museum of Art, 2020.206", source: "https://sketchfab.com/3d-models/81a1581843af42c193ae66eeb5830fc9", license: "CC0", confirmed: true },
  { id: "4d4dfba6", title: "Cup with letters made of people and animals", place: "Iran", date: "1200 to 1221", material: "Brass, silver", text: "The cup is of brass, and silver was set into the brass. The letters around the rim are made of people, animals and birds. This way of writing began in the 12th century in the north-east of Iran or in Afghanistan. The small figures in the bands stand for the twelve signs of the zodiac. The museum calls it the Wade Cup, after J. H. Wade, whose money bought it.", slot: "bidri-2", height: 0.0993, real: 0.0993, model: "/pieces/4d4dfba6", credit: "Cleveland Museum of Art, 1944.485", source: "https://sketchfab.com/3d-models/4d4dfba6506d40b09b7eb34c642afab7", license: "CC0", confirmed: true },
  { id: "6469bce9", title: "Incense burner with a lid", place: "Henan or Hebei province, China", date: "About the 2nd century BCE", material: "Bronze, gold, silver, turquoise, carnelian", text: "The burner is of bronze; gold, silver and the stones turquoise and carnelian were set into it. Incense was burned in it. Between the patterns small scenes tell stories. In Chinese such a burner is called xianglu.", slot: "bidri-3", height: 0.179, real: 0.179, model: "/pieces/6469bce9", credit: "The Smithsonian Institution, National Museum of Asian Art, Smithsonian, F1947.15a-b", source: "https://sketchfab.com/3d-models/6469bce920fc45abbb065eb6915d7ce4", license: "CC0", confirmed: true },
  { id: "a61a3ecc", title: "Lei, a vessel for wine", place: "China", date: "Late 4th century BCE", material: "Bronze, gold, silver, copper", text: "Gold, silver and copper were set into the bronze in a pattern like woven cloth. The pattern is made of dragons and birds, drawn so simply that one hardly knows them. On older vessels animals had a meaning in rites; here the pattern was also made to please the eye.", slot: "bidri-4", height: 0.2481, real: 0.2481, model: "/pieces/a61a3ecc", credit: "Minneapolis Institute of Art, 50.46.112", source: "https://sketchfab.com/3d-models/a61a3eccbeb3492caaa5d80edb8c8df0", license: "CC0", confirmed: true },
  { id: "d31e7161", title: "Ding, a vessel for food, with silver", place: "China", date: "5th century BCE", material: "Bronze, silver", text: "Silver was set into the bronze in fine lines. A ding is a vessel for food that stands on three legs. The lid is shown lifted, as it was scanned.", slot: "bidri-5", height: 0.1804, real: 0.1804, model: "/pieces/d31e7161", credit: "Minneapolis Institute of Art, 50.46.76a, b", source: "https://sketchfab.com/3d-models/d31e7161afb947269980ec8a311ae33e", license: "CC0", confirmed: true },
  { id: "4ec3a01b", title: "Bianhu, a flat flask for wine", place: "China", date: "5th century BCE", material: "Bronze, copper", text: "Carved stamps of fired clay were pressed into the soft clay mould; they gave the bronze its pattern of small curls. The triangles on the neck and on the bands are of copper, set into the bronze. The bands divide the flask like a wall of bricks.", slot: "bidri-6", height: 0.3396, real: 0.3396, model: "/pieces/4ec3a01b", credit: "Minneapolis Institute of Art, 50.46.99", source: "https://sketchfab.com/3d-models/4ec3a01b3ee64562a9eeb3e098d4402e", license: "CC0", confirmed: true },
  { id: "717a24b2", title: "Standing figure that held a lamp", place: "China", date: "5th to 4th century BCE", material: "Bronze, gold", text: "The small figure is of bronze, and gold was set into it. The bent fingers form a ring. The shaft of an oil lamp once stood in it. Figures of people in bronze were rare in China at this time.", slot: "bidri-7", height: 0.1318, real: 0.1318, model: "/pieces/717a24b2", credit: "Minneapolis Institute of Art, 2003.140.3", source: "https://sketchfab.com/3d-models/717a24b2b03c4a58a581eed26f590897", license: "CC0", confirmed: true },
  { id: "0fd4f91f", title: "Hercules with the lion's skin", place: "Rome, Italy", date: "About 30 BCE to 20 CE", material: "Bronze, silver, copper", text: "The figure is of bronze; silver and copper were set into it. Hercules carries over his arm the skin of the lion that he killed. He held a club in his right hand; most of it is lost. Roman artists often showed him as a man of middle age.", slot: "bidri-8", height: 0.1676, real: 0.1676, model: "/pieces/0fd4f91f", credit: "Cleveland Museum of Art, 1987.2", source: "https://sketchfab.com/3d-models/0fd4f91f65c84953a29d6b8beb496cab", license: "CC0", confirmed: true, below: 0.0203 },
  { id: "88430fc4", title: "Woman of the sea", place: "Greece", date: "Late 3rd century BCE", material: "Bronze, copper", text: "Copper was set into the bronze for the lips, the eyes and the gills. The relief was fixed on a larger object. The woman wears a dress of seaweed and has gills and webbed ears. She may be a Tritoness, a small goddess of the sea, or Scylla, a sea monster. In this time creatures of the sea often decorated vessels of metal.", slot: "bidri-9", height: 0.2236, real: 0.2236, model: "/pieces/88430fc4", credit: "Cleveland Museum of Art, 1985.184", source: "https://sketchfab.com/3d-models/88430fc4cd9a4ab9829daca1d56691aa", license: "CC0", confirmed: true },
  { id: "c03c9b68", title: "Table fountain with wheels and bells", place: "Paris, France", date: "About 1320 to 1340", material: "Silver, gilding, enamel", text: "Cast parts and bent sheets of gilded silver were put together, and small pictures in enamel were fixed on them. Water moved small wheels, and little bells rang. The fountain stood on a table and entertained the guests of a rich house. It has the form of a Gothic building with arches and towers. Many such fountains were made in the Middle Ages; this is the most complete one that is known.", slot: "silver-1", height: 0.3427, real: 0.3427, model: "/pieces/c03c9b68", credit: "Cleveland Museum of Art, 1924.859", source: "https://sketchfab.com/3d-models/c03c9b6836aa42328803baeef085be40", license: "CC0", confirmed: true, below: 0.0335 },
  { id: "5802382f", title: "Plate with a winged griffin", place: "Sogdia, Central Asia", date: "6th to 7th century", material: "Silver", text: "How this plate was made is not told; silver plates from Iran of the same time were hammered and then worked with small tools. The griffin, an animal of stories, has wings. Sogdia lay in Central Asia, in what is now Uzbekistan and Tajikistan. Its craftspeople settled in many places across Asia.", slot: "silver-2", height: 0.2906, real: 0.2906, model: "/pieces/5802382f", credit: "Cleveland Museum of Art, 1967.34", source: "https://sketchfab.com/3d-models/5802382f24eb490caacbcb0e1de3fb22", license: "CC0", confirmed: true },
  { id: "4848ad09", title: "Drinking horn", place: "Central Asia or Tibet", date: "About 700", material: "Silver, gilded foil", text: "The pattern was hammered out from the back, and gilded foil was fixed on it with heat and pressure. Such a drinking horn is called a rhyton. Craftspeople from Sogdia, today Uzbekistan and Tajikistan, were known for this work. Vines, rows of small beads, hearts and animals belong to their patterns.", slot: "silver-3", height: 0.161, real: 0.161, model: "/pieces/4848ad09", credit: "Cleveland Museum of Art, 1988.67", source: "https://sketchfab.com/3d-models/4848ad09914c491b873d61d493624cd4", license: "CC0", confirmed: true },
  { id: "3244236d", title: "Vase from the same set as the drinking horn", place: "Central Asia or Tibet", date: "About 700", material: "Silver, gilded foil", text: "The pattern was hammered out from the back, and gilded foil was fixed on it with heat and pressure. The vase and the drinking horn beside it were made for banquets. In the time of the Tang rulers of China, goods and craftspeople travelled between China, Tibet and Central Asia, and the patterns travelled with them.", slot: "silver-4", height: 0.2278, real: 0.2278, model: "/pieces/3244236d", credit: "Cleveland Museum of Art, 1988.67", source: "https://sketchfab.com/3d-models/3244236d1e1e4f20a296dc21f548b67e", license: "CC0", confirmed: true },
  { id: "f3553efb", title: "Vessel with the heads of a woman and a water buffalo", place: "Iran, or Kabul in Afghanistan", date: "500 to 700", material: "Silver, gilding, glass", text: "The vessel is of silver; parts of it were gilded with the help of mercury, and glass was set into the earrings. It was filled at the top; the drink ran out of a spout in front. Words on the back give its weight, which is still about 700 grams. Many scholars think that the woman may be the Indian goddess Durga, who killed the buffalo demon, but nobody knows for sure.", slot: "silver-5", height: 0.2157, real: 0.2157, model: "/pieces/f3553efb", credit: "Cleveland Museum of Art, 1964.96", source: "https://sketchfab.com/3d-models/f3553efbaea545eaba7dcb37d692022e", license: "CC0", confirmed: true },
  { id: "57ba611b", title: "Dish with a king hunting lions", place: "Iran", date: "400 to 600", material: "Silver, gilding", text: "Dishes like this one were hammered from silver, worked with punches and chisels, and gilded with gold and mercury. The king is Hormizd II of Iran, who ruled from 303 to 309; his crown with an eagle tells who he is. The dish was made long after his death, perhaps for Hormizd III. Hunting lions was a sport of kings.", slot: "silver-6", height: 0.0461, real: 0.0461, model: "/pieces/57ba611b", credit: "Cleveland Museum of Art, 1962.150", source: "https://sketchfab.com/3d-models/57ba611b823b4f9691262876d3ebb9a3", license: "CC0", confirmed: true },
  { id: "928b2980", title: "Punch-marked coin", place: "India", date: "322 to 185 BCE", material: "Silver", text: "Each sign was punched into the small piece of silver with a punch of its own. Punch-marked coins are the first coins of India of which there is a record. This one is from the time of the Maurya kings and weighs 3.3 grams.", slot: "silver-7", height: 0.0122, real: 0.0122, model: "/pieces/928b2980", credit: "Frank McMains", source: "https://sketchfab.com/3d-models/928b298099a2411a89d4a5946c197b34", license: "CC BY 4.0", confirmed: true },
  { id: "19d374be", title: "Rupee in the name of Shah Alam II", place: "Chhatarpur, India", date: "1767 to 1771", material: "Silver", text: "It is a thick disc of silver with raised letters on both sides. The coin names Shah Alam II and comes from the princely state of Chhatarpur. It was made in the 11th year of his rule and weighs 11.2 grams.", slot: "silver-8", height: 0.0193, real: 0.0193, model: "/pieces/19d374be", credit: "Frank McMains", source: "https://sketchfab.com/3d-models/19d374beda1f4e88a34f8e829f3c6e45", license: "CC BY 4.0", confirmed: true },
  { id: "a254ffe2", title: "Cup in the form of a raft", place: "China", date: "14th or 15th century", material: "Silver", text: "The cup was put together from several pieces of hammered silver, soldered, and worked over with fine lines. The raft is a hollow tree trunk, and it was made to hold wine. The man in it is believed to be Zhang Qian. In the story he lost his way in the Milky Way and met the Weaving Maid, who gave him a stone from her loom. He holds the stone in his hand.", slot: "silver-9", height: 0.1616, real: 0.1616, model: "/pieces/a254ffe2", credit: "Cleveland Museum of Art, 1977.7", source: "https://sketchfab.com/3d-models/a254ffe2ee5f4512a034e666b5eee4bd", license: "CC0", confirmed: true },
  { id: "d9b3c2dd", title: "Crown from the tomb Cheonmachong", place: "Korea, kingdom of Silla", date: "", material: "Gold, jade", text: "The crown is of gold, with curved pieces of jade, golden discs and golden thread. The three uprights in front have the form of the Chinese sign for mountain. The two behind look like antlers. Crowns of this form are typical for the kingdom of Silla in Korea.", slot: "gold-1", height: 0.3245, real: 0.3245, model: "/pieces/d9b3c2dd", credit: "KOREA HERITAGE SERVICE [KHS]", source: "https://sketchfab.com/3d-models/d9b3c2ddf8464605a8dd9e9b0f2b5f3e", license: "CC BY 4.0", confirmed: true },
  { id: "26dee141", title: "Plaque with the head of a god", place: "North coast of Peru, perhaps Chongoyape", date: "About 500 to 200 BCE", material: "Gold", text: "The plaque was hammered from gold and cut out. It shows the head of a powerful god of the Chavín people, with fangs. The fur of the god has turned into sixteen snakes, which run around the edge. Gold has been hammered in the Andes since 1500 BCE.", slot: "gold-2", height: 0.1232, real: 0.1232, model: "/pieces/26dee141", credit: "Cleveland Museum of Art, 1938.431", source: "https://sketchfab.com/3d-models/26dee141e6024655b6cee75414203a1d", license: "CC0", confirmed: true },
  { id: "c0ee4ef3", title: "Chain of Alexandra", place: "Byzantine Empire", date: "6th century", material: "Gold", text: "The links were cast, cut, punched and soldered. Aleksandra Olelkówna, the daughter of a prince of Slutsk and Kyiv, gave the chain to the university in Kraków on 6 April 1460. In 1794, during the uprising of Tadeusz Kościuszko, it was taken away to be melted down. The scholar Jan Śniadecki recognised it among other treasure and bought it back.", slot: "gold-3", height: 0.1131, real: 0.1131, model: "/pieces/c0ee4ef3", credit: "Virtual Museums of Małopolska, Jagiellonian University Museum, Collegium Maius, MUJ-1295-A", source: "https://sketchfab.com/3d-models/c0ee4ef32ba044d893f96214712221f1", license: "CC BY 4.0", confirmed: true },
  { id: "3c65b1b7", title: "Scarab", place: "Egypt", date: "1980 to 1801 BCE", material: "Gold", text: "It is of gold; how it was made is not told. A scarab is an amulet in the form of a beetle. It stood for Khepri, the god of the morning sun. This one is only a little more than one centimetre long and almost 4,000 years old.", slot: "gold-4", height: 98e-4, real: 98e-4, model: "/pieces/3c65b1b7", credit: "Cleveland Museum of Art, 1914.748", source: "https://sketchfab.com/3d-models/3c65b1b714eb4dcbb4fa973d992db67c", license: "CC0", confirmed: true },
  { id: "zen20371912", title: "Gold coin of Emperor Valentinian I", place: "Struck at Antioch, found at Kapulukaya", date: "367 to 375", material: "Gold", text: "The coin was struck in the mint at Antioch. It was found with twenty other gold coins in a clay vessel at Kapulukaya. The latest of them was struck between 376 and 378, so the vessel was closed after that. A gold coin of this kind is called a solidus.", slot: "gold-5", height: 0.0202, real: 0.0202, model: "/pieces/zen20371912", credit: "Baker, May, Cizmeli Ogun, Zeynep, Aslan, Sinem, Erimtan Archaeology and Arts Museum, Env No. 1", source: "https://zenodo.org/records/20371912", license: "CC BY 4.0", confirmed: true },
  { id: "1ca2ab06", title: "Snuff box of a queen", place: "France", date: "1728 to 1729", material: "Gold, lapis lazuli", text: "Juste-Aurèle Meissonnier made the box of gold and set lapis lazuli, a blue stone, into it. Such boxes held snuff, scented tobacco powder, and were given as costly gifts. This one was made for Maria Anna of Neuburg, the widow of King Charles II of Spain; the arms of both are on the lid. Only two works with the maker's mark of Meissonnier are known.", slot: "gold-6", height: 0.0305, real: 0.0305, model: "/pieces/1ca2ab06", credit: "Cleveland Museum of Art, 2026.12", source: "https://sketchfab.com/3d-models/1ca2ab06dcc04f8ea615736b93c5473d", license: "CC0", confirmed: true },
  { id: "3864c014", title: "Snuff box with painted pictures", place: "France", date: "1756 to 1757", material: "Gold, enamel", text: "The gold was cut away in places and filled with clear enamel; the small pictures were painted in enamel straight on the metal. The doves and the borders of flowers show the first way of working, the pictures show the second. The box held snuff, a powder of tobacco. François-Guillaume Tiron worked together with his brother Jean-Marie, who also made gold boxes.", slot: "gold-7", height: 0.0346, real: 0.0346, model: "/pieces/3864c014", credit: "Cleveland Museum of Art, 1958.125", source: "https://sketchfab.com/3d-models/3864c01474c24d2cbb5ad5e62fe37677", license: "CC BY 4.0", confirmed: true },
  { id: "5bf26e20", title: "Pendant of gold wire", place: "Found at Tivissa, Spain", date: "5th to 3rd century BCE", material: "Gold", text: "It was made in filigree, a work with fine wires of gold. The pendant belonged to a piece of jewellery of which six parts are left. It comes from Castellet de Banyoles, a fortified town of the Iberians in the north-east of Spain.", slot: "gold-8", height: 0.03, real: 0.03, model: "/pieces/5bf26e20", credit: "Museu Nacional Arqueològic de Tarragona, MNAT 6921", source: "https://sketchfab.com/3d-models/5bf26e2074074ab0a6fef47aee9b7c63", license: "CC BY 4.0", confirmed: true },
  { id: "f5f6785f", title: "Flat pocket watch", place: "Paris, France", date: "Early 19th century", material: "Gold, brass, silver, rubies, enamel", text: "The workshop of Lépine in Paris built it; the case is of gold, engraved with flowers and covered with enamel. In 1770 Jean-Antoine Lépine put all the parts of a watch side by side in one flat layer, so that the watch fitted into the pocket of a waistcoat. This watch has the number 15269, a silver dial and four rubies in its clockwork.", slot: "gold-9", height: 0.058, real: 0.058, model: "/pieces/f5f6785f", credit: "Virtual Museums of Małopolska, Jagiellonian University Museum, Collegium Maius, 1726; 1439/V", source: "https://sketchfab.com/3d-models/f5f6785f33234709bc297ee27725d5d0", license: "CC0", confirmed: true },
  { id: "83f15d05", title: "Ganesha", place: "South India", date: "About 1070", material: "Bronze", text: "Images like this one were shaped in wax, covered with clay and cast in bronze, mostly solid. Ganesha is the son of Shiva and Parvati. He takes away what stands in the way and protects those who pray to him. In one hand he holds his own broken tusk, with which he wrote the Mahabharata; he also carries a sweet, the modaka.", slot: "lamp-west-1", height: 0.4993, real: 0.4993, model: "/pieces/83f15d05", credit: "Cleveland Museum of Art, 1970.62", source: "https://sketchfab.com/3d-models/83f15d05e6c4463d875bd7bf2717fd9e", license: "CC0", confirmed: true, sacred: true },
  { id: "1dbca904", title: "Standing Buddha with a date", place: "North India, Uttar Pradesh", date: "591", material: "Bronze", text: "The image is of bronze, and words on its base tell the year in which it was made: 591. A nun from a village in Nepal gave it. She probably ordered it from a workshop in the north of India. The robe lies smooth on the body; only the hem has small folds. Around this time images that could be carried began to take the place of relics.", slot: "lamp-west-2", height: 0.4613, real: 0.4613, model: "/pieces/1dbca904", credit: "Cleveland Museum of Art, 1968.40", source: "https://sketchfab.com/3d-models/1dbca9047607485891297832cbaf88f5", license: "CC0", confirmed: true, sacred: true },
  { id: "5bc151d9", title: "Shiva Nataraja, Lord of the Dance", place: "India", date: "About 1100", material: "Bronze", text: "In South India such an image is cast in one piece from a model of wax; only the base is made apart. Shiva dances. The drum in one hand stands for the making of the world, the flame in another for its end. One palm gives protection. His foot rests on a demon who stands for ignorance; the lifted foot stands for salvation.", slot: "lamp-west-3", height: 0.7281, real: 0.7281, model: "/pieces/5bc151d9", credit: "Minneapolis Institute of Art, 29.2", source: "https://sketchfab.com/3d-models/5bc151d954f74b238079726bf2205c23", license: "CC0", confirmed: true, sacred: true },
  { id: "6ca1b0e9", title: "Small stupa of a pilgrim", place: "Bihar, India", date: "About the 11th century", material: "Bronze, coloured stones", text: "The stupa is of bronze, and coloured stones were set into it. Large stupas hold relics of the Buddha or of honoured teachers in their dome. Pilgrims had small models made to remember their visit. Four sacred images look to the four directions. The thirteen discs of the spire stand for thirteen steps on the way to enlightenment.", slot: "lamp-west-4", height: 0.2917, real: 0.2917, model: "/pieces/6ca1b0e9", credit: "Cleveland Museum of Art, 1982.132", source: "https://sketchfab.com/3d-models/6ca1b0e974fb45deb964ba10c240d67b", license: "CC0", confirmed: true, sacred: true },
  { id: "9fde8186", title: "Baby Krishna, the butter thief", place: "", date: "", material: "Bronze", text: "The small figure was cast in bronze. The figure shows the god Krishna as a baby who steals butter.", slot: "lamp-west-5", height: 0.1016, real: 0.1016, model: "/pieces/9fde8186", credit: "Tyler Jackson", source: "https://sketchfab.com/3d-models/9fde8186d8df41aabf8ac5ce5335c94b", license: "CC BY 4.0", confirmed: true, sacred: true },
  { id: "d2e466c9", title: "Green Tara", place: "Tibet", date: "14th to 15th century", material: "Copper sheet, turquoise, gold", text: "Sheets of copper were hammered into form and fastened together with rivets. Green Tara helps all who suffer. Her right hand is open to give; it lay on her right knee. Her left hand held the stem of a lotus, which opened at her shoulder. Some sheets are lost, the knee among them. In the real image the upper legs are open; the museum closed them in the 3D model.", slot: "lamp-west-6", height: 0.483, real: 0.483, model: "/pieces/d2e466c9", credit: "Minneapolis Institute of Art, 99.124.2", source: "https://sketchfab.com/3d-models/d2e466c95b49453e9fb5858f54a92474", license: "CC0", confirmed: true, sacred: true },
  { id: "a2c46e73", title: "Amoghasiddhi, Buddha of the north", place: "Tibet", date: "13th to 14th century", material: "Brass, silver, gilding, paint", text: "The image is of brass, with silver set into it, gilding and paint. He is one of five cosmic Buddhas and rules the heaven of the north. People pray to him to overcome envy and greed. The raised right hand says: have no fear. The left hand lies in the lap in meditation. In Tibet he is called Sangay Donyotrubpa.", slot: "lamp-west-7", height: 0.4262, real: 0.4262, model: "/pieces/a2c46e73", credit: "Minneapolis Institute of Art, 99.124.1", source: "https://sketchfab.com/3d-models/a2c46e73a9294f32ab12520c6b87a079", license: "CC0", confirmed: true, sacred: true },
  { id: "a0f8ccfe", title: "Hayagriva with his consort", place: "Tibet", date: "18th century", material: "Copper alloy, coloured stones", text: "The image is of a copper alloy with coloured stones; how it was cast is not told. Hayagriva is the angry form of Avalokiteshvara, the bodhisattva of compassion. He holds the goddess Nairatmya in his arms. He stands for compassion, she for wisdom, and the two together for enlightenment. People meditated before such images.", slot: "lamp-west-8", height: 0.2161, real: 0.2161, model: "/pieces/a0f8ccfe", credit: "Minneapolis Institute of Art, 2019.50", source: "https://sketchfab.com/3d-models/a0f8ccfed40846c1acdca303a7c94909", license: "CC0", confirmed: true, sacred: true },
  { id: "eeccd2bb", title: "The teacher Dharmakirti", place: "Tibet", date: "15th or 16th century", material: "Silver and copper alloy, gold", text: "The small portrait is of an alloy of silver and copper, with gold. Dharmakirti was a teacher and thinker of Buddhism in India, probably in the 6th or 7th century. The portrait was set out when his work was read, so that the readers would understand it rightly.", slot: "lamp-west-9", height: 0.1226, real: 0.1226, model: "/pieces/eeccd2bb", credit: "Cleveland Museum of Art, 2010.474", source: "https://sketchfab.com/3d-models/eeccd2bb134645b7a612520fded12ce0", license: "CC0", confirmed: true, sacred: true },
  { id: "a1bda431", title: "Gau, an amulet box", place: "Tibet", date: "1601 to 1800", material: "Silver", text: "The box is of silver; how it was worked is not told. Tibetans often wear a gau on a cord around the neck or across the shoulder. It keeps sacred things: small images, prayers on paper, pills or relics. It protects the wearer from harm.", slot: "lamp-west-10", height: 0.1104, real: 0.1104, model: "/pieces/a1bda431", credit: "Museo de Zaragoza", source: "https://sketchfab.com/3d-models/a1bda431e4e741f7a87ad75ec8ecc6fd", license: "CC BY 4.0", confirmed: true, sacred: true },
  { id: "c2de7dd4", title: "Buddha who teaches", place: "Thailand", date: "7th century", material: "Bronze", text: "In Thailand such images were shaped in clay around an iron frame and cast in bronze; the core of clay stays inside. The hands are raised to teach. The maker knew images from Sarnath, on the Ganges in India, and gave the Buddha the same plain robe. The hem of the lower garment crosses the ankles.", slot: "lamp-west-11", height: 0.2104, real: 0.2104, model: "/pieces/c2de7dd4", credit: "Cleveland Museum of Art, 1958.334", source: "https://sketchfab.com/3d-models/c2de7dd469c3422794d0ffad4295da9c", license: "CC0", confirmed: true, sacred: true, below: 0.0405 },
  { id: "c1c3d5a4", title: "Buddha dressed as a prince", place: "Thailand", date: "Late 19th century", material: "Bronze, gilding", text: "The image is of gilded bronze; how it was cast is not told. The Buddha sits on a carpet on a high throne; he has overcome the demon Mara. Such princely images spread in Thailand after King Rama I, who ruled from 1782 to 1809. Charles L. Freer gave this one to the museum in Minneapolis in 1917.", slot: "lamp-east-1", height: 0.533, real: 0.533, model: "/pieces/c1c3d5a4", credit: "Minneapolis Institute of Art, 17.116", source: "https://sketchfab.com/3d-models/c1c3d5a4878c42778eceded83673dea7", license: "CC0", confirmed: true, sacred: true },
  { id: "2d214e38", title: "Buddha seated, teaching and blessing", place: "Thailand", date: "7th to 9th century", material: "Bronze", text: "The image is of bronze; how it was cast is not told. The right hand teaches, the left hand gives a blessing. The long ears recall the heavy earrings that he wore as a prince. The hair lies in curls like small snail shells.", slot: "lamp-east-2", height: 0.224, real: 0.224, model: "/pieces/2d214e38", credit: "Minneapolis Institute of Art, 69.86.2", source: "https://sketchfab.com/3d-models/2d214e38f3bf4735a6757ea8cef3ae48", license: "CC0", confirmed: true, sacred: true },
  { id: "de8310ea", title: "Buddha on the serpent throne", place: "Angkor, Cambodia", date: "12th century", material: "Bronze, traces of gilding", text: "The image is of bronze and was once gilded; traces of the gold are left. The naga, a serpent with many heads, carries the Buddha. King Jayavarman VII of Angkor wished to be honoured in this form. The hands lie in the lap in meditation. They seem to hold an offering of rice, for good harvests in the land.", slot: "lamp-east-3", height: 0.5864, real: 0.5864, model: "/pieces/de8310ea", credit: "Cleveland Museum of Art, 1963.263", source: "https://sketchfab.com/3d-models/de8310ead8b54d889b30225ad7fa0cdb", license: "CC0", confirmed: true, sacred: true },
  { id: "07b33958", title: "Buddha who touches the earth", place: "Cambodia", date: "Late 12th to early 13th century", material: "Bronze", text: "It is a flat relief of bronze, made so that it could be carried. Such images brought a sacred presence from one temple to another. The Buddha touches the earth with his right hand. Below him the goddess of the earth wrings water from her hair, and the water washes away the army of Mara. Above him are the branches of the pipal tree under which he found enlightenment.", slot: "lamp-east-4", height: 0.3962, real: 0.3962, model: "/pieces/07b33958", credit: "Cleveland Museum of Art, 1964.93", source: "https://sketchfab.com/3d-models/07b339582572450b9bdebe5c2255747a", license: "CC0", confirmed: true, sacred: true },
  { id: "576fcff6", title: "Vajrasattva with thunderbolt and bell", place: "Cambodia", date: "12th to 13th century", material: "Bronze", text: "The image is of bronze; how it was cast is not told. Vajrasattva holds the vajra, a thunderbolt, in his right hand and a bell in his left. Both are used in the rites of Tantric Buddhism. Small images like this one were perhaps brought out of the temple's treasure for certain rites.", slot: "lamp-east-5", height: 0.1832, real: 0.1832, model: "/pieces/576fcff6", credit: "Cleveland Museum of Art, 1947.494", source: "https://sketchfab.com/3d-models/576fcff691294074b6a7a64a44d69c51", license: "CC0", confirmed: true, sacred: true },
  { id: "1a9fe5cc", title: "Buddha under the hood of the serpent", place: "Cambodia", date: "12th to 13th century", material: "Bronze", text: "The image is of bronze; how it was cast is not told. The Buddha meditated for seven weeks under a fig tree. For one of these weeks it rained without end, and the serpent king Mucalinda spread his hood over him. Many such images were made under King Jayavarman VII, who ruled from about 1181 to 1218.", slot: "lamp-east-6", height: 0.4159, real: 0.4159, model: "/pieces/1a9fe5cc", credit: "Minneapolis Institute of Art, 99.216.3a-c", source: "https://sketchfab.com/3d-models/1a9fe5cc98134e1fb3bfb8f8eab9315b", license: "CC0", confirmed: true, sacred: true },
  { id: "d15b7543", title: "Shiva as a wandering holy man", place: "Cambodia", date: "12th century", material: "Bronze", text: "The image is of bronze; how it was cast is not told. Shiva walks through the forest as a poor holy man, with a loincloth, a walking stick and a string of beads. In this form he is called Bhikshatana. The small image was probably made for the altar of a family.", slot: "lamp-east-7", height: 0.208, real: 0.208, model: "/pieces/d15b7543", credit: "Minneapolis Institute of Art, 99.216.5", source: "https://sketchfab.com/3d-models/d15b7543c6f84596b805a162e4b49d7d", license: "CC0", confirmed: true, sacred: true },
  { id: "19f2d33e", title: "Vishnu on Garuda", place: "Cambodia", date: "12th to 13th century", material: "Bronze", text: "The image is of bronze; how it was cast is not told. Vishnu keeps the order of the world. He carries a conch shell, a lotus, a club and a discus. Garuda, who is part human and part bird, carries him.", slot: "lamp-east-8", height: 0.181, real: 0.181, model: "/pieces/19f2d33e", credit: "Minneapolis Institute of Art, 99.216.7", source: "https://sketchfab.com/3d-models/19f2d33eb9d44d1fa8551b7d95929b0f", license: "CC0", confirmed: true, sacred: true },
  { id: "bcceaf7e", title: "Seated arhat with a vase", place: "China", date: "18th century", material: "Bronze, enamel, gilding", text: "The parts were cast in bronze and soldered; some were covered with enamel, others gilded or coloured by a patina. Arhats are pupils of the Buddha who stay in the world to help people. The thin body tells of fasting and long meditation. The museum in Kraków thinks that the workshop stood in the south of China, near Hangzhou.", slot: "lamp-east-9", height: 0.3958, real: 0.3958, model: "/pieces/bcceaf7e", credit: "Virtual Museums of Małopolska, National Museum in Kraków, MNK VI-7853", source: "https://sketchfab.com/3d-models/bcceaf7ec75644ed94e30d88d02cdc0c", license: "CC0", confirmed: true, sacred: true },
  { id: "60c29a8c", title: "Miroku, the Buddha of the future", place: "Japan", date: "Late 7th century", material: "Bronze, traces of gilding", text: "The figure was cast in bronze, lines were cut into it, and it was gilded; traces of the gold are left. Miroku will appear at the end of the world. In Sanskrit he is called Maitreya, from the word for friend. Buddhism came to Japan in the 6th century, and people prayed before small images like this one.", slot: "lamp-east-10", height: 0.4937, real: 0.4937, model: "/pieces/60c29a8c", credit: "Cleveland Museum of Art, 1950.86", source: "https://sketchfab.com/3d-models/60c29a8c17404a6091342637987e2713", license: "CC0", confirmed: true, sacred: true, below: 0.0388 },
  { id: "40c2bc86", title: "Amitabha with two companions", place: "Korea", date: "15th century", material: "Bronze, traces of gilding", text: "The group is of bronze and was once gilded; traces of the gold are left. Amitabha, the Buddha of the western paradise, sits in the middle. Ksitigarbha on his left saves the dead from their torments; Avalokiteshvara on his right helps the living. Langdon Warner found the group in a pawn shop in Korea in 1916. It is small and stood perhaps in a private shrine.", slot: "lamp-east-11", height: 0.401, real: 0.401, model: "/pieces/40c2bc86", credit: "Cleveland Museum of Art, 1918.501", source: "https://sketchfab.com/3d-models/40c2bc8689404868888c6dc0bd7ea2a3", license: "CC0", confirmed: true, sacred: true },
  { id: "fcf2c297", title: "Hanging lamp with a tree", place: "Java, Indonesia", date: "14th to 15th century", material: "Bronze", text: "The lamp is of bronze; how it was made is not told. The oval bowl is pinched at both ends and divided in two; each half held oil and wicks. On the wall between them grows a tree with a climber, two birds and an ox. The lamp hung on a chain from a hook that turns.", slot: "lamp-west-12", height: 0.3092, real: 0.3092, model: "/pieces/fcf2c297", credit: "Princeton University Art Museum, 1995-187", source: "https://sketchfab.com/3d-models/fcf2c29732344185be88e08dfff0a3cc", license: "CC BY 4.0", confirmed: true },
  { id: "eaf19353", title: "Lamp carried by a soldier", place: "China", date: "4th to 2nd century BCE", material: "Bronze", text: "The body was cast in three steps with different alloys, so that the metal has different colours; the sword and the straps were cast on afterwards. The soldier holds the dish of the lamp above his head and wears a long sword in his belt. Plugs in the ears may be the sign of a guard who keeps to himself what he hears.", slot: "lamp-west-13", height: 0.338, real: 0.338, model: "/pieces/eaf19353", credit: "Princeton University Art Museum, 2003-29", source: "https://sketchfab.com/3d-models/eaf19353cd904f28851d10a481ebbfb4", license: "CC BY 4.0", confirmed: true },
  { id: "1946d782", title: "Oil lamp with a high handle", place: "Roman world", date: "About 50 BCE to 50 CE", material: "Bronze", text: "The lamp was cast in bronze. The oil was poured in through the hole in the middle; the wick lay in the spout. The handle ends in a loop and a hook. The lamp probably hung from the ceiling or stood on a tall stand.", slot: "lamp-west-14", height: 0.1823, real: 0.1823, model: "/pieces/1946d782", credit: "Cleveland Museum of Art, 2023.104", source: "https://sketchfab.com/3d-models/1946d782b9d949848f75b6b69efcedf7", license: "CC0", confirmed: true },
  { id: "024b32db", title: "Lamp stand with a young man", place: "Roman world", date: "1st to 2nd century", material: "Bronze", text: "The stand was cast in bronze by the lost-wax method. A young man holds a plant, whose branches spread out beside his head. The stand rests on four feet in the form of the paws of a cat. It is Roman work.", slot: "lamp-west-15", height: 0.64, real: 0.64, model: "/pieces/024b32db", credit: "Giravolt, 2341", source: "https://sketchfab.com/3d-models/024b32dbda7f4e8685979af2bb5446a7", license: "CC BY 4.0", confirmed: true },
  { id: "52a0567c", title: "Small oil lamp in the form of a head", place: "Found at Tarragona, Spain", date: "1st century", material: "Bronze", text: "The lamp is of bronze; how it was cast is not told. It was found in a house of the Roman town Tarraco, today Tarragona in Spain. The museum describes it as the head of an Ethiopian.", slot: "lamp-west-16", height: 0.0486, real: 0.0486, model: "/pieces/52a0567c", credit: "Museu Nacional Arqueològic de Tarragona, MNAT 2865", source: "https://sketchfab.com/3d-models/52a0567cbd5d4d6b859ade1ce730d089", license: "CC BY 4.0", confirmed: true },
  { id: "c0308e64", title: "Candlestick with lines of a poem", place: "Iran", date: "17th century", material: "Brass, bronze, silver", text: "The candlestick is of brass and bronze, covered with patterns; silver was set into the letters. The letters are lines of poetry in the script called nastaliq. This high, round form was new in Iran under the Safavid kings, who ruled from 1502 to 1722. Candlesticks of this size often stood in mosques.", slot: "lamp-west-17", height: 0.298, real: 0.298, model: "/pieces/c0308e64", credit: "Minneapolis Institute of Art, 29.17.3", source: "https://sketchfab.com/3d-models/c0308e640f7d4b3ca75cf1072b418bb9", license: "CC0", confirmed: true },
  { id: "1034cd8e", title: "Incense burner with dragons", place: "China", date: "1736 to 1795", material: "Copper, bronze, enamel, gilding", text: "Thin wires were fixed on the cast body, the cells between them were filled with enamel and fired; other parts were cut through and gilded. Incense was burned in it, to clean the air of a room and to give it a scent for the season and the hour. The smoke came out through the openwork lid. Dragons are hidden in the pattern, and the two handles are dragons too.", slot: "lamp-east-12", height: 0.2718, real: 0.2718, model: "/pieces/1034cd8e", credit: "Virtual Museums of Małopolska, National Museum in Kraków, MNK VI-NN-33 ab", source: "https://sketchfab.com/3d-models/1034cd8e4df5430cb874f012415a43b0", license: "CC0", confirmed: true },
  { id: "260cdf80", title: "Incense burner in the form of a bird", place: "", date: "", material: "", text: "How this bird was made is not told. Incense was burned inside the bird. It belongs to the Museum für Kunst und Gewerbe in Hamburg.", slot: "lamp-east-13", height: 0.118, real: 0.118, model: "/pieces/260cdf80", credit: "Museum für Kunst und Gewerbe Hamburg, 1960.15", source: "https://sketchfab.com/3d-models/260cdf80cce140f19c13d27fa572f82e", license: "CC0", confirmed: true },
  { id: "40fd0379", title: "Bell for Buddhist rites", place: "Korea", date: "14th century", material: "Bronze", text: "The bell is of bronze, and fine lines were cut into it. The handle ends in five prongs; four of them bend towards the one in the middle. This form is the vajra, a thunderbolt. The bell is used in rites to destroy ignorance. The vajra came from India and spread across Asia as far as Korea.", slot: "lamp-east-14", height: 0.1761, real: 0.1761, model: "/pieces/40fd0379", credit: "Cleveland Museum of Art, 1998.123", source: "https://sketchfab.com/3d-models/40fd03799d4248ae8f60748a31525a2e", license: "CC0", confirmed: true, sacred: true },
  { id: "b487349b", title: "Temple bell of the year 1226", place: "Korea", date: "1226", material: "Bronze", text: "The bell was cast in bronze; words on it say that this was in 1226 and that the work took three years. The small bell probably hung inside a temple. A dragon sits on the top beside a tube that makes the sound stronger. Figures sit on lotus flowers around it. The sound fades as soon as one hears it; for Buddhists it is a sign that nothing lasts.", slot: "lamp-east-15", height: 0.2293, real: 0.2293, model: "/pieces/b487349b", credit: "Cleveland Museum of Art, 1992.118", source: "https://sketchfab.com/3d-models/b487349bf0ff4690adebb301edeaa179", license: "CC0", confirmed: true, sacred: true },
  { id: "187cc45f", title: "Chalice from the church of a village", place: "Constantinople or Syria", date: "About 500 to 700", material: "Silver", text: "The chalice is of silver; how it was worked is not told. It held the wine at Mass. It belongs to a set of four vessels that were made for the village of Beth Misona in the north of Syria. The people probably buried their silver in the 7th century to hide it from the armies that came.", slot: "lamp-east-16", height: 0.1715, real: 0.1715, model: "/pieces/187cc45f", credit: "Cleveland Museum of Art, 1950.379", source: "https://sketchfab.com/3d-models/187cc45f97a94bf0894232025878e686", license: "CC0", confirmed: true, sacred: true },
  { id: "78cc9857", title: "Case for a small sacred book", place: "Korea", date: "12th century", material: "Bronze, gilding", text: "The picture was hammered out from the back; then the bronze was gilded and fine lines were cut into it. The flat case held a very small Buddhist book, so that a pilgrim could carry it along. Boys with large lotus flowers stand in a pond, and two ducks swim there. The boys are probably souls that have just been born again in the Pure Land.", slot: "lamp-east-17", height: 0.1111, real: 0.1111, model: "/pieces/78cc9857", credit: "Cleveland Museum of Art, 1998.121", source: "https://sketchfab.com/3d-models/78cc985792ef4170b3f5d86af04c8e86", license: "CC0", confirmed: true, sacred: true },
  { id: "c6cbf2bb", title: "Candelabrum with birds", place: "France", date: "About 1750", material: "Bronze, gilding", text: "It was cast in bronze, worked over with small tools and gilded. The tools gave each thing its own surface: the bark of a tree, the feathers of the birds, the skin of the children. Small children and pieces of buildings beside large birds are typical for the style called Rococo. Its twin is in Dresden in Germany.", slot: "lamp-herald-south", height: 0.7228, real: 0.7228, model: "/pieces/c6cbf2bb", credit: "Cleveland Museum of Art, 1946.81", source: "https://sketchfab.com/3d-models/c6cbf2bb14d840a9b7d444a54f5307a2", license: "CC0", confirmed: true },
  { id: "1c7cbe00", title: "Candle holder in the form of a stag", place: "Found at Hamm, Germany", date: "1100 to 1200", material: "Copper alloy", text: "The stag is of a copper alloy; how it was cast is not told. The small stag carried a candle. It was found in 2002 in an old settlement at Hamm in Germany.", slot: "lamp-herald-north", height: 0.124, real: 0.124, model: "/pieces/1c7cbe00", credit: "LWL-Archaeologie, LWL-Museum für Archäologie, Herne", source: "https://sketchfab.com/3d-models/1c7cbe001b414b69a9f182257fc04314", license: "CC0", confirmed: true },
  { id: "6862a3c6", title: "Nataraja, Shiva as Lord of the Dance", place: "Tamil Nadu, India", date: "11th century", material: "Bronze", text: "In South India the whole figure, even the thin ring of fire, is cast in one piece from a model of wax; only the base is made apart. Shiva dances the end of the world and its new beginning. The drum beats the time; the flame and the ring of fire destroy. The raised palm says: do not be afraid. Another hand points to the lifted foot: who trusts in him is freed from birth and death. Under the other foot lies a dwarf, who stands for ignorance.", slot: "crown-6862a3c6", height: 1.1223, real: 1.1223, model: "/pieces/6862a3c6", credit: "Cleveland Museum of Art, 1930.331", source: "https://sketchfab.com/3d-models/6862a3c673d4434a8dc39ced2a5b5720", license: "CC0", confirmed: true, sacred: true },
  { id: "ec12fc2c", title: "Shiva as Lord of Music", place: "Tamil Nadu, India", date: "About 1000", material: "Bronze", text: "Images like this one were shaped in wax, covered with clay and cast in bronze, mostly solid. Shiva plays the vina, a string instrument. The vina is lost, but his fingers are still in the position of playing it. Two other hands hold an axe and a leaping antelope, a sign of the knowledge of the Vedas. Music was held to be a part of sacred learning.", slot: "crown-ec12fc2c", height: 0.7615, real: 0.7615, model: "/pieces/ec12fc2c", credit: "Cleveland Museum of Art, 1971.117", source: "https://sketchfab.com/3d-models/ec12fc2ce4a04405895ced9e33861cc2", license: "CC0", confirmed: true, sacred: true },
  { id: "fc83df98", title: "Bo, a bell of ancient China", place: "Henan, China", date: "5th century BCE", material: "Bronze", text: "Bronzes of this time in China were cast between a clay core and a clay mould made of several parts. The bell was found in Henan. It is 55 cm high and weighs 33.5 kilograms. The photographs for the 3D model were taken through the glass of the case in the museum.", slot: "crown-fc83df98", height: 0.55, real: 0.55, model: "/pieces/fc83df98", credit: "artfletch, British Museum, London, 1965,0612.1", source: "https://sketchfab.com/3d-models/fc83df984c3848d98138fd52fc368bc7", license: "CC BY 4.0", confirmed: true },
  { id: "dbdf5dff", title: "Standing Buddha from Kashmir", place: "Kashmir, India", date: "About 900", material: "Brass, silver, copper", text: "The image is of brass; silver and copper were set into it. The surface is worn smooth, because water was poured over the image in worship. The right hand says: have no fear. Tibetan words on the base say that the image belonged to Nagaraja, a monk from a royal family. Such images helped to bring Buddhism from India to Tibet.", slot: "crown-dbdf5dff", height: 0.9732, real: 0.9732, model: "/pieces/dbdf5dff", credit: "Cleveland Museum of Art, 1966.30", source: "https://sketchfab.com/3d-models/dbdf5dff485f47e48ea89aa558e1f79b", license: "CC0", confirmed: true, sacred: true },
  { id: "81441583", title: "Dabba, a tiffin carrier", place: "Mumbai, India", date: "Late 19th or early 20th century", material: "Copper sheet, brass, tin", text: "It was made of copper sheet and brass, embossed and covered with tin. Food travels in several boxes, one on top of the other. In Mumbai dabbawalas have carried warm lunches from the homes to the offices since the 1880s. About 5,000 people do this work today. Most of them come from the villages of Maharashtra.", slot: "crown-81441583", height: 0.165, real: 0.165, model: "/pieces/81441583", credit: "Virtual Museums of Małopolska, Ethnographic Museum in Kraków, 83266/MEK", source: "https://sketchfab.com/3d-models/8144158320254adf96afc644e740954a", license: "CC0", confirmed: true },
  { id: "7aae42d3", title: "Silver bowl with figures", place: "India", date: "", material: "Silver", text: "The figures stand out in relief from the silver; how they were worked is not told. The bowl comes from India. The museum in Gothenburg bought it in 1977 from Britt and Ingvar Fredin.", slot: "crown-7aae42d3", height: 0.0795, real: 0.0795, model: "/pieces/7aae42d3", credit: "Världskulturmuseerna, Världskulturmuseet, Gothenburg, 1977.13.0005", source: "https://sketchfab.com/3d-models/7aae42d34c45432391eeae1a6b4069cb", license: "CC0", confirmed: true },
  { id: "596a42bd", title: "Goddess Uma", place: "Nepal", date: "11th century", material: "Bronze, gilding, coloured stones", text: "The figure was cast solid in bronze, gilded, and set with coloured stones. Uma turns to her husband, the god Shiva. He once sat beside her; the two images have been separated. She is a mother goddess and stands for the power that creates. Flowers and suns are cut into her dress.", slot: "crown-596a42bd", height: 0.3753, real: 0.3753, model: "/pieces/596a42bd", credit: "Cleveland Museum of Art, 1982.49", source: "https://sketchfab.com/3d-models/596a42bd255340d5b61250c0cb873155", license: "CC0", confirmed: true, sacred: true, below: 0.0205 },
  { id: "80446812", title: "Fangyi, a square vessel for wine", place: "Luoyang, China", date: "About 1050 to 975 BCE", material: "Bronze", text: "Vessels of this time were cast between a clay core and a clay mould made of several parts. The vessel held wine for rites. Masks with staring eyes, serpents and birds cover it. The lid has the form of a roof.", slot: "crown-80446812", height: 0.3529, real: 0.3529, model: "/pieces/80446812", credit: "The Smithsonian Institution, National Museum of Asian Art, Smithsonian, F1930.54a-b", source: "https://sketchfab.com/3d-models/804468123a8849108b83944ee1008aa5", license: "CC0", confirmed: true },
  { id: "42bbd99b", title: "Bowl with sacred names", place: "Persia, today Iran", date: "About 1700", material: "Copper, white metal, niello", text: "The bowl was forged of copper, covered with a white metal and engraved; the lines were filled with niello, a black metal paste. The letters praise Allah and name Muhammad, his daughter Fatima, Ali and others whom Shia Muslims honour, up to the Mahdi. The bowl was not used in worship. Fruit was served in it at home.", slot: "crown-42bbd99b", height: 0.2839, real: 0.2839, model: "/pieces/42bbd99b", credit: "Virtual Museums of Małopolska, Wawel Royal Castle – National Art Collection, ZKWawel 6572", source: "https://sketchfab.com/3d-models/42bbd99b2e4047bcb58e84becfdf58e3", license: "CC0", confirmed: true },
  { id: "de059263", title: "Bidri basin for washing the hands", place: "Bidar, Karnataka, India", date: "About 1650", material: "Zinc alloy, silver, brass", text: "Pieces of silver and brass were cut from sheet or wire and hammered into the cast vessel of zinc alloy. Such a basin with a wide rim is called sailabchi. It caught the water that was poured over the hands before prayer and before and after meals. It was made for a rich house in the Deccan. The technique comes from Bidar.", slot: "crown-de059263", height: 0.1765, real: 0.1765, model: "/pieces/de059263", credit: "Cleveland Museum of Art, 2020.205", source: "https://sketchfab.com/3d-models/de05926348ca4629bb5001b428df7bd7", license: "CC0", confirmed: true },
  { id: "0f5e1ad4", title: "Surya, the god of the sun", place: "Kashmir, India", date: "Early 8th century", material: "Brass, silver, copper", text: "The image is of brass; the eyes of silver and the lips of copper were set into it. Surya wears a long coat and riding boots, like the people of Central Asia, who honoured the sun god above all. He is worshipped in all of India, in Kashmir and in Nepal, beside Hindu and Buddhist gods.", slot: "crown-0f5e1ad4", height: 0.5214, real: 0.5214, model: "/pieces/0f5e1ad4", credit: "Cleveland Museum of Art, 1965.557", source: "https://sketchfab.com/3d-models/0f5e1ad4a1214e0c88d480e8945da422", license: "CC0", confirmed: true, sacred: true, below: 0.0145 },
  { id: "6a04aa6f", title: "Ewer with twelve sides", place: "Khurasan, Iran", date: "1300 to 1350", material: "Brass, silver", text: "The ewer was hammered from brass sheet, and silver was set into it. Lions sit on the spout and on the neck. Animals with wings and sphinxes walk around the body. The letters at the bottom have human heads. Such letters began in the north-east of Iran in the 12th century. The ewer was used at feasts at a court or in a rich house.", slot: "crown-6a04aa6f", height: 0.4429, real: 0.4429, model: "/pieces/6a04aa6f", credit: "Cleveland Museum of Art, 1945.27", source: "https://sketchfab.com/3d-models/6a04aa6ff4fd470681bbeddf7be42f93", license: "CC0", confirmed: true },
  { id: "c4377b02", title: "Somaskanda, Shiva with Uma", place: "South India", date: "13th to 14th century", material: "Bronze", text: "Images like this one were shaped in wax, covered with clay and cast in bronze, mostly solid. Shiva and his wife Uma sit side by side. Their small son Skanda sat between them; only a trace of him is left. The holes in the base were for carrying: priests dressed the gods and adorned them with flowers, and musicians and dancers went with them through the streets.", slot: "crown-c4377b02", height: 0.6104, real: 0.6104, model: "/pieces/c4377b02", credit: "Minneapolis Institute of Art, 2009.12.2a-c", source: "https://sketchfab.com/3d-models/c4377b0209764be4a3baa10969d6cd01", license: "CC0", confirmed: true, sacred: true }
];

// src/metal/world/collection.ts
var PIECES = collection_default;

// src/metal/world/outline.ts
var rad = (a) => a * Math.PI / 180;
var polar = (c, r, az) => [c[0] + r * Math.sin(rad(az)), c[1] - r * Math.cos(rad(az))];
var azimuth = (from, to) => (Math.atan2(to[0] - from[0], from[1] - to[1]) * 180 / Math.PI + 360) % 360;
var arc = (c, r, a0, a1, n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 2.5))) => [...Array(n + 1)].map((_, k) => polar(c, r, a0 + (a1 - a0) * k / n));
var round = (c, r) => arc(c, r, 0, 360).slice(0, -1);
var starPoints = (c, r, turns, off = 0) => {
  const n = turns * 4, inn = r * Math.SQRT1_2 / Math.cos(rad(45 - 45 / turns));
  return [...Array(n * 2)].map((_, k) => polar(c, k % 2 ? inn : r, off + k * 180 / n));
};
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
  const near2 = (x, z) => {
    let m2 = Infinity;
    for (const q of all) for (let i = 0, j = q.length - 1; i < q.length; j = i++) m2 = Math.min(m2, toEdge(x, z, q[j], q[i]));
    return m2;
  };
  const inside = (x, z) => crossed(all[0], x, z) && !all.slice(1).some((h) => crossed(h, x, z));
  return {
    shape,
    box: b,
    depth: (x, z) => inside(x, z) ? near2(x, z) : -near2(x, z),
    holds: (x, z, pad = 0) => {
      if (x < b.x0 + pad || x > b.x1 - pad || z < b.z0 + pad || z > b.z1 - pad) return false;
      const i = inside(x, z);
      return pad > 0 ? i && near2(x, z) > pad : i || pad < 0 && near2(x, z) < -pad;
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
      }, at = (r) => ({ x0: cx - r, x1: cx + r, z0: cz - r, z1: cz + r }), i = at(s.r0);
      return { shape, box: at(s.r1), depth, holds: (x, z, p = 0) => depth(x, z) > p, rings: () => [corners(at(s.r1)), corners(i)], d: () => rect(at(s.r1)) + `M${i.x0} ${i.z0}V${i.z1}H${i.x1}V${i.z0}Z` };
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
      let wide = { x0: -Infinity, x1: Infinity };
      if (Number.isFinite(s.z0 + s.z1)) wide = boxOf(edge(0.5));
      return { shape, box: { x0: wide.x0 - 1, x1: wide.x1 + 1, z0: s.z0, z1: s.z1 }, depth, holds: (x, z, p = 0) => z > s.z0 && z < s.z1 && depth(x, z) > p, rings: () => [edge(1)], d: () => `M${edge(3).map(([x, z]) => `${x.toFixed(1)} ${z}`).join("L")}Z` };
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

// src/metal/world/layout.ts
var NEAR = 0.9;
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
    spaces.push({ id, kind: "door", zone: A.zone, other: B.zone, level: level ?? "ground", raised: raised(level), out: outline(longer(d.p, d.q, d.w, reachOf(d.over))), ...d.open ? { open: d.open } : {}, pad: d.pad ?? 0, h: d.h ?? Infinity, floors: y0 === y1 ? () => flat2 : (x, z) => [y0 + (y1 - y0) * Math.max(0, Math.min(1, ((x - d.p[0]) * dx + (z - d.p[1]) * dz) / L2))] });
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
      let far = s.r + 0.2;
      while (far < 14 && !o.holds(...polar(s.c, far, az), 0.7)) far += 0.1;
      if (far >= 14) throw new Error(`The ${end} of stair “${s.id}” does not reach “${id}”`);
      const shape = { k: "strip", p: polar(s.c, (t.core + s.r) / 2, az), q: polar(s.c, far, az), w }, flat2 = [y], e = polar(s.c, far, az);
      spaces.push({ id: `${s.id}.${end}`, kind: "door", zone: R.zone, level: R.level ?? "ground", raised: raised(R.level), out: outline(shape), pad: 0.25, h: t.headroom, floors: () => flat2 });
      ends.push({ x: e[0], y, z: e[1] });
      solids.push({ out: outline({ k: "circle", c: s.c, r: s.r }), gap: 0.3, in: /* @__PURE__ */ new Set([id]), but: [] });
    }
    climbs.push({ id: s.id, a: s.a, b: s.b, path: [ends[0], ...t.line, ends[1]] });
  }
  const inCell = /* @__PURE__ */ new Map(), key = (i, j) => (i + 512) * 1024 + j + 512, none = { s: [], q: [] };
  const spread = (b, far, put2) => {
    for (let i = Math.floor((b.x0 - far) / CELL); i <= Math.floor((b.x1 + far) / CELL); i++) for (let j = Math.floor((b.z0 - far) / CELL); j <= Math.floor((b.z1 + far) / CELL); j++) {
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
  const under = (l, y) => {
    let f = -Infinity;
    for (const v of l) if (v <= y + NEAR && v > f) f = v;
    return f;
  };
  const free = (x, z, obstacles2, f) => {
    for (const o of obstacles2) if (Math.hypot(x - o.x, z - o.z) < o.r + 0.3 && (f === void 0 || o.y0 === void 0 || o.y1 === void 0 || f + TALL > o.y0 && f < o.y1)) return false;
    return true;
  };
  function walkable2(x, z, y, obstacles2 = []) {
    const c = cell(x, z);
    for (const s of c.s) {
      if (s.open && !s.open()) continue;
      if (!s.out.holds(x, z, s.pad)) continue;
      if (y === void 0) {
        if (!blocked(s, x, z, c.q)) return free(x, z, obstacles2, void 0);
        continue;
      }
      const f = under(s.floors(x, z), y);
      if (y - f < NEAR && !blocked(s, x, z, c.q)) return free(x, z, obstacles2, f);
    }
    return false;
  }
  function floorsAt(x, z, obstacles2 = []) {
    const c = cell(x, z), l = [];
    for (const s of c.s) if ((!s.open || s.open()) && s.out.holds(x, z, s.pad) && !blocked(s, x, z, c.q)) {
      for (const f of s.floors(x, z)) if (!l.some((v) => Math.abs(v - f) < NEAR) && free(x, z, obstacles2, f)) l.push(f);
    }
    return l.sort((a, b) => a - b);
  }
  const floorOf = (x, z, y) => {
    let f = -Infinity;
    for (const s of cell(x, z).s) if ((s.raised || !lands.length) && s.out.holds(x, z) && !holed(s, x, z)) f = Math.max(f, under(s.floors(x, z), y));
    return f;
  };
  function groundY2(x, z, y) {
    if (y !== void 0) {
      const f = floorOf(x, z, y), l2 = land(x, z, y), g = l2 ? high(l2.y, x, z) : -Infinity;
      if (f > -Infinity || l2) return g <= y + NEAR ? Math.max(f, g) : f > -Infinity ? f : g;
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
      return f > (t.y0 + t.y1) / 2 ? s.other : s.zone;
    }
    const q = s.out.shape, dx = q.q[0] - q.p[0], dz = q.q[1] - q.p[1];
    return (x - q.p[0]) * dx + (z - q.p[1]) * dz > (dx * dx + dz * dz) / 2 ? s.other : s.zone;
  };
  function zoneAt2(x, z, y) {
    let best = null, at = y === void 0 ? Infinity : -Infinity;
    if (y !== void 0 || !lands.length) for (const s of cell(x, z).s) {
      if (lands.length && !s.raised || !s.out.holds(x, z) || holed(s, x, z)) continue;
      if (y === void 0) {
        const f = s.floors(x, z)[0] ?? 0;
        if (f < at || f === at && s.inner) {
          at = f;
          best = s;
        }
        continue;
      }
      for (const f of s.floors(x, z)) if (y > f - 1 && y < f + s.h && (f > at || f === at && s.inner)) {
        at = f;
        best = s;
      }
    }
    if (best) return zoneOf(best, x, z, at);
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
  const zoneUnder2 = (x, z, y) => zoneAt2(x, z, groundY2(x, z, y - NEAR));
  const raisedAt = (x, z, y) => cell(x, z).s.some((s) => s.raised && s.out.holds(x, z) && !holed(s, x, z) && s.floors(x, z).some((f) => y > f - 1 && y < f + s.h));
  const between2 = (x, z, low, y) => cell(x, z).s.some((s) => s.raised && s.out.holds(x, z) && s.floors(x, z).some((f) => f > low && f <= y + 0.1));
  const parted2 = (a, b) => {
    const [low, top] = a.y < b.y ? [a, b] : [b, a];
    return top.y - low.y >= NEAR && (between2(top.x, top.z, low.y + 0.3, top.y) || between2(low.x, low.z, low.y + 0.3, top.y));
  };
  const own = new Map(spaces.map((s) => [s.id, s.id])), root = (id) => {
    const p = own.get(id);
    return p === id ? id : root(p);
  };
  for (const [a, b] of layout.meets ?? []) own.set(root(a), root(b));
  const links = [...climbs.map((c) => ({ ...c, open: void 0, key: `stair ${c.id}` })), ...spaces.flatMap((s) => {
    const d = doors.get(s.id), q = s.out.shape;
    if (!d || q.k !== "strip") return [];
    return [{ id: s.id, key: s.id, open: d.open, a: d.a, b: d.b, path: [q.p, q.q].map(([x, z]) => ({ x, y: s.floors(x, z)[0], z })) }];
  })].map((l) => ({ ...l, a: root(l.a), b: root(l.b) }));
  const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), length = (p) => p.reduce((l, q, i) => i ? l + Math.hypot(flat(q, p[i - 1]), q.y - p[i - 1].y) : 0, 0);
  const whereIs = (p) => {
    let id = null, best = NEAR;
    for (const s of cell(p.x, p.z).s) if (s.out.holds(p.x, p.z)) for (const f of s.floors(p.x, p.z)) {
      const d = Math.abs(f - p.y) + (s.kind === "room" ? 0 : s.kind === "stair" ? 0.1 : 0.2);
      if (Math.abs(f - p.y) < NEAR && d < best) {
        best = d;
        id = s.kind === "stair" ? `stair ${s.id}` : s.id;
      }
    }
    if (id && own.has(id)) return root(id);
    return id && (layout.stairs?.some((s) => id.startsWith(`${s.id}.`)) ? root(id.endsWith(".foot") ? layout.stairs.find((s) => id === `${s.id}.foot`).a : layout.stairs.find((s) => id === `${s.id}.head`).b) : id);
  };
  const bends = new Map(layout.rooms.flatMap((r) => r.shape.k === "ring" || r.shape.k === "sector" ? [[root(r.id), r.shape]] : []));
  const lines = new Map(layout.rooms.flatMap((r) => r.line ? [[root(r.id), r.line]] : []));
  const round2 = (on, a, b) => {
    const l = lines.get(on);
    if (l) {
      const at = (p2) => {
        let k = 0, d = Infinity;
        l.forEach((q, i2) => {
          const e = Math.hypot(q.x - p2.x, q.z - p2.z, 2 * (q.y - p2.y));
          if (e < d) {
            d = e;
            k = i2;
          }
        });
        return k;
      }, i = at(a), j = at(b), s2 = Math.sign(j - i), out = [];
      for (let k = i + s2 * 2; s2 && (j - k) * s2 > 1; k += s2 * 3) out.push(l[k]);
      return out;
    }
    const s = bends.get(on);
    if (!s) return [];
    const p = azimuth(s.c, [a.x, a.z]), turn = s.k === "ring" ? (azimuth(s.c, [b.x, b.z]) - p + 540) % 360 - 180 : (azimuth(s.c, [b.x, b.z]) - s.a0 + 360) % 360 - (p - s.a0 + 360) % 360, n = Math.floor(Math.abs(turn) / 30);
    return [...Array(n > 1 ? n - 1 : 0)].map((_, k) => {
      const [x, z] = polar(s.c, (s.r0 + s.r1) / 2, p + turn * (k + 1) / n);
      return { x, y: a.y, z };
    });
  };
  function ways(from, to) {
    if (!climbs.length && !lines.size) return [];
    const a = whereIs(from) ?? root(layout.rooms[0].id), b = whereIs(to);
    if (!b) return [];
    const node = (at, on) => ({ at, on, cost: Infinity, back: null, by: [], done: false, links: [] }), start = node(from, a), goal = node(to, b), nodes = [start, goal];
    for (const c of links) {
      if (c.open && !c.open()) continue;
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
  return { layout, spaces, groundY: groundY2, walkable: walkable2, zoneAt: zoneAt2, zoneUnder: zoneUnder2, parted: parted2, raisedAt, meant, floorsAt, between: between2, ways, state: layout.state ?? (() => 0), stairs: climbs.map(({ id, path }) => ({ id, path })) };
}
function flood(g, from, step = 0.5, obstacles2 = []) {
  const key = (i, j, y) => ((i + 1024) * 2048 + j + 1024) * 256 + Math.round(y / NEAR) + 64, B = 6, discs = /* @__PURE__ */ new Map(), at = (x, z) => Math.floor(x / B + 200) * 1e3 + Math.floor(z / B + 200);
  for (const o of obstacles2) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const k = at(o.x + a * B, o.z + b * B), l = discs.get(k);
    if (l) l.push(o);
    else discs.set(k, [o]);
  }
  const seen = /* @__PURE__ */ new Set(), all = [], ends = g.stairs.flatMap((c) => [[c.path[0], c.path[c.path.length - 1]], [c.path[c.path.length - 1], c.path[0]]]), columns = /* @__PURE__ */ new Map();
  const visit = (i, j, y) => {
    const x = i * step, z = j * step, f = g.groundY(x, z, y);
    if (Math.abs(f - y) > 0.55 || !g.walkable(x, z, f, discs.get(at(x, z)))) return;
    const k = key(i, j, f), c = (i + 1024) * 2048 + j + 1024, l = columns.get(c);
    if (seen.has(k) || l?.some((v) => Math.abs(v - f) < NEAR)) return;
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
  const near2 = (x, z, r, y) => {
    const n = Math.ceil(r / step), i0 = Math.round(x / step), j0 = Math.round(z / step);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (Math.hypot(i, j) * step <= r) {
      const l = columns.get((i0 + i + 1024) * 2048 + j0 + j + 1024);
      if (l && (y === void 0 || l.some((v) => Math.abs(v - y) < 1.5))) return true;
    }
    return false;
  };
  return { near: near2, places: all };
}

// src/metal/world/drawn.json
var drawn_default = {
  eye: 1.62,
  floors: { fire: -9, mouth: 0, house: 8.6, market: 15.4, field: 20.8, voice: 29.8, body: 40.4, sky: 46.4, lamp: 56, crown: 64.82 },
  order: ["fire", "mouth", "house", "market", "field", "voice", "body", "sky", "lamp", "crown"],
  post: { r: 1.5, from: -9, head: 64.82 },
  shaft: { r: 10.5, wall: 0.6 },
  gong: { gate: 2.4, hole: 1.6, table: 4.4, walkFrom: 4.55, walkTo: 9.6, edge: 10.15, tableHigh: 1.05, rim: 1.3, dock: 63.74 },
  gate: { z: 58, r: 8.6 },
  chain: { from: 67, to: 139.6, wide: 3.2 },
  start: { z: 148, r: 8 },
  rooms: [
    { id: "fire-north", name: "The Treasury", level: "fire", y: -9, h: 3.2, way: true, p: [[-2.381, -25.188], [-1.43, -25.26], [-0.477, -25.295], [0.477, -25.295], [1.43, -25.26], [2.381, -25.188], [2.117, -22.4], [1.272, -22.464], [0.424, -22.496], [-0.424, -22.496], [-1.272, -22.464], [-2.117, -22.4]] },
    { id: "fire-south", name: "The Treasury", level: "fire", y: -9, h: 3.2, way: true, p: [[2.381, 25.188], [1.43, 25.26], [0.477, 25.296], [-0.477, 25.296], [-1.43, 25.26], [-2.381, 25.188], [-2.117, 22.4], [-1.272, 22.464], [-0.424, 22.496], [0.424, 22.496], [1.272, 22.464], [2.117, 22.4]] },
    { id: "fire-up-west", name: "The Treasury", level: "fire", y: -9, h: 3.2, way: true, ramp: { from: "fire", to: "mouth", side: "west" }, p: [[-2.974, 25.125], [-3.783, 25.016], [-4.589, 24.88], [-5.39, 24.719], [-6.185, 24.532], [-6.974, 24.32], [-7.755, 24.082], [-8.528, 23.819], [-9.293, 23.532], [-10.048, 23.219], [-10.792, 22.883], [-11.525, 22.522], [-12.246, 22.139], [-12.955, 21.732], [-13.649, 21.302], [-14.33, 20.85], [-14.996, 20.377], [-15.646, 19.882], [-16.279, 19.367], [-16.896, 18.831], [-17.495, 18.276], [-18.076, 17.702], [-18.638, 17.109], [-19.181, 16.498], [-19.703, 15.87], [-20.205, 15.226], [-20.686, 14.566], [-21.146, 13.89], [-21.583, 13.2], [-21.998, 12.497], [-22.39, 11.78], [-22.759, 11.051], [-23.104, 10.311], [-23.424, 9.559], [-23.721, 8.798], [-23.993, 8.028], [-24.239, 7.249], [-24.461, 6.463], [-24.656, 5.67], [-24.827, 4.871], [-24.971, 4.067], [-25.089, 3.259], [-25.181, 2.447], [-25.247, 1.633], [-25.287, 0.817], [-25.3, 0], [-25.287, -0.817], [-25.247, -1.633], [-25.181, -2.447], [-25.089, -3.258], [-24.971, -4.067], [-24.827, -4.871], [-24.656, -5.67], [-24.461, -6.463], [-24.239, -7.249], [-23.993, -8.028], [-23.721, -8.798], [-23.424, -9.559], [-23.104, -10.311], [-22.759, -11.051], [-22.39, -11.78], [-21.998, -12.497], [-21.583, -13.2], [-21.146, -13.89], [-20.686, -14.566], [-20.205, -15.226], [-19.703, -15.87], [-19.181, -16.498], [-18.638, -17.109], [-18.076, -17.701], [-17.495, -18.276], [-16.896, -18.831], [-16.279, -19.367], [-15.646, -19.882], [-14.996, -20.377], [-14.33, -20.85], [-13.649, -21.302], [-12.955, -21.732], [-12.246, -22.139], [-11.525, -22.522], [-10.792, -22.883], [-10.048, -23.219], [-9.293, -23.531], [-8.528, -23.819], [-7.755, -24.082], [-6.974, -24.32], [-6.185, -24.532], [-5.39, -24.719], [-4.589, -24.88], [-3.783, -25.015], [-2.974, -25.125], [-2.645, -22.344], [-3.364, -22.247], [-4.081, -22.127], [-4.793, -21.983], [-5.5, -21.817], [-6.202, -21.628], [-6.897, -21.417], [-7.585, -21.183], [-8.264, -20.927], [-8.936, -20.649], [-9.598, -20.35], [-10.25, -20.03], [-10.891, -19.688], [-11.521, -19.327], [-12.139, -18.945], [-12.744, -18.543], [-13.336, -18.122], [-13.914, -17.682], [-14.478, -17.223], [-15.026, -16.747], [-15.559, -16.253], [-16.076, -15.742], [-16.575, -15.215], [-17.058, -14.672], [-17.523, -14.114], [-17.969, -13.541], [-18.397, -12.954], [-18.806, -12.353], [-19.195, -11.739], [-19.564, -11.114], [-19.912, -10.476], [-20.24, -9.828], [-20.547, -9.169], [-20.832, -8.501], [-21.096, -7.824], [-21.337, -7.139], [-21.557, -6.447], [-21.753, -5.747], [-21.928, -5.042], [-22.079, -4.332], [-22.207, -3.617], [-22.313, -2.898], [-22.394, -2.176], [-22.453, -1.452], [-22.488, -0.726], [-22.5, 0], [-22.488, 0.726], [-22.453, 1.452], [-22.394, 2.176], [-22.313, 2.898], [-22.207, 3.617], [-22.079, 4.332], [-21.928, 5.042], [-21.753, 5.748], [-21.557, 6.447], [-21.337, 7.139], [-21.096, 7.825], [-20.832, 8.501], [-20.547, 9.17], [-20.24, 9.828], [-19.912, 10.476], [-19.564, 11.114], [-19.195, 11.74], [-18.806, 12.353], [-18.397, 12.954], [-17.969, 13.541], [-17.523, 14.114], [-17.058, 14.672], [-16.575, 15.215], [-16.076, 15.742], [-15.559, 16.253], [-15.026, 16.747], [-14.478, 17.223], [-13.914, 17.682], [-13.336, 18.122], [-12.744, 18.543], [-12.139, 18.945], [-11.521, 19.327], [-10.891, 19.689], [-10.25, 20.03], [-9.598, 20.35], [-8.936, 20.65], [-8.264, 20.927], [-7.585, 21.183], [-6.897, 21.417], [-6.202, 21.628], [-5.5, 21.817], [-4.793, 21.984], [-4.081, 22.127], [-3.364, 22.247], [-2.645, 22.344]] },
    { id: "fire-up-east", name: "The Drawers", level: "fire", y: -9, h: 3.2, way: true, ramp: { from: "fire", to: "mouth", side: "east" }, p: [[2.974, -25.125], [3.783, -25.015], [4.589, -24.88], [5.39, -24.719], [6.185, -24.532], [6.974, -24.32], [7.755, -24.082], [8.529, -23.819], [9.293, -23.531], [10.048, -23.219], [10.792, -22.883], [11.525, -22.522], [12.246, -22.139], [12.955, -21.732], [13.65, -21.302], [14.33, -20.85], [14.996, -20.377], [15.646, -19.882], [16.279, -19.367], [16.896, -18.831], [17.495, -18.276], [18.076, -17.701], [18.638, -17.109], [19.181, -16.498], [19.703, -15.87], [20.206, -15.226], [20.687, -14.566], [21.146, -13.89], [21.583, -13.2], [21.998, -12.497], [22.39, -11.78], [22.759, -11.051], [23.104, -10.311], [23.425, -9.559], [23.721, -8.798], [23.993, -8.028], [24.239, -7.249], [24.461, -6.463], [24.657, -5.67], [24.827, -4.871], [24.971, -4.067], [25.089, -3.258], [25.181, -2.447], [25.247, -1.633], [25.287, -0.817], [25.3, 0], [25.287, 0.817], [25.247, 1.633], [25.181, 2.447], [25.089, 3.259], [24.971, 4.067], [24.827, 4.871], [24.657, 5.67], [24.461, 6.463], [24.239, 7.249], [23.993, 8.028], [23.721, 8.798], [23.425, 9.559], [23.104, 10.311], [22.759, 11.051], [22.39, 11.78], [21.998, 12.497], [21.583, 13.2], [21.146, 13.89], [20.687, 14.566], [20.206, 15.226], [19.703, 15.87], [19.181, 16.498], [18.638, 17.109], [18.076, 17.702], [17.495, 18.276], [16.896, 18.831], [16.279, 19.367], [15.646, 19.882], [14.996, 20.377], [14.33, 20.85], [13.65, 21.302], [12.955, 21.732], [12.246, 22.139], [11.525, 22.522], [10.792, 22.883], [10.048, 23.219], [9.293, 23.532], [8.529, 23.819], [7.755, 24.082], [6.974, 24.32], [6.185, 24.532], [5.39, 24.719], [4.589, 24.88], [3.783, 25.016], [2.974, 25.125], [2.645, 22.344], [3.365, 22.247], [4.081, 22.127], [4.793, 21.984], [5.5, 21.817], [6.202, 21.628], [6.897, 21.417], [7.585, 21.183], [8.265, 20.927], [8.936, 20.65], [9.598, 20.35], [10.25, 20.03], [10.891, 19.689], [11.521, 19.327], [12.139, 18.945], [12.744, 18.543], [13.336, 18.122], [13.914, 17.682], [14.478, 17.223], [15.026, 16.747], [15.559, 16.253], [16.076, 15.742], [16.576, 15.215], [17.058, 14.672], [17.523, 14.114], [17.969, 13.541], [18.397, 12.954], [18.806, 12.353], [19.195, 11.74], [19.564, 11.114], [19.912, 10.476], [20.24, 9.828], [20.547, 9.17], [20.832, 8.501], [21.096, 7.825], [21.337, 7.139], [21.557, 6.447], [21.754, 5.748], [21.928, 5.042], [22.079, 4.332], [22.207, 3.617], [22.313, 2.898], [22.395, 2.176], [22.453, 1.452], [22.488, 0.726], [22.5, 0], [22.488, -0.726], [22.453, -1.452], [22.395, -2.176], [22.313, -2.898], [22.207, -3.617], [22.079, -4.332], [21.928, -5.042], [21.754, -5.747], [21.557, -6.447], [21.337, -7.139], [21.096, -7.824], [20.832, -8.501], [20.547, -9.169], [20.24, -9.828], [19.912, -10.476], [19.564, -11.114], [19.195, -11.739], [18.806, -12.353], [18.397, -12.954], [17.969, -13.541], [17.523, -14.114], [17.058, -14.672], [16.576, -15.215], [16.076, -15.742], [15.559, -16.253], [15.026, -16.747], [14.478, -17.223], [13.914, -17.682], [13.336, -18.122], [12.744, -18.543], [12.139, -18.945], [11.521, -19.327], [10.891, -19.688], [10.25, -20.03], [9.598, -20.35], [8.936, -20.649], [8.265, -20.927], [7.585, -21.183], [6.897, -21.417], [6.202, -21.628], [5.5, -21.817], [4.793, -21.983], [4.081, -22.127], [3.365, -22.247], [2.645, -22.344]] },
    { id: "mouth-north", name: "The Treasury", level: "mouth", y: 0, h: 3.2, way: true, p: [[-2.381, -25.188], [-1.43, -25.26], [-0.477, -25.295], [0.477, -25.295], [1.43, -25.26], [2.381, -25.188], [2.117, -22.4], [1.272, -22.464], [0.424, -22.496], [-0.424, -22.496], [-1.272, -22.464], [-2.117, -22.4]] },
    { id: "mouth-south", name: "The Treasury", level: "mouth", y: 0, h: 3.2, way: true, p: [[2.381, 25.188], [1.43, 25.26], [0.477, 25.296], [-0.477, 25.296], [-1.43, 25.26], [-2.381, 25.188], [-2.117, 22.4], [-1.272, 22.464], [-0.424, 22.496], [0.424, 22.496], [1.272, 22.464], [2.117, 22.4]] },
    { id: "mouth-up-west", name: "The Treasury", level: "mouth", y: 0, h: 3.2, way: true, ramp: { from: "mouth", to: "house", side: "west" }, p: [[-2.974, 25.125], [-3.783, 25.016], [-4.589, 24.88], [-5.39, 24.719], [-6.185, 24.532], [-6.974, 24.32], [-7.755, 24.082], [-8.528, 23.819], [-9.293, 23.532], [-10.048, 23.219], [-10.792, 22.883], [-11.525, 22.522], [-12.246, 22.139], [-12.955, 21.732], [-13.649, 21.302], [-14.33, 20.85], [-14.996, 20.377], [-15.646, 19.882], [-16.279, 19.367], [-16.896, 18.831], [-17.495, 18.276], [-18.076, 17.702], [-18.638, 17.109], [-19.181, 16.498], [-19.703, 15.87], [-20.205, 15.226], [-20.686, 14.566], [-21.146, 13.89], [-21.583, 13.2], [-21.998, 12.497], [-22.39, 11.78], [-22.759, 11.051], [-23.104, 10.311], [-23.424, 9.559], [-23.721, 8.798], [-23.993, 8.028], [-24.239, 7.249], [-24.461, 6.463], [-24.656, 5.67], [-24.827, 4.871], [-24.971, 4.067], [-25.089, 3.259], [-25.181, 2.447], [-25.247, 1.633], [-25.287, 0.817], [-25.3, 0], [-25.287, -0.817], [-25.247, -1.633], [-25.181, -2.447], [-25.089, -3.258], [-24.971, -4.067], [-24.827, -4.871], [-24.656, -5.67], [-24.461, -6.463], [-24.239, -7.249], [-23.993, -8.028], [-23.721, -8.798], [-23.424, -9.559], [-23.104, -10.311], [-22.759, -11.051], [-22.39, -11.78], [-21.998, -12.497], [-21.583, -13.2], [-21.146, -13.89], [-20.686, -14.566], [-20.205, -15.226], [-19.703, -15.87], [-19.181, -16.498], [-18.638, -17.109], [-18.076, -17.701], [-17.495, -18.276], [-16.896, -18.831], [-16.279, -19.367], [-15.646, -19.882], [-14.996, -20.377], [-14.33, -20.85], [-13.649, -21.302], [-12.955, -21.732], [-12.246, -22.139], [-11.525, -22.522], [-10.792, -22.883], [-10.048, -23.219], [-9.293, -23.531], [-8.528, -23.819], [-7.755, -24.082], [-6.974, -24.32], [-6.185, -24.532], [-5.39, -24.719], [-4.589, -24.88], [-3.783, -25.015], [-2.974, -25.125], [-2.645, -22.344], [-3.364, -22.247], [-4.081, -22.127], [-4.793, -21.983], [-5.5, -21.817], [-6.202, -21.628], [-6.897, -21.417], [-7.585, -21.183], [-8.264, -20.927], [-8.936, -20.649], [-9.598, -20.35], [-10.25, -20.03], [-10.891, -19.688], [-11.521, -19.327], [-12.139, -18.945], [-12.744, -18.543], [-13.336, -18.122], [-13.914, -17.682], [-14.478, -17.223], [-15.026, -16.747], [-15.559, -16.253], [-16.076, -15.742], [-16.575, -15.215], [-17.058, -14.672], [-17.523, -14.114], [-17.969, -13.541], [-18.397, -12.954], [-18.806, -12.353], [-19.195, -11.739], [-19.564, -11.114], [-19.912, -10.476], [-20.24, -9.828], [-20.547, -9.169], [-20.832, -8.501], [-21.096, -7.824], [-21.337, -7.139], [-21.557, -6.447], [-21.753, -5.747], [-21.928, -5.042], [-22.079, -4.332], [-22.207, -3.617], [-22.313, -2.898], [-22.394, -2.176], [-22.453, -1.452], [-22.488, -0.726], [-22.5, 0], [-22.488, 0.726], [-22.453, 1.452], [-22.394, 2.176], [-22.313, 2.898], [-22.207, 3.617], [-22.079, 4.332], [-21.928, 5.042], [-21.753, 5.748], [-21.557, 6.447], [-21.337, 7.139], [-21.096, 7.825], [-20.832, 8.501], [-20.547, 9.17], [-20.24, 9.828], [-19.912, 10.476], [-19.564, 11.114], [-19.195, 11.74], [-18.806, 12.353], [-18.397, 12.954], [-17.969, 13.541], [-17.523, 14.114], [-17.058, 14.672], [-16.575, 15.215], [-16.076, 15.742], [-15.559, 16.253], [-15.026, 16.747], [-14.478, 17.223], [-13.914, 17.682], [-13.336, 18.122], [-12.744, 18.543], [-12.139, 18.945], [-11.521, 19.327], [-10.891, 19.689], [-10.25, 20.03], [-9.598, 20.35], [-8.936, 20.65], [-8.264, 20.927], [-7.585, 21.183], [-6.897, 21.417], [-6.202, 21.628], [-5.5, 21.817], [-4.793, 21.984], [-4.081, 22.127], [-3.364, 22.247], [-2.645, 22.344]] },
    { id: "mouth-up-east", name: "The Drawers", level: "mouth", y: 0, h: 3.2, way: true, ramp: { from: "mouth", to: "house", side: "east" }, p: [[2.974, -25.125], [3.783, -25.015], [4.589, -24.88], [5.39, -24.719], [6.185, -24.532], [6.974, -24.32], [7.755, -24.082], [8.529, -23.819], [9.293, -23.531], [10.048, -23.219], [10.792, -22.883], [11.525, -22.522], [12.246, -22.139], [12.955, -21.732], [13.65, -21.302], [14.33, -20.85], [14.996, -20.377], [15.646, -19.882], [16.279, -19.367], [16.896, -18.831], [17.495, -18.276], [18.076, -17.701], [18.638, -17.109], [19.181, -16.498], [19.703, -15.87], [20.206, -15.226], [20.687, -14.566], [21.146, -13.89], [21.583, -13.2], [21.998, -12.497], [22.39, -11.78], [22.759, -11.051], [23.104, -10.311], [23.425, -9.559], [23.721, -8.798], [23.993, -8.028], [24.239, -7.249], [24.461, -6.463], [24.657, -5.67], [24.827, -4.871], [24.971, -4.067], [25.089, -3.258], [25.181, -2.447], [25.247, -1.633], [25.287, -0.817], [25.3, 0], [25.287, 0.817], [25.247, 1.633], [25.181, 2.447], [25.089, 3.259], [24.971, 4.067], [24.827, 4.871], [24.657, 5.67], [24.461, 6.463], [24.239, 7.249], [23.993, 8.028], [23.721, 8.798], [23.425, 9.559], [23.104, 10.311], [22.759, 11.051], [22.39, 11.78], [21.998, 12.497], [21.583, 13.2], [21.146, 13.89], [20.687, 14.566], [20.206, 15.226], [19.703, 15.87], [19.181, 16.498], [18.638, 17.109], [18.076, 17.702], [17.495, 18.276], [16.896, 18.831], [16.279, 19.367], [15.646, 19.882], [14.996, 20.377], [14.33, 20.85], [13.65, 21.302], [12.955, 21.732], [12.246, 22.139], [11.525, 22.522], [10.792, 22.883], [10.048, 23.219], [9.293, 23.532], [8.529, 23.819], [7.755, 24.082], [6.974, 24.32], [6.185, 24.532], [5.39, 24.719], [4.589, 24.88], [3.783, 25.016], [2.974, 25.125], [2.645, 22.344], [3.365, 22.247], [4.081, 22.127], [4.793, 21.984], [5.5, 21.817], [6.202, 21.628], [6.897, 21.417], [7.585, 21.183], [8.265, 20.927], [8.936, 20.65], [9.598, 20.35], [10.25, 20.03], [10.891, 19.689], [11.521, 19.327], [12.139, 18.945], [12.744, 18.543], [13.336, 18.122], [13.914, 17.682], [14.478, 17.223], [15.026, 16.747], [15.559, 16.253], [16.076, 15.742], [16.576, 15.215], [17.058, 14.672], [17.523, 14.114], [17.969, 13.541], [18.397, 12.954], [18.806, 12.353], [19.195, 11.74], [19.564, 11.114], [19.912, 10.476], [20.24, 9.828], [20.547, 9.17], [20.832, 8.501], [21.096, 7.825], [21.337, 7.139], [21.557, 6.447], [21.754, 5.748], [21.928, 5.042], [22.079, 4.332], [22.207, 3.617], [22.313, 2.898], [22.395, 2.176], [22.453, 1.452], [22.488, 0.726], [22.5, 0], [22.488, -0.726], [22.453, -1.452], [22.395, -2.176], [22.313, -2.898], [22.207, -3.617], [22.079, -4.332], [21.928, -5.042], [21.754, -5.747], [21.557, -6.447], [21.337, -7.139], [21.096, -7.824], [20.832, -8.501], [20.547, -9.169], [20.24, -9.828], [19.912, -10.476], [19.564, -11.114], [19.195, -11.739], [18.806, -12.353], [18.397, -12.954], [17.969, -13.541], [17.523, -14.114], [17.058, -14.672], [16.576, -15.215], [16.076, -15.742], [15.559, -16.253], [15.026, -16.747], [14.478, -17.223], [13.914, -17.682], [13.336, -18.122], [12.744, -18.543], [12.139, -18.945], [11.521, -19.327], [10.891, -19.688], [10.25, -20.03], [9.598, -20.35], [8.936, -20.649], [8.265, -20.927], [7.585, -21.183], [6.897, -21.417], [6.202, -21.628], [5.5, -21.817], [4.793, -21.983], [4.081, -22.127], [3.365, -22.247], [2.645, -22.344]] },
    { id: "house-north", name: "The Treasury", level: "house", y: 8.6, h: 3.2, way: true, p: [[-2.381, -25.188], [-1.43, -25.26], [-0.477, -25.295], [0.477, -25.295], [1.43, -25.26], [2.381, -25.188], [2.117, -22.4], [1.272, -22.464], [0.424, -22.496], [-0.424, -22.496], [-1.272, -22.464], [-2.117, -22.4]] },
    { id: "house-south", name: "The Treasury", level: "house", y: 8.6, h: 3.2, way: true, p: [[2.381, 25.188], [1.43, 25.26], [0.477, 25.296], [-0.477, 25.296], [-1.43, 25.26], [-2.381, 25.188], [-2.117, 22.4], [-1.272, 22.464], [-0.424, 22.496], [0.424, 22.496], [1.272, 22.464], [2.117, 22.4]] },
    { id: "house-up-west", name: "The Treasury", level: "house", y: 8.6, h: 3.2, way: true, ramp: { from: "house", to: "market", side: "west" }, p: [[-2.974, 25.125], [-3.783, 25.016], [-4.589, 24.88], [-5.39, 24.719], [-6.185, 24.532], [-6.974, 24.32], [-7.755, 24.082], [-8.528, 23.819], [-9.293, 23.532], [-10.048, 23.219], [-10.792, 22.883], [-11.525, 22.522], [-12.246, 22.139], [-12.955, 21.732], [-13.649, 21.302], [-14.33, 20.85], [-14.996, 20.377], [-15.646, 19.882], [-16.279, 19.367], [-16.896, 18.831], [-17.495, 18.276], [-18.076, 17.702], [-18.638, 17.109], [-19.181, 16.498], [-19.703, 15.87], [-20.205, 15.226], [-20.686, 14.566], [-21.146, 13.89], [-21.583, 13.2], [-21.998, 12.497], [-22.39, 11.78], [-22.759, 11.051], [-23.104, 10.311], [-23.424, 9.559], [-23.721, 8.798], [-23.993, 8.028], [-24.239, 7.249], [-24.461, 6.463], [-24.656, 5.67], [-24.827, 4.871], [-24.971, 4.067], [-25.089, 3.259], [-25.181, 2.447], [-25.247, 1.633], [-25.287, 0.817], [-25.3, 0], [-25.287, -0.817], [-25.247, -1.633], [-25.181, -2.447], [-25.089, -3.258], [-24.971, -4.067], [-24.827, -4.871], [-24.656, -5.67], [-24.461, -6.463], [-24.239, -7.249], [-23.993, -8.028], [-23.721, -8.798], [-23.424, -9.559], [-23.104, -10.311], [-22.759, -11.051], [-22.39, -11.78], [-21.998, -12.497], [-21.583, -13.2], [-21.146, -13.89], [-20.686, -14.566], [-20.205, -15.226], [-19.703, -15.87], [-19.181, -16.498], [-18.638, -17.109], [-18.076, -17.701], [-17.495, -18.276], [-16.896, -18.831], [-16.279, -19.367], [-15.646, -19.882], [-14.996, -20.377], [-14.33, -20.85], [-13.649, -21.302], [-12.955, -21.732], [-12.246, -22.139], [-11.525, -22.522], [-10.792, -22.883], [-10.048, -23.219], [-9.293, -23.531], [-8.528, -23.819], [-7.755, -24.082], [-6.974, -24.32], [-6.185, -24.532], [-5.39, -24.719], [-4.589, -24.88], [-3.783, -25.015], [-2.974, -25.125], [-2.645, -22.344], [-3.364, -22.247], [-4.081, -22.127], [-4.793, -21.983], [-5.5, -21.817], [-6.202, -21.628], [-6.897, -21.417], [-7.585, -21.183], [-8.264, -20.927], [-8.936, -20.649], [-9.598, -20.35], [-10.25, -20.03], [-10.891, -19.688], [-11.521, -19.327], [-12.139, -18.945], [-12.744, -18.543], [-13.336, -18.122], [-13.914, -17.682], [-14.478, -17.223], [-15.026, -16.747], [-15.559, -16.253], [-16.076, -15.742], [-16.575, -15.215], [-17.058, -14.672], [-17.523, -14.114], [-17.969, -13.541], [-18.397, -12.954], [-18.806, -12.353], [-19.195, -11.739], [-19.564, -11.114], [-19.912, -10.476], [-20.24, -9.828], [-20.547, -9.169], [-20.832, -8.501], [-21.096, -7.824], [-21.337, -7.139], [-21.557, -6.447], [-21.753, -5.747], [-21.928, -5.042], [-22.079, -4.332], [-22.207, -3.617], [-22.313, -2.898], [-22.394, -2.176], [-22.453, -1.452], [-22.488, -0.726], [-22.5, 0], [-22.488, 0.726], [-22.453, 1.452], [-22.394, 2.176], [-22.313, 2.898], [-22.207, 3.617], [-22.079, 4.332], [-21.928, 5.042], [-21.753, 5.748], [-21.557, 6.447], [-21.337, 7.139], [-21.096, 7.825], [-20.832, 8.501], [-20.547, 9.17], [-20.24, 9.828], [-19.912, 10.476], [-19.564, 11.114], [-19.195, 11.74], [-18.806, 12.353], [-18.397, 12.954], [-17.969, 13.541], [-17.523, 14.114], [-17.058, 14.672], [-16.575, 15.215], [-16.076, 15.742], [-15.559, 16.253], [-15.026, 16.747], [-14.478, 17.223], [-13.914, 17.682], [-13.336, 18.122], [-12.744, 18.543], [-12.139, 18.945], [-11.521, 19.327], [-10.891, 19.689], [-10.25, 20.03], [-9.598, 20.35], [-8.936, 20.65], [-8.264, 20.927], [-7.585, 21.183], [-6.897, 21.417], [-6.202, 21.628], [-5.5, 21.817], [-4.793, 21.984], [-4.081, 22.127], [-3.364, 22.247], [-2.645, 22.344]] },
    { id: "house-up-east", name: "The Drawers", level: "house", y: 8.6, h: 3.2, way: true, ramp: { from: "house", to: "market", side: "east" }, p: [[2.974, -25.125], [3.783, -25.015], [4.589, -24.88], [5.39, -24.719], [6.185, -24.532], [6.974, -24.32], [7.755, -24.082], [8.529, -23.819], [9.293, -23.531], [10.048, -23.219], [10.792, -22.883], [11.525, -22.522], [12.246, -22.139], [12.955, -21.732], [13.65, -21.302], [14.33, -20.85], [14.996, -20.377], [15.646, -19.882], [16.279, -19.367], [16.896, -18.831], [17.495, -18.276], [18.076, -17.701], [18.638, -17.109], [19.181, -16.498], [19.703, -15.87], [20.206, -15.226], [20.687, -14.566], [21.146, -13.89], [21.583, -13.2], [21.998, -12.497], [22.39, -11.78], [22.759, -11.051], [23.104, -10.311], [23.425, -9.559], [23.721, -8.798], [23.993, -8.028], [24.239, -7.249], [24.461, -6.463], [24.657, -5.67], [24.827, -4.871], [24.971, -4.067], [25.089, -3.258], [25.181, -2.447], [25.247, -1.633], [25.287, -0.817], [25.3, 0], [25.287, 0.817], [25.247, 1.633], [25.181, 2.447], [25.089, 3.259], [24.971, 4.067], [24.827, 4.871], [24.657, 5.67], [24.461, 6.463], [24.239, 7.249], [23.993, 8.028], [23.721, 8.798], [23.425, 9.559], [23.104, 10.311], [22.759, 11.051], [22.39, 11.78], [21.998, 12.497], [21.583, 13.2], [21.146, 13.89], [20.687, 14.566], [20.206, 15.226], [19.703, 15.87], [19.181, 16.498], [18.638, 17.109], [18.076, 17.702], [17.495, 18.276], [16.896, 18.831], [16.279, 19.367], [15.646, 19.882], [14.996, 20.377], [14.33, 20.85], [13.65, 21.302], [12.955, 21.732], [12.246, 22.139], [11.525, 22.522], [10.792, 22.883], [10.048, 23.219], [9.293, 23.532], [8.529, 23.819], [7.755, 24.082], [6.974, 24.32], [6.185, 24.532], [5.39, 24.719], [4.589, 24.88], [3.783, 25.016], [2.974, 25.125], [2.645, 22.344], [3.365, 22.247], [4.081, 22.127], [4.793, 21.984], [5.5, 21.817], [6.202, 21.628], [6.897, 21.417], [7.585, 21.183], [8.265, 20.927], [8.936, 20.65], [9.598, 20.35], [10.25, 20.03], [10.891, 19.689], [11.521, 19.327], [12.139, 18.945], [12.744, 18.543], [13.336, 18.122], [13.914, 17.682], [14.478, 17.223], [15.026, 16.747], [15.559, 16.253], [16.076, 15.742], [16.576, 15.215], [17.058, 14.672], [17.523, 14.114], [17.969, 13.541], [18.397, 12.954], [18.806, 12.353], [19.195, 11.74], [19.564, 11.114], [19.912, 10.476], [20.24, 9.828], [20.547, 9.17], [20.832, 8.501], [21.096, 7.825], [21.337, 7.139], [21.557, 6.447], [21.754, 5.748], [21.928, 5.042], [22.079, 4.332], [22.207, 3.617], [22.313, 2.898], [22.395, 2.176], [22.453, 1.452], [22.488, 0.726], [22.5, 0], [22.488, -0.726], [22.453, -1.452], [22.395, -2.176], [22.313, -2.898], [22.207, -3.617], [22.079, -4.332], [21.928, -5.042], [21.754, -5.747], [21.557, -6.447], [21.337, -7.139], [21.096, -7.824], [20.832, -8.501], [20.547, -9.169], [20.24, -9.828], [19.912, -10.476], [19.564, -11.114], [19.195, -11.739], [18.806, -12.353], [18.397, -12.954], [17.969, -13.541], [17.523, -14.114], [17.058, -14.672], [16.576, -15.215], [16.076, -15.742], [15.559, -16.253], [15.026, -16.747], [14.478, -17.223], [13.914, -17.682], [13.336, -18.122], [12.744, -18.543], [12.139, -18.945], [11.521, -19.327], [10.891, -19.688], [10.25, -20.03], [9.598, -20.35], [8.936, -20.649], [8.265, -20.927], [7.585, -21.183], [6.897, -21.417], [6.202, -21.628], [5.5, -21.817], [4.793, -21.983], [4.081, -22.127], [3.365, -22.247], [2.645, -22.344]] },
    { id: "market-north", name: "The Treasury", level: "market", y: 15.4, h: 3.2, way: true, p: [[-2.381, -25.188], [-1.43, -25.26], [-0.477, -25.295], [0.477, -25.295], [1.43, -25.26], [2.381, -25.188], [2.117, -22.4], [1.272, -22.464], [0.424, -22.496], [-0.424, -22.496], [-1.272, -22.464], [-2.117, -22.4]] },
    { id: "market-south", name: "The Treasury", level: "market", y: 15.4, h: 3.2, way: true, p: [[2.381, 25.188], [1.43, 25.26], [0.477, 25.296], [-0.477, 25.296], [-1.43, 25.26], [-2.381, 25.188], [-2.117, 22.4], [-1.272, 22.464], [-0.424, 22.496], [0.424, 22.496], [1.272, 22.464], [2.117, 22.4]] },
    { id: "market-up-west", name: "The Treasury", level: "market", y: 15.4, h: 3.2, way: true, ramp: { from: "market", to: "field", side: "west" }, p: [[-2.984, 25.214], [-3.805, 25.157], [-4.627, 25.085], [-5.45, 24.996], [-6.275, 24.889], [-7.101, 24.764], [-7.928, 24.619], [-8.755, 24.453], [-9.583, 24.266], [-10.41, 24.057], [-11.236, 23.824], [-12.06, 23.567], [-12.881, 23.285], [-13.698, 22.978], [-14.509, 22.644], [-15.315, 22.283], [-16.113, 21.895], [-16.902, 21.479], [-17.681, 21.034], [-18.448, 20.561], [-19.202, 20.059], [-19.941, 19.528], [-20.663, 18.968], [-21.368, 18.379], [-22.052, 17.762], [-22.714, 17.116], [-23.353, 16.443], [-23.967, 15.743], [-24.553, 15.017], [-25.111, 14.265], [-25.638, 13.489], [-26.133, 12.689], [-26.593, 11.868], [-27.018, 11.026], [-27.405, 10.165], [-27.754, 9.286], [-28.062, 8.392], [-28.328, 7.485], [-28.555, 6.566], [-28.752, 5.641], [-28.919, 4.71], [-29.056, 3.774], [-29.163, 2.834], [-29.239, 1.891], [-29.285, 0.946], [-29.3, 0], [-29.285, -0.946], [-29.239, -1.891], [-29.163, -2.834], [-29.056, -3.774], [-28.919, -4.71], [-28.752, -5.641], [-28.555, -6.566], [-28.328, -7.485], [-28.071, -8.395], [-27.786, -9.297], [-27.471, -10.189], [-27.128, -11.071], [-26.756, -11.941], [-26.357, -12.798], [-25.93, -13.642], [-25.476, -14.472], [-24.996, -15.287], [-24.489, -16.086], [-23.957, -16.869], [-23.4, -17.633], [-22.819, -18.379], [-22.213, -19.106], [-21.585, -19.814], [-20.934, -20.5], [-20.261, -21.165], [-19.567, -21.808], [-18.853, -22.429], [-18.119, -23.026], [-17.367, -23.599], [-16.596, -24.147], [-15.807, -24.67], [-15.003, -25.167], [-14.183, -25.639], [-13.347, -26.083], [-12.498, -26.5], [-11.636, -26.89], [-10.762, -27.252], [-9.877, -27.585], [-8.981, -27.89], [-8.076, -28.165], [-7.163, -28.411], [-6.242, -28.627], [-5.314, -28.814], [-4.381, -28.971], [-3.444, -29.097], [-3.115, -26.316], [-3.963, -26.202], [-4.806, -26.06], [-5.645, -25.892], [-6.478, -25.696], [-7.304, -25.473], [-8.123, -25.224], [-8.933, -24.949], [-9.734, -24.648], [-10.524, -24.32], [-11.304, -23.968], [-12.072, -23.591], [-12.827, -23.189], [-13.569, -22.762], [-14.297, -22.312], [-15.01, -21.839], [-15.707, -21.343], [-16.388, -20.825], [-17.052, -20.285], [-17.698, -19.724], [-18.325, -19.143], [-18.933, -18.541], [-19.522, -17.92], [-20.091, -17.281], [-20.638, -16.623], [-21.164, -15.948], [-21.668, -15.257], [-22.149, -14.549], [-22.607, -13.826], [-23.042, -13.089], [-23.452, -12.339], [-23.838, -11.575], [-24.199, -10.8], [-24.536, -10.013], [-24.846, -9.215], [-25.131, -8.409], [-25.389, -7.593], [-25.621, -6.769], [-25.826, -5.939], [-26.004, -5.102], [-26.155, -4.26], [-26.279, -3.413], [-26.376, -2.563], [-26.445, -1.71], [-26.486, -0.855], [-26.5, 0], [-26.486, 0.856], [-26.445, 1.71], [-26.376, 2.563], [-26.279, 3.413], [-26.155, 4.26], [-26.004, 5.102], [-25.826, 5.939], [-25.62, 6.769], [-25.379, 7.59], [-25.098, 8.398], [-24.78, 9.191], [-24.425, 9.968], [-24.036, 10.727], [-23.614, 11.466], [-23.16, 12.185], [-22.676, 12.882], [-22.165, 13.556], [-21.626, 14.206], [-21.064, 14.831], [-20.478, 15.431], [-19.871, 16.005], [-19.245, 16.553], [-18.601, 17.074], [-17.941, 17.569], [-17.266, 18.036], [-16.578, 18.477], [-15.879, 18.891], [-15.171, 19.278], [-14.453, 19.64], [-13.729, 19.976], [-12.999, 20.287], [-12.264, 20.573], [-11.525, 20.835], [-10.784, 21.074], [-10.042, 21.291], [-9.298, 21.487], [-8.555, 21.662], [-7.812, 21.817], [-7.07, 21.953], [-6.329, 22.072], [-5.59, 22.174], [-4.853, 22.26], [-4.119, 22.332], [-3.386, 22.389], [-2.655, 22.433]] },
    { id: "market-up-east", name: "The Drawers", level: "market", y: 15.4, h: 3.2, way: true, ramp: { from: "market", to: "field", side: "east" }, p: [[2.984, -25.214], [3.805, -25.157], [4.627, -25.085], [5.45, -24.996], [6.275, -24.889], [7.101, -24.764], [7.928, -24.619], [8.756, -24.453], [9.583, -24.266], [10.41, -24.057], [11.236, -23.824], [12.06, -23.567], [12.881, -23.285], [13.698, -22.978], [14.509, -22.644], [15.315, -22.283], [16.113, -21.895], [16.902, -21.479], [17.681, -21.034], [18.448, -20.561], [19.202, -20.059], [19.941, -19.528], [20.664, -18.968], [21.368, -18.379], [22.052, -17.762], [22.714, -17.116], [23.353, -16.443], [23.967, -15.743], [24.553, -15.017], [25.111, -14.265], [25.638, -13.489], [26.133, -12.689], [26.593, -11.868], [27.018, -11.026], [27.405, -10.165], [27.754, -9.286], [28.062, -8.392], [28.328, -7.484], [28.555, -6.566], [28.752, -5.641], [28.919, -4.71], [29.056, -3.774], [29.163, -2.834], [29.239, -1.891], [29.285, -0.946], [29.3, 0], [29.285, 0.946], [29.239, 1.891], [29.163, 2.834], [29.056, 3.774], [28.919, 4.71], [28.752, 5.641], [28.555, 6.566], [28.328, 7.485], [28.072, 8.395], [27.786, 9.297], [27.471, 10.189], [27.128, 11.071], [26.757, 11.941], [26.357, 12.798], [25.93, 13.643], [25.476, 14.473], [24.996, 15.287], [24.489, 16.086], [23.957, 16.869], [23.4, 17.633], [22.819, 18.379], [22.213, 19.107], [21.585, 19.814], [20.934, 20.5], [20.261, 21.165], [19.568, 21.808], [18.853, 22.429], [18.119, 23.026], [17.367, 23.599], [16.596, 24.147], [15.808, 24.67], [15.003, 25.168], [14.183, 25.639], [13.348, 26.083], [12.499, 26.501], [11.636, 26.89], [10.762, 27.252], [9.877, 27.585], [8.981, 27.89], [8.076, 28.165], [7.163, 28.411], [6.242, 28.627], [5.314, 28.814], [4.381, 28.971], [3.444, 29.097], [3.115, 26.316], [3.963, 26.202], [4.807, 26.061], [5.645, 25.892], [6.478, 25.696], [7.304, 25.473], [8.123, 25.224], [8.933, 24.949], [9.734, 24.648], [10.524, 24.321], [11.304, 23.968], [12.072, 23.591], [12.827, 23.189], [13.569, 22.762], [14.297, 22.313], [15.01, 21.839], [15.707, 21.343], [16.388, 20.825], [17.052, 20.285], [17.698, 19.724], [18.325, 19.143], [18.934, 18.541], [19.522, 17.92], [20.091, 17.281], [20.638, 16.623], [21.164, 15.948], [21.668, 15.257], [22.149, 14.549], [22.607, 13.827], [23.042, 13.09], [23.452, 12.339], [23.838, 11.575], [24.2, 10.8], [24.536, 10.013], [24.846, 9.216], [25.131, 8.409], [25.389, 7.593], [25.621, 6.769], [25.826, 5.939], [26.004, 5.102], [26.155, 4.26], [26.279, 3.413], [26.376, 2.563], [26.445, 1.71], [26.486, 0.856], [26.5, 0], [26.486, -0.855], [26.445, -1.71], [26.376, -2.563], [26.279, -3.413], [26.155, -4.26], [26.004, -5.102], [25.826, -5.939], [25.621, -6.769], [25.379, -7.59], [25.098, -8.398], [24.78, -9.191], [24.425, -9.968], [24.036, -10.727], [23.614, -11.466], [23.16, -12.185], [22.676, -12.882], [22.165, -13.556], [21.627, -14.206], [21.064, -14.831], [20.478, -15.431], [19.871, -16.005], [19.245, -16.553], [18.601, -17.074], [17.941, -17.569], [17.266, -18.036], [16.578, -18.477], [15.879, -18.891], [15.171, -19.278], [14.453, -19.64], [13.729, -19.976], [12.999, -20.286], [12.264, -20.573], [11.525, -20.835], [10.784, -21.074], [10.042, -21.291], [9.298, -21.487], [8.555, -21.662], [7.812, -21.817], [7.07, -21.953], [6.329, -22.072], [5.59, -22.174], [4.854, -22.26], [4.119, -22.331], [3.386, -22.389], [2.655, -22.433]] },
    { id: "field-north", name: "The Treasury", level: "field", y: 20.8, h: 3.2, way: true, p: [[-2.757, -29.17], [-1.656, -29.253], [-0.552, -29.295], [0.552, -29.295], [1.656, -29.253], [2.757, -29.17], [2.494, -26.382], [1.498, -26.458], [0.5, -26.495], [-0.499, -26.495], [-1.498, -26.458], [-2.494, -26.382]] },
    { id: "field-south", name: "The Treasury", level: "field", y: 20.8, h: 3.2, way: true, p: [[2.757, 29.17], [1.656, 29.253], [0.552, 29.295], [-0.552, 29.295], [-1.656, 29.253], [-2.757, 29.17], [-2.494, 26.382], [-1.498, 26.458], [-0.499, 26.495], [0.5, 26.495], [1.498, 26.458], [2.494, 26.382]] },
    { id: "field-up-west", name: "The Treasury", level: "field", y: 20.8, h: 3.2, way: true, ramp: { from: "field", to: "voice", side: "west" }, p: [[-3.444, 29.098], [-4.382, 28.973], [-5.315, 28.817], [-6.243, 28.631], [-7.164, 28.416], [-8.078, 28.171], [-8.984, 27.897], [-9.88, 27.595], [-10.767, 27.263], [-11.642, 26.903], [-12.505, 26.515], [-13.356, 26.1], [-14.193, 25.657], [-15.015, 25.188], [-15.822, 24.692], [-16.612, 24.171], [-17.385, 23.624], [-18.141, 23.053], [-18.878, 22.458], [-19.595, 21.839], [-20.292, 21.197], [-20.968, 20.534], [-21.623, 19.849], [-22.255, 19.143], [-22.864, 18.416], [-23.45, 17.671], [-24.011, 16.907], [-24.548, 16.125], [-25.059, 15.326], [-25.545, 14.511], [-26.003, 13.681], [-26.435, 12.836], [-26.84, 11.978], [-27.216, 11.107], [-27.565, 10.224], [-27.885, 9.33], [-28.176, 8.426], [-28.437, 7.514], [-28.67, 6.593], [-28.872, 5.665], [-29.044, 4.73], [-29.186, 3.791], [-29.298, 2.847], [-29.379, 1.9], [-29.43, 0.951], [-29.45, 0], [-29.439, -0.951], [-29.398, -1.901], [-29.326, -2.85], [-29.223, -3.795], [-29.09, -4.738], [-28.926, -5.675], [-28.732, -6.607], [-28.508, -7.532], [-28.255, -8.45], [-27.971, -9.359], [-27.659, -10.259], [-27.317, -11.148], [-26.947, -12.026], [-26.549, -12.891], [-26.122, -13.744], [-25.669, -14.582], [-25.188, -15.405], [-24.681, -16.212], [-24.148, -17.003], [-23.589, -17.776], [-23.006, -18.531], [-22.399, -19.266], [-21.768, -19.982], [-21.114, -20.676], [-20.438, -21.35], [-19.74, -22.001], [-19.022, -22.629], [-18.283, -23.234], [-17.526, -23.815], [-16.749, -24.37], [-15.955, -24.901], [-15.144, -25.405], [-14.318, -25.883], [-13.476, -26.334], [-12.62, -26.757], [-11.75, -27.153], [-10.868, -27.52], [-9.975, -27.858], [-9.071, -28.167], [-8.157, -28.447], [-7.235, -28.697], [-6.305, -28.917], [-5.368, -29.106], [-4.426, -29.265], [-3.479, -29.394], [-3.15, -26.613], [-4.007, -26.497], [-4.86, -26.353], [-5.708, -26.181], [-6.55, -25.982], [-7.385, -25.755], [-8.212, -25.502], [-9.031, -25.222], [-9.84, -24.916], [-10.638, -24.583], [-11.425, -24.225], [-12.2, -23.841], [-12.962, -23.433], [-13.711, -23], [-14.445, -22.543], [-15.163, -22.063], [-15.866, -21.559], [-16.552, -21.034], [-17.22, -20.486], [-17.87, -19.917], [-18.502, -19.327], [-19.114, -18.717], [-19.705, -18.088], [-20.276, -17.44], [-20.826, -16.774], [-21.353, -16.091], [-21.858, -15.391], [-22.341, -14.675], [-22.799, -13.944], [-23.234, -13.199], [-23.644, -12.44], [-24.03, -11.668], [-24.39, -10.885], [-24.725, -10.09], [-25.033, -9.285], [-25.316, -8.471], [-25.572, -7.648], [-25.801, -6.817], [-26.003, -5.979], [-26.178, -5.136], [-26.326, -4.287], [-26.446, -3.435], [-26.539, -2.579], [-26.604, -1.72], [-26.641, -0.86], [-26.65, 0], [-26.631, 0.86], [-26.585, 1.719], [-26.511, 2.576], [-26.41, 3.43], [-26.281, 4.28], [-26.124, 5.125], [-25.941, 5.965], [-25.73, 6.798], [-25.493, 7.624], [-25.23, 8.442], [-24.94, 9.25], [-24.624, 10.049], [-24.283, 10.837], [-23.917, 11.613], [-23.525, 12.377], [-23.11, 13.128], [-22.671, 13.865], [-22.208, 14.588], [-21.722, 15.295], [-21.214, 15.986], [-20.684, 16.66], [-20.132, 17.317], [-19.56, 17.955], [-18.968, 18.575], [-18.356, 19.175], [-17.725, 19.755], [-17.076, 20.314], [-16.409, 20.853], [-15.726, 21.369], [-15.026, 21.863], [-14.311, 22.334], [-13.581, 22.783], [-12.837, 23.207], [-12.08, 23.607], [-11.311, 23.983], [-10.53, 24.333], [-9.738, 24.659], [-8.936, 24.958], [-8.126, 25.232], [-7.306, 25.48], [-6.479, 25.701], [-5.646, 25.896], [-4.807, 26.063], [-3.963, 26.204], [-3.115, 26.318]] },
    { id: "field-up-east", name: "The Drawers", level: "field", y: 20.8, h: 3.2, way: true, ramp: { from: "field", to: "voice", side: "east" }, p: [[3.444, -29.098], [4.382, -28.972], [5.315, -28.817], [6.243, -28.631], [7.164, -28.416], [8.078, -28.171], [8.984, -27.897], [9.88, -27.594], [10.767, -27.263], [11.642, -26.903], [12.505, -26.515], [13.356, -26.1], [14.193, -25.657], [15.015, -25.188], [15.822, -24.692], [16.612, -24.171], [17.385, -23.624], [18.141, -23.053], [18.878, -22.458], [19.595, -21.839], [20.292, -21.197], [20.968, -20.534], [21.623, -19.848], [22.255, -19.142], [22.864, -18.416], [23.45, -17.671], [24.012, -16.907], [24.548, -16.125], [25.059, -15.326], [25.545, -14.511], [26.003, -13.681], [26.435, -12.836], [26.84, -11.978], [27.217, -11.107], [27.565, -10.224], [27.885, -9.33], [28.176, -8.426], [28.438, -7.513], [28.67, -6.593], [28.872, -5.664], [29.044, -4.73], [29.186, -3.791], [29.298, -2.847], [29.379, -1.9], [29.43, -0.951], [29.45, 0], [29.439, 0.951], [29.398, 1.901], [29.326, 2.85], [29.223, 3.795], [29.09, 4.738], [28.926, 5.675], [28.732, 6.607], [28.508, 7.532], [28.255, 8.45], [27.971, 9.359], [27.659, 10.259], [27.317, 11.148], [26.947, 12.026], [26.549, 12.891], [26.122, 13.744], [25.669, 14.582], [25.188, 15.405], [24.681, 16.212], [24.148, 17.003], [23.59, 17.776], [23.006, 18.531], [22.399, 19.266], [21.768, 19.982], [21.114, 20.676], [20.438, 21.35], [19.74, 22.001], [19.022, 22.629], [18.283, 23.234], [17.526, 23.815], [16.749, 24.37], [15.955, 24.901], [15.145, 25.405], [14.318, 25.883], [13.476, 26.334], [12.62, 26.757], [11.75, 27.153], [10.868, 27.52], [9.975, 27.858], [9.071, 28.167], [8.157, 28.447], [7.235, 28.697], [6.305, 28.917], [5.368, 29.106], [4.426, 29.265], [3.479, 29.394], [3.15, 26.613], [4.007, 26.497], [4.86, 26.353], [5.708, 26.181], [6.55, 25.982], [7.385, 25.755], [8.212, 25.502], [9.031, 25.222], [9.84, 24.916], [10.638, 24.583], [11.425, 24.225], [12.2, 23.841], [12.962, 23.433], [13.711, 23], [14.445, 22.543], [15.163, 22.063], [15.866, 21.559], [16.552, 21.034], [17.22, 20.486], [17.87, 19.917], [18.502, 19.327], [19.114, 18.717], [19.705, 18.088], [20.276, 17.44], [20.826, 16.774], [21.353, 16.091], [21.859, 15.391], [22.341, 14.675], [22.799, 13.944], [23.234, 13.199], [23.644, 12.44], [24.03, 11.668], [24.39, 10.885], [24.725, 10.09], [25.034, 9.285], [25.316, 8.471], [25.572, 7.648], [25.801, 6.817], [26.004, 5.98], [26.179, 5.136], [26.326, 4.288], [26.446, 3.435], [26.539, 2.579], [26.604, 1.72], [26.641, 0.861], [26.65, 0], [26.632, -0.86], [26.585, -1.719], [26.511, -2.576], [26.41, -3.43], [26.281, -4.28], [26.124, -5.125], [25.941, -5.965], [25.73, -6.798], [25.493, -7.624], [25.23, -8.442], [24.94, -9.25], [24.624, -10.049], [24.283, -10.837], [23.917, -11.613], [23.526, -12.377], [23.11, -13.128], [22.671, -13.865], [22.208, -14.588], [21.722, -15.295], [21.214, -15.986], [20.684, -16.66], [20.132, -17.317], [19.56, -17.955], [18.968, -18.575], [18.356, -19.175], [17.725, -19.755], [17.076, -20.314], [16.409, -20.853], [15.726, -21.369], [15.026, -21.863], [14.311, -22.334], [13.581, -22.782], [12.837, -23.207], [12.08, -23.607], [11.311, -23.983], [10.53, -24.333], [9.738, -24.659], [8.936, -24.958], [8.126, -25.232], [7.306, -25.48], [6.48, -25.701], [5.646, -25.896], [4.807, -26.063], [3.963, -26.204], [3.115, -26.317]] },
    { id: "voice-north", name: "The Treasury", level: "voice", y: 29.8, h: 3.2, way: true, p: [[-2.786, -29.469], [-1.673, -29.553], [-0.558, -29.595], [0.558, -29.595], [1.673, -29.553], [2.786, -29.469], [2.522, -26.681], [1.515, -26.757], [0.505, -26.795], [-0.505, -26.795], [-1.515, -26.757], [-2.522, -26.681]] },
    { id: "voice-south", name: "The Treasury", level: "voice", y: 29.8, h: 3.2, way: true, p: [[2.786, 29.469], [1.673, 29.553], [0.558, 29.595], [-0.558, 29.595], [-1.673, 29.553], [-2.786, 29.469], [-2.522, 26.681], [-1.515, 26.757], [-0.505, 26.795], [0.505, 26.795], [1.515, 26.757], [2.522, 26.681]] },
    { id: "voice-up-west", name: "The Treasury", level: "voice", y: 29.8, h: 3.2, way: true, ramp: { from: "voice", to: "body", side: "west" }, p: [[-3.479, 29.394], [-4.426, 29.266], [-5.368, 29.107], [-6.305, 28.918], [-7.235, 28.699], [-8.158, 28.449], [-9.071, 28.17], [-9.976, 27.861], [-10.87, 27.524], [-11.752, 27.157], [-12.622, 26.762], [-13.479, 26.339], [-14.321, 25.889], [-15.148, 25.412], [-15.96, 24.908], [-16.755, 24.378], [-17.532, 23.823], [-18.29, 23.243], [-19.03, 22.639], [-19.749, 22.011], [-20.448, 21.361], [-21.125, 20.688], [-21.781, 19.993], [-22.413, 19.278], [-23.022, 18.543], [-23.606, 17.789], [-24.166, 17.016], [-24.701, 16.225], [-25.209, 15.418], [-25.691, 14.595], [-26.147, 13.757], [-26.575, 12.904], [-26.975, 12.038], [-27.347, 11.16], [-27.69, 10.27], [-28.004, 9.37], [-28.289, 8.46], [-28.545, 7.542], [-28.771, 6.616], [-28.966, 5.683], [-29.132, 4.744], [-29.266, 3.801], [-29.371, 2.854], [-29.445, 1.904], [-29.488, 0.952], [-29.5, 0], [-29.481, -0.952], [-29.432, -1.903], [-29.352, -2.852], [-29.242, -3.798], [-29.101, -4.739], [-28.93, -5.676], [-28.729, -6.606], [-28.498, -7.529], [-28.237, -8.445], [-27.947, -9.351], [-27.627, -10.247], [-27.28, -11.133], [-26.903, -12.006], [-26.499, -12.867], [-26.067, -13.715], [-25.609, -14.548], [-25.123, -15.365], [-24.612, -16.167], [-24.075, -16.952], [-23.513, -17.718], [-22.927, -18.467], [-22.317, -19.196], [-21.684, -19.904], [-21.028, -20.592], [-20.351, -21.259], [-19.653, -21.903], [-18.934, -22.525], [-18.196, -23.122], [-17.438, -23.696], [-16.663, -24.245], [-15.871, -24.769], [-15.062, -25.267], [-14.238, -25.738], [-13.399, -26.183], [-12.546, -26.601], [-11.68, -26.99], [-10.802, -27.352], [-9.913, -27.685], [-9.014, -27.99], [-8.105, -28.265], [-7.188, -28.511], [-6.264, -28.728], [-5.333, -28.914], [-4.396, -29.071], [-3.456, -29.197], [-3.127, -26.416], [-3.978, -26.302], [-4.825, -26.161], [-5.667, -25.992], [-6.503, -25.796], [-7.333, -25.574], [-8.155, -25.325], [-8.969, -25.049], [-9.773, -24.748], [-10.568, -24.421], [-11.351, -24.068], [-12.123, -23.691], [-12.882, -23.288], [-13.628, -22.862], [-14.36, -22.411], [-15.077, -21.938], [-15.779, -21.441], [-16.464, -20.922], [-17.132, -20.381], [-17.783, -19.819], [-18.415, -19.236], [-19.028, -18.633], [-19.621, -18.011], [-20.194, -17.37], [-20.746, -16.71], [-21.277, -16.033], [-21.786, -15.34], [-22.272, -14.63], [-22.735, -13.905], [-23.174, -13.165], [-23.589, -12.411], [-23.98, -11.644], [-24.346, -10.865], [-24.687, -10.075], [-25.002, -9.273], [-25.291, -8.462], [-25.554, -7.642], [-25.791, -6.814], [-26, -5.979], [-26.182, -5.137], [-26.338, -4.289], [-26.465, -3.437], [-26.566, -2.581], [-26.638, -1.723], [-26.683, -0.862], [-26.7, 0], [-26.689, 0.862], [-26.65, 1.723], [-26.584, 2.583], [-26.49, 3.44], [-26.368, 4.294], [-26.219, 5.144], [-26.042, 5.988], [-25.838, 6.827], [-25.607, 7.658], [-25.349, 8.482], [-25.065, 9.297], [-24.754, 10.102], [-24.418, 10.897], [-24.056, 11.681], [-23.669, 12.453], [-23.257, 13.212], [-22.821, 13.957], [-22.36, 14.688], [-21.877, 15.404], [-21.37, 16.104], [-20.841, 16.787], [-20.29, 17.452], [-19.718, 18.1], [-19.125, 18.729], [-18.512, 19.338], [-17.88, 19.927], [-17.228, 20.496], [-16.559, 21.043], [-15.872, 21.568], [-15.169, 22.071], [-14.449, 22.551], [-13.715, 23.007], [-12.966, 23.439], [-12.203, 23.847], [-11.427, 24.23], [-10.64, 24.587], [-9.841, 24.919], [-9.032, 25.225], [-8.213, 25.505], [-7.386, 25.758], [-6.551, 25.984], [-5.709, 26.182], [-4.861, 26.354], [-4.007, 26.497], [-3.15, 26.613]] },
    { id: "voice-up-east", name: "The Drawers", level: "voice", y: 29.8, h: 3.2, way: true, ramp: { from: "voice", to: "body", side: "east" }, p: [[3.479, -29.394], [4.426, -29.266], [5.368, -29.107], [6.305, -28.918], [7.235, -28.698], [8.158, -28.449], [9.072, -28.17], [9.976, -27.861], [10.87, -27.523], [11.752, -27.157], [12.622, -26.762], [13.479, -26.339], [14.321, -25.889], [15.149, -25.412], [15.96, -24.908], [16.755, -24.378], [17.532, -23.823], [18.291, -23.243], [19.03, -22.639], [19.75, -22.011], [20.448, -21.36], [21.126, -20.688], [21.781, -19.993], [22.413, -19.278], [23.022, -18.543], [23.606, -17.789], [24.166, -17.016], [24.701, -16.225], [25.209, -15.418], [25.691, -14.595], [26.147, -13.756], [26.575, -12.904], [26.975, -12.038], [27.347, -11.16], [27.69, -10.27], [28.004, -9.37], [28.289, -8.46], [28.545, -7.542], [28.771, -6.616], [28.966, -5.683], [29.132, -4.744], [29.267, -3.801], [29.371, -2.854], [29.445, -1.904], [29.488, -0.952], [29.5, 0], [29.482, 0.952], [29.432, 1.903], [29.353, 2.852], [29.242, 3.798], [29.101, 4.739], [28.93, 5.676], [28.729, 6.606], [28.498, 7.529], [28.237, 8.445], [27.947, 9.351], [27.628, 10.247], [27.28, 11.133], [26.903, 12.006], [26.499, 12.867], [26.068, 13.715], [25.609, 14.548], [25.123, 15.366], [24.612, 16.167], [24.075, 16.952], [23.513, 17.719], [22.927, 18.467], [22.317, 19.196], [21.684, 19.905], [21.028, 20.593], [20.351, 21.259], [19.653, 21.903], [18.934, 22.525], [18.196, 23.122], [17.438, 23.696], [16.663, 24.245], [15.871, 24.769], [15.062, 25.267], [14.238, 25.738], [13.399, 26.183], [12.546, 26.601], [11.68, 26.991], [10.802, 27.352], [9.913, 27.686], [9.014, 27.99], [8.105, 28.265], [7.188, 28.511], [6.264, 28.728], [5.333, 28.914], [4.397, 29.071], [3.456, 29.197], [3.127, 26.416], [3.978, 26.302], [4.825, 26.161], [5.667, 25.992], [6.504, 25.796], [7.333, 25.574], [8.155, 25.325], [8.969, 25.049], [9.773, 24.748], [10.568, 24.421], [11.351, 24.068], [12.123, 23.691], [12.882, 23.288], [13.628, 22.862], [14.36, 22.411], [15.077, 21.938], [15.779, 21.441], [16.464, 20.922], [17.132, 20.381], [17.783, 19.819], [18.415, 19.236], [19.028, 18.633], [19.621, 18.011], [20.194, 17.37], [20.746, 16.71], [21.277, 16.033], [21.786, 15.34], [22.272, 14.63], [22.735, 13.905], [23.174, 13.165], [23.59, 12.411], [23.98, 11.644], [24.346, 10.865], [24.687, 10.075], [25.002, 9.273], [25.291, 8.462], [25.554, 7.642], [25.791, 6.814], [26, 5.979], [26.183, 5.137], [26.338, 4.289], [26.465, 3.437], [26.566, 2.581], [26.638, 1.723], [26.683, 0.862], [26.7, 0], [26.689, -0.862], [26.651, -1.723], [26.584, -2.583], [26.49, -3.44], [26.368, -4.294], [26.219, -5.144], [26.042, -5.988], [25.838, -6.827], [25.607, -7.658], [25.349, -8.482], [25.065, -9.297], [24.754, -10.102], [24.418, -10.897], [24.056, -11.681], [23.669, -12.453], [23.257, -13.212], [22.821, -13.957], [22.36, -14.688], [21.877, -15.404], [21.37, -16.103], [20.841, -16.787], [20.29, -17.452], [19.718, -18.1], [19.125, -18.729], [18.512, -19.338], [17.88, -19.927], [17.228, -20.496], [16.559, -21.043], [15.872, -21.568], [15.169, -22.071], [14.449, -22.55], [13.715, -23.007], [12.966, -23.439], [12.203, -23.847], [11.428, -24.23], [10.64, -24.587], [9.841, -24.919], [9.032, -25.225], [8.213, -25.505], [7.386, -25.757], [6.551, -25.983], [5.709, -26.182], [4.861, -26.354], [4.007, -26.497], [3.15, -26.613]] },
    { id: "body-north", name: "The Treasury", level: "body", y: 40.4, h: 3.2, way: true, p: [[-2.767, -29.269], [-1.662, -29.353], [-0.554, -29.395], [0.554, -29.395], [1.662, -29.353], [2.767, -29.269], [2.503, -26.482], [1.503, -26.557], [0.501, -26.595], [-0.501, -26.595], [-1.503, -26.557], [-2.503, -26.482]] },
    { id: "body-south", name: "The Treasury", level: "body", y: 40.4, h: 3.2, way: true, p: [[2.767, 29.27], [1.662, 29.353], [0.554, 29.395], [-0.554, 29.395], [-1.662, 29.353], [-2.767, 29.27], [-2.503, 26.482], [-1.503, 26.558], [-0.501, 26.595], [0.501, 26.595], [1.503, 26.558], [2.503, 26.482]] },
    { id: "body-up-west", name: "The Treasury", level: "body", y: 40.4, h: 3.2, way: true, ramp: { from: "body", to: "sky", side: "west" }, p: [[-3.455, 29.193], [-4.396, 29.065], [-5.331, 28.906], [-6.261, 28.716], [-7.184, 28.496], [-8.099, 28.246], [-9.006, 27.966], [-9.903, 27.657], [-10.789, 27.319], [-11.663, 26.952], [-12.525, 26.557], [-13.373, 26.134], [-14.207, 25.684], [-15.026, 25.207], [-15.829, 24.703], [-16.614, 24.174], [-17.382, 23.619], [-18.131, 23.04], [-18.861, 22.437], [-19.57, 21.811], [-20.259, 21.162], [-20.925, 20.492], [-21.57, 19.8], [-22.191, 19.088], [-22.789, 18.356], [-23.363, 17.605], [-23.912, 16.837], [-24.435, 16.051], [-24.933, 15.249], [-25.403, 14.431], [-25.848, 13.599], [-26.264, 12.753], [-26.653, 11.895], [-27.014, 11.024], [-27.346, 10.143], [-27.65, 9.252], [-27.924, 8.351], [-28.169, 7.443], [-28.384, 6.527], [-28.57, 5.605], [-28.725, 4.678], [-28.851, 3.747], [-28.946, 2.813], [-29.011, 1.876], [-29.046, 0.938], [-29.05, 0], [-29.024, -0.937], [-28.968, -1.873], [-28.882, -2.806], [-28.765, -3.736], [-28.619, -4.661], [-28.443, -5.58], [-28.238, -6.493], [-28.003, -7.399], [-27.74, -8.296], [-27.448, -9.184], [-27.127, -10.062], [-26.779, -10.928], [-26.403, -11.783], [-26, -12.625], [-25.57, -13.453], [-25.114, -14.267], [-24.632, -15.065], [-24.125, -15.847], [-23.593, -16.613], [-23.038, -17.36], [-22.458, -18.089], [-21.856, -18.799], [-21.231, -19.489], [-20.585, -20.159], [-19.918, -20.807], [-19.231, -21.433], [-18.524, -22.037], [-17.798, -22.618], [-17.055, -23.175], [-16.294, -23.708], [-15.517, -24.216], [-14.723, -24.699], [-13.916, -25.156], [-13.094, -25.587], [-12.258, -25.992], [-11.411, -26.369], [-10.552, -26.72], [-9.682, -27.042], [-8.803, -27.337], [-7.915, -27.603], [-7.019, -27.841], [-6.116, -28.05], [-5.207, -28.231], [-4.292, -28.382], [-3.374, -28.504], [-3.045, -25.723], [-3.874, -25.613], [-4.699, -25.477], [-5.519, -25.315], [-6.335, -25.126], [-7.143, -24.912], [-7.945, -24.672], [-8.739, -24.406], [-9.524, -24.115], [-10.299, -23.8], [-11.064, -23.459], [-11.818, -23.095], [-12.56, -22.706], [-13.29, -22.294], [-14.006, -21.858], [-14.708, -21.4], [-15.395, -20.92], [-16.067, -20.417], [-16.722, -19.894], [-17.361, -19.349], [-17.982, -18.784], [-18.585, -18.2], [-19.169, -17.596], [-19.733, -16.973], [-20.278, -16.333], [-20.801, -15.675], [-21.304, -15.001], [-21.785, -14.31], [-22.244, -13.604], [-22.679, -12.884], [-23.092, -12.149], [-23.481, -11.402], [-23.846, -10.642], [-24.187, -9.87], [-24.502, -9.088], [-24.793, -8.295], [-25.057, -7.494], [-25.296, -6.684], [-25.509, -5.866], [-25.696, -5.041], [-25.856, -4.211], [-25.989, -3.375], [-26.095, -2.536], [-26.174, -1.693], [-26.225, -0.847], [-26.25, 0], [-26.247, 0.848], [-26.217, 1.695], [-26.159, 2.542], [-26.074, 3.386], [-25.962, 4.228], [-25.822, 5.066], [-25.655, 5.9], [-25.462, 6.727], [-25.241, 7.549], [-24.994, 8.363], [-24.721, 9.169], [-24.422, 9.966], [-24.096, 10.754], [-23.745, 11.53], [-23.37, 12.295], [-22.969, 13.048], [-22.544, 13.788], [-22.095, 14.514], [-21.622, 15.225], [-21.127, 15.92], [-20.609, 16.6], [-20.069, 17.262], [-19.507, 17.907], [-18.925, 18.533], [-18.322, 19.14], [-17.7, 19.727], [-17.059, 20.294], [-16.399, 20.84], [-15.722, 21.364], [-15.028, 21.866], [-14.318, 22.346], [-13.592, 22.802], [-12.852, 23.234], [-12.098, 23.642], [-11.331, 24.025], [-10.551, 24.383], [-9.76, 24.715], [-8.959, 25.021], [-8.148, 25.301], [-7.328, 25.555], [-6.5, 25.781], [-5.665, 25.98], [-4.823, 26.152], [-3.977, 26.296], [-3.126, 26.413]] },
    { id: "body-up-east", name: "The Drawers", level: "body", y: 40.4, h: 3.2, way: true, ramp: { from: "body", to: "sky", side: "east" }, p: [[3.455, -29.193], [4.396, -29.065], [5.331, -28.906], [6.261, -28.716], [7.184, -28.496], [8.099, -28.246], [9.006, -27.966], [9.903, -27.657], [10.789, -27.319], [11.663, -26.952], [12.525, -26.557], [13.374, -26.134], [14.208, -25.684], [15.026, -25.207], [15.829, -24.703], [16.614, -24.174], [17.382, -23.619], [18.131, -23.04], [18.861, -22.437], [19.57, -21.811], [20.259, -21.162], [20.926, -20.492], [21.57, -19.8], [22.192, -19.088], [22.789, -18.356], [23.363, -17.605], [23.912, -16.837], [24.435, -16.051], [24.933, -15.249], [25.404, -14.431], [25.848, -13.599], [26.264, -12.753], [26.653, -11.895], [27.014, -11.024], [27.346, -10.143], [27.65, -9.251], [27.924, -8.351], [28.169, -7.443], [28.384, -6.527], [28.57, -5.605], [28.725, -4.678], [28.851, -3.747], [28.946, -2.813], [29.011, -1.876], [29.046, -0.938], [29.05, 0], [29.024, 0.938], [28.968, 1.873], [28.882, 2.806], [28.765, 3.736], [28.619, 4.661], [28.443, 5.58], [28.238, 6.493], [28.004, 7.399], [27.74, 8.296], [27.448, 9.184], [27.128, 10.062], [26.779, 10.928], [26.403, 11.783], [26, 12.625], [25.57, 13.453], [25.114, 14.267], [24.632, 15.065], [24.125, 15.847], [23.594, 16.613], [23.038, 17.36], [22.458, 18.089], [21.856, 18.799], [21.232, 19.489], [20.585, 20.159], [19.918, 20.807], [19.231, 21.433], [18.524, 22.037], [17.799, 22.618], [17.055, 23.175], [16.294, 23.708], [15.517, 24.216], [14.724, 24.699], [13.916, 25.156], [13.094, 25.587], [12.259, 25.992], [11.411, 26.369], [10.552, 26.72], [9.683, 27.042], [8.803, 27.337], [7.915, 27.603], [7.019, 27.841], [6.116, 28.05], [5.207, 28.231], [4.292, 28.382], [3.374, 28.504], [3.045, 25.723], [3.874, 25.613], [4.699, 25.477], [5.52, 25.315], [6.335, 25.126], [7.143, 24.912], [7.945, 24.672], [8.739, 24.406], [9.524, 24.115], [10.299, 23.8], [11.064, 23.459], [11.818, 23.095], [12.56, 22.706], [13.29, 22.294], [14.006, 21.859], [14.708, 21.4], [15.395, 20.92], [16.067, 20.418], [16.723, 19.894], [17.361, 19.349], [17.982, 18.784], [18.585, 18.2], [19.169, 17.596], [19.733, 16.973], [20.278, 16.333], [20.802, 15.675], [21.304, 15.001], [21.785, 14.31], [22.244, 13.604], [22.68, 12.884], [23.092, 12.149], [23.481, 11.402], [23.846, 10.642], [24.187, 9.87], [24.502, 9.088], [24.793, 8.296], [25.057, 7.494], [25.296, 6.684], [25.509, 5.866], [25.696, 5.041], [25.856, 4.211], [25.989, 3.375], [26.095, 2.536], [26.174, 1.693], [26.226, 0.847], [26.25, 0], [26.247, -0.848], [26.217, -1.695], [26.159, -2.542], [26.074, -3.386], [25.962, -4.228], [25.822, -5.066], [25.656, -5.899], [25.462, -6.727], [25.241, -7.549], [24.994, -8.363], [24.721, -9.169], [24.422, -9.966], [24.096, -10.754], [23.746, -11.53], [23.37, -12.295], [22.969, -13.048], [22.544, -13.788], [22.095, -14.514], [21.622, -15.225], [21.127, -15.92], [20.609, -16.599], [20.069, -17.262], [19.507, -17.906], [18.925, -18.533], [18.322, -19.14], [17.7, -19.727], [17.059, -20.294], [16.399, -20.84], [15.722, -21.364], [15.028, -21.866], [14.318, -22.346], [13.592, -22.801], [12.852, -23.234], [12.098, -23.641], [11.331, -24.025], [10.551, -24.382], [9.76, -24.715], [8.959, -25.021], [8.148, -25.301], [7.328, -25.555], [6.5, -25.781], [5.665, -25.98], [4.823, -26.152], [3.977, -26.296], [3.126, -26.413]] },
    { id: "sky-north", name: "The Treasury", level: "sky", y: 46.4, h: 3.2, way: true, p: [[-2.701, -28.573], [-1.622, -28.654], [-0.541, -28.695], [0.541, -28.695], [1.622, -28.654], [2.701, -28.573], [2.437, -25.785], [1.464, -25.859], [0.488, -25.895], [-0.488, -25.895], [-1.464, -25.859], [-2.437, -25.785]] },
    { id: "sky-south", name: "The Treasury", level: "sky", y: 46.4, h: 3.2, way: true, p: [[2.701, 28.573], [1.622, 28.654], [0.541, 28.695], [-0.541, 28.695], [-1.622, 28.654], [-2.701, 28.573], [-2.437, 25.785], [-1.464, 25.859], [-0.488, 25.895], [0.488, 25.895], [1.464, 25.859], [2.437, 25.785]] },
    { id: "sky-up-west", name: "The Treasury", level: "sky", y: 46.4, h: 3.2, way: true, ramp: { from: "sky", to: "lamp", side: "west" }, p: [[-3.372, 28.493], [-4.29, 28.365], [-5.202, 28.206], [-6.109, 28.016], [-7.008, 27.797], [-7.899, 27.548], [-8.781, 27.269], [-9.653, 26.961], [-10.514, 26.624], [-11.363, 26.259], [-12.199, 25.866], [-13.021, 25.446], [-13.828, 24.999], [-14.62, 24.525], [-15.395, 24.026], [-16.152, 23.502], [-16.892, 22.953], [-17.612, 22.381], [-18.312, 21.785], [-18.992, 21.168], [-19.651, 20.528], [-20.288, 19.868], [-20.902, 19.187], [-21.493, 18.487], [-22.061, 17.769], [-22.604, 17.033], [-23.122, 16.28], [-23.614, 15.512], [-24.081, 14.728], [-24.521, 13.93], [-24.935, 13.119], [-25.321, 12.295], [-25.68, 11.461], [-26.012, 10.615], [-26.315, 9.76], [-26.59, 8.897], [-26.836, 8.026], [-27.054, 7.148], [-27.243, 6.264], [-27.402, 5.376], [-27.533, 4.484], [-27.635, 3.589], [-27.707, 2.692], [-27.751, 1.795], [-27.765, 0.897], [-27.75, 0], [-27.706, -0.895], [-27.634, -1.787], [-27.533, -2.675], [-27.403, -3.559], [-27.245, -4.437], [-27.059, -5.309], [-26.846, -6.173], [-26.605, -7.029], [-26.337, -7.876], [-26.042, -8.714], [-25.721, -9.54], [-25.374, -10.355], [-25.002, -11.158], [-24.604, -11.947], [-24.182, -12.723], [-23.736, -13.484], [-23.266, -14.229], [-22.773, -14.959], [-22.258, -15.672], [-21.721, -16.368], [-21.162, -17.045], [-20.583, -17.704], [-19.984, -18.344], [-19.365, -18.964], [-18.728, -19.563], [-18.072, -20.142], [-17.399, -20.699], [-16.71, -21.234], [-16.004, -21.747], [-15.283, -22.237], [-14.548, -22.704], [-13.798, -23.147], [-13.036, -23.566], [-12.262, -23.961], [-11.475, -24.331], [-10.678, -24.677], [-9.872, -24.996], [-9.055, -25.291], [-8.231, -25.56], [-7.399, -25.802], [-6.56, -26.019], [-5.715, -26.21], [-4.864, -26.374], [-4.009, -26.511], [-3.151, -26.622], [-2.822, -23.841], [-3.591, -23.743], [-4.356, -23.62], [-5.118, -23.474], [-5.875, -23.304], [-6.627, -23.111], [-7.373, -22.894], [-8.112, -22.655], [-8.843, -22.392], [-9.566, -22.107], [-10.281, -21.799], [-10.986, -21.469], [-11.681, -21.116], [-12.365, -20.742], [-13.037, -20.346], [-13.697, -19.929], [-14.344, -19.492], [-14.978, -19.034], [-15.598, -18.556], [-16.202, -18.058], [-16.791, -17.541], [-17.365, -17.005], [-17.921, -16.45], [-18.46, -15.878], [-18.981, -15.289], [-19.484, -14.683], [-19.968, -14.06], [-20.433, -13.422], [-20.877, -12.768], [-21.301, -12.101], [-21.704, -11.419], [-22.085, -10.724], [-22.445, -10.016], [-22.782, -9.297], [-23.096, -8.566], [-23.387, -7.825], [-23.654, -7.074], [-23.898, -6.314], [-24.117, -5.546], [-24.312, -4.77], [-24.481, -3.987], [-24.626, -3.198], [-24.746, -2.404], [-24.84, -1.606], [-24.908, -0.804], [-24.95, 0], [-24.966, 0.806], [-24.956, 1.614], [-24.92, 2.422], [-24.858, 3.229], [-24.77, 4.034], [-24.655, 4.837], [-24.514, 5.637], [-24.347, 6.433], [-24.154, 7.224], [-23.934, 8.008], [-23.69, 8.787], [-23.419, 9.557], [-23.124, 10.32], [-22.803, 11.072], [-22.457, 11.815], [-22.087, 12.547], [-21.692, 13.267], [-21.274, 13.974], [-20.832, 14.668], [-20.367, 15.348], [-19.88, 16.013], [-19.371, 16.661], [-18.84, 17.294], [-18.288, 17.909], [-17.715, 18.505], [-17.123, 19.084], [-16.511, 19.642], [-15.88, 20.181], [-15.232, 20.698], [-14.566, 21.194], [-13.884, 21.669], [-13.186, 22.12], [-12.473, 22.548], [-11.746, 22.953], [-11.005, 23.333], [-10.251, 23.689], [-9.486, 24.02], [-8.709, 24.325], [-7.923, 24.603], [-7.127, 24.856], [-6.323, 25.082], [-5.512, 25.281], [-4.694, 25.452], [-3.871, 25.596], [-3.043, 25.713]] },
    { id: "sky-up-east", name: "The Drawers", level: "sky", y: 46.4, h: 3.2, way: true, ramp: { from: "sky", to: "lamp", side: "east" }, p: [[3.372, -28.493], [4.29, -28.365], [5.202, -28.206], [6.109, -28.016], [7.008, -27.797], [7.899, -27.547], [8.781, -27.269], [9.653, -26.961], [10.514, -26.624], [11.363, -26.259], [12.199, -25.866], [13.021, -25.446], [13.828, -24.998], [14.62, -24.525], [15.395, -24.026], [16.152, -23.502], [16.892, -22.953], [17.612, -22.381], [18.313, -21.785], [18.993, -21.167], [19.651, -20.528], [20.288, -19.868], [20.902, -19.187], [21.494, -18.487], [22.061, -17.769], [22.604, -17.033], [23.122, -16.28], [23.614, -15.512], [24.081, -14.728], [24.521, -13.93], [24.935, -13.119], [25.321, -12.295], [25.681, -11.461], [26.012, -10.615], [26.315, -9.76], [26.59, -8.897], [26.836, -8.026], [27.054, -7.148], [27.243, -6.264], [27.403, -5.376], [27.533, -4.484], [27.635, -3.589], [27.707, -2.692], [27.751, -1.794], [27.765, -0.897], [27.75, 0], [27.706, 0.895], [27.634, 1.787], [27.533, 2.675], [27.403, 3.559], [27.245, 4.437], [27.059, 5.309], [26.846, 6.173], [26.605, 7.029], [26.337, 7.876], [26.042, 8.714], [25.721, 9.54], [25.374, 10.355], [25.002, 11.158], [24.604, 11.947], [24.182, 12.723], [23.736, 13.484], [23.266, 14.229], [22.773, 14.959], [22.258, 15.672], [21.721, 16.368], [21.162, 17.045], [20.583, 17.704], [19.984, 18.344], [19.365, 18.964], [18.728, 19.563], [18.072, 20.142], [17.399, 20.699], [16.71, 21.234], [16.004, 21.747], [15.283, 22.237], [14.548, 22.704], [13.799, 23.147], [13.036, 23.566], [12.262, 23.961], [11.475, 24.331], [10.679, 24.677], [9.872, 24.997], [9.056, 25.291], [8.231, 25.56], [7.399, 25.803], [6.56, 26.019], [5.715, 26.21], [4.864, 26.374], [4.009, 26.511], [3.151, 26.622], [2.822, 23.841], [3.591, 23.743], [4.356, 23.62], [5.118, 23.474], [5.875, 23.304], [6.627, 23.111], [7.373, 22.895], [8.112, 22.655], [8.843, 22.392], [9.567, 22.107], [10.281, 21.799], [10.986, 21.469], [11.681, 21.116], [12.365, 20.742], [13.037, 20.346], [13.697, 19.93], [14.344, 19.492], [14.978, 19.034], [15.598, 18.556], [16.202, 18.058], [16.791, 17.541], [17.365, 17.005], [17.921, 16.45], [18.46, 15.878], [18.982, 15.289], [19.484, 14.683], [19.968, 14.06], [20.433, 13.422], [20.877, 12.769], [21.301, 12.101], [21.704, 11.419], [22.085, 10.724], [22.445, 10.017], [22.782, 9.297], [23.096, 8.566], [23.387, 7.825], [23.654, 7.074], [23.898, 6.314], [24.117, 5.546], [24.312, 4.77], [24.482, 3.987], [24.626, 3.198], [24.746, 2.405], [24.84, 1.606], [24.908, 0.805], [24.95, 0], [24.966, -0.806], [24.956, -1.614], [24.92, -2.421], [24.858, -3.228], [24.77, -4.034], [24.655, -4.837], [24.514, -5.637], [24.347, -6.433], [24.154, -7.223], [23.935, -8.008], [23.69, -8.787], [23.419, -9.557], [23.124, -10.319], [22.803, -11.072], [22.457, -11.815], [22.087, -12.547], [21.692, -13.267], [21.274, -13.974], [20.832, -14.668], [20.368, -15.348], [19.88, -16.013], [19.371, -16.661], [18.84, -17.294], [18.288, -17.909], [17.715, -18.505], [17.123, -19.083], [16.511, -19.642], [15.881, -20.18], [15.232, -20.698], [14.567, -21.194], [13.884, -21.668], [13.186, -22.12], [12.473, -22.548], [11.746, -22.953], [11.005, -23.333], [10.251, -23.689], [9.486, -24.02], [8.709, -24.324], [7.923, -24.603], [7.127, -24.856], [6.323, -25.082], [5.512, -25.281], [4.694, -25.452], [3.871, -25.596], [3.043, -25.713]] },
    { id: "lamp-north", name: "The Treasury", level: "lamp", y: 56, h: 3.2, way: true, p: [[-2.522, -26.681], [-1.515, -26.757], [-0.505, -26.795], [0.505, -26.795], [1.515, -26.757], [2.522, -26.681], [2.259, -23.893], [1.356, -23.962], [0.452, -23.996], [-0.452, -23.996], [-1.356, -23.962], [-2.259, -23.893]] },
    { id: "lamp-south", name: "The Treasury", level: "lamp", y: 56, h: 3.2, way: true, p: [[2.522, 26.681], [1.515, 26.757], [0.505, 26.795], [-0.505, 26.795], [-1.515, 26.757], [-2.522, 26.681], [-2.259, 23.894], [-1.356, 23.962], [-0.452, 23.996], [0.452, 23.996], [1.356, 23.962], [2.259, 23.894]] },
    { id: "lamp-up-west", name: "The Last Steps", level: "lamp", y: 56, h: 3.2, way: true, ramp: { from: "lamp", to: "crown", side: "west" }, p: [[-3.15, 26.614], [-3.514, 26.569], [-4.241, 26.462], [-4.964, 26.336], [-5.325, 26.266], [-6.042, 26.11], [-6.399, 26.025], [-6.755, 25.935], [-7.463, 25.74], [-7.815, 25.635], [-8.515, 25.411], [-9.208, 25.169], [-9.894, 24.907], [-10.234, 24.769], [-10.573, 24.626], [-11.243, 24.328], [-11.906, 24.01], [-12.234, 23.845], [-12.559, 23.675], [-13.203, 23.322], [-13.837, 22.952], [-14.15, 22.76], [-14.768, 22.364], [-15.073, 22.159], [-15.675, 21.738], [-16.265, 21.3], [-16.555, 21.075], [-17.126, 20.614], [-17.407, 20.377], [-17.959, 19.893], [-18.23, 19.645], [-18.761, 19.138], [-19.021, 18.879], [-19.532, 18.351], [-20.027, 17.809], [-20.507, 17.254], [-20.742, 16.971], [-21.199, 16.396], [-21.422, 16.104], [-21.855, 15.511], [-22.065, 15.211], [-22.272, 14.907], [-22.672, 14.291], [-23.055, 13.664], [-23.24, 13.347], [-23.597, 12.706], [-23.769, 12.381], [-23.936, 12.054], [-24.257, 11.394], [-24.56, 10.725], [-24.705, 10.388], [-24.98, 9.707], [-25.111, 9.364], [-25.358, 8.672], [-25.586, 7.974], [-25.693, 7.623], [-25.892, 6.916], [-25.984, 6.561], [-26.069, 6.203], [-26.145, 5.844], [-23.412, 5.233], [-23.345, 5.555], [-23.27, 5.875], [-23.1, 6.511], [-22.913, 7.141], [-22.709, 7.766], [-22.6, 8.076], [-22.37, 8.693], [-22.249, 8.998], [-21.994, 9.605], [-21.723, 10.204], [-21.435, 10.795], [-21.285, 11.088], [-20.974, 11.667], [-20.646, 12.237], [-20.476, 12.519], [-20.303, 12.798], [-19.945, 13.349], [-19.572, 13.891], [-19.184, 14.422], [-18.984, 14.683], [-18.575, 15.198], [-18.365, 15.451], [-17.935, 15.948], [-17.491, 16.434], [-17.034, 16.907], [-16.564, 17.367], [-16.082, 17.814], [-15.837, 18.033], [-15.337, 18.46], [-15.082, 18.669], [-14.565, 19.075], [-14.303, 19.273], [-14.037, 19.467], [-13.499, 19.844], [-12.95, 20.206], [-12.391, 20.554], [-12.109, 20.722], [-11.536, 21.046], [-11.247, 21.202], [-10.662, 21.502], [-10.069, 21.786], [-9.468, 22.054], [-8.86, 22.305], [-8.554, 22.424], [-8.246, 22.539], [-7.625, 22.756], [-7.313, 22.859], [-6.684, 23.051], [-6.367, 23.14], [-5.731, 23.306], [-5.411, 23.382], [-4.768, 23.522], [-4.122, 23.643], [-3.798, 23.698], [-3.147, 23.793], [-2.821, 23.834]] },
    { id: "lamp-up-west-high", name: "The Last Steps", level: "crown", y: 64.82, h: 3, way: true, ramp: { from: "lamp", to: "crown", side: "west" }, p: [[-26.145, 5.844], [-26.23, 5.379], [-26.301, 4.913], [-26.357, 4.444], [-26.4, 3.974], [-26.429, 3.503], [-26.443, 3.032], [-26.445, 2.56], [-26.432, 2.09], [-26.406, 1.62], [-26.367, 1.151], [-26.314, 0.685], [-26.248, 0.22], [-26.17, -0.242], [-26.079, -0.701], [-25.976, -1.157], [-25.86, -1.609], [-25.733, -2.057], [-25.594, -2.5], [-25.443, -2.939], [-25.282, -3.373], [-25.109, -3.802], [-24.926, -4.225], [-24.732, -4.642], [-24.528, -5.053], [-24.315, -5.457], [-24.092, -5.855], [-23.86, -6.246], [-23.619, -6.63], [-23.369, -7.007], [-23.111, -7.376], [-22.846, -7.737], [-22.572, -8.091], [-22.292, -8.437], [-22.004, -8.774], [-21.71, -9.104], [-21.41, -9.425], [-21.104, -9.738], [-20.792, -10.042], [-20.475, -10.338], [-20.153, -10.625], [-19.826, -10.904], [-19.495, -11.174], [-19.16, -11.435], [-18.821, -11.688], [-18.479, -11.932], [-18.134, -12.167], [-17.786, -12.394], [-17.436, -12.612], [-17.083, -12.822], [-16.373, -13.216], [-16.016, -13.401], [-15.299, -13.746], [-14.94, -13.907], [-14.22, -14.205], [-13.861, -14.343], [-13.144, -14.597], [-12.786, -14.714], [-12.075, -14.927], [-11.721, -15.024], [-11.019, -15.199], [-10.67, -15.278], [-9.979, -15.42], [-9.637, -15.483], [-8.96, -15.595], [-8.293, -15.689], [-7.636, -15.768], [-6.99, -15.834], [-6.355, -15.888], [-5.115, -15.97], [-3.325, -16.054], [-2.757, -13.312], [-4.782, -13.298], [-5.859, -13.273], [-6.416, -13.248], [-6.985, -13.214], [-7.86, -13.138], [-8.458, -13.069], [-9.067, -12.983], [-9.686, -12.877], [-9.999, -12.816], [-10.631, -12.678], [-10.95, -12.601], [-11.592, -12.427], [-11.915, -12.33], [-12.564, -12.116], [-12.89, -11.999], [-13.542, -11.743], [-13.868, -11.604], [-14.519, -11.303], [-14.844, -11.141], [-15.489, -10.793], [-15.809, -10.607], [-16.127, -10.413], [-16.442, -10.211], [-16.755, -10], [-17.065, -9.781], [-17.372, -9.554], [-17.676, -9.319], [-17.975, -9.076], [-18.27, -8.824], [-18.561, -8.565], [-18.847, -8.297], [-19.128, -8.021], [-19.404, -7.737], [-19.673, -7.446], [-19.937, -7.146], [-20.194, -6.839], [-20.444, -6.524], [-20.687, -6.202], [-20.923, -5.873], [-21.151, -5.537], [-21.371, -5.194], [-21.583, -4.844], [-21.786, -4.488], [-21.98, -4.125], [-22.165, -3.757], [-22.34, -3.383], [-22.506, -3.003], [-22.662, -2.618], [-22.807, -2.228], [-22.942, -1.834], [-23.066, -1.435], [-23.179, -1.032], [-23.28, -0.626], [-23.37, -0.216], [-23.449, 0.196], [-23.515, 0.612], [-23.569, 1.029], [-23.611, 1.448], [-23.641, 1.869], [-23.658, 2.291], [-23.662, 2.713], [-23.653, 3.135], [-23.631, 3.557], [-23.596, 3.978], [-23.548, 4.398], [-23.487, 4.817], [-23.412, 5.233]] },
    { id: "lamp-up-east", name: "The Last Steps", level: "lamp", y: 56, h: 3.2, way: true, ramp: { from: "lamp", to: "crown", side: "east" }, p: [[3.15, -26.614], [3.514, -26.569], [4.241, -26.462], [4.964, -26.336], [5.325, -26.266], [6.042, -26.11], [6.4, -26.025], [6.756, -25.935], [7.464, -25.74], [7.815, -25.635], [8.515, -25.411], [9.208, -25.168], [9.894, -24.907], [10.234, -24.769], [10.573, -24.626], [11.243, -24.327], [11.906, -24.01], [12.234, -23.845], [12.559, -23.675], [13.203, -23.322], [13.837, -22.952], [14.15, -22.76], [14.769, -22.364], [15.074, -22.159], [15.675, -21.738], [16.265, -21.3], [16.555, -21.075], [17.126, -20.614], [17.407, -20.377], [17.959, -19.893], [18.23, -19.645], [18.761, -19.138], [19.021, -18.879], [19.532, -18.351], [20.027, -17.809], [20.507, -17.254], [20.742, -16.971], [21.199, -16.396], [21.422, -16.104], [21.855, -15.511], [22.065, -15.21], [22.272, -14.907], [22.672, -14.291], [23.055, -13.664], [23.24, -13.347], [23.597, -12.706], [23.769, -12.381], [23.936, -12.054], [24.257, -11.394], [24.56, -10.725], [24.705, -10.388], [24.98, -9.707], [25.111, -9.364], [25.358, -8.672], [25.586, -7.974], [25.693, -7.623], [25.892, -6.916], [25.984, -6.561], [26.069, -6.203], [26.145, -5.844], [23.412, -5.233], [23.345, -5.555], [23.27, -5.875], [23.1, -6.51], [22.913, -7.141], [22.709, -7.766], [22.6, -8.076], [22.371, -8.693], [22.249, -8.998], [21.994, -9.604], [21.723, -10.203], [21.435, -10.795], [21.285, -11.087], [20.974, -11.667], [20.646, -12.237], [20.477, -12.518], [20.303, -12.798], [19.945, -13.349], [19.572, -13.891], [19.184, -14.422], [18.984, -14.683], [18.575, -15.198], [18.365, -15.451], [17.935, -15.948], [17.491, -16.434], [17.034, -16.907], [16.565, -17.367], [16.083, -17.814], [15.837, -18.033], [15.337, -18.46], [15.083, -18.669], [14.565, -19.075], [14.303, -19.273], [14.037, -19.467], [13.499, -19.844], [12.95, -20.206], [12.391, -20.554], [12.109, -20.721], [11.536, -21.045], [11.247, -21.201], [10.662, -21.502], [10.069, -21.786], [9.468, -22.053], [8.86, -22.305], [8.554, -22.424], [8.246, -22.539], [7.625, -22.756], [7.313, -22.859], [6.684, -23.051], [6.367, -23.14], [5.731, -23.306], [5.411, -23.382], [4.768, -23.521], [4.122, -23.643], [3.798, -23.698], [3.147, -23.793], [2.821, -23.834]] },
    { id: "lamp-up-east-high", name: "The Last Steps", level: "crown", y: 64.82, h: 3, way: true, ramp: { from: "lamp", to: "crown", side: "east" }, p: [[26.145, -5.844], [26.23, -5.379], [26.301, -4.912], [26.357, -4.444], [26.4, -3.974], [26.429, -3.503], [26.444, -3.032], [26.445, -2.56], [26.432, -2.089], [26.406, -1.62], [26.367, -1.151], [26.314, -0.684], [26.249, -0.22], [26.17, 0.242], [26.079, 0.701], [25.976, 1.157], [25.86, 1.609], [25.733, 2.057], [25.594, 2.501], [25.443, 2.939], [25.282, 3.373], [25.109, 3.802], [24.926, 4.225], [24.732, 4.642], [24.528, 5.053], [24.315, 5.457], [24.092, 5.855], [23.86, 6.246], [23.619, 6.63], [23.369, 7.007], [23.111, 7.376], [22.846, 7.737], [22.572, 8.091], [22.292, 8.437], [22.004, 8.774], [21.71, 9.104], [21.41, 9.425], [21.104, 9.738], [20.792, 10.042], [20.475, 10.338], [20.153, 10.625], [19.826, 10.904], [19.495, 11.174], [19.16, 11.435], [18.821, 11.688], [18.479, 11.932], [18.134, 12.167], [17.786, 12.394], [17.436, 12.612], [17.083, 12.822], [16.373, 13.216], [16.016, 13.401], [15.299, 13.746], [14.94, 13.907], [14.22, 14.205], [13.861, 14.343], [13.144, 14.598], [12.786, 14.714], [12.075, 14.927], [11.721, 15.024], [11.019, 15.199], [10.67, 15.278], [9.979, 15.42], [9.637, 15.483], [8.96, 15.595], [8.293, 15.69], [7.636, 15.769], [6.99, 15.834], [6.355, 15.888], [5.115, 15.97], [3.325, 16.054], [2.757, 13.312], [4.782, 13.298], [5.86, 13.273], [6.416, 13.249], [6.985, 13.214], [7.86, 13.139], [8.458, 13.069], [9.067, 12.983], [9.686, 12.877], [9.999, 12.816], [10.631, 12.678], [10.95, 12.601], [11.592, 12.427], [11.915, 12.33], [12.564, 12.116], [12.89, 11.999], [13.542, 11.743], [13.869, 11.604], [14.52, 11.303], [14.844, 11.141], [15.489, 10.793], [15.809, 10.607], [16.127, 10.413], [16.442, 10.211], [16.755, 10], [17.066, 9.781], [17.372, 9.555], [17.676, 9.319], [17.975, 9.076], [18.271, 8.825], [18.561, 8.565], [18.847, 8.297], [19.128, 8.021], [19.404, 7.737], [19.673, 7.446], [19.937, 7.146], [20.194, 6.839], [20.444, 6.525], [20.687, 6.203], [20.923, 5.873], [21.151, 5.537], [21.371, 5.194], [21.583, 4.844], [21.786, 4.488], [21.98, 4.125], [22.165, 3.757], [22.341, 3.383], [22.506, 3.003], [22.662, 2.618], [22.807, 2.228], [22.942, 1.834], [23.066, 1.435], [23.179, 1.032], [23.28, 0.626], [23.37, 0.216], [23.449, -0.196], [23.515, -0.612], [23.569, -1.029], [23.611, -1.448], [23.641, -1.869], [23.658, -2.29], [23.662, -2.713], [23.653, -3.135], [23.631, -3.557], [23.596, -3.978], [23.548, -4.398], [23.487, -4.817], [23.412, -5.233]] },
    { id: "house-hall-north", name: "The Table", level: "house", y: 8.6, h: 5.9, p: [[-4.179, -21.498], [-3.258, -21.656], [-2.331, -21.775], [-1.4, -21.855], [-0.467, -21.895], [0.467, -21.895], [1.401, -21.855], [2.331, -21.775], [3.258, -21.656], [4.179, -21.498], [2.156, -11.092], [1.681, -11.174], [1.203, -11.236], [0.723, -11.277], [0.241, -11.297], [-0.241, -11.297], [-0.723, -11.277], [-1.203, -11.236], [-1.681, -11.174], [-2.156, -11.092]] },
    { id: "house-hall-south", name: "The Table", level: "house", y: 8.6, h: 5.9, p: [[4.179, 21.498], [3.258, 21.656], [2.331, 21.776], [1.401, 21.855], [0.467, 21.895], [-0.467, 21.895], [-1.4, 21.855], [-2.331, 21.776], [-3.258, 21.656], [-4.179, 21.498], [-2.156, 11.092], [-1.681, 11.174], [-1.203, 11.236], [-0.723, 11.277], [-0.241, 11.297], [0.241, 11.297], [0.723, 11.277], [1.203, 11.236], [1.681, 11.174], [2.156, 11.092]] },
    { id: "house-east", name: "The Table", level: "house", y: 8.6, h: 5.9, p: [[4.334, -18.191], [4.97, -19.364], [5.436, -19.748], [5.875, -19.982], [6.3, -20.128], [6.714, -20.212], [7.118, -20.247], [7.512, -20.239], [7.897, -20.193], [8.271, -20.114], [8.635, -20.003], [8.986, -19.862], [9.324, -19.691], [9.647, -19.492], [9.954, -19.263], [10.242, -19.004], [10.508, -18.713], [10.749, -18.387], [10.959, -18.02], [11.13, -17.605], [11.244, -17.12], [11.263, -16.517], [10.802, -15.264], [11.83, -16.116], [12.405, -16.298], [12.9, -16.352], [13.349, -16.329], [13.764, -16.253], [14.152, -16.134], [14.515, -15.98], [14.855, -15.794], [15.173, -15.581], [15.469, -15.343], [15.742, -15.081], [15.992, -14.797], [16.218, -14.491], [16.417, -14.164], [16.587, -13.816], [16.726, -13.447], [16.828, -13.055], [16.887, -12.636], [16.89, -12.187], [16.815, -11.695], [16.608, -11.128], [15.714, -10.138], [16.984, -10.545], [17.586, -10.5], [18.066, -10.365], [18.474, -10.177], [18.831, -9.951], [19.146, -9.696], [19.425, -9.418], [19.672, -9.119], [19.887, -8.803], [20.073, -8.471], [20.229, -8.126], [20.355, -7.769], [20.45, -7.401], [20.513, -7.024], [20.542, -6.637], [20.533, -6.243], [20.482, -5.841], [20.38, -5.431], [20.215, -5.013], [19.963, -4.584], [19.559, -4.135], [18.36, -3.55], [19.691, -3.454], [20.233, -3.188], [20.627, -2.884], [20.936, -2.557], [21.183, -2.215], [21.38, -1.861], [21.536, -1.498], [21.653, -1.129], [21.735, -0.755], [21.784, -0.378], [21.8, 0], [21.784, 0.378], [21.735, 0.755], [21.653, 1.129], [21.536, 1.498], [21.38, 1.861], [21.183, 2.215], [20.936, 2.557], [20.627, 2.884], [20.233, 3.188], [19.691, 3.454], [18.36, 3.55], [19.559, 4.135], [19.963, 4.584], [20.215, 5.013], [20.38, 5.431], [20.482, 5.841], [20.533, 6.243], [20.542, 6.638], [20.513, 7.024], [20.45, 7.401], [20.355, 7.769], [20.229, 8.126], [20.073, 8.471], [19.887, 8.803], [19.672, 9.119], [19.425, 9.418], [19.146, 9.696], [18.831, 9.951], [18.474, 10.177], [18.066, 10.365], [17.586, 10.5], [16.984, 10.545], [15.714, 10.138], [16.608, 11.128], [16.815, 11.695], [16.89, 12.187], [16.887, 12.637], [16.828, 13.055], [16.726, 13.447], [16.587, 13.816], [16.417, 14.164], [16.218, 14.491], [15.992, 14.797], [15.742, 15.081], [15.469, 15.343], [15.173, 15.581], [14.855, 15.794], [14.515, 15.98], [14.152, 16.134], [13.764, 16.253], [13.349, 16.33], [12.9, 16.352], [12.405, 16.299], [11.83, 16.116], [10.802, 15.265], [11.263, 16.517], [11.244, 17.12], [11.13, 17.605], [10.959, 18.02], [10.749, 18.387], [10.508, 18.713], [10.242, 19.004], [9.954, 19.263], [9.647, 19.492], [9.324, 19.691], [8.986, 19.862], [8.635, 20.003], [8.271, 20.114], [7.897, 20.193], [7.512, 20.239], [7.118, 20.247], [6.714, 20.212], [6.3, 20.129], [5.875, 19.982], [5.436, 19.748], [4.97, 19.364], [4.334, 18.191], [2.619, 10.992], [3.188, 10.841], [3.562, 10.724], [3.932, 10.594], [4.478, 10.375], [5.012, 10.128], [5.533, 9.853], [5.872, 9.655], [6.366, 9.336], [6.687, 9.109], [7.152, 8.749], [7.598, 8.365], [7.884, 8.096], [8.294, 7.674], [8.556, 7.382], [8.928, 6.926], [9.164, 6.612], [9.388, 6.29], [9.702, 5.793], [9.898, 5.452], [10.168, 4.93], [10.411, 4.394], [10.557, 4.029], [10.691, 3.661], [10.867, 3.099], [11.013, 2.529], [11.095, 2.145], [11.191, 1.565], [11.239, 1.175], [11.273, 0.784], [11.298, 0.196], [11.293, -0.392], [11.257, -0.98], [11.191, -1.564], [11.13, -1.952], [11.056, -2.337], [10.968, -2.72], [10.867, -3.099], [10.691, -3.66], [10.557, -4.029], [10.411, -4.394], [10.252, -4.752], [10.081, -5.105], [9.898, -5.452], [9.6, -5.96], [9.388, -6.29], [9.164, -6.612], [8.928, -6.926], [8.556, -7.382], [8.294, -7.674], [7.884, -8.096], [7.598, -8.365], [7.303, -8.623], [6.999, -8.872], [6.687, -9.109], [6.366, -9.336], [5.872, -9.655], [5.533, -9.853], [5.012, -10.127], [4.658, -10.295], [4.298, -10.451], [3.932, -10.594], [3.562, -10.724], [3.188, -10.841], [2.619, -10.992]] },
    { id: "house-west", name: "The House", level: "house", y: 8.6, h: 5.9, p: [[-4.334, -18.191], [-4.97, -19.364], [-5.436, -19.748], [-5.875, -19.982], [-6.3, -20.128], [-6.714, -20.212], [-7.118, -20.247], [-7.512, -20.239], [-7.897, -20.193], [-8.271, -20.114], [-8.635, -20.003], [-8.986, -19.862], [-9.324, -19.691], [-9.647, -19.492], [-9.954, -19.263], [-10.242, -19.004], [-10.508, -18.713], [-10.749, -18.387], [-10.959, -18.02], [-11.13, -17.605], [-11.244, -17.12], [-11.263, -16.517], [-10.802, -15.264], [-11.83, -16.116], [-12.405, -16.298], [-12.9, -16.352], [-13.349, -16.329], [-13.764, -16.253], [-14.152, -16.134], [-14.515, -15.98], [-14.855, -15.794], [-15.173, -15.581], [-15.469, -15.343], [-15.742, -15.081], [-15.992, -14.797], [-16.218, -14.491], [-16.417, -14.164], [-16.587, -13.816], [-16.726, -13.447], [-16.828, -13.055], [-16.887, -12.636], [-16.89, -12.187], [-16.815, -11.695], [-16.608, -11.128], [-15.713, -10.138], [-16.984, -10.545], [-17.586, -10.5], [-18.066, -10.365], [-18.474, -10.177], [-18.83, -9.951], [-19.146, -9.696], [-19.425, -9.418], [-19.672, -9.119], [-19.887, -8.803], [-20.073, -8.471], [-20.229, -8.126], [-20.355, -7.769], [-20.45, -7.401], [-20.513, -7.024], [-20.542, -6.637], [-20.533, -6.243], [-20.482, -5.841], [-20.38, -5.431], [-20.215, -5.013], [-19.963, -4.584], [-19.559, -4.135], [-18.36, -3.55], [-19.691, -3.454], [-20.233, -3.188], [-20.627, -2.884], [-20.936, -2.557], [-21.183, -2.215], [-21.38, -1.861], [-21.536, -1.498], [-21.653, -1.129], [-21.735, -0.755], [-21.784, -0.378], [-21.8, 0], [-21.784, 0.378], [-21.735, 0.755], [-21.653, 1.129], [-21.536, 1.498], [-21.38, 1.861], [-21.183, 2.215], [-20.936, 2.557], [-20.627, 2.884], [-20.233, 3.188], [-19.691, 3.454], [-18.36, 3.55], [-19.559, 4.135], [-19.963, 4.584], [-20.215, 5.013], [-20.38, 5.431], [-20.482, 5.841], [-20.533, 6.243], [-20.542, 6.638], [-20.513, 7.024], [-20.45, 7.401], [-20.355, 7.769], [-20.229, 8.126], [-20.073, 8.471], [-19.887, 8.803], [-19.672, 9.119], [-19.425, 9.418], [-19.146, 9.696], [-18.83, 9.951], [-18.474, 10.177], [-18.066, 10.365], [-17.586, 10.5], [-16.984, 10.545], [-15.713, 10.138], [-16.608, 11.128], [-16.815, 11.695], [-16.89, 12.187], [-16.887, 12.637], [-16.828, 13.055], [-16.726, 13.447], [-16.587, 13.816], [-16.417, 14.164], [-16.218, 14.491], [-15.992, 14.797], [-15.742, 15.081], [-15.469, 15.343], [-15.173, 15.581], [-14.855, 15.794], [-14.515, 15.98], [-14.152, 16.134], [-13.764, 16.253], [-13.349, 16.33], [-12.9, 16.352], [-12.405, 16.299], [-11.83, 16.116], [-10.802, 15.265], [-11.263, 16.517], [-11.244, 17.12], [-11.13, 17.605], [-10.959, 18.02], [-10.749, 18.387], [-10.508, 18.713], [-10.242, 19.004], [-9.954, 19.263], [-9.647, 19.492], [-9.324, 19.691], [-8.986, 19.862], [-8.635, 20.003], [-8.271, 20.114], [-7.897, 20.193], [-7.512, 20.239], [-7.118, 20.247], [-6.714, 20.212], [-6.3, 20.129], [-5.875, 19.982], [-5.436, 19.748], [-4.97, 19.364], [-4.334, 18.191], [-2.619, 10.992], [-3.187, 10.841], [-3.562, 10.724], [-3.932, 10.594], [-4.478, 10.375], [-5.012, 10.128], [-5.533, 9.853], [-5.872, 9.655], [-6.366, 9.336], [-6.687, 9.109], [-7.152, 8.749], [-7.598, 8.365], [-7.883, 8.096], [-8.294, 7.674], [-8.556, 7.382], [-8.928, 6.926], [-9.163, 6.612], [-9.388, 6.29], [-9.702, 5.793], [-9.898, 5.452], [-10.168, 4.93], [-10.411, 4.394], [-10.557, 4.029], [-10.691, 3.661], [-10.867, 3.099], [-11.013, 2.529], [-11.094, 2.145], [-11.191, 1.565], [-11.239, 1.175], [-11.273, 0.784], [-11.298, 0.196], [-11.293, -0.392], [-11.257, -0.98], [-11.191, -1.564], [-11.13, -1.952], [-11.056, -2.337], [-10.968, -2.72], [-10.867, -3.099], [-10.691, -3.66], [-10.557, -4.029], [-10.411, -4.394], [-10.252, -4.752], [-10.081, -5.105], [-9.898, -5.452], [-9.6, -5.96], [-9.388, -6.29], [-9.163, -6.612], [-8.928, -6.926], [-8.556, -7.382], [-8.294, -7.674], [-7.883, -8.096], [-7.598, -8.365], [-7.303, -8.623], [-6.999, -8.872], [-6.687, -9.109], [-6.366, -9.336], [-5.872, -9.655], [-5.533, -9.853], [-5.012, -10.127], [-4.658, -10.295], [-4.298, -10.451], [-3.932, -10.594], [-3.562, -10.724], [-3.187, -10.841], [-2.619, -10.992]] },
    { id: "market-hall-north", name: "The Counter", level: "market", y: 15.4, h: 4.5, p: [[-4.179, -21.498], [-3.258, -21.656], [-2.331, -21.775], [-1.4, -21.855], [-0.467, -21.895], [0.467, -21.895], [1.401, -21.855], [2.331, -21.775], [3.258, -21.656], [4.179, -21.498], [2.156, -11.092], [1.681, -11.174], [1.203, -11.236], [0.723, -11.277], [0.241, -11.297], [-0.241, -11.297], [-0.723, -11.277], [-1.203, -11.236], [-1.681, -11.174], [-2.156, -11.092]] },
    { id: "market-hall-south", name: "The Counter", level: "market", y: 15.4, h: 4.5, p: [[4.179, 21.498], [3.258, 21.656], [2.331, 21.776], [1.401, 21.855], [0.467, 21.895], [-0.467, 21.895], [-1.4, 21.855], [-2.331, 21.776], [-3.258, 21.656], [-4.179, 21.498], [-2.156, 11.092], [-1.681, 11.174], [-1.203, 11.236], [-0.723, 11.277], [-0.241, 11.297], [0.241, 11.297], [0.723, 11.277], [1.203, 11.236], [1.681, 11.174], [2.156, 11.092]] },
    { id: "market-east", name: "The Counter", level: "market", y: 15.4, h: 4.5, p: [[5.052, -21.206], [5.604, -21.067], [5.971, -20.966], [6.516, -20.803], [7.058, -20.626], [7.594, -20.435], [8.125, -20.229], [8.651, -20.01], [9.171, -19.777], [8.1, -17.076], [8.543, -16.859], [8.981, -16.63], [9.412, -16.39], [9.837, -16.138], [10.255, -15.876], [10.667, -15.602], [11.071, -15.318], [11.336, -15.123], [13.227, -17.329], [13.526, -17.096], [13.969, -16.737], [14.401, -16.366], [14.824, -15.984], [15.236, -15.592], [15.506, -15.324], [15.901, -14.913], [16.285, -14.493], [14.227, -12.442], [14.548, -12.066], [14.755, -11.81], [15.059, -11.421], [15.352, -11.024], [15.635, -10.619], [15.907, -10.207], [16.168, -9.788], [16.419, -9.362], [19.031, -10.633], [19.302, -10.132], [19.561, -9.624], [19.805, -9.11], [20.037, -8.589], [20.254, -8.063], [20.458, -7.531], [20.648, -6.994], [20.766, -6.633], [18.053, -5.594], [18.193, -5.12], [18.28, -4.803], [18.399, -4.324], [18.506, -3.841], [18.6, -3.357], [18.681, -2.87], [18.75, -2.38], [18.788, -2.054], [21.691, -2.18], [21.74, -1.612], [21.765, -1.233], [21.79, -0.664], [21.8, -0.095], [21.795, 0.475], [21.775, 1.044], [21.74, 1.612], [21.691, 2.18], [18.788, 2.054], [18.75, 2.381], [18.681, 2.87], [18.6, 3.357], [18.506, 3.841], [18.399, 4.324], [18.28, 4.803], [18.193, 5.121], [18.053, 5.594], [20.766, 6.634], [20.648, 6.994], [20.458, 7.531], [20.254, 8.063], [20.037, 8.59], [19.805, 9.11], [19.561, 9.624], [19.302, 10.132], [19.031, 10.633], [16.419, 9.362], [16.168, 9.788], [15.907, 10.207], [15.635, 10.619], [15.352, 11.024], [15.059, 11.421], [14.755, 11.811], [14.548, 12.066], [14.227, 12.442], [16.285, 14.493], [15.901, 14.914], [15.506, 15.324], [15.236, 15.592], [14.824, 15.984], [14.401, 16.366], [13.969, 16.737], [13.526, 17.096], [13.227, 17.329], [11.336, 15.123], [11.071, 15.318], [10.667, 15.602], [10.255, 15.876], [9.837, 16.138], [9.412, 16.39], [8.981, 16.63], [8.543, 16.859], [8.1, 17.076], [9.171, 19.777], [8.651, 20.01], [8.125, 20.229], [7.594, 20.435], [7.237, 20.564], [6.697, 20.746], [6.153, 20.914], [5.788, 21.018], [5.237, 21.162], [4.38, 18.386], [2.758, 11.576], [3.259, 11.445], [3.754, 11.292], [4.242, 11.118], [4.722, 10.923], [5.193, 10.707], [5.563, 10.52], [6.016, 10.267], [6.457, 9.996], [6.886, 9.705], [7.302, 9.396], [7.625, 9.136], [8.015, 8.796], [8.391, 8.438], [8.75, 8.065], [9.093, 7.676], [9.355, 7.355], [9.666, 6.941], [9.902, 6.6], [10.18, 6.163], [10.439, 5.714], [10.678, 5.254], [10.896, 4.784], [11.094, 4.305], [11.271, 3.818], [11.397, 3.423], [11.535, 2.924], [11.652, 2.419], [11.746, 1.909], [11.818, 1.396], [11.859, 0.984], [11.891, 0.466], [11.9, -0.052], [11.886, -0.57], [11.85, -1.087], [11.792, -1.602], [11.729, -2.011], [11.63, -2.52], [11.509, -3.024], [11.367, -3.522], [11.203, -4.014], [11.056, -4.401], [10.854, -4.879], [10.631, -5.346], [10.389, -5.804], [10.126, -6.251], [9.902, -6.6], [9.605, -7.025], [9.291, -7.436], [8.958, -7.834], [8.608, -8.216], [8.243, -8.583], [7.939, -8.865], [7.545, -9.202], [7.137, -9.522], [6.716, -9.824], [6.37, -10.052], [5.926, -10.319], [5.563, -10.52], [5.1, -10.752], [4.627, -10.964], [4.242, -11.118], [3.754, -11.292], [3.259, -11.445], [2.758, -11.576]] },
    { id: "market-west", name: "The Scales", level: "market", y: 15.4, h: 4.5, p: [[-5.052, -21.206], [-5.604, -21.067], [-5.97, -20.966], [-6.516, -20.803], [-7.057, -20.626], [-7.594, -20.435], [-8.125, -20.229], [-8.651, -20.01], [-9.171, -19.777], [-8.1, -17.076], [-8.543, -16.859], [-8.981, -16.63], [-9.412, -16.39], [-9.837, -16.138], [-10.255, -15.876], [-10.667, -15.602], [-11.071, -15.318], [-11.336, -15.123], [-13.227, -17.329], [-13.526, -17.096], [-13.968, -16.737], [-14.401, -16.366], [-14.824, -15.984], [-15.236, -15.592], [-15.505, -15.324], [-15.9, -14.913], [-16.285, -14.493], [-14.227, -12.442], [-14.547, -12.066], [-14.755, -11.81], [-15.059, -11.421], [-15.352, -11.024], [-15.635, -10.619], [-15.907, -10.207], [-16.168, -9.788], [-16.418, -9.362], [-19.031, -10.633], [-19.302, -10.132], [-19.56, -9.624], [-19.805, -9.11], [-20.036, -8.589], [-20.254, -8.063], [-20.458, -7.531], [-20.648, -6.994], [-20.766, -6.633], [-18.053, -5.594], [-18.193, -5.12], [-18.28, -4.803], [-18.399, -4.324], [-18.505, -3.841], [-18.599, -3.357], [-18.681, -2.87], [-18.749, -2.38], [-18.788, -2.054], [-21.691, -2.18], [-21.74, -1.612], [-21.765, -1.233], [-21.79, -0.664], [-21.8, -0.095], [-21.795, 0.475], [-21.775, 1.044], [-21.74, 1.612], [-21.691, 2.18], [-18.788, 2.054], [-18.749, 2.381], [-18.681, 2.87], [-18.599, 3.357], [-18.505, 3.841], [-18.399, 4.324], [-18.28, 4.803], [-18.193, 5.121], [-18.053, 5.594], [-20.766, 6.634], [-20.648, 6.994], [-20.458, 7.531], [-20.254, 8.063], [-20.036, 8.59], [-19.805, 9.11], [-19.56, 9.624], [-19.302, 10.132], [-19.031, 10.633], [-16.418, 9.362], [-16.168, 9.788], [-15.907, 10.207], [-15.635, 10.619], [-15.352, 11.024], [-15.059, 11.421], [-14.755, 11.811], [-14.547, 12.066], [-14.227, 12.442], [-16.285, 14.493], [-15.9, 14.914], [-15.505, 15.324], [-15.236, 15.592], [-14.824, 15.984], [-14.401, 16.366], [-13.968, 16.737], [-13.526, 17.096], [-13.227, 17.329], [-11.336, 15.123], [-11.071, 15.318], [-10.667, 15.602], [-10.255, 15.876], [-9.837, 16.138], [-9.412, 16.39], [-8.981, 16.63], [-8.543, 16.859], [-8.1, 17.076], [-9.171, 19.777], [-8.651, 20.01], [-8.125, 20.229], [-7.594, 20.435], [-7.237, 20.564], [-6.697, 20.746], [-6.153, 20.914], [-5.788, 21.018], [-5.237, 21.162], [-4.38, 18.386], [-2.758, 11.576], [-3.259, 11.445], [-3.754, 11.292], [-4.242, 11.118], [-4.722, 10.923], [-5.193, 10.707], [-5.563, 10.52], [-6.016, 10.267], [-6.457, 9.996], [-6.886, 9.705], [-7.302, 9.396], [-7.625, 9.136], [-8.015, 8.796], [-8.391, 8.438], [-8.75, 8.065], [-9.093, 7.676], [-9.355, 7.355], [-9.666, 6.941], [-9.902, 6.6], [-10.18, 6.163], [-10.439, 5.714], [-10.677, 5.254], [-10.896, 4.784], [-11.094, 4.305], [-11.271, 3.818], [-11.397, 3.423], [-11.535, 2.924], [-11.652, 2.419], [-11.746, 1.909], [-11.818, 1.396], [-11.859, 0.984], [-11.891, 0.466], [-11.9, -0.052], [-11.886, -0.57], [-11.85, -1.087], [-11.792, -1.602], [-11.729, -2.011], [-11.63, -2.52], [-11.509, -3.024], [-11.367, -3.522], [-11.203, -4.014], [-11.056, -4.401], [-10.854, -4.879], [-10.631, -5.346], [-10.388, -5.804], [-10.126, -6.251], [-9.902, -6.6], [-9.605, -7.025], [-9.29, -7.436], [-8.958, -7.834], [-8.608, -8.216], [-8.243, -8.583], [-7.939, -8.865], [-7.545, -9.202], [-7.137, -9.522], [-6.716, -9.824], [-6.37, -10.052], [-5.926, -10.319], [-5.563, -10.52], [-5.1, -10.752], [-4.627, -10.964], [-4.242, -11.118], [-3.754, -11.292], [-3.259, -11.445], [-2.758, -11.576]] },
    { id: "field-hall-north", name: "The Blade", level: "field", y: 20.8, h: 8.1, p: [[-4.885, -25.13], [-3.808, -25.315], [-2.725, -25.454], [-1.637, -25.548], [-0.546, -25.594], [0.546, -25.594], [1.637, -25.548], [2.725, -25.454], [3.809, -25.315], [4.885, -25.13], [2.156, -11.092], [1.681, -11.174], [1.203, -11.236], [0.723, -11.277], [0.241, -11.297], [-0.241, -11.297], [-0.723, -11.277], [-1.203, -11.236], [-1.681, -11.174], [-2.156, -11.092]] },
    { id: "field-hall-south", name: "The Blade", level: "field", y: 20.8, h: 8.1, p: [[4.885, 25.13], [3.809, 25.315], [2.725, 25.455], [1.637, 25.548], [0.546, 25.594], [-0.546, 25.594], [-1.637, 25.548], [-2.725, 25.455], [-3.808, 25.315], [-4.885, 25.13], [-2.156, 11.092], [-1.681, 11.174], [-1.203, 11.236], [-0.723, 11.277], [-0.241, 11.297], [0.241, 11.297], [0.723, 11.277], [1.203, 11.236], [1.681, 11.174], [2.156, 11.092]] },
    { id: "field-east", name: "The Blade", level: "field", y: 20.8, h: 8.1, p: [[4.542, -19.066], [5.024, -19.57], [5.525, -20.062], [5.782, -20.304], [6.31, -20.779], [6.582, -21.012], [7.137, -21.467], [7.711, -21.91], [8.302, -22.339], [8.604, -22.548], [9.221, -22.956], [9.854, -23.349], [9.982, -23.089], [10.133, -22.361], [10.201, -21.998], [10.318, -21.273], [10.369, -20.911], [10.454, -20.19], [10.516, -19.473], [10.558, -18.76], [10.57, -18.406], [10.579, -17.7], [10.575, -17.349], [10.552, -16.651], [10.738, -16.622], [11.363, -16.935], [11.68, -17.085], [12.001, -17.23], [12.654, -17.509], [12.985, -17.641], [13.657, -17.893], [13.998, -18.012], [14.689, -18.236], [15.039, -18.341], [15.747, -18.537], [16.467, -18.714], [16.831, -18.795], [17.02, -18.676], [16.927, -17.937], [16.815, -17.207], [16.682, -16.487], [16.608, -16.13], [16.446, -15.425], [16.264, -14.73], [16.063, -14.047], [15.843, -13.375], [15.605, -12.715], [15.479, -12.39], [15.467, -12.161], [16.159, -12.255], [16.507, -12.294], [17.21, -12.357], [17.92, -12.4], [18.277, -12.413], [18.996, -12.424], [19.722, -12.413], [20.452, -12.381], [20.819, -12.356], [21.556, -12.291], [21.926, -12.251], [22.264, -12.186], [21.938, -11.516], [21.595, -10.86], [21.236, -10.22], [20.862, -9.596], [20.669, -9.29], [20.272, -8.69], [19.86, -8.107], [19.649, -7.822], [19.435, -7.542], [18.996, -6.993], [18.544, -6.462], [18.814, -6.373], [19.156, -6.304], [19.841, -6.148], [20.525, -5.97], [21.21, -5.77], [21.893, -5.549], [22.575, -5.305], [23.255, -5.039], [23.594, -4.898], [24.269, -4.598], [24.941, -4.277], [24.866, -4.042], [24.601, -3.779], [24.064, -3.268], [23.792, -3.021], [23.24, -2.54], [22.679, -2.08], [22.109, -1.64], [21.821, -1.427], [21.238, -1.018], [20.648, -0.63], [20.351, -0.443], [19.751, -0.086], [19.751, 0.086], [20.351, 0.443], [20.648, 0.63], [21.238, 1.018], [21.53, 1.22], [22.109, 1.64], [22.395, 1.857], [22.679, 2.08], [23.24, 2.54], [23.517, 2.778], [24.064, 3.269], [24.601, 3.779], [24.866, 4.042], [24.941, 4.277], [24.269, 4.598], [23.594, 4.898], [23.255, 5.039], [22.575, 5.305], [21.893, 5.549], [21.21, 5.771], [20.525, 5.97], [19.841, 6.148], [19.156, 6.304], [18.814, 6.373], [18.544, 6.462], [18.996, 6.993], [19.435, 7.542], [19.649, 7.822], [19.86, 8.108], [20.272, 8.69], [20.669, 9.29], [20.862, 9.596], [21.236, 10.22], [21.595, 10.86], [21.938, 11.516], [22.264, 12.186], [21.926, 12.251], [21.556, 12.291], [20.819, 12.357], [20.452, 12.381], [19.722, 12.413], [18.996, 12.424], [18.277, 12.413], [17.92, 12.4], [17.21, 12.358], [16.507, 12.294], [16.159, 12.255], [15.467, 12.161], [15.479, 12.39], [15.605, 12.715], [15.843, 13.375], [16.063, 14.047], [16.264, 14.73], [16.446, 15.425], [16.608, 16.13], [16.682, 16.487], [16.815, 17.207], [16.927, 17.937], [17.02, 18.676], [16.831, 18.795], [16.467, 18.714], [15.747, 18.538], [15.039, 18.342], [14.689, 18.236], [13.998, 18.012], [13.657, 17.893], [12.985, 17.641], [12.654, 17.509], [12.001, 17.23], [11.68, 17.085], [11.363, 16.935], [10.738, 16.622], [10.552, 16.651], [10.575, 17.349], [10.579, 17.7], [10.57, 18.406], [10.558, 18.76], [10.516, 19.473], [10.454, 20.191], [10.369, 20.911], [10.318, 21.273], [10.201, 21.998], [10.133, 22.361], [9.982, 23.089], [9.854, 23.349], [9.221, 22.956], [8.604, 22.549], [8.302, 22.339], [7.711, 21.91], [7.137, 21.468], [6.582, 21.012], [6.31, 20.779], [5.782, 20.304], [5.525, 20.062], [5.024, 19.57], [4.542, 19.066], [2.642, 11.09], [3.035, 11.41], [3.308, 11.616], [3.588, 11.816], [4.024, 12.104], [4.324, 12.287], [4.789, 12.55], [5.108, 12.716], [5.434, 12.875], [5.512, 12.749], [5.621, 12.405], [5.766, 11.888], [5.888, 11.372], [5.956, 11.029], [6.04, 10.517], [6.083, 10.178], [6.129, 9.672], [6.232, 9.647], [6.711, 9.816], [7.203, 9.967], [7.708, 10.099], [8.224, 10.211], [8.751, 10.302], [9.289, 10.373], [9.39, 10.304], [9.382, 9.942], [9.364, 9.583], [9.337, 9.228], [9.301, 8.877], [9.254, 8.53], [9.168, 8.017], [9.062, 7.516], [8.979, 7.187], [8.988, 7.067], [9.326, 7.073], [9.838, 7.064], [10.355, 7.033], [10.703, 7], [11.228, 6.932], [11.58, 6.873], [12.111, 6.767], [12.273, 6.718], [12.149, 6.377], [12.016, 6.043], [11.875, 5.715], [11.649, 5.236], [11.407, 4.773], [11.237, 4.473], [11.06, 4.181], [10.781, 3.757], [10.91, 3.696], [11.391, 3.53], [11.711, 3.406], [12.03, 3.273], [12.348, 3.13], [12.664, 2.976], [13.136, 2.727], [13.447, 2.548], [13.757, 2.359], [13.727, 2.231], [13.495, 1.953], [13.258, 1.683], [12.893, 1.296], [12.517, 0.928], [12.261, 0.695], [11.869, 0.362], [11.468, 0.05], [11.468, -0.05], [11.869, -0.362], [12.261, -0.695], [12.644, -1.049], [13.016, -1.423], [13.378, -1.817], [13.727, -2.231], [13.757, -2.359], [13.447, -2.548], [13.136, -2.727], [12.664, -2.976], [12.348, -3.129], [12.03, -3.273], [11.711, -3.406], [11.391, -3.53], [10.91, -3.695], [10.781, -3.757], [11.06, -4.181], [11.237, -4.473], [11.407, -4.773], [11.649, -5.236], [11.875, -5.715], [12.016, -6.043], [12.149, -6.377], [12.273, -6.718], [12.111, -6.766], [11.58, -6.873], [11.228, -6.931], [10.703, -7], [10.355, -7.033], [9.838, -7.064], [9.326, -7.073], [8.988, -7.067], [8.979, -7.187], [9.062, -7.516], [9.168, -8.017], [9.254, -8.53], [9.301, -8.877], [9.337, -9.228], [9.364, -9.583], [9.382, -9.942], [9.39, -10.304], [9.289, -10.373], [8.751, -10.302], [8.224, -10.21], [7.708, -10.099], [7.203, -9.967], [6.711, -9.816], [6.232, -9.647], [6.129, -9.672], [6.083, -10.178], [6.04, -10.517], [5.956, -11.029], [5.888, -11.372], [5.766, -11.888], [5.621, -12.405], [5.512, -12.749], [5.434, -12.875], [5.108, -12.716], [4.789, -12.55], [4.324, -12.287], [4.024, -12.104], [3.588, -11.816], [3.308, -11.616], [3.035, -11.41], [2.642, -11.09]] },
    { id: "field-west", name: "The Shield", level: "field", y: 20.8, h: 8.1, p: [[-4.542, -19.066], [-5.024, -19.57], [-5.525, -20.062], [-5.782, -20.304], [-6.31, -20.779], [-6.581, -21.012], [-7.137, -21.467], [-7.711, -21.91], [-8.302, -22.339], [-8.604, -22.548], [-9.221, -22.956], [-9.854, -23.349], [-9.982, -23.089], [-10.133, -22.361], [-10.2, -21.998], [-10.318, -21.273], [-10.369, -20.911], [-10.453, -20.19], [-10.516, -19.473], [-10.557, -18.76], [-10.57, -18.406], [-10.579, -17.7], [-10.575, -17.349], [-10.552, -16.651], [-10.738, -16.622], [-11.362, -16.935], [-11.68, -17.085], [-12.001, -17.23], [-12.654, -17.509], [-12.985, -17.641], [-13.657, -17.893], [-13.998, -18.012], [-14.689, -18.236], [-15.039, -18.341], [-15.747, -18.537], [-16.467, -18.714], [-16.831, -18.795], [-17.02, -18.676], [-16.927, -17.937], [-16.815, -17.207], [-16.682, -16.487], [-16.608, -16.13], [-16.445, -15.425], [-16.264, -14.73], [-16.063, -14.047], [-15.843, -13.375], [-15.605, -12.715], [-15.479, -12.39], [-15.467, -12.161], [-16.159, -12.255], [-16.507, -12.294], [-17.21, -12.357], [-17.92, -12.4], [-18.277, -12.413], [-18.996, -12.424], [-19.722, -12.413], [-20.452, -12.381], [-20.819, -12.356], [-21.556, -12.291], [-21.926, -12.251], [-22.264, -12.186], [-21.938, -11.516], [-21.595, -10.86], [-21.236, -10.22], [-20.862, -9.596], [-20.669, -9.29], [-20.272, -8.69], [-19.86, -8.107], [-19.649, -7.822], [-19.435, -7.542], [-18.996, -6.993], [-18.544, -6.462], [-18.814, -6.373], [-19.156, -6.304], [-19.841, -6.148], [-20.525, -5.97], [-21.209, -5.77], [-21.893, -5.549], [-22.575, -5.305], [-23.254, -5.039], [-23.593, -4.898], [-24.269, -4.598], [-24.941, -4.277], [-24.866, -4.042], [-24.601, -3.779], [-24.064, -3.268], [-23.792, -3.021], [-23.24, -2.54], [-22.679, -2.08], [-22.109, -1.64], [-21.82, -1.427], [-21.238, -1.018], [-20.648, -0.63], [-20.351, -0.443], [-19.751, -0.086], [-19.751, 0.086], [-20.351, 0.443], [-20.648, 0.63], [-21.238, 1.018], [-21.53, 1.22], [-22.109, 1.64], [-22.395, 1.857], [-22.679, 2.08], [-23.24, 2.54], [-23.517, 2.778], [-24.064, 3.269], [-24.601, 3.779], [-24.866, 4.042], [-24.941, 4.277], [-24.269, 4.598], [-23.593, 4.898], [-23.254, 5.039], [-22.575, 5.305], [-21.893, 5.549], [-21.209, 5.771], [-20.525, 5.97], [-19.841, 6.148], [-19.156, 6.304], [-18.814, 6.373], [-18.544, 6.462], [-18.996, 6.993], [-19.435, 7.542], [-19.649, 7.822], [-19.86, 8.108], [-20.272, 8.69], [-20.669, 9.29], [-20.862, 9.596], [-21.236, 10.22], [-21.595, 10.86], [-21.938, 11.516], [-22.264, 12.186], [-21.926, 12.251], [-21.556, 12.291], [-20.819, 12.357], [-20.452, 12.381], [-19.722, 12.413], [-18.996, 12.424], [-18.277, 12.413], [-17.92, 12.4], [-17.21, 12.358], [-16.507, 12.294], [-16.159, 12.255], [-15.467, 12.161], [-15.479, 12.39], [-15.605, 12.715], [-15.843, 13.375], [-16.063, 14.047], [-16.264, 14.73], [-16.445, 15.425], [-16.608, 16.13], [-16.682, 16.487], [-16.815, 17.207], [-16.927, 17.937], [-17.02, 18.676], [-16.831, 18.795], [-16.467, 18.714], [-15.747, 18.538], [-15.039, 18.342], [-14.689, 18.236], [-13.998, 18.012], [-13.657, 17.893], [-12.985, 17.641], [-12.654, 17.509], [-12.001, 17.23], [-11.68, 17.085], [-11.362, 16.935], [-10.738, 16.622], [-10.552, 16.651], [-10.575, 17.349], [-10.579, 17.7], [-10.57, 18.406], [-10.557, 18.76], [-10.516, 19.473], [-10.453, 20.191], [-10.369, 20.911], [-10.318, 21.273], [-10.2, 21.998], [-10.133, 22.361], [-9.982, 23.089], [-9.854, 23.349], [-9.221, 22.956], [-8.604, 22.549], [-8.302, 22.339], [-7.711, 21.91], [-7.137, 21.468], [-6.581, 21.012], [-6.31, 20.779], [-5.782, 20.304], [-5.525, 20.062], [-5.024, 19.57], [-4.542, 19.066], [-2.642, 11.09], [-3.035, 11.41], [-3.308, 11.616], [-3.588, 11.816], [-4.024, 12.104], [-4.324, 12.287], [-4.789, 12.55], [-5.108, 12.716], [-5.434, 12.875], [-5.512, 12.749], [-5.621, 12.405], [-5.766, 11.888], [-5.888, 11.372], [-5.956, 11.029], [-6.04, 10.517], [-6.083, 10.178], [-6.129, 9.672], [-6.232, 9.647], [-6.711, 9.816], [-7.203, 9.967], [-7.708, 10.099], [-8.224, 10.211], [-8.751, 10.302], [-9.289, 10.373], [-9.39, 10.304], [-9.382, 9.942], [-9.364, 9.583], [-9.337, 9.228], [-9.3, 8.877], [-9.254, 8.53], [-9.168, 8.017], [-9.061, 7.516], [-8.979, 7.187], [-8.988, 7.067], [-9.326, 7.073], [-9.838, 7.064], [-10.355, 7.033], [-10.703, 7], [-11.228, 6.932], [-11.58, 6.873], [-12.111, 6.767], [-12.273, 6.718], [-12.148, 6.377], [-12.016, 6.043], [-11.875, 5.715], [-11.649, 5.236], [-11.407, 4.773], [-11.237, 4.473], [-11.059, 4.181], [-10.781, 3.757], [-10.91, 3.696], [-11.391, 3.53], [-11.711, 3.406], [-12.03, 3.273], [-12.348, 3.13], [-12.664, 2.976], [-13.136, 2.727], [-13.447, 2.548], [-13.757, 2.359], [-13.727, 2.231], [-13.495, 1.953], [-13.258, 1.683], [-12.893, 1.296], [-12.517, 0.928], [-12.261, 0.695], [-11.869, 0.362], [-11.468, 0.05], [-11.468, -0.05], [-11.869, -0.362], [-12.261, -0.695], [-12.644, -1.049], [-13.016, -1.423], [-13.377, -1.817], [-13.727, -2.231], [-13.757, -2.359], [-13.447, -2.548], [-13.136, -2.727], [-12.664, -2.976], [-12.348, -3.129], [-12.03, -3.273], [-11.711, -3.406], [-11.391, -3.53], [-10.91, -3.695], [-10.781, -3.757], [-11.059, -4.181], [-11.237, -4.473], [-11.407, -4.773], [-11.649, -5.236], [-11.875, -5.715], [-12.016, -6.043], [-12.148, -6.377], [-12.273, -6.718], [-12.111, -6.766], [-11.58, -6.873], [-11.228, -6.931], [-10.703, -7], [-10.355, -7.033], [-9.838, -7.064], [-9.326, -7.073], [-8.988, -7.067], [-8.979, -7.187], [-9.061, -7.516], [-9.168, -8.017], [-9.254, -8.53], [-9.3, -8.877], [-9.337, -9.228], [-9.364, -9.583], [-9.382, -9.942], [-9.39, -10.304], [-9.289, -10.373], [-8.751, -10.302], [-8.224, -10.21], [-7.708, -10.099], [-7.203, -9.967], [-6.711, -9.816], [-6.232, -9.647], [-6.129, -9.672], [-6.083, -10.178], [-6.04, -10.517], [-5.956, -11.029], [-5.888, -11.372], [-5.766, -11.888], [-5.621, -12.405], [-5.512, -12.749], [-5.434, -12.875], [-5.108, -12.716], [-4.789, -12.55], [-4.324, -12.287], [-4.024, -12.104], [-3.588, -11.816], [-3.308, -11.616], [-3.035, -11.41], [-2.642, -11.09]] },
    { id: "voice-hall-north", name: "The Struck", level: "voice", y: 29.8, h: 9.6, p: [[-4.942, -25.424], [-3.853, -25.612], [-2.757, -25.753], [-1.656, -25.847], [-0.552, -25.894], [0.553, -25.894], [1.656, -25.847], [2.757, -25.753], [3.853, -25.612], [4.942, -25.424], [2.156, -11.092], [1.681, -11.174], [1.203, -11.236], [0.723, -11.277], [0.241, -11.297], [-0.241, -11.297], [-0.723, -11.277], [-1.203, -11.236], [-1.681, -11.174], [-2.156, -11.092]] },
    { id: "voice-hall-south", name: "The Struck", level: "voice", y: 29.8, h: 9.6, p: [[4.942, 25.424], [3.853, 25.612], [2.757, 25.753], [1.656, 25.847], [0.553, 25.894], [-0.552, 25.894], [-1.656, 25.847], [-2.757, 25.753], [-3.853, 25.612], [-4.942, 25.424], [-2.156, 11.092], [-1.681, 11.174], [-1.203, 11.236], [-0.723, 11.277], [-0.241, 11.297], [0.241, 11.297], [0.723, 11.277], [1.203, 11.236], [1.681, 11.174], [2.156, 11.092]] },
    { id: "voice-east", name: "The Struck", level: "voice", y: 29.8, h: 9.6, p: [[5.377, -22.568], [6.033, -21.919], [7.549, -20.338], [8.129, -19.767], [8.418, -19.501], [8.709, -19.249], [9.003, -19.013], [9.301, -18.793], [9.605, -18.588], [9.916, -18.4], [10.236, -18.227], [10.564, -18.069], [10.902, -17.926], [11.25, -17.795], [11.61, -17.677], [11.981, -17.569], [12.363, -17.47], [13.16, -17.291], [14.871, -16.954], [15.766, -16.763], [16.218, -16.655], [16.671, -16.536], [17.122, -16.403], [17.57, -16.257], [18.012, -16.095], [18.447, -15.915], [18.871, -15.718], [19.283, -15.502], [19.68, -15.267], [20.06, -15.011], [20.423, -14.736], [20.764, -14.441], [21.083, -14.127], [21.379, -13.793], [21.65, -13.441], [21.894, -13.072], [22.112, -12.686], [22.301, -12.285], [22.463, -11.871], [22.597, -11.444], [22.702, -11.006], [22.781, -10.56], [22.832, -10.106], [22.858, -9.646], [22.859, -9.182], [22.837, -8.716], [22.793, -8.249], [22.73, -7.783], [22.65, -7.318], [22.554, -6.857], [22.446, -6.401], [22.327, -5.95], [22.2, -5.505], [22.068, -5.067], [21.416, -2.994], [21.304, -2.602], [21.202, -2.217], [21.113, -1.837], [21.038, -1.463], [20.978, -1.094], [20.935, -0.727], [20.909, -0.363], [20.9, 0], [20.909, 0.363], [20.935, 0.727], [20.978, 1.094], [21.038, 1.464], [21.113, 1.838], [21.202, 2.217], [21.304, 2.602], [21.416, 2.994], [22.068, 5.068], [22.327, 5.95], [22.446, 6.401], [22.554, 6.858], [22.65, 7.319], [22.73, 7.783], [22.793, 8.249], [22.837, 8.716], [22.859, 9.183], [22.858, 9.646], [22.832, 10.106], [22.781, 10.56], [22.702, 11.007], [22.597, 11.444], [22.463, 11.871], [22.301, 12.285], [22.112, 12.686], [21.894, 13.072], [21.65, 13.441], [21.379, 13.793], [21.083, 14.127], [20.764, 14.441], [20.423, 14.736], [20.06, 15.011], [19.68, 15.267], [19.283, 15.502], [18.871, 15.718], [18.447, 15.915], [18.012, 16.095], [17.57, 16.257], [17.122, 16.403], [16.671, 16.536], [16.218, 16.655], [15.766, 16.763], [15.316, 16.862], [13.575, 17.207], [12.756, 17.378], [12.363, 17.47], [11.981, 17.569], [11.61, 17.677], [11.25, 17.795], [10.902, 17.926], [10.564, 18.069], [10.236, 18.227], [9.916, 18.4], [9.605, 18.588], [9.301, 18.793], [9.003, 19.013], [8.709, 19.249], [8.418, 19.501], [8.129, 19.767], [7.549, 20.338], [6.033, 21.919], [5.377, 22.568], [3.314, 13.911], [3.671, 13.338], [4.452, 11.994], [4.744, 11.536], [4.891, 11.33], [5.04, 11.141], [5.194, 10.969], [5.353, 10.816], [5.52, 10.682], [5.694, 10.565], [5.878, 10.467], [6.072, 10.386], [6.277, 10.322], [6.494, 10.273], [6.724, 10.238], [6.966, 10.216], [7.222, 10.205], [7.77, 10.209], [9.002, 10.263], [9.669, 10.28], [10.009, 10.279], [10.352, 10.268], [10.696, 10.247], [11.038, 10.213], [11.376, 10.165], [11.708, 10.102], [12.032, 10.022], [12.346, 9.926], [12.648, 9.812], [12.935, 9.679], [13.205, 9.528], [13.457, 9.36], [13.69, 9.173], [13.901, 8.968], [14.088, 8.747], [14.253, 8.509], [14.392, 8.257], [14.506, 7.991], [14.594, 7.713], [14.657, 7.423], [14.694, 7.124], [14.706, 6.817], [14.694, 6.504], [14.658, 6.186], [14.6, 5.865], [14.522, 5.543], [14.424, 5.22], [14.31, 4.9], [14.181, 4.582], [14.039, 4.269], [13.887, 3.96], [13.727, 3.658], [13.394, 3.076], [12.602, 1.762], [12.469, 1.523], [12.35, 1.291], [12.246, 1.066], [12.159, 0.846], [12.09, 0.63], [12.04, 0.418], [12.01, 0.209], [12, 0], [12.01, -0.208], [12.04, -0.418], [12.09, -0.63], [12.159, -0.846], [12.246, -1.066], [12.35, -1.291], [12.469, -1.523], [12.602, -1.762], [13.394, -3.076], [13.727, -3.658], [13.887, -3.96], [14.039, -4.268], [14.181, -4.582], [14.31, -4.9], [14.424, -5.22], [14.522, -5.543], [14.6, -5.865], [14.658, -6.186], [14.694, -6.504], [14.706, -6.817], [14.694, -7.124], [14.657, -7.423], [14.594, -7.712], [14.506, -7.991], [14.392, -8.257], [14.253, -8.509], [14.088, -8.747], [13.901, -8.968], [13.69, -9.172], [13.457, -9.359], [13.205, -9.528], [12.935, -9.679], [12.648, -9.811], [12.346, -9.926], [12.032, -10.022], [11.708, -10.101], [11.376, -10.165], [11.038, -10.213], [10.696, -10.247], [10.352, -10.268], [10.009, -10.279], [9.669, -10.28], [9.002, -10.263], [7.77, -10.209], [7.222, -10.205], [6.966, -10.216], [6.724, -10.238], [6.494, -10.273], [6.277, -10.321], [6.072, -10.386], [5.878, -10.467], [5.694, -10.565], [5.52, -10.682], [5.353, -10.816], [5.194, -10.969], [5.04, -11.141], [4.891, -11.33], [4.744, -11.536], [4.452, -11.994], [3.671, -13.338], [3.314, -13.911]] },
    { id: "voice-west", name: "The Blown", level: "voice", y: 29.8, h: 9.6, p: [[-5.377, -22.568], [-6.033, -21.919], [-7.549, -20.338], [-8.129, -19.767], [-8.418, -19.501], [-8.709, -19.249], [-9.003, -19.013], [-9.301, -18.793], [-9.605, -18.588], [-9.916, -18.4], [-10.236, -18.227], [-10.564, -18.069], [-10.902, -17.926], [-11.25, -17.795], [-11.61, -17.677], [-11.981, -17.569], [-12.363, -17.47], [-13.16, -17.291], [-14.871, -16.954], [-15.766, -16.763], [-16.218, -16.655], [-16.671, -16.536], [-17.122, -16.403], [-17.57, -16.257], [-18.012, -16.095], [-18.447, -15.915], [-18.871, -15.718], [-19.283, -15.502], [-19.68, -15.267], [-20.06, -15.011], [-20.422, -14.736], [-20.764, -14.441], [-21.083, -14.127], [-21.379, -13.793], [-21.65, -13.441], [-21.894, -13.072], [-22.112, -12.686], [-22.301, -12.285], [-22.463, -11.871], [-22.597, -11.444], [-22.702, -11.006], [-22.781, -10.56], [-22.832, -10.106], [-22.858, -9.646], [-22.859, -9.182], [-22.837, -8.716], [-22.793, -8.249], [-22.73, -7.783], [-22.65, -7.318], [-22.554, -6.857], [-22.446, -6.401], [-22.327, -5.95], [-22.2, -5.505], [-22.068, -5.067], [-21.416, -2.994], [-21.303, -2.602], [-21.202, -2.217], [-21.113, -1.837], [-21.038, -1.463], [-20.978, -1.094], [-20.935, -0.727], [-20.909, -0.363], [-20.9, 0], [-20.909, 0.363], [-20.935, 0.727], [-20.978, 1.094], [-21.038, 1.464], [-21.113, 1.838], [-21.202, 2.217], [-21.303, 2.602], [-21.416, 2.994], [-22.068, 5.068], [-22.327, 5.95], [-22.446, 6.401], [-22.554, 6.858], [-22.65, 7.319], [-22.73, 7.783], [-22.793, 8.249], [-22.837, 8.716], [-22.859, 9.183], [-22.858, 9.646], [-22.832, 10.106], [-22.781, 10.56], [-22.702, 11.007], [-22.597, 11.444], [-22.463, 11.871], [-22.301, 12.285], [-22.112, 12.686], [-21.894, 13.072], [-21.65, 13.441], [-21.379, 13.793], [-21.083, 14.127], [-20.764, 14.441], [-20.422, 14.736], [-20.06, 15.011], [-19.68, 15.267], [-19.283, 15.502], [-18.871, 15.718], [-18.447, 15.915], [-18.012, 16.095], [-17.57, 16.257], [-17.122, 16.403], [-16.671, 16.536], [-16.218, 16.655], [-15.766, 16.763], [-15.316, 16.862], [-13.575, 17.207], [-12.756, 17.378], [-12.363, 17.47], [-11.981, 17.569], [-11.61, 17.677], [-11.25, 17.795], [-10.902, 17.926], [-10.564, 18.069], [-10.236, 18.227], [-9.916, 18.4], [-9.605, 18.588], [-9.301, 18.793], [-9.003, 19.013], [-8.709, 19.249], [-8.418, 19.501], [-8.129, 19.767], [-7.549, 20.338], [-6.033, 21.919], [-5.377, 22.568], [-3.314, 13.911], [-3.671, 13.338], [-4.452, 11.994], [-4.744, 11.536], [-4.891, 11.33], [-5.04, 11.141], [-5.194, 10.969], [-5.353, 10.816], [-5.52, 10.682], [-5.694, 10.565], [-5.878, 10.467], [-6.072, 10.386], [-6.277, 10.322], [-6.494, 10.273], [-6.724, 10.238], [-6.966, 10.216], [-7.222, 10.205], [-7.77, 10.209], [-9.002, 10.263], [-9.669, 10.28], [-10.009, 10.279], [-10.352, 10.268], [-10.696, 10.247], [-11.038, 10.213], [-11.376, 10.165], [-11.708, 10.102], [-12.032, 10.022], [-12.346, 9.926], [-12.648, 9.812], [-12.935, 9.679], [-13.205, 9.528], [-13.457, 9.36], [-13.69, 9.173], [-13.9, 8.968], [-14.088, 8.747], [-14.252, 8.509], [-14.392, 8.257], [-14.506, 7.991], [-14.594, 7.713], [-14.657, 7.423], [-14.694, 7.124], [-14.706, 6.817], [-14.694, 6.504], [-14.658, 6.186], [-14.6, 5.865], [-14.522, 5.543], [-14.424, 5.22], [-14.31, 4.9], [-14.181, 4.582], [-14.039, 4.269], [-13.887, 3.96], [-13.727, 3.658], [-13.394, 3.076], [-12.602, 1.762], [-12.469, 1.523], [-12.35, 1.291], [-12.246, 1.066], [-12.159, 0.846], [-12.09, 0.63], [-12.04, 0.418], [-12.01, 0.209], [-12, 0], [-12.01, -0.208], [-12.04, -0.418], [-12.09, -0.63], [-12.159, -0.846], [-12.246, -1.066], [-12.35, -1.291], [-12.469, -1.523], [-12.602, -1.762], [-13.394, -3.076], [-13.727, -3.658], [-13.887, -3.96], [-14.039, -4.268], [-14.181, -4.582], [-14.31, -4.9], [-14.424, -5.22], [-14.522, -5.543], [-14.6, -5.865], [-14.658, -6.186], [-14.694, -6.504], [-14.706, -6.817], [-14.694, -7.124], [-14.657, -7.423], [-14.594, -7.712], [-14.506, -7.991], [-14.392, -8.257], [-14.252, -8.509], [-14.088, -8.747], [-13.9, -8.968], [-13.69, -9.172], [-13.457, -9.359], [-13.205, -9.528], [-12.935, -9.679], [-12.648, -9.811], [-12.346, -9.926], [-12.032, -10.022], [-11.708, -10.101], [-11.376, -10.165], [-11.038, -10.213], [-10.696, -10.247], [-10.352, -10.268], [-10.009, -10.279], [-9.669, -10.28], [-9.002, -10.263], [-7.77, -10.209], [-7.222, -10.205], [-6.966, -10.216], [-6.724, -10.238], [-6.494, -10.273], [-6.277, -10.321], [-6.072, -10.386], [-5.878, -10.467], [-5.694, -10.565], [-5.52, -10.682], [-5.353, -10.816], [-5.194, -10.969], [-5.04, -11.141], [-4.891, -11.33], [-4.744, -11.536], [-4.452, -11.994], [-3.671, -13.338], [-3.314, -13.911]] },
    { id: "body-hall-north", name: "The Necklace", level: "body", y: 40.4, h: 4.9, p: [[-4.808, -24.737], [-3.749, -24.92], [-2.683, -25.057], [-1.612, -25.148], [-0.537, -25.194], [0.538, -25.194], [1.612, -25.148], [2.683, -25.057], [3.749, -24.92], [4.808, -24.737], [2.156, -11.092], [1.681, -11.174], [1.203, -11.236], [0.723, -11.277], [0.241, -11.297], [-0.241, -11.297], [-0.723, -11.277], [-1.203, -11.236], [-1.681, -11.174], [-2.156, -11.092]] },
    { id: "body-hall-south", name: "The Necklace", level: "body", y: 40.4, h: 4.9, p: [[4.808, 24.737], [3.749, 24.92], [2.683, 25.057], [1.612, 25.148], [0.538, 25.194], [-0.537, 25.194], [-1.612, 25.148], [-2.683, 25.057], [-3.749, 24.92], [-4.808, 24.737], [-2.156, 11.092], [-1.681, 11.174], [-1.203, 11.236], [-0.723, 11.277], [-0.241, 11.297], [0.241, 11.297], [0.723, 11.277], [1.203, 11.236], [1.681, 11.174], [2.156, 11.092]] },
    { id: "body-east", name: "The Necklace", level: "body", y: 40.4, h: 4.9, p: [[4.554, -19.115], [4.72, -19.075], [4.906, -19.11], [5.159, -19.394], [5.401, -19.614], [5.636, -19.791], [5.865, -19.936], [6.091, -20.055], [6.313, -20.153], [6.531, -20.231], [6.746, -20.292], [6.959, -20.337], [7.168, -20.369], [7.375, -20.387], [7.578, -20.392], [7.778, -20.385], [7.975, -20.367], [8.169, -20.338], [8.359, -20.298], [8.545, -20.248], [8.728, -20.187], [8.906, -20.116], [9.08, -20.036], [9.249, -19.946], [9.414, -19.846], [9.573, -19.736], [9.727, -19.616], [9.875, -19.487], [10.017, -19.347], [10.153, -19.198], [10.281, -19.038], [10.402, -18.866], [10.514, -18.684], [10.618, -18.489], [10.711, -18.281], [10.794, -18.059], [10.863, -17.821], [10.917, -17.563], [10.953, -17.284], [10.965, -16.974], [10.945, -16.624], [10.948, -16.317], [11.167, -16.333], [11.508, -16.523], [11.819, -16.657], [12.108, -16.754], [12.382, -16.822], [12.643, -16.867], [12.894, -16.893], [13.135, -16.902], [13.368, -16.896], [13.593, -16.876], [13.811, -16.844], [14.021, -16.8], [14.225, -16.745], [14.422, -16.681], [14.612, -16.606], [14.796, -16.523], [14.973, -16.43], [15.144, -16.33], [15.308, -16.221], [15.465, -16.104], [15.615, -15.98], [15.759, -15.848], [15.895, -15.709], [16.024, -15.563], [16.146, -15.41], [16.26, -15.251], [16.366, -15.084], [16.464, -14.911], [16.553, -14.732], [16.634, -14.546], [16.705, -14.353], [16.766, -14.154], [16.817, -13.948], [16.857, -13.735], [16.885, -13.515], [16.9, -13.287], [16.901, -13.051], [16.886, -12.807], [16.854, -12.553], [16.801, -12.287], [16.723, -12.008], [16.615, -11.712], [16.464, -11.392], [16.255, -11.04], [16.351, -10.898], [16.546, -10.821], [16.929, -10.862], [17.262, -10.865], [17.561, -10.841], [17.835, -10.796], [18.088, -10.735], [18.324, -10.661], [18.545, -10.574], [18.752, -10.477], [18.947, -10.37], [19.13, -10.255], [19.302, -10.132], [19.464, -10.001], [19.615, -9.864], [19.756, -9.721], [19.888, -9.571], [20.01, -9.416], [20.122, -9.256], [20.226, -9.091], [20.319, -8.921], [20.403, -8.747], [20.478, -8.568], [20.543, -8.386], [20.599, -8.2], [20.644, -8.011], [20.679, -7.818], [20.704, -7.622], [20.718, -7.423], [20.721, -7.221], [20.713, -7.016], [20.692, -6.809], [20.659, -6.599], [20.612, -6.387], [20.551, -6.172], [20.474, -5.955], [20.379, -5.736], [20.265, -5.514], [20.129, -5.289], [19.965, -5.06], [19.768, -4.827], [19.526, -4.588], [19.215, -4.339], [19.939, -4.139], [20.258, -4.021], [20.542, -3.892], [20.799, -3.753], [21.032, -3.607], [21.245, -3.453], [21.442, -3.294], [21.622, -3.129], [21.788, -2.959], [21.941, -2.786], [22.081, -2.608], [22.21, -2.428], [22.327, -2.244], [22.433, -2.057], [22.528, -1.868], [22.614, -1.677], [22.689, -1.484], [22.755, -1.29], [22.81, -1.093], [22.857, -0.896], [22.894, -0.698], [22.921, -0.499], [22.94, -0.3], [22.949, -0.1], [22.949, 0.1], [22.94, 0.3], [22.921, 0.499], [22.894, 0.698], [22.857, 0.896], [22.81, 1.094], [22.755, 1.29], [22.689, 1.484], [22.614, 1.677], [22.528, 1.868], [22.433, 2.057], [22.327, 2.244], [22.21, 2.428], [22.081, 2.608], [21.941, 2.786], [21.788, 2.959], [21.622, 3.129], [21.442, 3.294], [21.245, 3.453], [21.032, 3.607], [20.799, 3.754], [20.542, 3.892], [20.258, 4.021], [19.939, 4.139], [19.215, 4.339], [19.526, 4.588], [19.768, 4.827], [19.965, 5.06], [20.129, 5.289], [20.265, 5.514], [20.379, 5.736], [20.474, 5.955], [20.551, 6.172], [20.612, 6.387], [20.659, 6.599], [20.692, 6.809], [20.713, 7.016], [20.721, 7.221], [20.718, 7.423], [20.704, 7.622], [20.679, 7.818], [20.644, 8.011], [20.599, 8.2], [20.543, 8.386], [20.478, 8.569], [20.403, 8.747], [20.319, 8.921], [20.226, 9.091], [20.122, 9.256], [20.01, 9.416], [19.888, 9.571], [19.756, 9.721], [19.615, 9.864], [19.464, 10.002], [19.302, 10.132], [19.13, 10.255], [18.947, 10.37], [18.752, 10.477], [18.545, 10.574], [18.324, 10.661], [18.088, 10.736], [17.835, 10.796], [17.561, 10.841], [17.262, 10.865], [16.929, 10.863], [16.546, 10.821], [16.351, 10.898], [16.255, 11.04], [16.464, 11.392], [16.615, 11.712], [16.723, 12.008], [16.801, 12.287], [16.854, 12.553], [16.886, 12.807], [16.901, 13.051], [16.9, 13.287], [16.885, 13.515], [16.857, 13.735], [16.817, 13.948], [16.766, 14.154], [16.705, 14.353], [16.634, 14.546], [16.553, 14.732], [16.464, 14.912], [16.366, 15.084], [16.26, 15.251], [16.146, 15.41], [16.024, 15.563], [15.895, 15.709], [15.759, 15.848], [15.615, 15.98], [15.465, 16.104], [15.308, 16.221], [15.144, 16.33], [14.973, 16.43], [14.796, 16.523], [14.612, 16.606], [14.422, 16.681], [14.225, 16.746], [14.021, 16.8], [13.811, 16.844], [13.593, 16.876], [13.368, 16.896], [13.135, 16.902], [12.894, 16.893], [12.643, 16.868], [12.382, 16.822], [12.108, 16.754], [11.819, 16.657], [11.508, 16.523], [11.167, 16.333], [10.948, 16.317], [10.945, 16.624], [10.965, 16.975], [10.953, 17.284], [10.917, 17.564], [10.863, 17.821], [10.794, 18.059], [10.711, 18.281], [10.618, 18.489], [10.514, 18.684], [10.402, 18.867], [10.281, 19.038], [10.153, 19.198], [10.017, 19.348], [9.875, 19.487], [9.727, 19.616], [9.573, 19.736], [9.414, 19.846], [9.249, 19.946], [9.08, 20.036], [8.906, 20.117], [8.728, 20.187], [8.545, 20.248], [8.359, 20.298], [8.169, 20.338], [7.975, 20.367], [7.778, 20.385], [7.578, 20.392], [7.375, 20.387], [7.168, 20.369], [6.959, 20.337], [6.746, 20.292], [6.531, 20.231], [6.313, 20.153], [6.091, 20.056], [5.865, 19.937], [5.636, 19.792], [5.401, 19.614], [5.159, 19.394], [4.906, 19.111], [4.72, 19.075], [4.554, 19.115], [4.067, 17.072], [4.169, 16.845], [4.214, 16.416], [4.284, 16.103], [4.364, 15.847], [4.451, 15.629], [4.542, 15.437], [4.636, 15.266], [4.733, 15.111], [4.832, 14.969], [4.934, 14.839], [5.037, 14.719], [5.247, 14.505], [5.464, 14.319], [5.687, 14.158], [5.801, 14.086], [5.916, 14.019], [6.153, 13.899], [6.398, 13.798], [6.525, 13.755], [6.785, 13.683], [6.919, 13.654], [7.199, 13.612], [7.344, 13.599], [7.65, 13.593], [7.811, 13.601], [7.979, 13.617], [8.154, 13.643], [8.34, 13.681], [8.536, 13.734], [8.748, 13.804], [8.979, 13.9], [9.239, 14.032], [9.547, 14.229], [9.467, 13.848], [9.421, 13.526], [9.404, 13.253], [9.405, 13.013], [9.419, 12.797], [9.443, 12.598], [9.476, 12.414], [9.514, 12.243], [9.559, 12.081], [9.661, 11.783], [9.78, 11.513], [9.912, 11.265], [10.057, 11.035], [10.214, 10.823], [10.382, 10.624], [10.563, 10.439], [10.757, 10.267], [10.965, 10.106], [11.188, 9.958], [11.43, 9.821], [11.693, 9.698], [11.833, 9.642], [12.137, 9.542], [12.302, 9.5], [12.478, 9.463], [12.667, 9.434], [12.871, 9.413], [13.095, 9.403], [13.345, 9.407], [13.632, 9.433], [14.349, 9.564], [14.096, 9.219], [13.934, 8.94], [13.817, 8.697], [13.73, 8.476], [13.664, 8.272], [13.614, 8.08], [13.577, 7.899], [13.551, 7.727], [13.524, 7.402], [13.521, 7.249], [13.535, 6.955], [13.55, 6.814], [13.595, 6.543], [13.625, 6.412], [13.697, 6.157], [13.787, 5.91], [13.894, 5.672], [14.02, 5.44], [14.09, 5.327], [14.245, 5.104], [14.33, 4.994], [14.521, 4.778], [14.627, 4.672], [14.863, 4.464], [14.996, 4.362], [15.141, 4.261], [15.3, 4.163], [15.475, 4.066], [15.672, 3.972], [15.897, 3.882], [16.162, 3.798], [16.272, 3.675], [15.962, 3.459], [15.725, 3.264], [15.531, 3.083], [15.368, 2.912], [15.228, 2.748], [15.105, 2.59], [14.901, 2.289], [14.738, 2.002], [14.607, 1.725], [14.501, 1.457], [14.418, 1.196], [14.353, 0.939], [14.286, 0.56], [14.261, 0.311], [14.25, -0.062], [14.272, -0.435], [14.304, -0.686], [14.353, -0.939], [14.418, -1.196], [14.501, -1.457], [14.551, -1.59], [14.669, -1.862], [14.738, -2.002], [14.901, -2.289], [14.997, -2.438], [15.105, -2.59], [15.228, -2.748], [15.368, -2.912], [15.531, -3.083], [15.725, -3.264], [15.962, -3.459], [16.272, -3.674], [16.162, -3.798], [15.897, -3.882], [15.672, -3.972], [15.475, -4.066], [15.3, -4.163], [15.141, -4.261], [14.996, -4.362], [14.863, -4.464], [14.627, -4.672], [14.521, -4.778], [14.33, -4.994], [14.245, -5.103], [14.09, -5.327], [14.02, -5.44], [13.894, -5.672], [13.787, -5.91], [13.697, -6.156], [13.625, -6.411], [13.595, -6.543], [13.55, -6.814], [13.535, -6.955], [13.521, -7.248], [13.524, -7.402], [13.551, -7.727], [13.577, -7.899], [13.614, -8.08], [13.664, -8.272], [13.73, -8.476], [13.817, -8.697], [13.934, -8.94], [14.096, -9.219], [14.349, -9.563], [13.632, -9.433], [13.345, -9.407], [13.095, -9.403], [12.871, -9.413], [12.667, -9.434], [12.478, -9.463], [12.302, -9.5], [12.137, -9.542], [11.833, -9.642], [11.693, -9.698], [11.43, -9.821], [11.188, -9.957], [10.965, -10.106], [10.757, -10.267], [10.563, -10.439], [10.382, -10.624], [10.214, -10.823], [10.057, -11.035], [9.912, -11.264], [9.78, -11.512], [9.661, -11.783], [9.559, -12.081], [9.514, -12.243], [9.476, -12.414], [9.443, -12.598], [9.419, -12.797], [9.405, -13.013], [9.404, -13.253], [9.421, -13.526], [9.467, -13.848], [9.547, -14.229], [9.239, -14.032], [8.979, -13.9], [8.748, -13.804], [8.536, -13.734], [8.34, -13.681], [8.154, -13.643], [7.979, -13.617], [7.65, -13.593], [7.344, -13.599], [7.057, -13.63], [6.785, -13.683], [6.653, -13.717], [6.398, -13.798], [6.153, -13.899], [5.916, -14.019], [5.801, -14.086], [5.687, -14.158], [5.464, -14.319], [5.247, -14.505], [5.037, -14.719], [4.832, -14.969], [4.733, -15.111], [4.636, -15.266], [4.542, -15.437], [4.451, -15.629], [4.364, -15.847], [4.284, -16.103], [4.214, -16.416], [4.169, -16.845], [4.067, -17.072]] },
    { id: "body-west", name: "The Mirror", level: "body", y: 40.4, h: 4.9, p: [[-4.554, -19.115], [-4.72, -19.075], [-4.906, -19.11], [-5.159, -19.394], [-5.401, -19.614], [-5.636, -19.791], [-5.865, -19.936], [-6.091, -20.055], [-6.312, -20.153], [-6.531, -20.231], [-6.746, -20.292], [-6.959, -20.337], [-7.168, -20.369], [-7.375, -20.387], [-7.578, -20.392], [-7.778, -20.385], [-7.975, -20.367], [-8.169, -20.338], [-8.359, -20.298], [-8.545, -20.248], [-8.728, -20.187], [-8.906, -20.116], [-9.08, -20.036], [-9.249, -19.946], [-9.413, -19.846], [-9.573, -19.736], [-9.727, -19.616], [-9.875, -19.487], [-10.017, -19.347], [-10.153, -19.198], [-10.281, -19.038], [-10.402, -18.866], [-10.514, -18.684], [-10.618, -18.489], [-10.711, -18.281], [-10.793, -18.059], [-10.863, -17.821], [-10.917, -17.563], [-10.953, -17.284], [-10.965, -16.974], [-10.945, -16.624], [-10.948, -16.317], [-11.166, -16.333], [-11.508, -16.523], [-11.819, -16.657], [-12.108, -16.754], [-12.382, -16.822], [-12.643, -16.867], [-12.894, -16.893], [-13.135, -16.902], [-13.368, -16.896], [-13.593, -16.876], [-13.811, -16.844], [-14.021, -16.8], [-14.225, -16.745], [-14.422, -16.681], [-14.612, -16.606], [-14.796, -16.523], [-14.973, -16.43], [-15.144, -16.33], [-15.308, -16.221], [-15.465, -16.104], [-15.615, -15.98], [-15.759, -15.848], [-15.895, -15.709], [-16.024, -15.563], [-16.146, -15.41], [-16.26, -15.251], [-16.366, -15.084], [-16.464, -14.911], [-16.553, -14.732], [-16.634, -14.546], [-16.705, -14.353], [-16.766, -14.154], [-16.817, -13.948], [-16.857, -13.735], [-16.885, -13.515], [-16.9, -13.287], [-16.901, -13.051], [-16.886, -12.807], [-16.854, -12.553], [-16.801, -12.287], [-16.723, -12.008], [-16.615, -11.712], [-16.464, -11.392], [-16.255, -11.04], [-16.351, -10.898], [-16.546, -10.821], [-16.929, -10.862], [-17.262, -10.865], [-17.561, -10.841], [-17.834, -10.796], [-18.088, -10.735], [-18.324, -10.661], [-18.545, -10.574], [-18.752, -10.477], [-18.947, -10.37], [-19.13, -10.255], [-19.302, -10.132], [-19.464, -10.001], [-19.615, -9.864], [-19.756, -9.721], [-19.888, -9.571], [-20.01, -9.416], [-20.122, -9.256], [-20.226, -9.091], [-20.319, -8.921], [-20.403, -8.747], [-20.478, -8.568], [-20.543, -8.386], [-20.598, -8.2], [-20.644, -8.011], [-20.679, -7.818], [-20.704, -7.622], [-20.718, -7.423], [-20.721, -7.221], [-20.713, -7.016], [-20.692, -6.809], [-20.659, -6.599], [-20.612, -6.387], [-20.551, -6.172], [-20.474, -5.955], [-20.379, -5.736], [-20.265, -5.514], [-20.129, -5.289], [-19.965, -5.06], [-19.768, -4.827], [-19.526, -4.588], [-19.215, -4.339], [-19.939, -4.139], [-20.258, -4.021], [-20.542, -3.892], [-20.799, -3.753], [-21.032, -3.607], [-21.245, -3.453], [-21.442, -3.294], [-21.622, -3.129], [-21.788, -2.959], [-21.941, -2.786], [-22.081, -2.608], [-22.21, -2.428], [-22.327, -2.244], [-22.433, -2.057], [-22.528, -1.868], [-22.614, -1.677], [-22.689, -1.484], [-22.754, -1.29], [-22.81, -1.093], [-22.857, -0.896], [-22.894, -0.698], [-22.921, -0.499], [-22.94, -0.3], [-22.949, -0.1], [-22.949, 0.1], [-22.94, 0.3], [-22.921, 0.499], [-22.894, 0.698], [-22.857, 0.896], [-22.81, 1.094], [-22.754, 1.29], [-22.689, 1.484], [-22.614, 1.677], [-22.528, 1.868], [-22.433, 2.057], [-22.327, 2.244], [-22.21, 2.428], [-22.081, 2.608], [-21.941, 2.786], [-21.788, 2.959], [-21.622, 3.129], [-21.442, 3.294], [-21.245, 3.453], [-21.032, 3.607], [-20.799, 3.754], [-20.542, 3.892], [-20.258, 4.021], [-19.939, 4.139], [-19.215, 4.339], [-19.526, 4.588], [-19.768, 4.827], [-19.965, 5.06], [-20.129, 5.289], [-20.265, 5.514], [-20.379, 5.736], [-20.474, 5.955], [-20.551, 6.172], [-20.612, 6.387], [-20.659, 6.599], [-20.692, 6.809], [-20.713, 7.016], [-20.721, 7.221], [-20.718, 7.423], [-20.704, 7.622], [-20.679, 7.818], [-20.644, 8.011], [-20.598, 8.2], [-20.543, 8.386], [-20.478, 8.569], [-20.403, 8.747], [-20.319, 8.921], [-20.226, 9.091], [-20.122, 9.256], [-20.01, 9.416], [-19.888, 9.571], [-19.756, 9.721], [-19.615, 9.864], [-19.464, 10.002], [-19.302, 10.132], [-19.13, 10.255], [-18.947, 10.37], [-18.752, 10.477], [-18.545, 10.574], [-18.324, 10.661], [-18.088, 10.736], [-17.834, 10.796], [-17.561, 10.841], [-17.262, 10.865], [-16.929, 10.863], [-16.546, 10.821], [-16.351, 10.898], [-16.255, 11.04], [-16.464, 11.392], [-16.615, 11.712], [-16.723, 12.008], [-16.801, 12.287], [-16.854, 12.553], [-16.886, 12.807], [-16.901, 13.051], [-16.9, 13.287], [-16.885, 13.515], [-16.857, 13.735], [-16.817, 13.948], [-16.766, 14.154], [-16.705, 14.353], [-16.634, 14.546], [-16.553, 14.732], [-16.464, 14.912], [-16.366, 15.084], [-16.26, 15.251], [-16.146, 15.41], [-16.024, 15.563], [-15.895, 15.709], [-15.759, 15.848], [-15.615, 15.98], [-15.465, 16.104], [-15.308, 16.221], [-15.144, 16.33], [-14.973, 16.43], [-14.796, 16.523], [-14.612, 16.606], [-14.422, 16.681], [-14.225, 16.746], [-14.021, 16.8], [-13.811, 16.844], [-13.593, 16.876], [-13.368, 16.896], [-13.135, 16.902], [-12.894, 16.893], [-12.643, 16.868], [-12.382, 16.822], [-12.108, 16.754], [-11.819, 16.657], [-11.508, 16.523], [-11.166, 16.333], [-10.948, 16.317], [-10.945, 16.624], [-10.965, 16.975], [-10.953, 17.284], [-10.917, 17.564], [-10.863, 17.821], [-10.793, 18.059], [-10.711, 18.281], [-10.618, 18.489], [-10.514, 18.684], [-10.402, 18.867], [-10.281, 19.038], [-10.153, 19.198], [-10.017, 19.348], [-9.875, 19.487], [-9.727, 19.616], [-9.573, 19.736], [-9.413, 19.846], [-9.249, 19.946], [-9.08, 20.036], [-8.906, 20.117], [-8.728, 20.187], [-8.545, 20.248], [-8.359, 20.298], [-8.169, 20.338], [-7.975, 20.367], [-7.778, 20.385], [-7.578, 20.392], [-7.375, 20.387], [-7.168, 20.369], [-6.959, 20.337], [-6.746, 20.292], [-6.531, 20.231], [-6.312, 20.153], [-6.091, 20.056], [-5.865, 19.937], [-5.636, 19.792], [-5.401, 19.614], [-5.159, 19.394], [-4.906, 19.111], [-4.72, 19.075], [-4.554, 19.115], [-4.067, 17.072], [-4.168, 16.845], [-4.214, 16.416], [-4.284, 16.103], [-4.364, 15.847], [-4.45, 15.629], [-4.542, 15.437], [-4.636, 15.266], [-4.733, 15.111], [-4.832, 14.969], [-4.934, 14.839], [-5.036, 14.719], [-5.247, 14.505], [-5.464, 14.319], [-5.687, 14.158], [-5.801, 14.086], [-5.916, 14.019], [-6.153, 13.899], [-6.398, 13.798], [-6.524, 13.755], [-6.785, 13.683], [-6.919, 13.654], [-7.198, 13.612], [-7.344, 13.599], [-7.649, 13.593], [-7.811, 13.601], [-7.978, 13.617], [-8.154, 13.643], [-8.34, 13.681], [-8.536, 13.734], [-8.748, 13.804], [-8.979, 13.9], [-9.239, 14.032], [-9.547, 14.229], [-9.467, 13.848], [-9.421, 13.526], [-9.403, 13.253], [-9.405, 13.013], [-9.419, 12.797], [-9.443, 12.598], [-9.475, 12.414], [-9.514, 12.243], [-9.558, 12.081], [-9.661, 11.783], [-9.78, 11.513], [-9.912, 11.265], [-10.057, 11.035], [-10.213, 10.823], [-10.382, 10.624], [-10.563, 10.439], [-10.757, 10.267], [-10.965, 10.106], [-11.188, 9.958], [-11.43, 9.821], [-11.693, 9.698], [-11.833, 9.642], [-12.137, 9.542], [-12.302, 9.5], [-12.478, 9.463], [-12.666, 9.434], [-12.871, 9.413], [-13.095, 9.403], [-13.345, 9.407], [-13.632, 9.433], [-14.348, 9.564], [-14.096, 9.219], [-13.934, 8.94], [-13.817, 8.697], [-13.73, 8.476], [-13.664, 8.272], [-13.614, 8.08], [-13.577, 7.899], [-13.551, 7.727], [-13.524, 7.402], [-13.521, 7.249], [-13.535, 6.955], [-13.55, 6.814], [-13.595, 6.543], [-13.625, 6.412], [-13.697, 6.157], [-13.787, 5.91], [-13.894, 5.672], [-14.02, 5.44], [-14.089, 5.327], [-14.244, 5.104], [-14.33, 4.994], [-14.521, 4.778], [-14.627, 4.672], [-14.863, 4.464], [-14.996, 4.362], [-15.141, 4.261], [-15.3, 4.163], [-15.475, 4.066], [-15.672, 3.972], [-15.897, 3.882], [-16.162, 3.798], [-16.272, 3.675], [-15.962, 3.459], [-15.725, 3.264], [-15.531, 3.083], [-15.368, 2.912], [-15.228, 2.748], [-15.105, 2.59], [-14.901, 2.289], [-14.738, 2.002], [-14.607, 1.725], [-14.501, 1.457], [-14.417, 1.196], [-14.352, 0.939], [-14.286, 0.56], [-14.261, 0.311], [-14.25, -0.062], [-14.272, -0.435], [-14.304, -0.686], [-14.352, -0.939], [-14.417, -1.196], [-14.501, -1.457], [-14.551, -1.59], [-14.669, -1.862], [-14.738, -2.002], [-14.901, -2.289], [-14.997, -2.438], [-15.105, -2.59], [-15.228, -2.748], [-15.368, -2.912], [-15.531, -3.083], [-15.725, -3.264], [-15.962, -3.459], [-16.272, -3.674], [-16.162, -3.798], [-15.897, -3.882], [-15.672, -3.972], [-15.475, -4.066], [-15.3, -4.163], [-15.141, -4.261], [-14.996, -4.362], [-14.863, -4.464], [-14.627, -4.672], [-14.521, -4.778], [-14.33, -4.994], [-14.244, -5.103], [-14.089, -5.327], [-14.02, -5.44], [-13.894, -5.672], [-13.787, -5.91], [-13.697, -6.156], [-13.625, -6.411], [-13.595, -6.543], [-13.55, -6.814], [-13.535, -6.955], [-13.521, -7.248], [-13.524, -7.402], [-13.551, -7.727], [-13.577, -7.899], [-13.614, -8.08], [-13.664, -8.272], [-13.73, -8.476], [-13.817, -8.697], [-13.934, -8.94], [-14.096, -9.219], [-14.348, -9.563], [-13.632, -9.433], [-13.345, -9.407], [-13.095, -9.403], [-12.871, -9.413], [-12.666, -9.434], [-12.478, -9.463], [-12.302, -9.5], [-12.137, -9.542], [-11.833, -9.642], [-11.693, -9.698], [-11.43, -9.821], [-11.188, -9.957], [-10.965, -10.106], [-10.757, -10.267], [-10.563, -10.439], [-10.382, -10.624], [-10.213, -10.823], [-10.057, -11.035], [-9.912, -11.264], [-9.78, -11.512], [-9.661, -11.783], [-9.558, -12.081], [-9.514, -12.243], [-9.475, -12.414], [-9.443, -12.598], [-9.419, -12.797], [-9.405, -13.013], [-9.403, -13.253], [-9.421, -13.526], [-9.467, -13.848], [-9.547, -14.229], [-9.239, -14.032], [-8.979, -13.9], [-8.748, -13.804], [-8.536, -13.734], [-8.34, -13.681], [-8.154, -13.643], [-7.978, -13.617], [-7.649, -13.593], [-7.344, -13.599], [-7.057, -13.63], [-6.785, -13.683], [-6.653, -13.717], [-6.398, -13.798], [-6.153, -13.899], [-5.916, -14.019], [-5.801, -14.086], [-5.687, -14.158], [-5.464, -14.319], [-5.247, -14.505], [-5.036, -14.719], [-4.832, -14.969], [-4.733, -15.111], [-4.636, -15.266], [-4.542, -15.437], [-4.45, -15.629], [-4.364, -15.847], [-4.284, -16.103], [-4.214, -16.416], [-4.168, -16.845], [-4.067, -17.072]] },
    { id: "sky-hall-north", name: "The Heavens", level: "sky", y: 46.4, h: 8.6, p: [[-4.484, -23.068], [-3.496, -23.238], [-2.502, -23.366], [-1.503, -23.452], [-0.501, -23.495], [0.501, -23.495], [1.503, -23.452], [2.502, -23.366], [3.496, -23.238], [4.484, -23.068], [2.156, -11.092], [1.681, -11.174], [1.203, -11.236], [0.723, -11.277], [0.241, -11.297], [-0.241, -11.297], [-0.723, -11.277], [-1.203, -11.236], [-1.681, -11.174], [-2.156, -11.092]] },
    { id: "sky-hall-south", name: "The Heavens", level: "sky", y: 46.4, h: 8.6, p: [[4.484, 23.068], [3.496, 23.239], [2.502, 23.367], [1.503, 23.452], [0.501, 23.495], [-0.501, 23.495], [-1.503, 23.452], [-2.502, 23.367], [-3.496, 23.239], [-4.484, 23.068], [-2.156, 11.092], [-1.681, 11.174], [-1.203, 11.236], [-0.723, 11.277], [-0.241, 11.297], [0.241, 11.297], [0.723, 11.277], [1.203, 11.236], [1.681, 11.174], [2.156, 11.092]] },
    { id: "sky-east", name: "The Heavens", level: "sky", y: 46.4, h: 8.6, p: [[4.301, -18.055], [4.931, -17.913], [5.244, -17.835], [5.867, -17.664], [6.177, -17.571], [6.486, -17.473], [7.099, -17.264], [7.707, -17.035], [8.308, -16.787], [8.607, -16.655], [9.198, -16.379], [9.49, -16.233], [10.07, -15.928], [10.641, -15.604], [11.203, -15.262], [11.481, -15.084], [11.756, -14.901], [12.298, -14.522], [12.566, -14.326], [13.092, -13.92], [13.606, -13.496], [13.859, -13.277], [14.356, -12.827], [14.839, -12.36], [15.075, -12.12], [15.538, -11.627], [15.986, -11.118], [16.204, -10.857], [16.629, -10.324], [17.039, -9.775], [17.237, -9.495], [17.621, -8.924], [17.987, -8.338], [18.335, -7.738], [18.503, -7.433], [18.822, -6.812], [19.123, -6.179], [19.403, -5.533], [19.535, -5.206], [19.784, -4.543], [19.9, -4.207], [20.116, -3.528], [20.216, -3.185], [20.398, -2.491], [20.557, -1.789], [20.693, -1.079], [20.752, -0.721], [20.851, 0], [20.891, 0.363], [20.953, 1.092], [20.989, 1.827], [20.998, 2.195], [20.996, 2.935], [20.967, 3.677], [20.943, 4.049], [20.874, 4.793], [20.779, 5.538], [20.657, 6.281], [20.507, 7.022], [20.422, 7.391], [20.232, 8.127], [20.014, 8.859], [19.769, 9.584], [19.497, 10.303], [19.35, 10.66], [19.037, 11.366], [18.697, 12.062], [18.33, 12.748], [18.136, 13.087], [17.73, 13.754], [17.298, 14.408], [16.84, 15.047], [16.357, 15.67], [16.106, 15.975], [15.587, 16.573], [15.044, 17.152], [14.478, 17.711], [14.187, 17.983], [13.588, 18.511], [12.968, 19.017], [12.328, 19.5], [11.669, 19.96], [10.991, 20.394], [10.296, 20.803], [9.942, 20.997], [9.223, 21.366], [8.489, 21.708], [7.741, 22.021], [6.981, 22.306], [6.21, 22.561], [5.429, 22.786], [2.619, 10.992], [3.188, 10.841], [3.562, 10.724], [3.932, 10.594], [4.298, 10.451], [4.836, 10.213], [5.188, 10.039], [5.533, 9.853], [6.038, 9.551], [6.528, 9.224], [6.844, 8.992], [7.152, 8.749], [7.598, 8.365], [7.884, 8.096], [8.294, 7.674], [8.683, 7.232], [8.928, 6.926], [9.164, 6.612], [9.495, 6.126], [9.702, 5.793], [9.991, 5.28], [10.252, 4.752], [10.411, 4.394], [10.557, 4.029], [10.753, 3.474], [10.867, 3.099], [11.013, 2.529], [11.13, 1.952], [11.191, 1.565], [11.239, 1.175], [11.285, 0.588], [11.298, 0.196], [11.293, -0.392], [11.273, -0.784], [11.217, -1.37], [11.13, -1.952], [11.056, -2.337], [10.968, -2.72], [10.867, -3.099], [10.691, -3.66], [10.557, -4.029], [10.411, -4.394], [10.252, -4.752], [10.081, -5.105], [9.801, -5.623], [9.6, -5.96], [9.277, -6.452], [8.928, -6.926], [8.683, -7.232], [8.294, -7.674], [8.023, -7.958], [7.598, -8.365], [7.303, -8.623], [6.999, -8.872], [6.687, -9.109], [6.366, -9.336], [5.872, -9.655], [5.533, -9.853], [5.012, -10.127], [4.658, -10.295], [4.298, -10.451], [3.932, -10.594], [3.562, -10.724], [3.188, -10.841], [2.619, -10.992]] },
    { id: "sky-west", name: "The Hours", level: "sky", y: 46.4, h: 8.6, p: [[-4.301, -18.055], [-4.931, -17.913], [-5.244, -17.835], [-5.867, -17.664], [-6.177, -17.571], [-6.486, -17.473], [-7.099, -17.264], [-7.707, -17.035], [-8.308, -16.787], [-8.606, -16.655], [-9.198, -16.379], [-9.49, -16.233], [-10.07, -15.928], [-10.641, -15.604], [-11.203, -15.262], [-11.481, -15.084], [-11.756, -14.901], [-12.298, -14.522], [-12.565, -14.326], [-13.092, -13.92], [-13.606, -13.496], [-13.859, -13.277], [-14.355, -12.827], [-14.839, -12.36], [-15.075, -12.12], [-15.538, -11.627], [-15.986, -11.118], [-16.204, -10.857], [-16.629, -10.324], [-17.038, -9.775], [-17.237, -9.495], [-17.621, -8.924], [-17.987, -8.338], [-18.335, -7.738], [-18.502, -7.433], [-18.822, -6.812], [-19.123, -6.179], [-19.403, -5.533], [-19.535, -5.206], [-19.784, -4.543], [-19.9, -4.207], [-20.116, -3.528], [-20.216, -3.185], [-20.398, -2.491], [-20.557, -1.789], [-20.693, -1.079], [-20.751, -0.721], [-20.851, 0], [-20.891, 0.363], [-20.953, 1.092], [-20.989, 1.827], [-20.998, 2.195], [-20.995, 2.935], [-20.967, 3.677], [-20.943, 4.049], [-20.874, 4.793], [-20.779, 5.538], [-20.657, 6.281], [-20.507, 7.022], [-20.422, 7.391], [-20.232, 8.127], [-20.014, 8.859], [-19.769, 9.584], [-19.496, 10.303], [-19.35, 10.66], [-19.037, 11.366], [-18.697, 12.062], [-18.33, 12.748], [-18.136, 13.087], [-17.73, 13.754], [-17.297, 14.408], [-16.84, 15.047], [-16.357, 15.67], [-16.106, 15.975], [-15.587, 16.573], [-15.044, 17.152], [-14.478, 17.711], [-14.187, 17.983], [-13.588, 18.511], [-12.968, 19.017], [-12.328, 19.5], [-11.669, 19.96], [-10.991, 20.394], [-10.296, 20.803], [-9.942, 20.997], [-9.223, 21.366], [-8.489, 21.708], [-7.741, 22.021], [-6.981, 22.306], [-6.21, 22.561], [-5.428, 22.786], [-2.619, 10.992], [-3.187, 10.841], [-3.562, 10.724], [-3.932, 10.594], [-4.298, 10.451], [-4.836, 10.213], [-5.187, 10.039], [-5.533, 9.853], [-6.038, 9.551], [-6.527, 9.224], [-6.844, 8.992], [-7.152, 8.749], [-7.598, 8.365], [-7.883, 8.096], [-8.294, 7.674], [-8.683, 7.232], [-8.928, 6.926], [-9.163, 6.612], [-9.495, 6.126], [-9.702, 5.793], [-9.991, 5.28], [-10.252, 4.752], [-10.411, 4.394], [-10.557, 4.029], [-10.753, 3.474], [-10.867, 3.099], [-11.013, 2.529], [-11.13, 1.952], [-11.191, 1.565], [-11.239, 1.175], [-11.285, 0.588], [-11.298, 0.196], [-11.293, -0.392], [-11.273, -0.784], [-11.217, -1.37], [-11.13, -1.952], [-11.056, -2.337], [-10.968, -2.72], [-10.867, -3.099], [-10.691, -3.66], [-10.557, -4.029], [-10.411, -4.394], [-10.252, -4.752], [-10.081, -5.105], [-9.801, -5.623], [-9.6, -5.96], [-9.277, -6.452], [-8.928, -6.926], [-8.683, -7.232], [-8.294, -7.674], [-8.023, -7.958], [-7.598, -8.365], [-7.303, -8.623], [-6.999, -8.872], [-6.687, -9.109], [-6.366, -9.336], [-5.872, -9.655], [-5.533, -9.853], [-5.012, -10.127], [-4.658, -10.295], [-4.298, -10.451], [-3.932, -10.594], [-3.562, -10.724], [-3.187, -10.841], [-2.619, -10.992]] },
    { id: "lamp-hall-north", name: "The Lamps", level: "lamp", y: 56, h: 7.6, p: [[-4.312, -22.185], [-3.362, -22.348], [-2.406, -22.472], [-1.445, -22.554], [-0.482, -22.595], [0.482, -22.595], [1.445, -22.554], [2.406, -22.472], [3.362, -22.348], [4.312, -22.185], [2.156, -11.092], [1.681, -11.174], [1.203, -11.236], [0.723, -11.277], [0.241, -11.297], [-0.241, -11.297], [-0.723, -11.277], [-1.203, -11.236], [-1.681, -11.174], [-2.156, -11.092]] },
    { id: "lamp-hall-south", name: "The Lamps", level: "lamp", y: 56, h: 7.6, p: [[4.312, 22.185], [3.362, 22.349], [2.406, 22.472], [1.445, 22.554], [0.482, 22.595], [-0.482, 22.595], [-1.445, 22.554], [-2.406, 22.472], [-3.362, 22.349], [-4.312, 22.185], [-2.156, 11.092], [-1.681, 11.174], [-1.203, 11.236], [-0.723, 11.277], [-0.241, 11.297], [0.241, 11.297], [0.723, 11.277], [1.203, 11.236], [1.681, 11.174], [2.156, 11.092]] },
    { id: "lamp-east", name: "The Lamps", level: "lamp", y: 56, h: 7.6, p: [[5.006, -21.012], [5.735, -20.825], [6.097, -20.722], [6.636, -20.555], [6.993, -20.437], [7.524, -20.247], [7.876, -20.113], [8.399, -19.9], [9.087, -19.596], [9.427, -19.434], [9.931, -19.182], [10.429, -18.916], [10.757, -18.731], [11.243, -18.444], [11.562, -18.245], [12.035, -17.937], [12.345, -17.724], [12.804, -17.396], [13.105, -17.17], [13.695, -16.703], [14.127, -16.34], [14.41, -16.091], [14.961, -15.579], [15.363, -15.183], [15.625, -14.913], [15.883, -14.639], [16.26, -14.219], [16.626, -13.789], [16.863, -13.498], [17.096, -13.202], [17.435, -12.751], [17.762, -12.291], [17.974, -11.98], [18.28, -11.506], [18.478, -11.186], [18.67, -10.862], [18.948, -10.371], [19.212, -9.872], [19.381, -9.536], [19.544, -9.197], [19.778, -8.683], [20.068, -7.989], [20.27, -7.462], [20.397, -7.108], [20.632, -6.393], [20.792, -5.852], [20.891, -5.489], [20.983, -5.124], [21.11, -4.574], [21.187, -4.206], [21.289, -3.651], [21.35, -3.279], [21.428, -2.721], [21.472, -2.347], [21.526, -1.785], [21.565, -1.222], [21.583, -0.846], [21.6, -0.094], [21.598, 0.282], [21.583, 0.846], [21.565, 1.222], [21.526, 1.785], [21.451, 2.534], [21.404, 2.907], [21.32, 3.465], [21.222, 4.021], [21.149, 4.39], [21.07, 4.758], [20.938, 5.307], [20.842, 5.671], [20.687, 6.213], [20.518, 6.752], [20.397, 7.108], [20.27, 7.462], [20.068, 7.989], [19.778, 8.683], [19.544, 9.197], [19.381, 9.536], [19.212, 9.872], [18.948, 10.371], [18.575, 11.025], [18.28, 11.506], [18.077, 11.823], [17.762, 12.291], [17.545, 12.598], [17.323, 12.902], [16.98, 13.35], [16.626, 13.789], [16.383, 14.077], [15.883, 14.639], [15.495, 15.049], [15.23, 15.317], [14.961, 15.58], [14.549, 15.965], [14.127, 16.34], [13.84, 16.583], [13.402, 16.939], [13.105, 17.17], [12.804, 17.396], [12.345, 17.724], [11.721, 18.144], [11.081, 18.541], [10.757, 18.731], [10.264, 19.006], [9.931, 19.182], [9.427, 19.435], [8.916, 19.674], [8.572, 19.826], [8.225, 19.973], [7.7, 20.181], [7.348, 20.312], [6.815, 20.497], [6.457, 20.613], [5.916, 20.774], [5.371, 20.922], [5.006, 21.012], [2.897, 12.16], [3.319, 12.051], [3.095, 10.868], [3.565, 10.723], [3.936, 10.592], [4.303, 10.449], [4.754, 10.252], [5.357, 11.294], [5.747, 11.1], [6.13, 10.894], [5.627, 9.799], [6.049, 9.545], [6.377, 9.328], [6.699, 9.101], [7.088, 8.8], [7.926, 9.666], [8.257, 9.384], [8.579, 9.091], [7.827, 8.15], [8.106, 7.873], [8.375, 7.586], [8.698, 7.214], [8.944, 6.907], [9.96, 7.554], [10.217, 7.202], [10.461, 6.842], [10.521, 6.75], [9.563, 6.019], [9.767, 5.683], [10.005, 5.252], [10.182, 4.9], [10.347, 4.543], [11.489, 4.925], [11.653, 4.522], [11.839, 4.01], [10.734, 3.532], [10.85, 3.156], [10.954, 2.776], [11.044, 2.393], [11.137, 1.91], [12.338, 2.005], [12.401, 1.574], [12.457, 1.033], [11.269, 0.836], [11.291, 0.443], [11.3, 0.049], [11.295, -0.344], [11.269, -0.836], [12.457, -1.033], [12.414, -1.466], [12.355, -1.898], [12.338, -2.005], [11.137, -1.91], [11.044, -2.393], [10.954, -2.776], [10.85, -3.156], [10.734, -3.532], [11.839, -4.01], [11.653, -4.522], [11.489, -4.925], [10.347, -4.543], [10.182, -4.9], [10.005, -5.252], [9.767, -5.683], [9.563, -6.019], [10.521, -6.75], [10.279, -7.113], [9.96, -7.553], [8.944, -6.906], [8.698, -7.214], [8.375, -7.586], [8.106, -7.873], [7.827, -8.15], [8.579, -9.091], [8.257, -9.384], [7.926, -9.666], [7.088, -8.8], [6.699, -9.101], [6.377, -9.328], [6.049, -9.545], [5.627, -9.799], [6.13, -10.893], [5.844, -11.05], [5.455, -11.247], [5.357, -11.294], [4.754, -10.251], [4.303, -10.449], [3.936, -10.592], [3.565, -10.723], [3.095, -10.868], [3.319, -12.051], [2.897, -12.16]] },
    { id: "lamp-west", name: "The Images", level: "lamp", y: 56, h: 7.6, p: [[-5.006, -21.012], [-5.735, -20.825], [-6.096, -20.722], [-6.636, -20.555], [-6.993, -20.437], [-7.524, -20.247], [-7.876, -20.113], [-8.399, -19.9], [-9.087, -19.596], [-9.427, -19.434], [-9.931, -19.182], [-10.429, -18.916], [-10.757, -18.731], [-11.242, -18.444], [-11.562, -18.245], [-12.035, -17.937], [-12.345, -17.724], [-12.804, -17.396], [-13.105, -17.17], [-13.695, -16.703], [-14.127, -16.34], [-14.409, -16.091], [-14.961, -15.579], [-15.363, -15.183], [-15.625, -14.913], [-15.883, -14.639], [-16.26, -14.219], [-16.626, -13.789], [-16.863, -13.498], [-17.096, -13.202], [-17.435, -12.751], [-17.762, -12.291], [-17.973, -11.98], [-18.28, -11.506], [-18.478, -11.186], [-18.67, -10.862], [-18.947, -10.371], [-19.212, -9.872], [-19.381, -9.536], [-19.544, -9.197], [-19.778, -8.683], [-20.068, -7.989], [-20.27, -7.462], [-20.397, -7.108], [-20.632, -6.393], [-20.792, -5.852], [-20.891, -5.489], [-20.983, -5.124], [-21.11, -4.574], [-21.187, -4.206], [-21.289, -3.651], [-21.35, -3.279], [-21.428, -2.721], [-21.472, -2.347], [-21.526, -1.785], [-21.565, -1.222], [-21.583, -0.846], [-21.6, -0.094], [-21.598, 0.282], [-21.583, 0.846], [-21.565, 1.222], [-21.526, 1.785], [-21.451, 2.534], [-21.403, 2.907], [-21.32, 3.465], [-21.222, 4.021], [-21.149, 4.39], [-21.069, 4.758], [-20.938, 5.307], [-20.842, 5.671], [-20.687, 6.213], [-20.518, 6.752], [-20.397, 7.108], [-20.27, 7.462], [-20.068, 7.989], [-19.778, 8.683], [-19.544, 9.197], [-19.381, 9.536], [-19.212, 9.872], [-18.947, 10.371], [-18.575, 11.025], [-18.28, 11.506], [-18.077, 11.823], [-17.762, 12.291], [-17.545, 12.598], [-17.323, 12.902], [-16.98, 13.35], [-16.626, 13.789], [-16.383, 14.077], [-15.883, 14.639], [-15.495, 15.049], [-15.23, 15.317], [-14.961, 15.58], [-14.549, 15.965], [-14.127, 16.34], [-13.84, 16.583], [-13.402, 16.939], [-13.105, 17.17], [-12.804, 17.396], [-12.345, 17.724], [-11.72, 18.144], [-11.081, 18.541], [-10.757, 18.731], [-10.264, 19.006], [-9.931, 19.182], [-9.427, 19.435], [-8.916, 19.674], [-8.572, 19.826], [-8.225, 19.973], [-7.7, 20.181], [-7.348, 20.312], [-6.814, 20.497], [-6.456, 20.613], [-5.916, 20.774], [-5.371, 20.922], [-5.006, 21.012], [-2.897, 12.16], [-3.319, 12.051], [-3.095, 10.868], [-3.565, 10.723], [-3.936, 10.592], [-4.303, 10.449], [-4.754, 10.252], [-5.357, 11.294], [-5.747, 11.1], [-6.13, 10.894], [-5.627, 9.799], [-6.049, 9.545], [-6.377, 9.328], [-6.698, 9.101], [-7.088, 8.8], [-7.926, 9.666], [-8.257, 9.384], [-8.579, 9.091], [-7.827, 8.15], [-8.106, 7.873], [-8.375, 7.586], [-8.698, 7.214], [-8.944, 6.907], [-9.96, 7.554], [-10.217, 7.202], [-10.461, 6.842], [-10.52, 6.75], [-9.563, 6.019], [-9.767, 5.683], [-10.005, 5.252], [-10.182, 4.9], [-10.347, 4.543], [-11.489, 4.925], [-11.653, 4.522], [-11.839, 4.01], [-10.734, 3.532], [-10.85, 3.156], [-10.954, 2.776], [-11.044, 2.393], [-11.137, 1.91], [-12.338, 2.005], [-12.4, 1.574], [-12.457, 1.033], [-11.269, 0.836], [-11.291, 0.443], [-11.3, 0.049], [-11.295, -0.344], [-11.269, -0.836], [-12.457, -1.033], [-12.414, -1.466], [-12.355, -1.898], [-12.338, -2.005], [-11.137, -1.91], [-11.044, -2.393], [-10.954, -2.776], [-10.85, -3.156], [-10.734, -3.532], [-11.839, -4.01], [-11.653, -4.522], [-11.489, -4.925], [-10.347, -4.543], [-10.182, -4.9], [-10.005, -5.252], [-9.767, -5.683], [-9.563, -6.019], [-10.52, -6.75], [-10.279, -7.113], [-9.96, -7.553], [-8.944, -6.906], [-8.698, -7.214], [-8.375, -7.586], [-8.106, -7.873], [-7.827, -8.15], [-8.579, -9.091], [-8.257, -9.384], [-7.926, -9.666], [-7.088, -8.8], [-6.698, -9.101], [-6.377, -9.328], [-6.049, -9.545], [-5.627, -9.799], [-6.13, -10.893], [-5.844, -11.05], [-5.455, -11.247], [-5.357, -11.294], [-4.754, -10.251], [-4.303, -10.449], [-3.936, -10.592], [-3.565, -10.723], [-3.095, -10.868], [-3.319, -12.051], [-2.897, -12.16]] },
    { id: "fire-hall-north", name: "The Fire", level: "fire", y: -9, h: 8, p: [[-4.179, -21.498], [-3.258, -21.656], [-2.331, -21.775], [-1.4, -21.855], [-0.467, -21.895], [0.467, -21.895], [1.401, -21.855], [2.331, -21.775], [3.258, -21.656], [4.179, -21.498], [2.08, -10.7], [1.622, -10.779], [1.16, -10.838], [0.697, -10.878], [0.233, -10.897], [-0.232, -10.897], [-0.697, -10.878], [-1.16, -10.838], [-1.622, -10.779], [-2.08, -10.7]] },
    { id: "fire-hall-south", name: "The Fire", level: "fire", y: -9, h: 8, p: [[4.179, 21.498], [3.258, 21.656], [2.331, 21.776], [1.401, 21.855], [0.467, 21.895], [-0.467, 21.895], [-1.4, 21.855], [-2.331, 21.776], [-3.258, 21.656], [-4.179, 21.498], [-2.08, 10.7], [-1.622, 10.779], [-1.16, 10.838], [-0.697, 10.878], [-0.232, 10.898], [0.233, 10.898], [0.697, 10.878], [1.16, 10.838], [1.622, 10.779], [2.08, 10.7]] },
    { id: "fire-east", name: "The Fire", level: "fire", y: -9, h: 8, p: [[5.075, -21.304], [5.989, -21.065], [6.892, -20.787], [7.782, -20.471], [8.657, -20.116], [9.516, -19.724], [10.358, -19.296], [11.18, -18.831], [11.981, -18.332], [12.761, -17.798], [13.516, -17.232], [14.246, -16.633], [14.95, -16.003], [15.626, -15.344], [16.273, -14.656], [16.89, -13.941], [17.475, -13.199], [18.028, -12.434], [18.547, -11.645], [19.032, -10.834], [19.482, -10.004], [19.895, -9.155], [20.271, -8.288], [20.61, -7.407], [20.91, -6.511], [21.171, -5.604], [21.393, -4.686], [21.575, -3.759], [21.717, -2.825], [21.819, -1.887], [21.88, -0.944], [21.9, 0], [21.88, 0.944], [21.819, 1.887], [21.717, 2.826], [21.575, 3.759], [21.393, 4.686], [21.171, 5.604], [20.91, 6.511], [20.61, 7.407], [20.271, 8.288], [19.895, 9.155], [19.482, 10.004], [19.032, 10.835], [18.547, 11.645], [18.028, 12.434], [17.475, 13.199], [16.89, 13.941], [16.273, 14.656], [15.626, 15.344], [14.95, 16.003], [14.246, 16.633], [13.516, 17.232], [12.761, 17.798], [11.981, 18.332], [11.18, 18.831], [10.358, 19.296], [9.516, 19.725], [8.657, 20.116], [7.782, 20.471], [6.892, 20.787], [5.989, 21.065], [5.075, 21.304], [2.526, 10.603], [2.981, 10.485], [3.43, 10.346], [3.873, 10.189], [4.309, 10.012], [4.736, 9.817], [5.155, 9.604], [5.564, 9.373], [5.963, 9.124], [6.351, 8.859], [6.727, 8.577], [7.091, 8.279], [7.441, 7.965], [7.777, 7.637], [8.1, 7.294], [8.406, 6.939], [8.698, 6.57], [8.973, 6.189], [9.231, 5.796], [9.473, 5.393], [9.696, 4.979], [9.902, 4.556], [10.089, 4.125], [10.258, 3.687], [10.407, 3.241], [10.537, 2.789], [10.648, 2.332], [10.738, 1.871], [10.809, 1.406], [10.86, 0.939], [10.89, 0.47], [10.9, 0], [10.89, -0.47], [10.86, -0.939], [10.809, -1.406], [10.738, -1.871], [10.648, -2.332], [10.537, -2.789], [10.407, -3.241], [10.258, -3.686], [10.089, -4.125], [9.902, -4.556], [9.696, -4.979], [9.473, -5.392], [9.231, -5.796], [8.973, -6.188], [8.698, -6.57], [8.406, -6.938], [8.1, -7.294], [7.777, -7.637], [7.441, -7.965], [7.091, -8.278], [6.727, -8.576], [6.351, -8.858], [5.963, -9.124], [5.564, -9.373], [5.155, -9.604], [4.736, -9.817], [4.309, -10.012], [3.873, -10.189], [3.43, -10.346], [2.981, -10.484], [2.526, -10.603]] },
    { id: "fire-west", name: "The Ironworks", level: "fire", y: -9, h: 8, p: [[-5.075, -21.304], [-5.989, -21.065], [-6.892, -20.787], [-7.781, -20.471], [-8.657, -20.116], [-9.516, -19.724], [-10.358, -19.296], [-11.18, -18.831], [-11.981, -18.332], [-12.76, -17.798], [-13.516, -17.232], [-14.246, -16.633], [-14.95, -16.003], [-15.626, -15.344], [-16.273, -14.656], [-16.89, -13.941], [-17.475, -13.199], [-18.028, -12.434], [-18.547, -11.645], [-19.032, -10.834], [-19.482, -10.004], [-19.895, -9.155], [-20.271, -8.288], [-20.609, -7.407], [-20.91, -6.511], [-21.171, -5.604], [-21.393, -4.686], [-21.575, -3.759], [-21.717, -2.825], [-21.819, -1.887], [-21.88, -0.944], [-21.9, 0], [-21.88, 0.944], [-21.819, 1.887], [-21.717, 2.826], [-21.575, 3.759], [-21.393, 4.686], [-21.171, 5.604], [-20.91, 6.511], [-20.609, 7.407], [-20.271, 8.288], [-19.895, 9.155], [-19.482, 10.004], [-19.032, 10.835], [-18.547, 11.645], [-18.028, 12.434], [-17.475, 13.199], [-16.89, 13.941], [-16.273, 14.656], [-15.626, 15.344], [-14.95, 16.003], [-14.246, 16.633], [-13.516, 17.232], [-12.76, 17.798], [-11.981, 18.332], [-11.18, 18.831], [-10.358, 19.296], [-9.516, 19.725], [-8.657, 20.116], [-7.781, 20.471], [-6.892, 20.787], [-5.989, 21.065], [-5.075, 21.304], [-2.526, 10.603], [-2.981, 10.485], [-3.43, 10.346], [-3.873, 10.189], [-4.309, 10.012], [-4.736, 9.817], [-5.155, 9.604], [-5.564, 9.373], [-5.963, 9.124], [-6.351, 8.859], [-6.727, 8.577], [-7.091, 8.279], [-7.441, 7.965], [-7.777, 7.637], [-8.1, 7.294], [-8.406, 6.939], [-8.698, 6.57], [-8.973, 6.189], [-9.231, 5.796], [-9.473, 5.393], [-9.696, 4.979], [-9.902, 4.556], [-10.089, 4.125], [-10.258, 3.687], [-10.407, 3.241], [-10.537, 2.789], [-10.648, 2.332], [-10.738, 1.871], [-10.809, 1.406], [-10.859, 0.939], [-10.89, 0.47], [-10.9, 0], [-10.89, -0.47], [-10.859, -0.939], [-10.809, -1.406], [-10.738, -1.871], [-10.648, -2.332], [-10.537, -2.789], [-10.407, -3.241], [-10.258, -3.686], [-10.089, -4.125], [-9.902, -4.556], [-9.696, -4.979], [-9.473, -5.392], [-9.231, -5.796], [-8.973, -6.188], [-8.698, -6.57], [-8.406, -6.938], [-8.1, -7.294], [-7.777, -7.637], [-7.441, -7.965], [-7.091, -8.278], [-6.727, -8.576], [-6.351, -8.858], [-5.963, -9.124], [-5.564, -9.373], [-5.155, -9.604], [-4.736, -9.817], [-4.309, -10.012], [-3.873, -10.189], [-3.43, -10.346], [-2.981, -10.484], [-2.526, -10.603]] },
    { id: "round", name: "The Round", level: "mouth", y: 0, h: 7.6, p: [[0, -21.5], [0.938, -21.479], [1.874, -21.418], [2.806, -21.316], [3.733, -21.173], [4.654, -20.99], [5.565, -20.767], [6.465, -20.505], [7.353, -20.203], [8.228, -19.863], [9.086, -19.486], [9.928, -19.071], [10.75, -18.619], [11.552, -18.133], [12.332, -17.612], [13.088, -17.057], [13.82, -16.47], [14.525, -15.851], [15.203, -15.203], [15.852, -14.525], [16.47, -13.82], [17.057, -13.088], [17.612, -12.332], [18.133, -11.552], [18.62, -10.75], [19.071, -9.928], [19.486, -9.086], [19.863, -8.228], [20.203, -7.353], [20.505, -6.465], [20.767, -5.565], [20.99, -4.653], [21.173, -3.733], [21.316, -2.806], [21.418, -1.874], [21.48, -0.938], [21.5, 0], [21.48, 0.938], [21.418, 1.874], [21.316, 2.806], [21.173, 3.733], [20.99, 4.654], [20.767, 5.565], [20.505, 6.465], [20.203, 7.353], [19.863, 8.228], [19.486, 9.086], [19.071, 9.928], [18.62, 10.75], [18.133, 11.552], [17.612, 12.332], [17.057, 13.088], [16.47, 13.82], [15.852, 14.525], [15.203, 15.203], [14.525, 15.852], [13.82, 16.47], [13.088, 17.057], [12.332, 17.612], [11.552, 18.133], [10.75, 18.62], [9.928, 19.071], [9.086, 19.486], [8.228, 19.863], [7.353, 20.203], [6.465, 20.505], [5.565, 20.767], [4.654, 20.99], [3.733, 21.173], [2.806, 21.316], [1.874, 21.418], [0.938, 21.48], [0, 21.5], [-0.938, 21.48], [-1.874, 21.418], [-2.806, 21.316], [-3.733, 21.173], [-4.653, 20.99], [-5.565, 20.767], [-6.465, 20.505], [-7.353, 20.203], [-8.228, 19.863], [-9.086, 19.486], [-9.928, 19.071], [-10.75, 18.62], [-11.552, 18.133], [-12.332, 17.612], [-13.088, 17.057], [-13.82, 16.47], [-14.525, 15.852], [-15.203, 15.203], [-15.851, 14.525], [-16.47, 13.82], [-17.057, 13.088], [-17.612, 12.332], [-18.133, 11.552], [-18.619, 10.75], [-19.071, 9.928], [-19.486, 9.086], [-19.863, 8.228], [-20.203, 7.353], [-20.505, 6.465], [-20.767, 5.565], [-20.99, 4.654], [-21.173, 3.733], [-21.316, 2.806], [-21.418, 1.874], [-21.479, 0.938], [-21.5, 0], [-21.479, -0.938], [-21.418, -1.874], [-21.316, -2.806], [-21.173, -3.733], [-20.99, -4.653], [-20.767, -5.565], [-20.505, -6.465], [-20.203, -7.353], [-19.863, -8.228], [-19.486, -9.086], [-19.071, -9.928], [-18.619, -10.75], [-18.133, -11.552], [-17.612, -12.332], [-17.057, -13.088], [-16.47, -13.82], [-15.851, -14.525], [-15.203, -15.203], [-14.525, -15.851], [-13.82, -16.47], [-13.088, -17.057], [-12.332, -17.612], [-11.552, -18.133], [-10.75, -18.619], [-9.928, -19.071], [-9.086, -19.486], [-8.228, -19.863], [-7.353, -20.203], [-6.465, -20.505], [-5.565, -20.767], [-4.653, -20.99], [-3.733, -21.173], [-2.806, -21.316], [-1.874, -21.418], [-0.938, -21.479]], hole: [[0, -10.9], [0.713, -10.877], [1.423, -10.807], [2.127, -10.691], [2.821, -10.529], [3.504, -10.321], [4.171, -10.07], [4.821, -9.776], [5.45, -9.44], [6.056, -9.063], [6.636, -8.648], [7.187, -8.195], [7.708, -7.707], [8.195, -7.187], [8.648, -6.635], [9.063, -6.056], [9.44, -5.45], [9.776, -4.821], [10.07, -4.171], [10.322, -3.504], [10.529, -2.821], [10.691, -2.126], [10.807, -1.423], [10.877, -0.713], [10.9, 0], [10.877, 0.713], [10.807, 1.423], [10.691, 2.127], [10.529, 2.821], [10.322, 3.504], [10.07, 4.171], [9.776, 4.821], [9.44, 5.45], [9.063, 6.056], [8.648, 6.636], [8.195, 7.187], [7.708, 7.708], [7.187, 8.195], [6.636, 8.648], [6.056, 9.063], [5.45, 9.44], [4.821, 9.776], [4.171, 10.07], [3.504, 10.322], [2.821, 10.529], [2.127, 10.691], [1.423, 10.807], [0.713, 10.877], [0, 10.9], [-0.713, 10.877], [-1.423, 10.807], [-2.126, 10.691], [-2.821, 10.529], [-3.504, 10.322], [-4.171, 10.07], [-4.821, 9.776], [-5.45, 9.44], [-6.056, 9.063], [-6.635, 8.648], [-7.187, 8.195], [-7.707, 7.708], [-8.195, 7.187], [-8.648, 6.636], [-9.063, 6.056], [-9.44, 5.45], [-9.776, 4.821], [-10.07, 4.171], [-10.321, 3.504], [-10.529, 2.821], [-10.691, 2.127], [-10.807, 1.423], [-10.877, 0.713], [-10.9, 0], [-10.877, -0.713], [-10.807, -1.423], [-10.691, -2.126], [-10.529, -2.821], [-10.321, -3.504], [-10.07, -4.171], [-9.776, -4.821], [-9.44, -5.45], [-9.063, -6.056], [-8.648, -6.635], [-8.195, -7.187], [-7.707, -7.707], [-7.187, -8.195], [-6.635, -8.648], [-6.056, -9.063], [-5.45, -9.44], [-4.821, -9.776], [-4.171, -10.07], [-3.504, -10.321], [-2.821, -10.529], [-2.126, -10.691], [-1.423, -10.807], [-0.713, -10.877]] },
    { id: "cross-0", name: "The Round", level: "mouth", y: 0, way: true, p: [[0, -31.05], [0.399, -31.015], [0.787, -30.911], [1.15, -30.742], [1.478, -30.512], [1.762, -30.228], [1.992, -29.9], [2.161, -29.537], [2.265, -29.149], [2.3, -28.75], [2.265, -28.351], [2.161, -27.963], [1.992, -27.6], [1.762, -27.272], [1.478, -26.988], [1.15, -26.758], [0.787, -26.589], [0.399, -26.485], [0, -26.45], [-0.399, -26.485], [-0.787, -26.589], [-1.15, -26.758], [-1.478, -26.988], [-1.762, -27.272], [-1.992, -27.6], [-2.161, -27.963], [-2.265, -28.351], [-2.3, -28.75], [-2.265, -29.149], [-2.161, -29.537], [-1.992, -29.9], [-1.762, -30.228], [-1.478, -30.512], [-1.15, -30.742], [-0.787, -30.911], [-0.399, -31.015]] },
    { id: "cross-1", name: "The Round", level: "mouth", y: 0, way: true, p: [[20.329, -22.629], [20.729, -22.594], [21.116, -22.491], [21.479, -22.321], [21.808, -22.091], [22.091, -21.808], [22.321, -21.479], [22.491, -21.116], [22.594, -20.729], [22.629, -20.329], [22.594, -19.93], [22.491, -19.543], [22.321, -19.179], [22.091, -18.851], [21.808, -18.567], [21.479, -18.337], [21.116, -18.168], [20.729, -18.064], [20.329, -18.029], [19.93, -18.064], [19.543, -18.168], [19.179, -18.337], [18.851, -18.567], [18.567, -18.851], [18.338, -19.179], [18.168, -19.543], [18.064, -19.93], [18.029, -20.329], [18.064, -20.729], [18.168, -21.116], [18.338, -21.479], [18.567, -21.808], [18.851, -22.091], [19.179, -22.321], [19.543, -22.491], [19.93, -22.594]] },
    { id: "cross-2", name: "The Round", level: "mouth", y: 0, way: true, p: [[28.75, -2.3], [29.149, -2.265], [29.537, -2.161], [29.9, -1.992], [30.228, -1.762], [30.512, -1.478], [30.742, -1.15], [30.911, -0.787], [31.015, -0.399], [31.05, 0], [31.015, 0.399], [30.911, 0.787], [30.742, 1.15], [30.512, 1.478], [30.228, 1.762], [29.9, 1.992], [29.537, 2.161], [29.149, 2.265], [28.75, 2.3], [28.351, 2.265], [27.963, 2.161], [27.6, 1.992], [27.272, 1.762], [26.988, 1.478], [26.758, 1.15], [26.589, 0.787], [26.485, 0.399], [26.45, 0], [26.485, -0.399], [26.589, -0.787], [26.758, -1.15], [26.988, -1.478], [27.272, -1.762], [27.6, -1.992], [27.963, -2.161], [28.351, -2.265]] },
    { id: "cross-3", name: "The Round", level: "mouth", y: 0, way: true, p: [[20.329, 18.029], [20.729, 18.064], [21.116, 18.168], [21.479, 18.338], [21.808, 18.567], [22.091, 18.851], [22.321, 19.179], [22.491, 19.543], [22.594, 19.93], [22.629, 20.329], [22.594, 20.729], [22.491, 21.116], [22.321, 21.479], [22.091, 21.808], [21.808, 22.091], [21.479, 22.321], [21.116, 22.491], [20.729, 22.594], [20.329, 22.629], [19.93, 22.594], [19.543, 22.491], [19.179, 22.321], [18.851, 22.091], [18.567, 21.808], [18.338, 21.479], [18.168, 21.116], [18.064, 20.729], [18.029, 20.329], [18.064, 19.93], [18.168, 19.543], [18.338, 19.179], [18.567, 18.851], [18.851, 18.567], [19.179, 18.338], [19.543, 18.168], [19.93, 18.064]] },
    { id: "cross-4", name: "The Round", level: "mouth", y: 0, way: true, p: [[0, 26.45], [0.399, 26.485], [0.787, 26.589], [1.15, 26.758], [1.478, 26.988], [1.762, 27.272], [1.992, 27.6], [2.161, 27.963], [2.265, 28.351], [2.3, 28.75], [2.265, 29.149], [2.161, 29.537], [1.992, 29.9], [1.762, 30.228], [1.478, 30.512], [1.15, 30.742], [0.787, 30.911], [0.399, 31.015], [0, 31.05], [-0.399, 31.015], [-0.787, 30.911], [-1.15, 30.742], [-1.478, 30.512], [-1.762, 30.228], [-1.992, 29.9], [-2.161, 29.537], [-2.265, 29.149], [-2.3, 28.75], [-2.265, 28.351], [-2.161, 27.963], [-1.992, 27.6], [-1.762, 27.272], [-1.478, 26.988], [-1.15, 26.758], [-0.787, 26.589], [-0.399, 26.485]] },
    { id: "cross-5", name: "The Round", level: "mouth", y: 0, way: true, p: [[-20.329, 18.029], [-19.93, 18.064], [-19.543, 18.168], [-19.179, 18.338], [-18.851, 18.567], [-18.567, 18.851], [-18.337, 19.179], [-18.168, 19.543], [-18.064, 19.93], [-18.029, 20.329], [-18.064, 20.729], [-18.168, 21.116], [-18.337, 21.479], [-18.567, 21.808], [-18.851, 22.091], [-19.179, 22.321], [-19.543, 22.491], [-19.93, 22.594], [-20.329, 22.629], [-20.729, 22.594], [-21.116, 22.491], [-21.479, 22.321], [-21.808, 22.091], [-22.091, 21.808], [-22.321, 21.479], [-22.491, 21.116], [-22.594, 20.729], [-22.629, 20.329], [-22.594, 19.93], [-22.491, 19.543], [-22.321, 19.179], [-22.091, 18.851], [-21.808, 18.567], [-21.479, 18.338], [-21.116, 18.168], [-20.729, 18.064]] },
    { id: "cross-6", name: "The Round", level: "mouth", y: 0, way: true, p: [[-28.75, -2.3], [-28.351, -2.265], [-27.963, -2.161], [-27.6, -1.992], [-27.272, -1.762], [-26.988, -1.478], [-26.758, -1.15], [-26.589, -0.787], [-26.485, -0.399], [-26.45, 0], [-26.485, 0.399], [-26.589, 0.787], [-26.758, 1.15], [-26.988, 1.478], [-27.272, 1.762], [-27.6, 1.992], [-27.963, 2.161], [-28.351, 2.265], [-28.75, 2.3], [-29.149, 2.265], [-29.537, 2.161], [-29.9, 1.992], [-30.228, 1.762], [-30.512, 1.478], [-30.742, 1.15], [-30.911, 0.787], [-31.015, 0.399], [-31.05, 0], [-31.015, -0.399], [-30.911, -0.787], [-30.742, -1.15], [-30.512, -1.478], [-30.228, -1.762], [-29.9, -1.992], [-29.537, -2.161], [-29.149, -2.265]] },
    { id: "cross-7", name: "The Round", level: "mouth", y: 0, way: true, p: [[-20.329, -22.629], [-19.93, -22.594], [-19.543, -22.491], [-19.179, -22.321], [-18.851, -22.091], [-18.567, -21.808], [-18.337, -21.479], [-18.168, -21.116], [-18.064, -20.729], [-18.029, -20.329], [-18.064, -19.93], [-18.168, -19.543], [-18.337, -19.179], [-18.567, -18.851], [-18.851, -18.567], [-19.179, -18.337], [-19.543, -18.168], [-19.93, -18.064], [-20.329, -18.029], [-20.729, -18.064], [-21.116, -18.168], [-21.479, -18.337], [-21.808, -18.567], [-22.091, -18.851], [-22.321, -19.179], [-22.491, -19.543], [-22.594, -19.93], [-22.629, -20.329], [-22.594, -20.729], [-22.491, -21.116], [-22.321, -21.479], [-22.091, -21.808], [-21.808, -22.091], [-21.479, -22.321], [-21.116, -22.491], [-20.729, -22.594]] },
    { id: "copper", name: "The Copper Bell", level: "mouth", y: 0, h: 14.6, p: [[-19.364, 46.748], [-19.761, 46.576], [-20.151, 46.389], [-20.535, 46.19], [-20.912, 45.976], [-21.281, 45.75], [-21.642, 45.511], [-21.994, 45.26], [-22.338, 44.997], [-22.672, 44.721], [-22.996, 44.434], [-23.31, 44.137], [-23.613, 43.828], [-23.906, 43.509], [-24.187, 43.18], [-24.456, 42.841], [-24.713, 42.493], [-24.959, 42.136], [-25.191, 41.771], [-25.411, 41.398], [-25.617, 41.018], [-25.811, 40.631], [-25.99, 40.237], [-26.156, 39.837], [-26.307, 39.431], [-26.445, 39.021], [-26.567, 38.606], [-26.676, 38.187], [-26.77, 37.764], [-26.848, 37.339], [-26.912, 36.911], [-26.961, 36.481], [-26.995, 36.049], [-27.014, 35.617], [-27.018, 35.184], [-27.007, 34.751], [-26.98, 34.319], [-26.939, 33.889], [-26.882, 33.459], [-26.811, 33.033], [-26.725, 32.608], [-26.623, 32.188], [-26.508, 31.77], [-26.378, 31.358], [-26.233, 30.95], [-26.075, 30.547], [-25.902, 30.15], [-25.716, 29.759], [-25.516, 29.375], [-25.303, 28.999], [-25.077, 28.63], [-24.838, 28.269], [-24.586, 27.916], [-24.323, 27.573], [-24.047, 27.239], [-23.761, 26.915], [-23.463, 26.601], [-23.154, 26.298], [-22.835, 26.005], [-22.506, 25.724], [-22.167, 25.455], [-21.819, 25.197], [-21.462, 24.952], [-21.097, 24.72], [-20.725, 24.5], [-20.344, 24.293], [-19.957, 24.1], [-19.563, 23.921], [-19.163, 23.755], [-18.758, 23.603], [-18.347, 23.466], [-17.932, 23.343], [-17.513, 23.235], [-17.091, 23.141], [-16.665, 23.062], [-16.237, 22.998], [-15.807, 22.949], [-15.375, 22.915], [-14.943, 22.896], [-14.51, 22.893], [-14.078, 22.904], [-13.646, 22.93], [-13.215, 22.972], [-12.786, 23.028], [-12.359, 23.1], [-11.935, 23.186], [-11.514, 23.287], [-11.097, 23.403], [-10.684, 23.533], [-10.276, 23.678], [-9.873, 23.836], [-9.476, 24.009], [-9.086, 24.195], [-8.702, 24.395], [-8.325, 24.608], [-7.956, 24.834], [-7.595, 25.073], [-7.243, 25.324], [-6.899, 25.588], [-6.565, 25.863], [-6.241, 26.15], [-5.927, 26.448], [-5.624, 26.757], [-5.331, 27.076], [-5.05, 27.405], [-4.781, 27.744], [-4.523, 28.092], [-4.278, 28.448], [-4.046, 28.813], [-3.826, 29.186], [-3.62, 29.567], [-3.426, 29.954], [-3.247, 30.348], [-3.081, 30.748], [-2.93, 31.153], [-2.792, 31.563], [-2.669, 31.978], [-2.561, 32.398], [-2.467, 32.82], [-2.389, 33.246], [-2.325, 33.674], [-2.276, 34.104], [-2.242, 34.535], [-2.223, 34.968], [-2.219, 35.4], [-2.23, 35.833], [-2.257, 36.265], [-2.298, 36.696], [-2.355, 37.125], [-2.426, 37.552], [-2.512, 37.976], [-2.613, 38.397], [-2.729, 38.814], [-2.859, 39.227], [-3.004, 39.635], [-3.162, 40.038], [-3.335, 40.434], [-3.521, 40.825], [-3.721, 41.209], [-3.934, 41.586], [-4.16, 41.955], [-4.399, 42.316], [-4.651, 42.668], [-4.914, 43.011], [-5.189, 43.345], [-5.476, 43.67], [-5.774, 43.984], [-6.083, 44.287], [-6.402, 44.579], [-6.731, 44.86], [-7.07, 45.13], [-7.418, 45.387], [-7.774, 45.632], [-8.139, 45.865], [-8.512, 46.085], [-8.893, 46.291], [-9.28, 46.484], [-9.674, 46.664], [-10.074, 46.829], [-10.479, 46.981], [-10.89, 47.118], [-11.305, 47.241], [-11.724, 47.35], [-12.146, 47.443], [-12.572, 47.522], [-13, 47.586], [-13.43, 47.635], [-13.861, 47.669], [-14.294, 47.688], [-14.727, 47.692], [-15.159, 47.68], [-15.591, 47.654], [-16.022, 47.613], [-16.451, 47.556], [-16.878, 47.485], [-17.302, 47.398], [-17.723, 47.297], [-18.14, 47.182], [-18.553, 47.051], [-18.961, 46.907]] },
    { id: "bronze", name: "The Bronze Bell", level: "mouth", y: 0, h: 15.4, p: [[-44.228, 18.32], [-44.412, 17.848], [-44.578, 17.369], [-44.725, 16.883], [-44.853, 16.391], [-44.961, 15.892], [-45.05, 15.387], [-45.119, 14.876], [-45.167, 14.36], [-45.194, 13.839], [-45.201, 13.314], [-45.185, 12.785], [-45.147, 12.253], [-45.086, 11.717], [-45.002, 11.18], [-44.894, 10.641], [-44.761, 10.102], [-44.603, 9.563], [-44.419, 9.025], [-44.209, 8.49], [-43.972, 7.958], [-43.708, 7.431], [-43.415, 6.91], [-43.094, 6.397], [-42.745, 5.893], [-42.366, 5.399], [-41.959, 4.919], [-41.522, 4.453], [-41.056, 4.003], [-40.561, 3.573], [-40.037, 3.162], [-39.377, 3.082], [-38.723, 3.037], [-38.075, 3.025], [-37.437, 3.046], [-36.809, 3.097], [-36.192, 3.179], [-35.589, 3.288], [-34.999, 3.424], [-34.424, 3.586], [-33.864, 3.771], [-33.32, 3.98], [-32.793, 4.21], [-32.283, 4.46], [-31.79, 4.729], [-31.315, 5.017], [-30.858, 5.321], [-30.418, 5.642], [-29.997, 5.977], [-29.593, 6.327], [-29.208, 6.69], [-28.841, 7.066], [-28.492, 7.453], [-28.162, 7.852], [-27.849, 8.262], [-27.555, 8.682], [-27.279, 9.111], [-27.021, 9.55], [-26.781, 9.997], [-26.559, 10.453], [-26.356, 10.917], [-26.172, 11.389], [-26.006, 11.868], [-25.859, 12.354], [-25.731, 12.847], [-25.623, 13.346], [-25.534, 13.851], [-25.466, 14.361], [-25.417, 14.877], [-25.39, 15.398], [-25.384, 15.923], [-25.399, 16.452], [-25.437, 16.984], [-25.498, 17.52], [-25.582, 18.057], [-25.69, 18.596], [-25.823, 19.135], [-25.981, 19.674], [-26.165, 20.212], [-26.375, 20.747], [-26.612, 21.279], [-26.877, 21.806], [-27.169, 22.327], [-27.49, 22.84], [-27.839, 23.344], [-28.218, 23.838], [-28.626, 24.318], [-29.063, 24.784], [-29.529, 25.234], [-30.023, 25.665], [-30.547, 26.075], [-31.207, 26.155], [-31.862, 26.2], [-32.509, 26.212], [-33.147, 26.191], [-33.775, 26.14], [-34.392, 26.059], [-34.995, 25.949], [-35.585, 25.813], [-36.16, 25.652], [-36.72, 25.466], [-37.264, 25.257], [-37.791, 25.027], [-38.301, 24.777], [-38.794, 24.508], [-39.269, 24.22], [-39.727, 23.916], [-40.166, 23.595], [-40.588, 23.26], [-40.991, 22.91], [-41.376, 22.547], [-41.743, 22.172], [-42.092, 21.784], [-42.423, 21.385], [-42.735, 20.975], [-43.029, 20.556], [-43.306, 20.126], [-43.564, 19.687], [-43.803, 19.24], [-44.025, 18.784]] },
    { id: "brass", name: "The Brass Bell", level: "mouth", y: 0, h: 14.2, p: [[-45.717, -18.937], [-45.849, -19.43], [-45.877, -19.896], [-45.85, -20.351], [-45.773, -20.792], [-45.648, -21.216], [-45.475, -21.617], [-45.256, -21.991], [-44.993, -22.335], [-44.688, -22.643], [-44.345, -22.914], [-43.968, -23.144], [-43.562, -23.333], [-43.129, -23.477], [-42.672, -23.571], [-42.161, -23.571], [-42.029, -24.064], [-41.82, -24.481], [-41.569, -24.862], [-41.282, -25.206], [-40.962, -25.51], [-40.612, -25.771], [-40.235, -25.986], [-39.835, -26.151], [-39.417, -26.266], [-38.984, -26.329], [-38.543, -26.34], [-38.097, -26.3], [-37.65, -26.208], [-37.207, -26.061], [-36.765, -25.806], [-36.404, -26.167], [-36.014, -26.424], [-35.607, -26.628], [-35.186, -26.782], [-34.757, -26.885], [-34.323, -26.936], [-33.889, -26.934], [-33.46, -26.877], [-33.04, -26.768], [-32.635, -26.606], [-32.247, -26.395], [-31.88, -26.137], [-31.539, -25.835], [-31.229, -25.485], [-30.974, -25.044], [-30.481, -25.176], [-30.015, -25.203], [-29.56, -25.176], [-29.118, -25.099], [-28.695, -24.974], [-28.294, -24.801], [-27.919, -24.582], [-27.576, -24.319], [-27.268, -24.014], [-26.997, -23.671], [-26.766, -23.294], [-26.578, -22.888], [-26.434, -22.456], [-26.34, -21.998], [-26.34, -21.488], [-25.847, -21.356], [-25.429, -21.146], [-25.049, -20.896], [-24.705, -20.608], [-24.401, -20.288], [-24.14, -19.938], [-23.925, -19.561], [-23.76, -19.161], [-23.645, -18.743], [-23.582, -18.311], [-23.57, -17.869], [-23.611, -17.423], [-23.702, -16.976], [-23.85, -16.533], [-24.105, -16.091], [-23.744, -15.73], [-23.487, -15.341], [-23.283, -14.933], [-23.129, -14.512], [-23.025, -14.083], [-22.974, -13.649], [-22.977, -13.215], [-23.033, -12.786], [-23.143, -12.367], [-23.305, -11.961], [-23.516, -11.573], [-23.773, -11.206], [-24.076, -10.866], [-24.425, -10.555], [-24.867, -10.3], [-24.735, -9.807], [-24.707, -9.341], [-24.734, -8.886], [-24.811, -8.445], [-24.936, -8.021], [-25.109, -7.62], [-25.328, -7.246], [-25.592, -6.902], [-25.897, -6.594], [-26.239, -6.323], [-26.616, -6.093], [-27.023, -5.904], [-27.455, -5.76], [-27.913, -5.666], [-28.423, -5.666], [-28.555, -5.173], [-28.764, -4.756], [-29.015, -4.375], [-29.302, -4.031], [-29.622, -3.727], [-29.973, -3.466], [-30.35, -3.251], [-30.749, -3.086], [-31.168, -2.971], [-31.6, -2.908], [-32.041, -2.897], [-32.488, -2.937], [-32.934, -3.029], [-33.377, -3.176], [-33.819, -3.431], [-34.18, -3.07], [-34.57, -2.813], [-34.978, -2.609], [-35.398, -2.455], [-35.828, -2.351], [-36.262, -2.3], [-36.695, -2.303], [-37.124, -2.36], [-37.544, -2.469], [-37.95, -2.631], [-38.338, -2.842], [-38.704, -3.1], [-39.045, -3.402], [-39.355, -3.752], [-39.61, -4.193], [-40.103, -4.061], [-40.57, -4.034], [-41.025, -4.061], [-41.466, -4.138], [-41.889, -4.263], [-42.291, -4.435], [-42.665, -4.655], [-43.008, -4.918], [-43.317, -5.223], [-43.588, -5.566], [-43.818, -5.942], [-44.006, -6.349], [-44.15, -6.781], [-44.244, -7.239], [-44.244, -7.749], [-44.737, -7.881], [-45.155, -8.091], [-45.535, -8.341], [-45.879, -8.629], [-46.183, -8.949], [-46.445, -9.299], [-46.659, -9.676], [-46.825, -10.076], [-46.94, -10.494], [-47.003, -10.926], [-47.014, -11.368], [-46.974, -11.814], [-46.882, -12.26], [-46.735, -12.704], [-46.48, -13.146], [-46.84, -13.506], [-47.097, -13.896], [-47.302, -14.304], [-47.456, -14.725], [-47.559, -15.154], [-47.61, -15.588], [-47.608, -16.022], [-47.551, -16.451], [-47.441, -16.87], [-47.28, -17.276], [-47.069, -17.664], [-46.811, -18.03], [-46.508, -18.371], [-46.159, -18.681]] },
    { id: "thread", name: "The Thread Bell", level: "mouth", y: 0, h: 13.8, p: [[-18.747, -45.259], [-18.587, -45.907], [-18.293, -46.275], [-17.962, -46.578], [-17.604, -46.837], [-17.227, -47.059], [-16.834, -47.246], [-16.428, -47.4], [-16.012, -47.521], [-15.588, -47.61], [-15.159, -47.667], [-14.727, -47.691], [-14.294, -47.683], [-13.863, -47.643], [-13.436, -47.57], [-13.016, -47.464], [-12.605, -47.327], [-12.205, -47.156], [-11.819, -46.952], [-11.451, -46.713], [-11.106, -46.433], [-10.791, -46.102], [-10.528, -45.676], [-10.168, -45.527], [-9.682, -45.643], [-9.225, -45.654], [-8.782, -45.607], [-8.353, -45.517], [-7.936, -45.388], [-7.533, -45.226], [-7.144, -45.032], [-6.773, -44.81], [-6.42, -44.559], [-6.086, -44.283], [-5.775, -43.983], [-5.486, -43.66], [-5.223, -43.317], [-4.986, -42.954], [-4.778, -42.574], [-4.599, -42.178], [-4.454, -41.768], [-4.344, -41.344], [-4.274, -40.909], [-4.254, -40.46], [-4.306, -39.992], [-4.652, -39.421], [-4.003, -39.261], [-3.635, -38.967], [-3.332, -38.635], [-3.073, -38.278], [-2.852, -37.901], [-2.665, -37.508], [-2.511, -37.102], [-2.389, -36.685], [-2.3, -36.262], [-2.244, -35.832], [-2.219, -35.4], [-2.228, -34.968], [-2.268, -34.537], [-2.341, -34.11], [-2.446, -33.69], [-2.584, -33.278], [-2.754, -32.878], [-2.958, -32.493], [-3.198, -32.125], [-3.478, -31.779], [-3.809, -31.464], [-4.234, -31.202], [-4.383, -30.842], [-4.268, -30.355], [-4.257, -29.898], [-4.303, -29.456], [-4.394, -29.027], [-4.522, -28.61], [-4.685, -28.206], [-4.878, -27.818], [-5.101, -27.447], [-5.351, -27.093], [-5.627, -26.76], [-5.928, -26.448], [-6.25, -26.16], [-6.594, -25.896], [-6.956, -25.66], [-7.337, -25.451], [-7.733, -25.273], [-8.143, -25.127], [-8.566, -25.017], [-9.002, -24.948], [-9.451, -24.927], [-9.919, -24.98], [-10.49, -25.325], [-10.65, -24.677], [-10.944, -24.309], [-11.275, -24.006], [-11.633, -23.747], [-12.01, -23.526], [-12.403, -23.339], [-12.809, -23.185], [-13.225, -23.063], [-13.649, -22.974], [-14.078, -22.917], [-14.51, -22.893], [-14.943, -22.901], [-15.374, -22.942], [-15.801, -23.015], [-16.221, -23.12], [-16.632, -23.257], [-17.032, -23.428], [-17.418, -23.632], [-17.786, -23.872], [-18.131, -24.151], [-18.446, -24.482], [-18.709, -24.908], [-19.069, -25.057], [-19.555, -24.942], [-20.012, -24.931], [-20.454, -24.977], [-20.884, -25.068], [-21.301, -25.196], [-21.704, -25.358], [-22.092, -25.552], [-22.464, -25.775], [-22.817, -26.025], [-23.151, -26.301], [-23.462, -26.601], [-23.751, -26.924], [-24.014, -27.267], [-24.251, -27.63], [-24.459, -28.01], [-24.637, -28.406], [-24.783, -28.817], [-24.893, -29.24], [-24.963, -29.676], [-24.983, -30.125], [-24.931, -30.592], [-24.585, -31.164], [-25.234, -31.323], [-25.601, -31.617], [-25.905, -31.949], [-26.163, -32.306], [-26.385, -32.684], [-26.572, -33.077], [-26.726, -33.483], [-26.847, -33.899], [-26.936, -34.323], [-26.993, -34.752], [-27.017, -35.184], [-27.009, -35.617], [-26.969, -36.048], [-26.896, -36.474], [-26.791, -36.895], [-26.653, -37.306], [-26.483, -37.706], [-26.279, -38.092], [-26.039, -38.459], [-25.759, -38.805], [-25.428, -39.12], [-25.003, -39.383], [-24.853, -39.742], [-24.969, -40.229], [-24.98, -40.686], [-24.934, -41.128], [-24.843, -41.558], [-24.715, -41.975], [-24.552, -42.378], [-24.359, -42.766], [-24.136, -43.138], [-23.886, -43.491], [-23.61, -43.824], [-23.309, -44.136], [-22.987, -44.424], [-22.643, -44.688], [-22.28, -44.925], [-21.9, -45.133], [-21.504, -45.311], [-21.094, -45.457], [-20.671, -45.567], [-20.235, -45.637], [-19.786, -45.657], [-19.318, -45.605]] },
    { id: "iron", name: "The Iron Bell", level: "mouth", y: 0, h: 13.4, p: [[18.699, -45.144], [21.338, -44.048], [22.468, -43.564], [23.057, -43.3], [23.658, -43.013], [24.267, -42.696], [24.871, -42.338], [25.451, -41.93], [25.978, -41.46], [26.421, -40.921], [26.748, -40.316], [26.944, -39.657], [27.012, -38.963], [26.972, -38.258], [26.851, -37.559], [26.676, -36.88], [26.47, -36.225], [26.247, -35.597], [26.018, -34.994], [25.561, -33.852], [23.824, -29.651], [23.139, -28.015], [22.891, -27.442], [22.626, -26.854], [22.339, -26.252], [22.022, -25.644], [21.665, -25.04], [21.257, -24.46], [20.786, -23.933], [20.248, -23.49], [19.643, -23.163], [18.983, -22.966], [18.29, -22.898], [17.584, -22.939], [16.886, -23.06], [16.206, -23.235], [15.551, -23.441], [14.923, -23.663], [14.32, -23.892], [13.178, -24.349], [8.977, -26.086], [7.342, -26.772], [6.769, -27.02], [6.18, -27.285], [5.579, -27.572], [4.97, -27.889], [4.366, -28.246], [3.786, -28.654], [3.259, -29.124], [2.817, -29.663], [2.489, -30.268], [2.293, -30.927], [2.225, -31.621], [2.265, -32.326], [2.386, -33.025], [2.561, -33.705], [2.767, -34.359], [2.99, -34.988], [3.219, -35.591], [3.448, -36.171], [3.9, -37.279], [5.635, -41.467], [6.098, -42.569], [6.347, -43.142], [6.611, -43.73], [6.898, -44.332], [7.215, -44.941], [7.572, -45.545], [7.981, -46.124], [8.451, -46.652], [8.989, -47.094], [9.594, -47.422], [10.254, -47.618], [10.947, -47.686], [11.653, -47.645], [12.351, -47.524], [13.031, -47.35], [13.686, -47.143], [14.314, -46.921], [14.917, -46.692], [16.059, -46.235]] },
    { id: "bidri", name: "The Bidri Bell", level: "mouth", y: 0, h: 14, p: [[46.748, -19.364], [46.748, -9.873], [40.038, -3.162], [30.547, -3.162], [23.836, -9.873], [23.836, -19.364], [30.547, -26.075], [40.038, -26.075]] },
    { id: "silver", name: "The Silver Bell", level: "mouth", y: 0, h: 13.6, p: [[44.915, 18.605], [45.481, 19.262], [45.504, 19.71], [45.452, 20.135], [45.356, 20.546], [45.226, 20.947], [45.07, 21.338], [44.889, 21.72], [44.687, 22.092], [44.465, 22.453], [44.225, 22.804], [43.967, 23.143], [43.693, 23.471], [43.404, 23.787], [43.099, 24.089], [42.782, 24.379], [42.451, 24.654], [42.108, 24.916], [41.753, 25.162], [41.388, 25.393], [41.013, 25.608], [40.629, 25.807], [40.237, 25.99], [39.837, 26.155], [39.43, 26.304], [39.018, 26.435], [38.6, 26.548], [38.179, 26.642], [37.754, 26.719], [37.327, 26.777], [36.898, 26.816], [36.469, 26.836], [36.04, 26.837], [35.612, 26.819], [35.186, 26.781], [34.764, 26.723], [34.346, 26.645], [33.933, 26.546], [33.528, 26.426], [33.13, 26.284], [32.743, 26.118], [32.368, 25.926], [32.009, 25.703], [31.672, 25.44], [31.371, 25.107], [31.306, 24.242], [30.649, 24.808], [30.201, 24.831], [29.776, 24.779], [29.364, 24.682], [28.963, 24.553], [28.572, 24.396], [28.191, 24.216], [27.819, 24.013], [27.458, 23.792], [27.107, 23.551], [26.767, 23.293], [26.44, 23.019], [26.124, 22.73], [25.821, 22.426], [25.532, 22.108], [25.256, 21.777], [24.995, 21.434], [24.749, 21.079], [24.518, 20.714], [24.303, 20.339], [24.104, 19.955], [23.921, 19.563], [23.755, 19.163], [23.607, 18.756], [23.476, 18.344], [23.363, 17.927], [23.268, 17.505], [23.192, 17.08], [23.134, 16.653], [23.095, 16.224], [23.075, 15.795], [23.074, 15.366], [23.092, 14.938], [23.13, 14.512], [23.188, 14.09], [23.266, 13.672], [23.365, 13.26], [23.485, 12.854], [23.627, 12.456], [23.793, 12.069], [23.985, 11.694], [24.207, 11.335], [24.471, 10.998], [24.804, 10.697], [25.669, 10.633], [25.103, 9.975], [25.08, 9.527], [25.132, 9.102], [25.229, 8.691], [25.358, 8.29], [25.515, 7.899], [25.695, 7.517], [25.897, 7.146], [26.119, 6.784], [26.36, 6.433], [26.617, 6.094], [26.891, 5.766], [27.181, 5.45], [27.485, 5.148], [27.803, 4.858], [28.134, 4.583], [28.477, 4.322], [28.831, 4.075], [29.196, 3.844], [29.571, 3.629], [29.956, 3.43], [30.348, 3.247], [30.748, 3.082], [31.154, 2.933], [31.567, 2.803], [31.984, 2.69], [32.406, 2.595], [32.83, 2.518], [33.258, 2.46], [33.686, 2.421], [34.116, 2.401], [34.545, 2.4], [34.973, 2.419], [35.398, 2.457], [35.821, 2.514], [36.239, 2.592], [36.651, 2.691], [37.057, 2.811], [37.454, 2.953], [37.842, 3.119], [38.217, 3.311], [38.576, 3.534], [38.913, 3.797], [39.214, 4.13], [39.278, 4.995], [39.936, 4.429], [40.384, 4.407], [40.809, 4.459], [41.22, 4.555], [41.621, 4.684], [42.012, 4.841], [42.394, 5.022], [42.765, 5.224], [43.127, 5.446], [43.477, 5.686], [43.817, 5.944], [44.145, 6.218], [44.46, 6.507], [44.763, 6.811], [45.053, 7.129], [45.328, 7.46], [45.589, 7.803], [45.836, 8.158], [46.067, 8.523], [46.282, 8.898], [46.481, 9.282], [46.663, 9.674], [46.829, 10.074], [46.977, 10.481], [47.108, 10.893], [47.221, 11.31], [47.316, 11.732], [47.393, 12.157], [47.45, 12.584], [47.49, 13.013], [47.51, 13.442], [47.511, 13.871], [47.492, 14.299], [47.454, 14.725], [47.396, 15.147], [47.318, 15.565], [47.22, 15.978], [47.1, 16.383], [46.958, 16.781], [46.792, 17.168], [46.6, 17.543], [46.377, 17.902], [46.113, 18.239], [45.78, 18.54]] },
    { id: "gold", name: "The Gold Bell", level: "mouth", y: 0, h: 14.8, p: [[19.127, 46.176], [18.832, 46.562], [18.503, 46.9], [18.132, 47.153], [17.722, 47.294], [17.284, 47.317], [16.832, 47.233], [16.379, 47.07], [15.967, 47.125], [15.571, 47.399], [15.156, 47.597], [14.727, 47.688], [14.295, 47.658], [13.871, 47.51], [13.465, 47.269], [13.081, 46.971], [12.633, 47.159], [12.178, 47.287], [11.731, 47.32], [11.306, 47.238], [10.915, 47.039], [10.565, 46.74], [10.254, 46.373], [9.87, 46.213], [9.39, 46.254], [8.931, 46.218], [8.514, 46.082], [8.155, 45.839], [7.862, 45.5], [7.631, 45.088], [7.447, 44.638], [6.965, 44.577], [6.508, 44.46], [6.104, 44.265], [5.777, 43.981], [5.538, 43.613], [5.384, 43.179], [5.299, 42.706], [5.046, 42.376], [4.61, 42.171], [4.231, 41.91], [3.937, 41.584], [3.748, 41.195], [3.664, 40.754], [3.67, 40.282], [3.735, 39.8], [3.348, 39.506], [3.01, 39.176], [2.758, 38.805], [2.617, 38.396], [2.594, 37.958], [2.677, 37.505], [2.84, 37.052], [2.786, 36.64], [2.512, 36.245], [2.313, 35.83], [2.222, 35.4], [2.253, 34.968], [2.401, 34.545], [2.642, 34.139], [2.939, 33.755], [2.751, 33.306], [2.624, 32.852], [2.591, 32.405], [2.673, 31.979], [2.872, 31.588], [3.171, 31.238], [3.538, 30.928], [3.697, 30.544], [3.657, 30.064], [3.693, 29.605], [3.829, 29.188], [4.072, 28.829], [4.411, 28.536], [4.823, 28.305], [5.273, 28.121], [5.334, 27.639], [5.451, 27.181], [5.646, 26.778], [5.93, 26.45], [6.297, 26.211], [6.731, 26.058], [7.205, 25.972], [7.535, 25.719], [7.74, 25.284], [8.001, 24.904], [8.327, 24.611], [8.716, 24.422], [9.157, 24.338], [9.629, 24.343], [10.111, 24.409], [10.405, 24.022], [10.735, 23.684], [11.105, 23.432], [11.515, 23.291], [11.953, 23.267], [12.405, 23.351], [12.858, 23.514], [13.27, 23.46], [13.666, 23.185], [14.081, 22.987], [14.51, 22.896], [14.942, 22.927], [15.366, 23.074], [15.772, 23.315], [16.156, 23.613], [16.604, 23.425], [17.059, 23.297], [17.506, 23.264], [17.931, 23.347], [18.322, 23.545], [18.672, 23.844], [18.983, 24.212], [19.367, 24.371], [19.847, 24.331], [20.306, 24.367], [20.723, 24.503], [21.082, 24.745], [21.375, 25.085], [21.606, 25.497], [21.79, 25.947], [22.272, 26.008], [22.73, 26.124], [23.133, 26.32], [23.46, 26.603], [23.7, 26.971], [23.853, 27.405], [23.939, 27.879], [24.192, 28.209], [24.627, 28.414], [25.007, 28.674], [25.3, 29], [25.489, 29.39], [25.573, 29.83], [25.567, 30.303], [25.502, 30.784], [25.889, 31.078], [26.227, 31.408], [26.479, 31.779], [26.62, 32.188], [26.644, 32.626], [26.56, 33.079], [26.397, 33.532], [26.451, 33.944], [26.726, 34.339], [26.924, 34.755], [27.015, 35.184], [26.984, 35.616], [26.836, 36.04], [26.595, 36.445], [26.298, 36.83], [26.486, 37.278], [26.614, 37.733], [26.646, 38.18], [26.564, 38.605], [26.365, 38.996], [26.066, 39.346], [25.699, 39.657], [25.54, 40.041], [25.58, 40.521], [25.544, 40.98], [25.408, 41.397], [25.165, 41.755], [24.826, 42.048], [24.414, 42.279], [23.964, 42.463], [23.903, 42.946], [23.786, 43.403], [23.591, 43.807], [23.307, 44.134], [22.94, 44.373], [22.506, 44.527], [22.032, 44.612], [21.702, 44.865], [21.497, 45.301], [21.236, 45.68], [20.91, 45.974], [20.521, 46.163], [20.08, 46.247], [19.608, 46.241]] },
    { id: "causeway", name: "The Chain", level: "mouth", y: 0, p: [[1.55, 31.6], [1.55, 48.9], [-1.55, 48.9], [-1.55, 31.6]] },
    { id: "gate", name: "The Cymbals", level: "mouth", y: 0, p: [[0, 49.4], [0.75, 49.433], [1.493, 49.531], [2.226, 49.693], [2.941, 49.919], [3.635, 50.206], [4.3, 50.552], [4.933, 50.955], [5.528, 51.412], [6.081, 51.919], [6.588, 52.472], [7.045, 53.067], [7.448, 53.7], [7.794, 54.366], [8.081, 55.059], [8.307, 55.774], [8.469, 56.507], [8.567, 57.251], [8.6, 58], [8.567, 58.75], [8.469, 59.493], [8.307, 60.226], [8.081, 60.941], [7.794, 61.635], [7.448, 62.3], [7.045, 62.933], [6.588, 63.528], [6.081, 64.081], [5.528, 64.588], [4.933, 65.045], [4.3, 65.448], [3.635, 65.794], [2.941, 66.081], [2.226, 66.307], [1.493, 66.469], [0.75, 66.567], [0, 66.6], [-0.749, 66.567], [-1.493, 66.469], [-2.226, 66.307], [-2.941, 66.081], [-3.634, 65.794], [-4.3, 65.448], [-4.933, 65.045], [-5.528, 64.588], [-6.081, 64.081], [-6.588, 63.528], [-7.045, 62.933], [-7.448, 62.3], [-7.794, 61.635], [-8.081, 60.941], [-8.307, 60.226], [-8.469, 59.493], [-8.567, 58.75], [-8.6, 58], [-8.567, 57.251], [-8.469, 56.507], [-8.307, 55.774], [-8.081, 55.059], [-7.794, 54.366], [-7.448, 53.7], [-7.045, 53.067], [-6.588, 52.472], [-6.081, 51.919], [-5.528, 51.412], [-4.933, 50.955], [-4.3, 50.552], [-3.634, 50.206], [-2.941, 49.919], [-2.226, 49.693], [-1.493, 49.531], [-0.749, 49.433]] },
    { id: "chain", name: "The Chain", level: "mouth", y: 0, p: [[1.6, 67], [1.6, 139.6], [-1.6, 139.6], [-1.6, 67]] },
    { id: "start", name: "The Last Link", level: "mouth", y: 0, p: [[0, 140], [0.697, 140.03], [1.389, 140.122], [2.071, 140.273], [2.736, 140.483], [3.381, 140.75], [4, 141.072], [4.589, 141.447], [5.142, 141.872], [5.657, 142.343], [6.128, 142.858], [6.553, 143.411], [6.928, 144], [7.251, 144.619], [7.518, 145.264], [7.727, 145.929], [7.879, 146.611], [7.97, 147.303], [8, 148], [7.97, 148.697], [7.879, 149.389], [7.727, 150.071], [7.518, 150.736], [7.251, 151.381], [6.928, 152], [6.553, 152.589], [6.128, 153.142], [5.657, 153.657], [5.142, 154.128], [4.589, 154.553], [4, 154.928], [3.381, 155.251], [2.736, 155.518], [2.071, 155.727], [1.389, 155.879], [0.697, 155.97], [0, 156], [-0.697, 155.97], [-1.389, 155.879], [-2.071, 155.727], [-2.736, 155.518], [-3.381, 155.251], [-4, 154.928], [-4.589, 154.553], [-5.142, 154.128], [-5.657, 153.657], [-6.128, 153.142], [-6.553, 152.589], [-6.928, 152], [-7.25, 151.381], [-7.517, 150.736], [-7.727, 150.071], [-7.878, 149.389], [-7.97, 148.697], [-8, 148], [-7.97, 147.303], [-7.878, 146.611], [-7.727, 145.929], [-7.517, 145.264], [-7.25, 144.619], [-6.928, 144], [-6.553, 143.411], [-6.128, 142.858], [-5.657, 142.343], [-5.142, 141.872], [-4.589, 141.447], [-4, 141.072], [-3.381, 140.75], [-2.736, 140.483], [-2.071, 140.273], [-1.389, 140.122], [-0.697, 140.03]] },
    { id: "lip-east", name: "The Carillon", level: "lip", y: 15.4, p: [[0.679, -64.796], [2.363, -64.757], [4.046, -64.674], [5.727, -64.546], [7.403, -64.376], [9.074, -64.162], [10.74, -63.904], [12.398, -63.603], [14.047, -63.259], [15.688, -62.872], [17.317, -62.443], [18.935, -61.972], [20.54, -61.458], [22.131, -60.904], [23.707, -60.308], [25.267, -59.671], [26.81, -58.994], [28.335, -58.276], [29.841, -57.52], [31.327, -56.725], [32.791, -55.891], [34.233, -55.019], [35.652, -54.111], [37.047, -53.165], [38.417, -52.184], [39.761, -51.167], [41.078, -50.116], [42.367, -49.031], [43.628, -47.913], [44.859, -46.762], [46.06, -45.58], [47.229, -44.367], [48.367, -43.124], [49.472, -41.852], [50.544, -40.551], [51.581, -39.223], [52.583, -37.869], [53.55, -36.488], [54.481, -35.084], [55.375, -33.655], [56.231, -32.204], [57.05, -30.731], [57.829, -29.237], [58.57, -27.723], [59.271, -26.191], [59.932, -24.641], [60.553, -23.074], [61.132, -21.492], [61.67, -19.895], [62.167, -18.285], [62.621, -16.662], [63.033, -15.028], [63.403, -13.384], [63.729, -11.731], [64.013, -10.07], [64.253, -8.402], [64.45, -6.728], [64.603, -5.05], [64.712, -3.369], [64.778, -1.685], [64.8, 0], [64.778, 1.685], [64.712, 3.369], [64.603, 5.05], [64.45, 6.729], [64.253, 8.402], [64.013, 10.07], [63.729, 11.731], [63.403, 13.384], [63.033, 15.028], [62.621, 16.662], [62.167, 18.285], [61.67, 19.895], [61.132, 21.492], [60.553, 23.074], [59.932, 24.641], [59.271, 26.191], [58.57, 27.724], [57.829, 29.237], [57.05, 30.731], [56.231, 32.204], [55.375, 33.655], [54.481, 35.084], [53.55, 36.489], [52.583, 37.869], [51.581, 39.223], [50.544, 40.551], [49.472, 41.852], [48.367, 43.124], [47.229, 44.367], [46.06, 45.58], [44.859, 46.762], [43.628, 47.913], [42.367, 49.031], [41.078, 50.116], [39.761, 51.167], [38.417, 52.184], [37.047, 53.165], [35.652, 54.111], [34.233, 55.019], [32.791, 55.891], [31.327, 56.725], [29.841, 57.52], [28.335, 58.277], [26.81, 58.994], [25.267, 59.671], [23.707, 60.308], [22.131, 60.904], [20.54, 61.459], [18.935, 61.972], [17.317, 62.443], [15.688, 62.872], [14.047, 63.259], [12.398, 63.603], [10.74, 63.904], [9.074, 64.162], [7.403, 64.376], [5.727, 64.546], [4.046, 64.674], [2.363, 64.757], [0.679, 64.796], [0.624, 59.597], [2.174, 59.56], [3.722, 59.484], [5.267, 59.367], [6.809, 59.21], [8.346, 59.013], [9.878, 58.776], [11.403, 58.499], [12.92, 58.183], [14.429, 57.827], [15.927, 57.432], [17.415, 56.999], [18.892, 56.527], [20.355, 56.016], [21.805, 55.468], [23.24, 54.882], [24.659, 54.26], [26.062, 53.6], [27.446, 52.904], [28.813, 52.173], [30.16, 51.406], [31.486, 50.604], [32.791, 49.768], [34.074, 48.899], [35.334, 47.996], [36.57, 47.061], [37.782, 46.095], [38.968, 45.097], [40.127, 44.068], [41.259, 43.01], [42.364, 41.922], [43.439, 40.807], [44.486, 39.663], [45.502, 38.493], [46.488, 37.297], [47.442, 36.076], [48.364, 34.83], [49.253, 33.56], [50.109, 32.268], [50.931, 30.955], [51.719, 29.62], [52.472, 28.265], [53.189, 26.891], [53.87, 25.499], [54.515, 24.089], [55.123, 22.664], [55.693, 21.223], [56.226, 19.767], [56.721, 18.299], [57.178, 16.818], [57.596, 15.325], [57.975, 13.822], [58.315, 12.31], [58.615, 10.79], [58.876, 9.262], [59.097, 7.728], [59.278, 6.189], [59.419, 4.645], [59.519, 3.098], [59.58, 1.55], [59.6, 0], [59.58, -1.55], [59.519, -3.098], [59.419, -4.645], [59.278, -6.188], [59.097, -7.728], [58.876, -9.262], [58.615, -10.79], [58.315, -12.31], [57.975, -13.822], [57.596, -15.325], [57.178, -16.818], [56.721, -18.299], [56.226, -19.767], [55.693, -21.223], [55.123, -22.664], [54.515, -24.089], [53.87, -25.499], [53.189, -26.891], [52.472, -28.265], [51.719, -29.62], [50.931, -30.954], [50.109, -32.268], [49.253, -33.56], [48.364, -34.83], [47.442, -36.075], [46.488, -37.297], [45.502, -38.493], [44.486, -39.663], [43.439, -40.807], [42.364, -41.922], [41.259, -43.01], [40.127, -44.068], [38.968, -45.096], [37.782, -46.094], [36.57, -47.061], [35.334, -47.996], [34.074, -48.899], [32.791, -49.768], [31.486, -50.604], [30.16, -51.406], [28.813, -52.173], [27.446, -52.904], [26.062, -53.6], [24.659, -54.259], [23.24, -54.882], [21.805, -55.468], [20.355, -56.016], [18.892, -56.527], [17.415, -56.999], [15.927, -57.432], [14.429, -57.827], [12.92, -58.183], [11.403, -58.499], [9.878, -58.776], [8.346, -59.013], [6.809, -59.21], [5.267, -59.367], [3.722, -59.484], [2.174, -59.56], [0.624, -59.597]] },
    { id: "lip-west", name: "The Bazaar", level: "lip", y: 15.4, p: [[-0.679, 64.796], [-2.363, 64.757], [-4.046, 64.674], [-5.727, 64.546], [-7.403, 64.376], [-9.074, 64.162], [-10.74, 63.904], [-12.398, 63.603], [-14.047, 63.259], [-15.687, 62.872], [-17.317, 62.443], [-18.935, 61.972], [-20.54, 61.459], [-22.131, 60.904], [-23.707, 60.308], [-25.267, 59.671], [-26.81, 58.994], [-28.335, 58.277], [-29.841, 57.52], [-31.327, 56.725], [-32.791, 55.891], [-34.233, 55.019], [-35.652, 54.111], [-37.047, 53.165], [-38.417, 52.184], [-39.761, 51.167], [-41.078, 50.116], [-42.367, 49.031], [-43.628, 47.913], [-44.859, 46.762], [-46.06, 45.58], [-47.229, 44.367], [-48.367, 43.124], [-49.472, 41.852], [-50.544, 40.551], [-51.581, 39.223], [-52.583, 37.869], [-53.55, 36.489], [-54.481, 35.084], [-55.375, 33.655], [-56.231, 32.204], [-57.05, 30.731], [-57.829, 29.237], [-58.57, 27.724], [-59.271, 26.191], [-59.932, 24.641], [-60.553, 23.074], [-61.132, 21.492], [-61.67, 19.895], [-62.167, 18.285], [-62.621, 16.662], [-63.033, 15.028], [-63.403, 13.384], [-63.729, 11.731], [-64.013, 10.07], [-64.253, 8.402], [-64.45, 6.729], [-64.603, 5.05], [-64.712, 3.369], [-64.778, 1.685], [-64.8, 0], [-64.778, -1.685], [-64.712, -3.369], [-64.603, -5.05], [-64.45, -6.728], [-64.253, -8.402], [-64.013, -10.07], [-63.729, -11.731], [-63.403, -13.384], [-63.033, -15.028], [-62.621, -16.662], [-62.167, -18.285], [-61.67, -19.895], [-61.132, -21.492], [-60.553, -23.074], [-59.932, -24.641], [-59.271, -26.191], [-58.57, -27.723], [-57.829, -29.237], [-57.05, -30.731], [-56.231, -32.204], [-55.375, -33.655], [-54.481, -35.084], [-53.55, -36.488], [-52.583, -37.869], [-51.581, -39.223], [-50.544, -40.551], [-49.472, -41.852], [-48.367, -43.124], [-47.229, -44.367], [-46.06, -45.58], [-44.859, -46.762], [-43.628, -47.913], [-42.367, -49.031], [-41.078, -50.116], [-39.761, -51.167], [-38.417, -52.184], [-37.047, -53.165], [-35.652, -54.111], [-34.233, -55.019], [-32.791, -55.891], [-31.327, -56.725], [-29.841, -57.52], [-28.335, -58.276], [-26.81, -58.994], [-25.267, -59.671], [-23.707, -60.308], [-22.131, -60.904], [-20.54, -61.458], [-18.935, -61.972], [-17.317, -62.443], [-15.687, -62.872], [-14.047, -63.259], [-12.398, -63.603], [-10.74, -63.904], [-9.074, -64.162], [-7.403, -64.376], [-5.727, -64.546], [-4.046, -64.674], [-2.363, -64.757], [-0.679, -64.796], [-0.624, -59.597], [-2.174, -59.56], [-3.722, -59.484], [-5.267, -59.367], [-6.809, -59.21], [-8.346, -59.013], [-9.878, -58.776], [-11.403, -58.499], [-12.92, -58.183], [-14.429, -57.827], [-15.927, -57.432], [-17.415, -56.999], [-18.892, -56.527], [-20.355, -56.016], [-21.805, -55.468], [-23.24, -54.882], [-24.659, -54.259], [-26.061, -53.6], [-27.446, -52.904], [-28.813, -52.173], [-30.16, -51.406], [-31.486, -50.604], [-32.791, -49.768], [-34.074, -48.899], [-35.334, -47.996], [-36.57, -47.061], [-37.782, -46.094], [-38.967, -45.096], [-40.127, -44.068], [-41.259, -43.01], [-42.364, -41.922], [-43.439, -40.807], [-44.486, -39.663], [-45.502, -38.493], [-46.488, -37.297], [-47.442, -36.075], [-48.364, -34.83], [-49.253, -33.56], [-50.109, -32.268], [-50.931, -30.954], [-51.719, -29.62], [-52.471, -28.265], [-53.189, -26.891], [-53.87, -25.499], [-54.515, -24.089], [-55.123, -22.664], [-55.693, -21.223], [-56.226, -19.767], [-56.721, -18.299], [-57.178, -16.818], [-57.596, -15.325], [-57.975, -13.822], [-58.315, -12.31], [-58.615, -10.79], [-58.876, -9.262], [-59.097, -7.728], [-59.278, -6.188], [-59.419, -4.645], [-59.519, -3.098], [-59.58, -1.55], [-59.6, 0], [-59.58, 1.55], [-59.519, 3.098], [-59.419, 4.645], [-59.278, 6.189], [-59.097, 7.728], [-58.876, 9.262], [-58.615, 10.79], [-58.315, 12.31], [-57.975, 13.822], [-57.596, 15.325], [-57.178, 16.818], [-56.721, 18.299], [-56.226, 19.767], [-55.693, 21.223], [-55.123, 22.664], [-54.515, 24.089], [-53.87, 25.499], [-53.189, 26.891], [-52.471, 28.265], [-51.719, 29.62], [-50.931, 30.955], [-50.109, 32.268], [-49.253, 33.56], [-48.364, 34.83], [-47.442, 36.076], [-46.488, 37.297], [-45.502, 38.493], [-44.486, 39.663], [-43.439, 40.807], [-42.364, 41.922], [-41.259, 43.01], [-40.127, 44.068], [-38.967, 45.097], [-37.782, 46.095], [-36.57, 47.061], [-35.334, 47.996], [-34.074, 48.899], [-32.791, 49.768], [-31.486, 50.604], [-30.16, 51.406], [-28.813, 52.173], [-27.446, 52.904], [-26.061, 53.6], [-24.659, 54.26], [-23.24, 54.882], [-21.805, 55.468], [-20.355, 56.016], [-18.892, 56.527], [-17.415, 56.999], [-15.927, 57.432], [-14.429, 57.827], [-12.92, 58.183], [-11.403, 58.499], [-9.878, 58.776], [-8.346, 59.013], [-6.809, 59.21], [-5.267, 59.367], [-3.722, 59.484], [-2.174, 59.56], [-0.624, 59.597]] },
    { id: "span-north", name: "The Carillon", level: "lip", y: 15.4, way: true, p: [[-1.2, -26], [-1.2, -58.8], [1.2, -58.8], [1.2, -26]] },
    { id: "span-south", name: "The Carillon", level: "lip", y: 15.4, way: true, p: [[1.2, 26], [1.2, 58.8], [-1.2, 58.8], [-1.2, 26]] },
    { id: "stair-west", name: "The Bazaar", level: "mouth", y: 0, h: 3, way: true, p: [[-9.337, 57.649], [-9.856, 57.56], [-10.374, 57.463], [-10.89, 57.358], [-11.404, 57.245], [-11.916, 57.123], [-12.427, 56.994], [-12.935, 56.857], [-13.945, 56.561], [-14.446, 56.402], [-15.442, 56.063], [-15.936, 55.883], [-16.916, 55.504], [-17.886, 55.101], [-18.844, 54.674], [-19.318, 54.453], [-20.259, 53.993], [-21.187, 53.514], [-22.104, 53.015], [-22.558, 52.759], [-23.457, 52.235], [-24.344, 51.695], [-25.22, 51.14], [-26.084, 50.572], [-26.937, 49.992], [-27.779, 49.401], [-28.612, 48.8], [-29.435, 48.19], [-30.249, 47.573], [-31.054, 46.948], [-31.852, 46.317], [-32.644, 45.681], [-33.82, 44.718], [-34.986, 43.748], [-36.146, 42.773], [-34.338, 40.634], [-32.131, 42.485], [-31.016, 43.403], [-30.266, 44.01], [-29.51, 44.613], [-28.746, 45.21], [-27.975, 45.801], [-27.196, 46.385], [-26.407, 46.961], [-25.609, 47.527], [-24.8, 48.084], [-23.981, 48.629], [-23.151, 49.162], [-22.31, 49.681], [-21.885, 49.935], [-21.027, 50.431], [-20.157, 50.91], [-19.275, 51.372], [-18.83, 51.595], [-17.931, 52.027], [-17.021, 52.438], [-16.1, 52.826], [-15.168, 53.19], [-14.699, 53.363], [-14.226, 53.529], [-13.275, 53.842], [-12.314, 54.127], [-11.83, 54.258], [-10.857, 54.499], [-10.367, 54.607], [-9.876, 54.708], [-9.384, 54.8], [-8.889, 54.885]] },
    { id: "landing-west", name: "The Bazaar", level: "lip", y: 15.4, way: true, p: [[-34.216, 40.496], [-38.067, 44.834], [-40.011, 43.107], [-36.16, 38.77]] },
    { id: "stair-east", name: "The Bazaar", level: "mouth", y: 0, h: 3, way: true, p: [[9.337, 57.649], [9.856, 57.56], [10.374, 57.463], [10.89, 57.358], [11.404, 57.245], [11.916, 57.123], [12.427, 56.994], [12.935, 56.857], [13.945, 56.561], [14.447, 56.402], [15.442, 56.063], [15.936, 55.883], [16.916, 55.504], [17.886, 55.101], [18.844, 54.674], [19.318, 54.453], [20.259, 53.993], [21.188, 53.514], [22.104, 53.015], [22.558, 52.759], [23.457, 52.235], [24.344, 51.695], [25.22, 51.14], [26.084, 50.572], [26.937, 49.992], [27.78, 49.401], [28.612, 48.8], [29.435, 48.19], [30.249, 47.573], [31.054, 46.948], [31.853, 46.317], [32.644, 45.681], [33.82, 44.718], [34.986, 43.748], [36.146, 42.773], [34.338, 40.634], [32.131, 42.485], [31.016, 43.403], [30.266, 44.01], [29.51, 44.613], [28.746, 45.21], [27.975, 45.801], [27.196, 46.385], [26.407, 46.961], [25.609, 47.527], [24.8, 48.084], [23.981, 48.629], [23.151, 49.162], [22.31, 49.681], [21.885, 49.935], [21.027, 50.431], [20.157, 50.91], [19.275, 51.372], [18.83, 51.595], [17.931, 52.027], [17.021, 52.438], [16.1, 52.826], [15.168, 53.19], [14.699, 53.363], [14.226, 53.529], [13.275, 53.842], [12.314, 54.127], [11.83, 54.258], [10.857, 54.499], [10.368, 54.607], [9.876, 54.708], [9.384, 54.8], [8.889, 54.885]] },
    { id: "landing-east", name: "The Bazaar", level: "lip", y: 15.4, way: true, p: [[36.16, 38.77], [40.011, 43.107], [38.067, 44.834], [34.216, 40.496]] },
    { id: "crown", name: "The Dancer", level: "crown", y: 64.82, h: 22.5, p: [[0, -10.5], [0.687, -10.477], [1.371, -10.41], [2.048, -10.298], [2.718, -10.142], [3.375, -9.943], [4.018, -9.701], [4.644, -9.417], [5.25, -9.093], [5.834, -8.73], [6.392, -8.33], [6.923, -7.894], [7.425, -7.425], [7.894, -6.923], [8.33, -6.392], [8.73, -5.833], [9.093, -5.25], [9.417, -4.644], [9.701, -4.018], [9.943, -3.375], [10.142, -2.718], [10.298, -2.048], [10.41, -1.37], [10.478, -0.687], [10.5, 0], [10.478, 0.687], [10.41, 1.371], [10.298, 2.048], [10.142, 2.718], [9.943, 3.375], [9.701, 4.018], [9.417, 4.644], [9.093, 5.25], [8.73, 5.834], [8.33, 6.392], [7.894, 6.923], [7.425, 7.425], [6.923, 7.894], [6.392, 8.33], [5.834, 8.73], [5.25, 9.093], [4.644, 9.417], [4.018, 9.701], [3.375, 9.943], [2.718, 10.142], [2.048, 10.298], [1.371, 10.41], [0.687, 10.478], [0, 10.5], [-0.687, 10.478], [-1.37, 10.41], [-2.048, 10.298], [-2.718, 10.142], [-3.375, 9.943], [-4.018, 9.701], [-4.644, 9.417], [-5.25, 9.093], [-5.833, 8.73], [-6.392, 8.33], [-6.923, 7.894], [-7.425, 7.425], [-7.894, 6.923], [-8.33, 6.392], [-8.73, 5.834], [-9.093, 5.25], [-9.417, 4.644], [-9.701, 4.018], [-9.943, 3.375], [-10.142, 2.718], [-10.298, 2.048], [-10.41, 1.371], [-10.477, 0.687], [-10.5, 0], [-10.477, -0.687], [-10.41, -1.37], [-10.298, -2.048], [-10.142, -2.718], [-9.943, -3.375], [-9.701, -4.018], [-9.417, -4.644], [-9.093, -5.25], [-8.73, -5.833], [-8.33, -6.392], [-7.894, -6.923], [-7.425, -7.425], [-6.923, -7.894], [-6.392, -8.33], [-5.833, -8.73], [-5.25, -9.093], [-4.644, -9.417], [-4.018, -9.701], [-3.375, -9.943], [-2.718, -10.142], [-2.048, -10.298], [-1.37, -10.41], [-0.687, -10.477]] },
    { id: "crown-north", name: "The Last Steps", level: "crown", y: 64.82, h: 3, way: true, p: [[-2.534, -16.001], [-1.904, -16.088], [-1.271, -16.15], [-0.636, -16.187], [0, -16.2], [0.636, -16.187], [1.271, -16.15], [1.904, -16.088], [2.534, -16.001], [2.096, -13.235], [1.575, -13.307], [1.051, -13.359], [0.526, -13.39], [0, -13.4], [-0.526, -13.39], [-1.051, -13.359], [-1.575, -13.307], [-2.096, -13.235]] },
    { id: "crown-south", name: "The Last Steps", level: "crown", y: 64.82, h: 3, way: true, p: [[2.534, 16.001], [1.904, 16.088], [1.271, 16.15], [0.636, 16.188], [0, 16.2], [-0.636, 16.188], [-1.271, 16.15], [-1.904, 16.088], [-2.534, 16.001], [-2.096, 13.235], [-1.575, 13.307], [-1.051, 13.359], [-0.526, 13.39], [0, 13.4], [0.526, 13.39], [1.051, 13.359], [1.575, 13.307], [2.096, 13.235]] }
  ],
  doors: [
    { level: "fire", a: "fire-south", b: "fire-up-west", p: [-2.083, 23.809], q: [-3.078, 23.701], w: 2.6 },
    { level: "fire", a: "fire-north", b: "fire-up-east", p: [2.083, -23.809], q: [3.078, -23.701], w: 2.6 },
    { level: "mouth", a: "mouth-south", b: "mouth-up-west", p: [-2.083, 23.809], q: [-3.078, 23.701], w: 2.6 },
    { level: "mouth", a: "mouth-north", b: "mouth-up-east", p: [2.083, -23.809], q: [3.078, -23.701], w: 2.6 },
    { level: "house", a: "house-south", b: "house-up-west", p: [-2.083, 23.809], q: [-3.078, 23.701], w: 2.6 },
    { level: "house", a: "house-north", b: "house-up-east", p: [2.083, -23.809], q: [3.078, -23.701], w: 2.6 },
    { level: "market", a: "market-south", b: "market-up-west", p: [-2.083, 23.809], q: [-3.091, 23.802], w: 2.6 },
    { level: "market", a: "market-north", b: "market-up-east", p: [2.083, -23.809], q: [3.091, -23.802], w: 2.6 },
    { level: "field", a: "field-south", b: "field-up-west", p: [-2.432, 27.794], q: [-3.594, 27.669], w: 2.6 },
    { level: "field", a: "field-north", b: "field-up-east", p: [2.432, -27.794], q: [3.594, -27.669], w: 2.6 },
    { level: "voice", a: "voice-south", b: "voice-up-west", p: [-2.458, 28.093], q: [-3.632, 27.964], w: 2.6 },
    { level: "voice", a: "voice-north", b: "voice-up-east", p: [2.458, -28.093], q: [3.632, -27.964], w: 2.6 },
    { level: "body", a: "body-south", b: "body-up-west", p: [-2.44, 27.894], q: [-3.606, 27.764], w: 2.6 },
    { level: "body", a: "body-north", b: "body-up-east", p: [2.44, -27.893], q: [3.606, -27.763], w: 2.6 },
    { level: "sky", a: "sky-south", b: "sky-up-west", p: [-2.379, 27.196], q: [-3.515, 27.064], w: 2.6 },
    { level: "sky", a: "sky-north", b: "sky-up-east", p: [2.379, -27.196], q: [3.515, -27.064], w: 2.6 },
    { level: "crown", a: "lamp-up-west-high", b: "crown-north", p: [-3.522, -14.67], q: [-0.697, -14.784], w: 2.4 },
    { level: "lamp", a: "lamp-south", b: "lamp-up-west", p: [-2.214, 25.303], q: [-3.271, 25.188], w: 2.6 },
    { level: "crown", a: "lamp-up-east-high", b: "crown-south", p: [3.522, 14.67], q: [0.697, 14.784], w: 2.4 },
    { level: "lamp", a: "lamp-north", b: "lamp-up-east", p: [2.214, -25.303], q: [3.271, -25.188], w: 2.6 },
    { level: "house", a: "house-hall-north", b: "house-north", p: [0, -21.4], q: [0, -22.9], w: 3 },
    { level: "house", a: "house-hall-south", b: "house-south", p: [0, 21.4], q: [0, 22.9], w: 3 },
    { level: "house", a: "house-hall-north", b: "house-east", p: [2.524, -15.085], q: [3.855, -14.801], w: 3 },
    { level: "house", a: "house-hall-south", b: "house-east", p: [2.524, 15.085], q: [3.855, 14.801], w: 3 },
    { level: "house", a: "house-hall-north", b: "house-west", p: [-2.524, -15.085], q: [-3.855, -14.801], w: 3 },
    { level: "house", a: "house-hall-south", b: "house-west", p: [-2.524, 15.085], q: [-3.855, 14.801], w: 3 },
    { level: "market", a: "market-hall-north", b: "market-north", p: [0, -21.4], q: [0, -22.9], w: 3 },
    { level: "market", a: "market-hall-south", b: "market-south", p: [0, 21.4], q: [0, 22.9], w: 3 },
    { level: "market", a: "market-hall-north", b: "market-east", p: [2.781, -16.619], q: [4.247, -16.306], w: 3 },
    { level: "market", a: "market-hall-south", b: "market-east", p: [2.781, 16.619], q: [4.247, 16.306], w: 3 },
    { level: "market", a: "market-hall-north", b: "market-west", p: [-2.781, -16.619], q: [-4.247, -16.306], w: 3 },
    { level: "market", a: "market-hall-south", b: "market-west", p: [-2.781, 16.619], q: [-4.247, 16.306], w: 3 },
    { level: "field", a: "field-hall-north", b: "field-north", p: [0, -25.1], q: [0, -26.9], w: 3 },
    { level: "field", a: "field-hall-south", b: "field-south", p: [0, 25.1], q: [0, 26.9], w: 3 },
    { level: "field", a: "field-hall-north", b: "field-east", p: [2.573, -15.374], q: [3.929, -15.084], w: 3 },
    { level: "field", a: "field-hall-south", b: "field-east", p: [2.573, 15.374], q: [3.929, 15.084], w: 3 },
    { level: "field", a: "field-hall-north", b: "field-west", p: [-2.573, -15.374], q: [-3.929, -15.084], w: 3 },
    { level: "field", a: "field-hall-south", b: "field-west", p: [-2.573, 15.374], q: [-3.929, 15.084], w: 3 },
    { level: "voice", a: "voice-hall-north", b: "voice-north", p: [0, -25.4], q: [0, -27.2], w: 3 },
    { level: "voice", a: "voice-hall-south", b: "voice-south", p: [0, 25.4], q: [0, 27.2], w: 3 },
    { level: "voice", a: "voice-hall-north", b: "voice-east", p: [3.087, -18.446], q: [4.714, -18.099], w: 3 },
    { level: "voice", a: "voice-hall-south", b: "voice-east", p: [3.087, 18.446], q: [4.714, 18.099], w: 3 },
    { level: "voice", a: "voice-hall-north", b: "voice-west", p: [-3.087, -18.446], q: [-4.714, -18.099], w: 3 },
    { level: "voice", a: "voice-hall-south", b: "voice-west", p: [-3.087, 18.446], q: [-4.714, 18.099], w: 3 },
    { level: "body", a: "body-hall-north", b: "body-north", p: [0, -24.7], q: [0, -27], w: 3 },
    { level: "body", a: "body-hall-south", b: "body-south", p: [0, 24.7], q: [0, 27], w: 3 },
    { level: "body", a: "body-hall-north", b: "body-east", p: [3.07, -18.345], q: [4.689, -17.999], w: 2 },
    { level: "body", a: "body-hall-south", b: "body-east", p: [3.07, 18.345], q: [4.689, 17.999], w: 2 },
    { level: "body", a: "body-hall-north", b: "body-west", p: [-3.07, -18.345], q: [-4.688, -17.999], w: 2 },
    { level: "body", a: "body-hall-south", b: "body-west", p: [-3.07, 18.345], q: [-4.688, 17.999], w: 2 },
    { level: "sky", a: "sky-hall-north", b: "sky-north", p: [0, -23], q: [0, -26.3], w: 3 },
    { level: "sky", a: "sky-hall-south", b: "sky-south", p: [0, 23], q: [0, 26.3], w: 3 },
    { level: "sky", a: "sky-hall-north", b: "sky-east", p: [2.464, -14.726], q: [3.764, -14.449], w: 3 },
    { level: "sky", a: "sky-hall-south", b: "sky-east", p: [2.865, 17.123], q: [4.376, 16.8], w: 3 },
    { level: "sky", a: "sky-hall-north", b: "sky-west", p: [-2.464, -14.726], q: [-3.764, -14.449], w: 3 },
    { level: "sky", a: "sky-hall-south", b: "sky-west", p: [-2.865, 17.123], q: [-4.376, 16.8], w: 3 },
    { level: "lamp", a: "lamp-hall-north", b: "lamp-north", p: [0, -22.1], q: [0, -24.4], w: 3 },
    { level: "lamp", a: "lamp-hall-south", b: "lamp-south", p: [0, 22.1], q: [0, 24.4], w: 3 },
    { level: "lamp", a: "lamp-hall-north", b: "lamp-east", p: [2.814, -16.816], q: [4.298, -16.499], w: 3 },
    { level: "lamp", a: "lamp-hall-south", b: "lamp-east", p: [2.814, 16.816], q: [4.298, 16.499], w: 3 },
    { level: "lamp", a: "lamp-hall-north", b: "lamp-west", p: [-2.814, -16.816], q: [-4.298, -16.499], w: 3 },
    { level: "lamp", a: "lamp-hall-south", b: "lamp-west", p: [-2.814, 16.816], q: [-4.298, 16.499], w: 3 },
    { level: "fire", a: "fire-hall-north", b: "fire-north", p: [0, -21.4], q: [0, -22.9], w: 3 },
    { level: "fire", a: "fire-hall-south", b: "fire-south", p: [0, 21.4], q: [0, 22.9], w: 3 },
    { level: "fire", a: "fire-hall-north", b: "fire-east", p: [2.311, -13.808], q: [3.529, -13.548], w: 4.4 },
    { level: "fire", a: "fire-hall-south", b: "fire-east", p: [2.311, 13.808], q: [3.529, 13.548], w: 4.4 },
    { level: "fire", a: "fire-hall-north", b: "fire-west", p: [-2.311, -13.808], q: [-3.529, -13.548], w: 4.4 },
    { level: "fire", a: "fire-hall-south", b: "fire-west", p: [-2.311, 13.808], q: [-3.529, 13.548], w: 4.4 },
    { level: "mouth", a: "round", b: "mouth-north", p: [0, -21], q: [0, -23], w: 3 },
    { level: "mouth", a: "round", b: "mouth-south", p: [0, 21], q: [0, 23], w: 3 },
    { level: "mouth", a: "mouth-north", b: "cross-0", p: [0, -24.9], q: [0, -27], w: 2.4 },
    { level: "mouth", a: "mouth-south", b: "cross-4", p: [0, 24.9], q: [0, 27], w: 2.4 },
    { level: "mouth", a: "cross-4", b: "copper", p: [-1.095, 29.24], q: [-7.134, 31.943], w: 2 },
    { level: "mouth", a: "cross-5", b: "copper", p: [-19.901, 21.45], q: [-17.542, 27.631], w: 2 },
    { level: "mouth", a: "cross-5", b: "bronze", p: [-21.45, 19.901], q: [-27.631, 17.542], w: 2 },
    { level: "mouth", a: "cross-6", b: "bronze", p: [-29.24, 1.095], q: [-31.943, 7.134], w: 2 },
    { level: "mouth", a: "cross-6", b: "brass", p: [-29.24, -1.095], q: [-31.943, -7.134], w: 2 },
    { level: "mouth", a: "cross-7", b: "brass", p: [-21.45, -19.901], q: [-27.631, -17.542], w: 2 },
    { level: "mouth", a: "cross-7", b: "thread", p: [-19.901, -21.45], q: [-17.542, -27.631], w: 2 },
    { level: "mouth", a: "cross-0", b: "thread", p: [-1.095, -29.24], q: [-7.134, -31.943], w: 2 },
    { level: "mouth", a: "cross-0", b: "iron", p: [1.095, -29.24], q: [7.134, -31.943], w: 2 },
    { level: "mouth", a: "cross-1", b: "iron", p: [19.901, -21.45], q: [17.542, -27.631], w: 2 },
    { level: "mouth", a: "cross-1", b: "bidri", p: [21.45, -19.901], q: [27.631, -17.542], w: 2 },
    { level: "mouth", a: "cross-2", b: "bidri", p: [29.24, -1.095], q: [31.943, -7.134], w: 2 },
    { level: "mouth", a: "cross-2", b: "silver", p: [29.24, 1.095], q: [31.943, 7.134], w: 2 },
    { level: "mouth", a: "cross-3", b: "silver", p: [21.45, 19.901], q: [27.631, 17.542], w: 2 },
    { level: "mouth", a: "cross-3", b: "gold", p: [19.901, 21.45], q: [17.542, 27.631], w: 2 },
    { level: "mouth", a: "cross-4", b: "gold", p: [1.095, 29.24], q: [7.134, 31.943], w: 2 },
    { level: "mouth", a: "cross-4", b: "causeway", p: [0, 30.2], q: [0, 32.4], w: 2.6 },
    { level: "mouth", a: "causeway", b: "gate", p: [0, 48.2], q: [0, 50.4], w: 2.9 },
    { level: "mouth", a: "gate", b: "chain", p: [0, 65.6], q: [0, 67.8], w: 2.9 },
    { level: "mouth", a: "chain", b: "start", p: [0, 138.8], q: [0, 141], w: 2.9 },
    { level: "lip", a: "lip-east", b: "lip-west", p: [1.737, 62.176], q: [-1.737, 62.176], w: 4.6 },
    { level: "lip", a: "lip-east", b: "lip-west", p: [1.737, -62.176], q: [-1.737, -62.176], w: 4.6 },
    { level: "lip", a: "span-north", b: "lip-east", p: [0, -57.8], q: [1.714, -61.376], w: 2.2 },
    { level: "lip", a: "span-south", b: "lip-west", p: [0, 57.8], q: [-1.714, 61.376], w: 2.2 },
    { level: "mouth", a: "gate", b: "stair-west", p: [-7.4, 56.9], q: [-10.681, 55.99], w: 2.4 },
    { level: "lip", a: "landing-west", b: "lip-west", p: [-38.375, 43.223], q: [-40.765, 45.915], w: 2.4 },
    { level: "mouth", a: "gate", b: "stair-east", p: [7.4, 56.9], q: [10.681, 55.99], w: 2.4 },
    { level: "lip", a: "landing-east", b: "lip-east", p: [38.375, 43.223], q: [40.765, 45.915], w: 2.4 },
    { level: "crown", a: "crown", b: "crown-north", p: [0, -9.9], q: [0, -13.9], w: 1.4 },
    { level: "crown", a: "crown", b: "crown-south", p: [0, 9.9], q: [0, 13.9], w: 1.4 }
  ],
  links: [["fire-up-west", "mouth-north"], ["fire-up-east", "mouth-south"], ["mouth-up-west", "house-north"], ["mouth-up-east", "house-south"], ["house-up-west", "market-north"], ["house-up-east", "market-south"], ["market-up-west", "field-north"], ["market-up-east", "field-south"], ["field-up-west", "voice-north"], ["field-up-east", "voice-south"], ["voice-up-west", "body-north"], ["voice-up-east", "body-south"], ["body-up-west", "sky-north"], ["body-up-east", "sky-south"], ["sky-up-west", "lamp-north"], ["sky-up-east", "lamp-south"], ["lamp-up-west", "lamp-up-west-high"], ["lamp-up-east", "lamp-up-east-high"], ["house-hall-north", "gong"], ["house-hall-south", "gong"], ["market-hall-north", "gong"], ["market-hall-south", "gong"], ["field-hall-north", "gong"], ["field-hall-south", "gong"], ["voice-hall-north", "gong"], ["voice-hall-south", "gong"], ["body-hall-north", "gong"], ["body-hall-south", "gong"], ["sky-hall-north", "gong"], ["sky-hall-south", "gong"], ["lamp-hall-north", "gong"], ["lamp-hall-south", "gong"], ["fire-hall-north", "gong"], ["fire-hall-south", "gong"], ["round", "gong"], ["start", "chain"], ["span-north", "market-north"], ["span-south", "market-south"], ["stair-west", "landing-west"], ["stair-east", "landing-east"]],
  legs: [
    { from: "fire", to: "mouth", side: "west", wide: 2.8, line: [[180, -9, 23.9], [183, -9, 23.9], [186, -9, 23.9], [189, -8.839, 23.9], [192, -8.679, 23.9], [195, -8.518, 23.9], [198, -8.357, 23.9], [201, -8.196, 23.9], [204, -8.036, 23.9], [207, -7.875, 23.9], [210, -7.714, 23.9], [213, -7.554, 23.9], [216, -7.393, 23.9], [219, -7.232, 23.9], [222, -7.071, 23.9], [225, -6.911, 23.9], [228, -6.75, 23.9], [231, -6.589, 23.9], [234, -6.429, 23.9], [237, -6.268, 23.9], [240, -6.107, 23.9], [243, -5.946, 23.9], [246, -5.786, 23.9], [249, -5.625, 23.9], [252, -5.464, 23.9], [255, -5.304, 23.9], [258, -5.143, 23.9], [261, -4.982, 23.9], [264, -4.821, 23.9], [267, -4.661, 23.9], [270, -4.5, 23.9], [273, -4.339, 23.9], [276, -4.179, 23.9], [279, -4.018, 23.9], [282, -3.857, 23.9], [285, -3.696, 23.9], [288, -3.536, 23.9], [291, -3.375, 23.9], [294, -3.214, 23.9], [297, -3.054, 23.9], [300, -2.893, 23.9], [303, -2.732, 23.9], [306, -2.571, 23.9], [309, -2.411, 23.9], [312, -2.25, 23.9], [315, -2.089, 23.9], [318, -1.929, 23.9], [321, -1.768, 23.9], [324, -1.607, 23.9], [327, -1.446, 23.9], [330, -1.286, 23.9], [333, -1.125, 23.9], [336, -0.964, 23.9], [339, -0.804, 23.9], [342, -0.643, 23.9], [345, -0.482, 23.9], [348, -0.321, 23.9], [351, -0.161, 23.9], [354, 0, 23.9], [357, 0, 23.9], [360, 0, 23.9]] },
    { from: "fire", to: "mouth", side: "east", wide: 2.8, line: [[0, -9, 23.9], [3, -9, 23.9], [6, -9, 23.9], [9, -8.839, 23.9], [12, -8.679, 23.9], [15, -8.518, 23.9], [18, -8.357, 23.9], [21, -8.196, 23.9], [24, -8.036, 23.9], [27, -7.875, 23.9], [30, -7.714, 23.9], [33, -7.554, 23.9], [36, -7.393, 23.9], [39, -7.232, 23.9], [42, -7.071, 23.9], [45, -6.911, 23.9], [48, -6.75, 23.9], [51, -6.589, 23.9], [54, -6.429, 23.9], [57, -6.268, 23.9], [60, -6.107, 23.9], [63, -5.946, 23.9], [66, -5.786, 23.9], [69, -5.625, 23.9], [72, -5.464, 23.9], [75, -5.304, 23.9], [78, -5.143, 23.9], [81, -4.982, 23.9], [84, -4.821, 23.9], [87, -4.661, 23.9], [90, -4.5, 23.9], [93, -4.339, 23.9], [96, -4.179, 23.9], [99, -4.018, 23.9], [102, -3.857, 23.9], [105, -3.696, 23.9], [108, -3.536, 23.9], [111, -3.375, 23.9], [114, -3.214, 23.9], [117, -3.054, 23.9], [120, -2.893, 23.9], [123, -2.732, 23.9], [126, -2.571, 23.9], [129, -2.411, 23.9], [132, -2.25, 23.9], [135, -2.089, 23.9], [138, -1.929, 23.9], [141, -1.768, 23.9], [144, -1.607, 23.9], [147, -1.446, 23.9], [150, -1.286, 23.9], [153, -1.125, 23.9], [156, -0.964, 23.9], [159, -0.804, 23.9], [162, -0.643, 23.9], [165, -0.482, 23.9], [168, -0.321, 23.9], [171, -0.161, 23.9], [174, 0, 23.9], [177, 0, 23.9], [180, 0, 23.9]] },
    { from: "mouth", to: "house", side: "west", wide: 2.8, line: [[180, 0, 23.9], [183, 0, 23.9], [186, 0, 23.9], [189, 0.154, 23.9], [192, 0.307, 23.9], [195, 0.461, 23.9], [198, 0.614, 23.9], [201, 0.768, 23.9], [204, 0.921, 23.9], [207, 1.075, 23.9], [210, 1.229, 23.9], [213, 1.382, 23.9], [216, 1.536, 23.9], [219, 1.689, 23.9], [222, 1.843, 23.9], [225, 1.996, 23.9], [228, 2.15, 23.9], [231, 2.304, 23.9], [234, 2.457, 23.9], [237, 2.611, 23.9], [240, 2.764, 23.9], [243, 2.918, 23.9], [246, 3.071, 23.9], [249, 3.225, 23.9], [252, 3.379, 23.9], [255, 3.532, 23.9], [258, 3.686, 23.9], [261, 3.839, 23.9], [264, 3.993, 23.9], [267, 4.146, 23.9], [270, 4.3, 23.9], [273, 4.454, 23.9], [276, 4.607, 23.9], [279, 4.761, 23.9], [282, 4.914, 23.9], [285, 5.068, 23.9], [288, 5.221, 23.9], [291, 5.375, 23.9], [294, 5.529, 23.9], [297, 5.682, 23.9], [300, 5.836, 23.9], [303, 5.989, 23.9], [306, 6.143, 23.9], [309, 6.296, 23.9], [312, 6.45, 23.9], [315, 6.604, 23.9], [318, 6.757, 23.9], [321, 6.911, 23.9], [324, 7.064, 23.9], [327, 7.218, 23.9], [330, 7.371, 23.9], [333, 7.525, 23.9], [336, 7.679, 23.9], [339, 7.832, 23.9], [342, 7.986, 23.9], [345, 8.139, 23.9], [348, 8.293, 23.9], [351, 8.446, 23.9], [354, 8.6, 23.9], [357, 8.6, 23.9], [360, 8.6, 23.9]] },
    { from: "mouth", to: "house", side: "east", wide: 2.8, line: [[0, 0, 23.9], [3, 0, 23.9], [6, 0, 23.9], [9, 0.154, 23.9], [12, 0.307, 23.9], [15, 0.461, 23.9], [18, 0.614, 23.9], [21, 0.768, 23.9], [24, 0.921, 23.9], [27, 1.075, 23.9], [30, 1.229, 23.9], [33, 1.382, 23.9], [36, 1.536, 23.9], [39, 1.689, 23.9], [42, 1.843, 23.9], [45, 1.996, 23.9], [48, 2.15, 23.9], [51, 2.304, 23.9], [54, 2.457, 23.9], [57, 2.611, 23.9], [60, 2.764, 23.9], [63, 2.918, 23.9], [66, 3.071, 23.9], [69, 3.225, 23.9], [72, 3.379, 23.9], [75, 3.532, 23.9], [78, 3.686, 23.9], [81, 3.839, 23.9], [84, 3.993, 23.9], [87, 4.146, 23.9], [90, 4.3, 23.9], [93, 4.454, 23.9], [96, 4.607, 23.9], [99, 4.761, 23.9], [102, 4.914, 23.9], [105, 5.068, 23.9], [108, 5.221, 23.9], [111, 5.375, 23.9], [114, 5.529, 23.9], [117, 5.682, 23.9], [120, 5.836, 23.9], [123, 5.989, 23.9], [126, 6.143, 23.9], [129, 6.296, 23.9], [132, 6.45, 23.9], [135, 6.604, 23.9], [138, 6.757, 23.9], [141, 6.911, 23.9], [144, 7.064, 23.9], [147, 7.218, 23.9], [150, 7.371, 23.9], [153, 7.525, 23.9], [156, 7.679, 23.9], [159, 7.832, 23.9], [162, 7.986, 23.9], [165, 8.139, 23.9], [168, 8.293, 23.9], [171, 8.446, 23.9], [174, 8.6, 23.9], [177, 8.6, 23.9], [180, 8.6, 23.9]] },
    { from: "house", to: "market", side: "west", wide: 2.8, line: [[180, 8.6, 23.9], [183, 8.6, 23.9], [186, 8.6, 23.9], [189, 8.721, 23.9], [192, 8.843, 23.9], [195, 8.964, 23.9], [198, 9.086, 23.9], [201, 9.207, 23.9], [204, 9.329, 23.9], [207, 9.45, 23.9], [210, 9.571, 23.9], [213, 9.693, 23.9], [216, 9.814, 23.9], [219, 9.936, 23.9], [222, 10.057, 23.9], [225, 10.179, 23.9], [228, 10.3, 23.9], [231, 10.421, 23.9], [234, 10.543, 23.9], [237, 10.664, 23.9], [240, 10.786, 23.9], [243, 10.907, 23.9], [246, 11.029, 23.9], [249, 11.15, 23.9], [252, 11.271, 23.9], [255, 11.393, 23.9], [258, 11.514, 23.9], [261, 11.636, 23.9], [264, 11.757, 23.9], [267, 11.879, 23.9], [270, 12, 23.9], [273, 12.121, 23.9], [276, 12.243, 23.9], [279, 12.364, 23.9], [282, 12.486, 23.9], [285, 12.607, 23.9], [288, 12.729, 23.9], [291, 12.85, 23.9], [294, 12.971, 23.9], [297, 13.093, 23.9], [300, 13.214, 23.9], [303, 13.336, 23.9], [306, 13.457, 23.9], [309, 13.579, 23.9], [312, 13.7, 23.9], [315, 13.821, 23.9], [318, 13.943, 23.9], [321, 14.064, 23.9], [324, 14.186, 23.9], [327, 14.307, 23.9], [330, 14.429, 23.9], [333, 14.55, 23.9], [336, 14.671, 23.9], [339, 14.793, 23.9], [342, 14.914, 23.9], [345, 15.036, 23.9], [348, 15.157, 23.9], [351, 15.279, 23.9], [354, 15.4, 23.9], [357, 15.4, 23.9], [360, 15.4, 23.9]] },
    { from: "house", to: "market", side: "east", wide: 2.8, line: [[0, 8.6, 23.9], [3, 8.6, 23.9], [6, 8.6, 23.9], [9, 8.721, 23.9], [12, 8.843, 23.9], [15, 8.964, 23.9], [18, 9.086, 23.9], [21, 9.207, 23.9], [24, 9.329, 23.9], [27, 9.45, 23.9], [30, 9.571, 23.9], [33, 9.693, 23.9], [36, 9.814, 23.9], [39, 9.936, 23.9], [42, 10.057, 23.9], [45, 10.179, 23.9], [48, 10.3, 23.9], [51, 10.421, 23.9], [54, 10.543, 23.9], [57, 10.664, 23.9], [60, 10.786, 23.9], [63, 10.907, 23.9], [66, 11.029, 23.9], [69, 11.15, 23.9], [72, 11.271, 23.9], [75, 11.393, 23.9], [78, 11.514, 23.9], [81, 11.636, 23.9], [84, 11.757, 23.9], [87, 11.879, 23.9], [90, 12, 23.9], [93, 12.121, 23.9], [96, 12.243, 23.9], [99, 12.364, 23.9], [102, 12.486, 23.9], [105, 12.607, 23.9], [108, 12.729, 23.9], [111, 12.85, 23.9], [114, 12.971, 23.9], [117, 13.093, 23.9], [120, 13.214, 23.9], [123, 13.336, 23.9], [126, 13.457, 23.9], [129, 13.579, 23.9], [132, 13.7, 23.9], [135, 13.821, 23.9], [138, 13.943, 23.9], [141, 14.064, 23.9], [144, 14.186, 23.9], [147, 14.307, 23.9], [150, 14.429, 23.9], [153, 14.55, 23.9], [156, 14.671, 23.9], [159, 14.793, 23.9], [162, 14.914, 23.9], [165, 15.036, 23.9], [168, 15.157, 23.9], [171, 15.279, 23.9], [174, 15.4, 23.9], [177, 15.4, 23.9], [180, 15.4, 23.9]] },
    { from: "market", to: "field", side: "west", wide: 2.8, line: [[180, 15.4, 23.9], [183, 15.4, 23.918], [186, 15.4, 23.972], [189, 15.496, 24.057], [192, 15.593, 24.17], [195, 15.689, 24.31], [198, 15.786, 24.472], [201, 15.882, 24.655], [204, 15.979, 24.853], [207, 16.075, 25.066], [210, 16.171, 25.29], [213, 16.268, 25.521], [216, 16.364, 25.757], [219, 16.461, 25.995], [222, 16.557, 26.232], [225, 16.654, 26.465], [228, 16.75, 26.69], [231, 16.846, 26.905], [234, 16.943, 27.107], [237, 17.039, 27.293], [240, 17.136, 27.459], [243, 17.232, 27.604], [246, 17.329, 27.723], [249, 17.425, 27.814], [252, 17.521, 27.874], [255, 17.618, 27.899], [258, 17.714, 27.9], [261, 17.811, 27.9], [264, 17.907, 27.9], [267, 18.004, 27.9], [270, 18.1, 27.9], [273, 18.196, 27.9], [276, 18.293, 27.9], [279, 18.389, 27.9], [282, 18.486, 27.9], [285, 18.582, 27.9], [288, 18.679, 27.9], [291, 18.775, 27.9], [294, 18.871, 27.9], [297, 18.968, 27.9], [300, 19.064, 27.9], [303, 19.161, 27.9], [306, 19.257, 27.9], [309, 19.354, 27.9], [312, 19.45, 27.9], [315, 19.546, 27.9], [318, 19.643, 27.9], [321, 19.739, 27.9], [324, 19.836, 27.9], [327, 19.932, 27.9], [330, 20.029, 27.9], [333, 20.125, 27.9], [336, 20.221, 27.9], [339, 20.318, 27.9], [342, 20.414, 27.9], [345, 20.511, 27.9], [348, 20.607, 27.9], [351, 20.704, 27.9], [354, 20.8, 27.9], [357, 20.8, 27.9], [360, 20.8, 27.9]] },
    { from: "market", to: "field", side: "east", wide: 2.8, line: [[0, 15.4, 23.9], [3, 15.4, 23.918], [6, 15.4, 23.972], [9, 15.496, 24.057], [12, 15.593, 24.17], [15, 15.689, 24.31], [18, 15.786, 24.472], [21, 15.882, 24.655], [24, 15.979, 24.853], [27, 16.075, 25.066], [30, 16.171, 25.29], [33, 16.268, 25.521], [36, 16.364, 25.757], [39, 16.461, 25.995], [42, 16.557, 26.232], [45, 16.654, 26.465], [48, 16.75, 26.69], [51, 16.846, 26.905], [54, 16.943, 27.107], [57, 17.039, 27.293], [60, 17.136, 27.459], [63, 17.232, 27.604], [66, 17.329, 27.723], [69, 17.425, 27.814], [72, 17.521, 27.874], [75, 17.618, 27.899], [78, 17.714, 27.9], [81, 17.811, 27.9], [84, 17.907, 27.9], [87, 18.004, 27.9], [90, 18.1, 27.9], [93, 18.196, 27.9], [96, 18.293, 27.9], [99, 18.389, 27.9], [102, 18.486, 27.9], [105, 18.582, 27.9], [108, 18.679, 27.9], [111, 18.775, 27.9], [114, 18.871, 27.9], [117, 18.968, 27.9], [120, 19.064, 27.9], [123, 19.161, 27.9], [126, 19.257, 27.9], [129, 19.354, 27.9], [132, 19.45, 27.9], [135, 19.546, 27.9], [138, 19.643, 27.9], [141, 19.739, 27.9], [144, 19.836, 27.9], [147, 19.932, 27.9], [150, 20.029, 27.9], [153, 20.125, 27.9], [156, 20.221, 27.9], [159, 20.318, 27.9], [162, 20.414, 27.9], [165, 20.511, 27.9], [168, 20.607, 27.9], [171, 20.704, 27.9], [174, 20.8, 27.9], [177, 20.8, 27.9], [180, 20.8, 27.9]] },
    { from: "field", to: "voice", side: "west", wide: 2.8, line: [[180, 20.8, 27.9], [183, 20.8, 27.9], [186, 20.8, 27.901], [189, 20.961, 27.902], [192, 21.121, 27.904], [195, 21.282, 27.906], [198, 21.443, 27.908], [201, 21.604, 27.911], [204, 21.764, 27.915], [207, 21.925, 27.918], [210, 22.086, 27.922], [213, 22.246, 27.927], [216, 22.407, 27.931], [219, 22.568, 27.936], [222, 22.729, 27.941], [225, 22.889, 27.947], [228, 23.05, 27.953], [231, 23.211, 27.959], [234, 23.371, 27.965], [237, 23.532, 27.971], [240, 23.693, 27.978], [243, 23.854, 27.985], [246, 24.014, 27.991], [249, 24.175, 27.999], [252, 24.336, 28.006], [255, 24.496, 28.013], [258, 24.657, 28.02], [261, 24.818, 28.028], [264, 24.979, 28.035], [267, 25.139, 28.043], [270, 25.3, 28.05], [273, 25.461, 28.058], [276, 25.621, 28.065], [279, 25.782, 28.072], [282, 25.943, 28.08], [285, 26.104, 28.087], [288, 26.264, 28.094], [291, 26.425, 28.102], [294, 26.586, 28.109], [297, 26.746, 28.116], [300, 26.907, 28.122], [303, 27.068, 28.129], [306, 27.229, 28.135], [309, 27.389, 28.141], [312, 27.55, 28.147], [315, 27.711, 28.153], [318, 27.871, 28.159], [321, 28.032, 28.164], [324, 28.193, 28.169], [327, 28.354, 28.173], [330, 28.514, 28.178], [333, 28.675, 28.182], [336, 28.836, 28.185], [339, 28.996, 28.189], [342, 29.157, 28.192], [345, 29.318, 28.194], [348, 29.479, 28.196], [351, 29.639, 28.198], [354, 29.8, 28.199], [357, 29.8, 28.2], [360, 29.8, 28.2]] },
    { from: "field", to: "voice", side: "east", wide: 2.8, line: [[0, 20.8, 27.9], [3, 20.8, 27.9], [6, 20.8, 27.901], [9, 20.961, 27.902], [12, 21.121, 27.904], [15, 21.282, 27.906], [18, 21.443, 27.908], [21, 21.604, 27.911], [24, 21.764, 27.915], [27, 21.925, 27.918], [30, 22.086, 27.922], [33, 22.246, 27.927], [36, 22.407, 27.931], [39, 22.568, 27.936], [42, 22.729, 27.941], [45, 22.889, 27.947], [48, 23.05, 27.953], [51, 23.211, 27.959], [54, 23.371, 27.965], [57, 23.532, 27.971], [60, 23.693, 27.978], [63, 23.854, 27.985], [66, 24.014, 27.991], [69, 24.175, 27.999], [72, 24.336, 28.006], [75, 24.496, 28.013], [78, 24.657, 28.02], [81, 24.818, 28.028], [84, 24.979, 28.035], [87, 25.139, 28.043], [90, 25.3, 28.05], [93, 25.461, 28.058], [96, 25.621, 28.065], [99, 25.782, 28.072], [102, 25.943, 28.08], [105, 26.104, 28.087], [108, 26.264, 28.094], [111, 26.425, 28.102], [114, 26.586, 28.109], [117, 26.746, 28.116], [120, 26.907, 28.122], [123, 27.068, 28.129], [126, 27.229, 28.135], [129, 27.389, 28.141], [132, 27.55, 28.147], [135, 27.711, 28.153], [138, 27.871, 28.159], [141, 28.032, 28.164], [144, 28.193, 28.169], [147, 28.354, 28.173], [150, 28.514, 28.178], [153, 28.675, 28.182], [156, 28.836, 28.185], [159, 28.996, 28.189], [162, 29.157, 28.192], [165, 29.318, 28.194], [168, 29.479, 28.196], [171, 29.639, 28.198], [174, 29.8, 28.199], [177, 29.8, 28.2], [180, 29.8, 28.2]] },
    { from: "voice", to: "body", side: "west", wide: 2.8, line: [[180, 29.8, 28.2], [183, 29.8, 28.2], [186, 29.8, 28.199], [189, 29.989, 28.199], [192, 30.179, 28.198], [195, 30.368, 28.196], [198, 30.557, 28.194], [201, 30.746, 28.193], [204, 30.936, 28.19], [207, 31.125, 28.188], [210, 31.314, 28.185], [213, 31.504, 28.182], [216, 31.693, 28.179], [219, 31.882, 28.176], [222, 32.071, 28.172], [225, 32.261, 28.169], [228, 32.45, 28.165], [231, 32.639, 28.161], [234, 32.829, 28.157], [237, 33.018, 28.153], [240, 33.207, 28.148], [243, 33.396, 28.144], [246, 33.586, 28.139], [249, 33.775, 28.134], [252, 33.964, 28.13], [255, 34.154, 28.125], [258, 34.343, 28.12], [261, 34.532, 28.115], [264, 34.721, 28.11], [267, 34.911, 28.105], [270, 35.1, 28.1], [273, 35.289, 28.095], [276, 35.479, 28.09], [279, 35.668, 28.085], [282, 35.857, 28.08], [285, 36.046, 28.075], [288, 36.236, 28.07], [291, 36.425, 28.066], [294, 36.614, 28.061], [297, 36.804, 28.056], [300, 36.993, 28.052], [303, 37.182, 28.048], [306, 37.371, 28.043], [309, 37.561, 28.039], [312, 37.75, 28.035], [315, 37.939, 28.031], [318, 38.129, 28.028], [321, 38.318, 28.024], [324, 38.507, 28.021], [327, 38.696, 28.018], [330, 38.886, 28.015], [333, 39.075, 28.012], [336, 39.264, 28.01], [339, 39.454, 28.008], [342, 39.643, 28.006], [345, 39.832, 28.004], [348, 40.021, 28.003], [351, 40.211, 28.002], [354, 40.4, 28.001], [357, 40.4, 28], [360, 40.4, 28]] },
    { from: "voice", to: "body", side: "east", wide: 2.8, line: [[0, 29.8, 28.2], [3, 29.8, 28.2], [6, 29.8, 28.199], [9, 29.989, 28.199], [12, 30.179, 28.198], [15, 30.368, 28.196], [18, 30.557, 28.194], [21, 30.746, 28.193], [24, 30.936, 28.19], [27, 31.125, 28.188], [30, 31.314, 28.185], [33, 31.504, 28.182], [36, 31.693, 28.179], [39, 31.882, 28.176], [42, 32.071, 28.172], [45, 32.261, 28.169], [48, 32.45, 28.165], [51, 32.639, 28.161], [54, 32.829, 28.157], [57, 33.018, 28.153], [60, 33.207, 28.148], [63, 33.396, 28.144], [66, 33.586, 28.139], [69, 33.775, 28.134], [72, 33.964, 28.13], [75, 34.154, 28.125], [78, 34.343, 28.12], [81, 34.532, 28.115], [84, 34.721, 28.11], [87, 34.911, 28.105], [90, 35.1, 28.1], [93, 35.289, 28.095], [96, 35.479, 28.09], [99, 35.668, 28.085], [102, 35.857, 28.08], [105, 36.046, 28.075], [108, 36.236, 28.07], [111, 36.425, 28.066], [114, 36.614, 28.061], [117, 36.804, 28.056], [120, 36.993, 28.052], [123, 37.182, 28.048], [126, 37.371, 28.043], [129, 37.561, 28.039], [132, 37.75, 28.035], [135, 37.939, 28.031], [138, 38.129, 28.028], [141, 38.318, 28.024], [144, 38.507, 28.021], [147, 38.696, 28.018], [150, 38.886, 28.015], [153, 39.075, 28.012], [156, 39.264, 28.01], [159, 39.454, 28.008], [162, 39.643, 28.006], [165, 39.832, 28.004], [168, 40.021, 28.003], [171, 40.211, 28.002], [174, 40.4, 28.001], [177, 40.4, 28], [180, 40.4, 28]] },
    { from: "body", to: "sky", side: "west", wide: 2.8, line: [[180, 40.4, 28], [183, 40.4, 27.999], [186, 40.4, 27.998], [189, 40.507, 27.995], [192, 40.614, 27.991], [195, 40.721, 27.986], [198, 40.829, 27.98], [201, 40.936, 27.974], [204, 41.043, 27.966], [207, 41.15, 27.958], [210, 41.257, 27.948], [213, 41.364, 27.938], [216, 41.471, 27.927], [219, 41.579, 27.916], [222, 41.686, 27.904], [225, 41.793, 27.891], [228, 41.9, 27.877], [231, 42.007, 27.863], [234, 42.114, 27.849], [237, 42.221, 27.834], [240, 42.329, 27.819], [243, 42.436, 27.803], [246, 42.543, 27.787], [249, 42.65, 27.77], [252, 42.757, 27.754], [255, 42.864, 27.737], [258, 42.971, 27.72], [261, 43.079, 27.702], [264, 43.186, 27.685], [267, 43.293, 27.668], [270, 43.4, 27.65], [273, 43.507, 27.633], [276, 43.614, 27.615], [279, 43.721, 27.598], [282, 43.829, 27.58], [285, 43.936, 27.563], [288, 44.043, 27.546], [291, 44.15, 27.53], [294, 44.257, 27.513], [297, 44.364, 27.497], [300, 44.471, 27.482], [303, 44.579, 27.466], [306, 44.686, 27.451], [309, 44.793, 27.437], [312, 44.9, 27.423], [315, 45.007, 27.409], [318, 45.114, 27.397], [321, 45.221, 27.384], [324, 45.329, 27.373], [327, 45.436, 27.362], [330, 45.543, 27.352], [333, 45.65, 27.343], [336, 45.757, 27.334], [339, 45.864, 27.326], [342, 45.971, 27.32], [345, 46.079, 27.314], [348, 46.186, 27.309], [351, 46.293, 27.305], [354, 46.4, 27.302], [357, 46.4, 27.301], [360, 46.4, 27.3]] },
    { from: "body", to: "sky", side: "east", wide: 2.8, line: [[0, 40.4, 28], [3, 40.4, 27.999], [6, 40.4, 27.998], [9, 40.507, 27.995], [12, 40.614, 27.991], [15, 40.721, 27.986], [18, 40.829, 27.98], [21, 40.936, 27.974], [24, 41.043, 27.966], [27, 41.15, 27.958], [30, 41.257, 27.948], [33, 41.364, 27.938], [36, 41.471, 27.927], [39, 41.579, 27.916], [42, 41.686, 27.904], [45, 41.793, 27.891], [48, 41.9, 27.877], [51, 42.007, 27.863], [54, 42.114, 27.849], [57, 42.221, 27.834], [60, 42.329, 27.819], [63, 42.436, 27.803], [66, 42.543, 27.787], [69, 42.65, 27.77], [72, 42.757, 27.754], [75, 42.864, 27.737], [78, 42.971, 27.72], [81, 43.079, 27.702], [84, 43.186, 27.685], [87, 43.293, 27.668], [90, 43.4, 27.65], [93, 43.507, 27.633], [96, 43.614, 27.615], [99, 43.721, 27.598], [102, 43.829, 27.58], [105, 43.936, 27.563], [108, 44.043, 27.546], [111, 44.15, 27.53], [114, 44.257, 27.513], [117, 44.364, 27.497], [120, 44.471, 27.482], [123, 44.579, 27.466], [126, 44.686, 27.451], [129, 44.793, 27.437], [132, 44.9, 27.423], [135, 45.007, 27.409], [138, 45.114, 27.397], [141, 45.221, 27.384], [144, 45.329, 27.373], [147, 45.436, 27.362], [150, 45.543, 27.352], [153, 45.65, 27.343], [156, 45.757, 27.334], [159, 45.864, 27.326], [162, 45.971, 27.32], [165, 46.079, 27.314], [168, 46.186, 27.309], [171, 46.293, 27.305], [174, 46.4, 27.302], [177, 46.4, 27.301], [180, 46.4, 27.3]] },
    { from: "sky", to: "lamp", side: "west", wide: 2.8, line: [[180, 46.4, 27.3], [183, 46.4, 27.298], [186, 46.4, 27.294], [189, 46.571, 27.286], [192, 46.743, 27.276], [195, 46.914, 27.263], [198, 47.086, 27.247], [201, 47.257, 27.229], [204, 47.429, 27.208], [207, 47.6, 27.185], [210, 47.771, 27.159], [213, 47.943, 27.132], [216, 48.114, 27.102], [219, 48.286, 27.071], [222, 48.457, 27.038], [225, 48.629, 27.003], [228, 48.8, 26.967], [231, 48.971, 26.929], [234, 49.143, 26.89], [237, 49.314, 26.849], [240, 49.486, 26.807], [243, 49.657, 26.765], [246, 49.829, 26.721], [249, 50, 26.677], [252, 50.171, 26.631], [255, 50.343, 26.585], [258, 50.514, 26.539], [261, 50.686, 26.492], [264, 50.857, 26.445], [267, 51.029, 26.398], [270, 51.2, 26.35], [273, 51.371, 26.303], [276, 51.543, 26.255], [279, 51.714, 26.208], [282, 51.886, 26.161], [285, 52.057, 26.115], [288, 52.229, 26.069], [291, 52.4, 26.024], [294, 52.571, 25.979], [297, 52.743, 25.935], [300, 52.914, 25.893], [303, 53.086, 25.851], [306, 53.257, 25.81], [309, 53.429, 25.771], [312, 53.6, 25.733], [315, 53.771, 25.697], [318, 53.943, 25.662], [321, 54.114, 25.629], [324, 54.286, 25.598], [327, 54.457, 25.568], [330, 54.629, 25.541], [333, 54.8, 25.515], [336, 54.971, 25.492], [339, 55.143, 25.472], [342, 55.314, 25.453], [345, 55.486, 25.437], [348, 55.657, 25.424], [351, 55.829, 25.414], [354, 56, 25.406], [357, 56, 25.402], [360, 56, 25.4]] },
    { from: "sky", to: "lamp", side: "east", wide: 2.8, line: [[0, 46.4, 27.3], [3, 46.4, 27.298], [6, 46.4, 27.294], [9, 46.571, 27.286], [12, 46.743, 27.276], [15, 46.914, 27.263], [18, 47.086, 27.247], [21, 47.257, 27.229], [24, 47.429, 27.208], [27, 47.6, 27.185], [30, 47.771, 27.159], [33, 47.943, 27.132], [36, 48.114, 27.102], [39, 48.286, 27.071], [42, 48.457, 27.038], [45, 48.629, 27.003], [48, 48.8, 26.967], [51, 48.971, 26.929], [54, 49.143, 26.89], [57, 49.314, 26.849], [60, 49.486, 26.807], [63, 49.657, 26.765], [66, 49.829, 26.721], [69, 50, 26.677], [72, 50.171, 26.631], [75, 50.343, 26.585], [78, 50.514, 26.539], [81, 50.686, 26.492], [84, 50.857, 26.445], [87, 51.029, 26.398], [90, 51.2, 26.35], [93, 51.371, 26.303], [96, 51.543, 26.255], [99, 51.714, 26.208], [102, 51.886, 26.161], [105, 52.057, 26.115], [108, 52.229, 26.069], [111, 52.4, 26.024], [114, 52.571, 25.979], [117, 52.743, 25.935], [120, 52.914, 25.893], [123, 53.086, 25.851], [126, 53.257, 25.81], [129, 53.429, 25.771], [132, 53.6, 25.733], [135, 53.771, 25.697], [138, 53.943, 25.662], [141, 54.114, 25.629], [144, 54.286, 25.598], [147, 54.457, 25.568], [150, 54.629, 25.541], [153, 54.8, 25.515], [156, 54.971, 25.492], [159, 55.143, 25.472], [162, 55.314, 25.453], [165, 55.486, 25.437], [168, 55.657, 25.424], [171, 55.829, 25.414], [174, 56, 25.406], [177, 56, 25.402], [180, 56, 25.4]] },
    { from: "lamp", to: "crown", side: "west", wide: 2.8, line: [[180, 56, 25.4], [183, 56, 25.4], [186, 56, 25.4], [189, 56.158, 25.4], [192, 56.315, 25.4], [195, 56.473, 25.4], [198, 56.63, 25.4], [201, 56.788, 25.4], [204, 56.945, 25.4], [207, 57.103, 25.4], [210, 57.26, 25.4], [213, 57.418, 25.4], [216, 57.575, 25.4], [219, 57.733, 25.4], [222, 57.89, 25.4], [225, 58.048, 25.4], [228, 58.205, 25.4], [231, 58.363, 25.4], [234, 58.52, 25.4], [237, 58.678, 25.4], [240, 58.835, 25.4], [243, 58.993, 25.4], [246, 59.15, 25.4], [249, 59.308, 25.4], [252, 59.465, 25.4], [255, 59.623, 25.4], [258, 59.78, 25.382], [261, 59.938, 25.312], [264, 60.095, 25.191], [267, 60.253, 25.024], [270, 60.41, 24.813], [273, 60.568, 24.562], [276, 60.725, 24.273], [279, 60.883, 23.952], [282, 61.04, 23.6], [285, 61.198, 23.221], [288, 61.355, 22.819], [291, 61.513, 22.396], [294, 61.67, 21.957], [297, 61.828, 21.505], [300, 61.985, 21.042], [303, 62.143, 20.573], [306, 62.3, 20.1], [309, 62.458, 19.627], [312, 62.615, 19.158], [315, 62.773, 18.695], [318, 62.93, 18.243], [321, 63.088, 17.804], [324, 63.245, 17.381], [327, 63.403, 16.979], [330, 63.56, 16.6], [333, 63.718, 16.249], [336, 63.875, 15.927], [339, 64.033, 15.639], [342, 64.19, 15.387], [345, 64.348, 15.176], [348, 64.505, 15.009], [351, 64.662, 14.888], [354, 64.82, 14.818], [357, 64.82, 14.8], [360, 64.82, 14.8]] },
    { from: "lamp", to: "crown", side: "east", wide: 2.8, line: [[0, 56, 25.4], [3, 56, 25.4], [6, 56, 25.4], [9, 56.158, 25.4], [12, 56.315, 25.4], [15, 56.473, 25.4], [18, 56.63, 25.4], [21, 56.788, 25.4], [24, 56.945, 25.4], [27, 57.103, 25.4], [30, 57.26, 25.4], [33, 57.418, 25.4], [36, 57.575, 25.4], [39, 57.733, 25.4], [42, 57.89, 25.4], [45, 58.048, 25.4], [48, 58.205, 25.4], [51, 58.363, 25.4], [54, 58.52, 25.4], [57, 58.678, 25.4], [60, 58.835, 25.4], [63, 58.993, 25.4], [66, 59.15, 25.4], [69, 59.308, 25.4], [72, 59.465, 25.4], [75, 59.623, 25.4], [78, 59.78, 25.382], [81, 59.938, 25.312], [84, 60.095, 25.191], [87, 60.253, 25.024], [90, 60.41, 24.813], [93, 60.568, 24.562], [96, 60.725, 24.273], [99, 60.883, 23.952], [102, 61.04, 23.6], [105, 61.198, 23.221], [108, 61.355, 22.819], [111, 61.513, 22.396], [114, 61.67, 21.957], [117, 61.828, 21.505], [120, 61.985, 21.042], [123, 62.143, 20.573], [126, 62.3, 20.1], [129, 62.458, 19.627], [132, 62.615, 19.158], [135, 62.773, 18.695], [138, 62.93, 18.243], [141, 63.088, 17.804], [144, 63.245, 17.381], [147, 63.403, 16.979], [150, 63.56, 16.6], [153, 63.718, 16.249], [156, 63.875, 15.927], [159, 64.033, 15.639], [162, 64.19, 15.387], [165, 64.348, 15.176], [168, 64.505, 15.009], [171, 64.662, 14.888], [174, 64.82, 14.818], [177, 64.82, 14.8], [180, 64.82, 14.8]] }
  ],
  stairs: [{ side: "west", wide: 2.8, line: [[189.2, 0, 57], [189.975, 0.438, 56.996], [190.75, 0.875, 56.983], [191.525, 1.313, 56.962], [192.3, 1.75, 56.933], [193.075, 2.188, 56.897], [193.85, 2.625, 56.854], [194.625, 3.063, 56.805], [195.4, 3.5, 56.75], [196.175, 3.938, 56.69], [196.95, 4.375, 56.625], [197.725, 4.813, 56.555], [198.5, 5.133, 56.482], [199.275, 5.133, 56.404], [200.05, 5.425, 56.324], [200.825, 5.863, 56.241], [201.6, 6.3, 56.155], [202.375, 6.738, 56.068], [203.15, 7.175, 55.979], [203.925, 7.613, 55.89], [204.7, 8.05, 55.8], [205.475, 8.488, 55.71], [206.25, 8.925, 55.621], [207.025, 9.363, 55.532], [207.8, 9.8, 55.445], [208.575, 10.238, 55.359], [209.35, 10.267, 55.276], [210.125, 10.413, 55.196], [210.9, 10.85, 55.118], [211.675, 11.288, 55.045], [212.45, 11.725, 54.975], [213.225, 12.163, 54.91], [214, 12.6, 54.85], [214.775, 13.038, 54.795], [215.55, 13.475, 54.746], [216.325, 13.913, 54.703], [217.1, 14.35, 54.667], [217.875, 14.788, 54.639], [218.65, 15.225, 54.617], [219.425, 15.4, 54.604], [220.2, 15.4, 54.6]] }, { side: "east", wide: 2.8, line: [[170.8, 0, 57], [170.025, 0.438, 56.996], [169.25, 0.875, 56.983], [168.475, 1.313, 56.962], [167.7, 1.75, 56.933], [166.925, 2.188, 56.897], [166.15, 2.625, 56.854], [165.375, 3.063, 56.805], [164.6, 3.5, 56.75], [163.825, 3.938, 56.69], [163.05, 4.375, 56.625], [162.275, 4.813, 56.555], [161.5, 5.133, 56.482], [160.725, 5.133, 56.404], [159.95, 5.425, 56.324], [159.175, 5.863, 56.241], [158.4, 6.3, 56.155], [157.625, 6.738, 56.068], [156.85, 7.175, 55.979], [156.075, 7.613, 55.89], [155.3, 8.05, 55.8], [154.525, 8.488, 55.71], [153.75, 8.925, 55.621], [152.975, 9.363, 55.532], [152.2, 9.8, 55.445], [151.425, 10.238, 55.359], [150.65, 10.267, 55.276], [149.875, 10.413, 55.196], [149.1, 10.85, 55.118], [148.325, 11.288, 55.045], [147.55, 11.725, 54.975], [146.775, 12.163, 54.91], [146, 12.6, 54.85], [145.225, 13.038, 54.795], [144.45, 13.475, 54.746], [143.675, 13.913, 54.703], [142.9, 14.35, 54.667], [142.125, 14.788, 54.639], [141.35, 15.225, 54.617], [140.575, 15.4, 54.604], [139.8, 15.4, 54.6]] }],
  stands: [
    { level: "house", room: "house-east", id: "house-east-1", x: 8.079, z: -17.857, r: 0.55, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-2", x: 4.005, z: -12.368, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-3", x: 6.645, z: -11.173, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-4", x: 14.153, z: -13.559, r: 0.55, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-5", x: 8.326, z: -9.983, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-6", x: 10.331, z: -7.891, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-7", x: 18.187, z: -7.306, r: 0.55, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-8", x: 11.448, z: -6.16, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-9", x: 12.528, z: -3.471, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-10", x: 19.6, z: 0, r: 0.55, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-11", x: 12.919, z: -1.449, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-12", x: 12.919, z: 1.449, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-13", x: 18.187, z: 7.306, r: 0.55, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-14", x: 12.528, z: 3.471, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-15", x: 11.448, z: 6.16, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-16", x: 14.153, z: 13.559, r: 0.55, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-17", x: 10.331, z: 7.891, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-18", x: 8.326, z: 9.984, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-19", x: 8.079, z: 17.858, r: 0.55, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-20", x: 6.645, z: 11.173, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-east", id: "house-east-21", x: 4.005, z: 12.368, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-1", x: -8.079, z: -17.857, r: 0.55, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-2", x: -4.005, z: -12.368, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-3", x: -6.645, z: -11.173, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-4", x: -14.153, z: -13.559, r: 0.55, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-5", x: -8.326, z: -9.983, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-6", x: -10.331, z: -7.891, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-7", x: -18.187, z: -7.306, r: 0.55, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-8", x: -11.448, z: -6.16, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-9", x: -12.528, z: -3.471, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-10", x: -19.6, z: 0, r: 0.55, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-11", x: -12.919, z: -1.449, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-12", x: -12.919, z: 1.449, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-13", x: -18.187, z: 7.306, r: 0.55, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-14", x: -12.528, z: 3.471, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-15", x: -11.448, z: 6.16, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-16", x: -14.153, z: 13.559, r: 0.55, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-17", x: -10.331, z: 7.891, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-18", x: -8.326, z: 9.984, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-19", x: -8.079, z: 17.858, r: 0.55, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-20", x: -6.645, z: 11.173, r: 0.4, floor: 8.6 },
    { level: "house", room: "house-west", id: "house-west-21", x: -4.005, z: 12.368, r: 0.4, floor: 8.6 },
    { level: "market", room: "market-east", id: "market-east-1", x: 6.674, z: -19.066, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-east", id: "market-east-2", x: 13.741, z: -14.807, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-east", id: "market-east-3", x: 18.515, z: -8.077, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-east", id: "market-east-4", x: 20.2, z: 0, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-east", id: "market-east-5", x: 18.515, z: 8.077, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-east", id: "market-east-6", x: 13.741, z: 14.807, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-east", id: "market-east-7", x: 6.674, z: 19.066, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-east", id: "market-east-8", x: 6.438, z: -13.104, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-east", id: "market-east-9", x: 11.458, z: -9.049, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-east", id: "market-east-10", x: 14.239, z: -3.226, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-east", id: "market-east-11", x: 14.239, z: 3.226, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-east", id: "market-east-12", x: 11.458, z: 9.049, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-east", id: "market-east-13", x: 6.438, z: 13.104, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-west", id: "market-west-1", x: -6.674, z: -19.066, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-west", id: "market-west-2", x: -13.741, z: -14.807, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-west", id: "market-west-3", x: -18.515, z: -8.077, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-west", id: "market-west-4", x: -20.2, z: 0, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-west", id: "market-west-5", x: -18.515, z: 8.077, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-west", id: "market-west-6", x: -13.741, z: 14.807, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-west", id: "market-west-7", x: -6.674, z: 19.066, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-west", id: "market-west-8", x: -6.438, z: -13.104, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-west", id: "market-west-9", x: -11.458, z: -9.049, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-west", id: "market-west-10", x: -14.239, z: -3.226, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-west", id: "market-west-11", x: -14.239, z: 3.226, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-west", id: "market-west-12", x: -11.458, z: 9.049, r: 0.5, floor: 15.4 },
    { level: "market", room: "market-west", id: "market-west-13", x: -6.438, z: 13.104, r: 0.5, floor: 15.4 },
    { level: "field", room: "field-east", id: "field-east-1", x: 8.743, z: -20.623, r: 0.55, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-2", x: 6.011, z: -14.178, r: 0.4, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-3", x: 15.025, z: -16.614, r: 0.55, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-4", x: 9.469, z: -14.835, r: 0.5, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-5", x: 10.33, z: -11.422, r: 0.4, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-6", x: 19.643, z: -10.766, r: 0.55, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-7", x: 13.812, z: -10.908, r: 0.5, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-8", x: 13.505, z: -7.401, r: 0.4, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-9", x: 22.088, z: -3.726, r: 0.55, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-10", x: 16.626, z: -5.773, r: 0.5, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-11", x: 15.186, z: -2.562, r: 0.4, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-12", x: 22.088, z: 3.726, r: 0.55, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-13", x: 17.6, z: 0, r: 0.5, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-14", x: 15.186, z: 2.562, r: 0.4, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-15", x: 19.643, z: 10.766, r: 0.55, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-16", x: 16.626, z: 5.774, r: 0.5, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-17", x: 13.505, z: 7.401, r: 0.4, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-18", x: 15.025, z: 16.614, r: 0.55, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-19", x: 13.812, z: 10.908, r: 0.5, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-20", x: 10.33, z: 11.422, r: 0.4, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-21", x: 8.743, z: 20.623, r: 0.55, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-22", x: 9.469, z: 14.835, r: 0.5, floor: 20.8 },
    { level: "field", room: "field-east", id: "field-east-23", x: 6.011, z: 14.178, r: 0.4, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-1", x: -8.743, z: -20.623, r: 0.55, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-2", x: -6.011, z: -14.178, r: 0.4, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-3", x: -15.025, z: -16.614, r: 0.55, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-4", x: -9.469, z: -14.835, r: 0.5, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-5", x: -10.33, z: -11.422, r: 0.4, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-6", x: -19.643, z: -10.766, r: 0.55, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-7", x: -13.812, z: -10.908, r: 0.5, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-8", x: -13.505, z: -7.401, r: 0.4, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-9", x: -22.088, z: -3.726, r: 0.55, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-10", x: -16.626, z: -5.773, r: 0.5, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-11", x: -15.185, z: -2.562, r: 0.4, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-12", x: -22.088, z: 3.726, r: 0.55, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-13", x: -17.6, z: 0, r: 0.5, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-14", x: -15.185, z: 2.562, r: 0.4, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-15", x: -19.643, z: 10.766, r: 0.55, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-16", x: -16.626, z: 5.774, r: 0.5, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-17", x: -13.505, z: 7.401, r: 0.4, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-18", x: -15.025, z: 16.614, r: 0.55, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-19", x: -13.812, z: 10.908, r: 0.5, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-20", x: -10.33, z: 11.422, r: 0.4, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-21", x: -8.743, z: 20.623, r: 0.55, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-22", x: -9.469, z: 14.835, r: 0.5, floor: 20.8 },
    { level: "field", room: "field-west", id: "field-west-23", x: -6.011, z: 14.178, r: 0.4, floor: 20.8 },
    { level: "voice", room: "voice-east", id: "voice-east-1", x: 4.887, z: -13.166, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-2", x: 7.079, z: -19.072, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-3", x: 7.671, z: -11.249, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-4", x: 11.22, z: -16.454, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-5", x: 12.308, z: -10.997, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-6", x: 17.006, z: -15.195, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-7", x: 15.7, z: -8.296, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-8", x: 21.27, z: -11.24, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-9", x: 14.775, z: -3.664, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-10", x: 20.89, z: -5.18, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-11", x: 13.25, z: 0, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-12", x: 19.55, z: 0, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-13", x: 14.775, z: 3.664, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-14", x: 20.89, z: 5.18, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-15", x: 15.7, z: 8.297, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-16", x: 21.27, z: 11.24, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-17", x: 12.308, z: 10.998, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-18", x: 17.006, z: 15.195, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-19", x: 7.671, z: 11.249, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-20", x: 11.22, z: 16.454, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-21", x: 4.887, z: 13.166, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-east", id: "voice-east-22", x: 7.079, z: 19.072, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-1", x: -4.887, z: -13.166, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-2", x: -7.079, z: -19.072, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-3", x: -7.671, z: -11.249, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-4", x: -11.22, z: -16.454, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-5", x: -12.308, z: -10.997, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-6", x: -17.006, z: -15.195, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-7", x: -15.699, z: -8.296, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-8", x: -21.269, z: -11.24, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-9", x: -14.775, z: -3.664, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-10", x: -20.89, z: -5.18, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-11", x: -13.25, z: 0, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-12", x: -19.55, z: 0, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-13", x: -14.775, z: 3.664, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-14", x: -20.89, z: 5.18, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-15", x: -15.699, z: 8.297, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-16", x: -21.269, z: 11.24, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-17", x: -12.308, z: 10.998, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-18", x: -17.006, z: 15.195, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-19", x: -7.671, z: 11.249, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-20", x: -11.22, z: 16.454, r: 0.55, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-21", x: -4.887, z: 13.166, r: 0.45, floor: 29.8 },
    { level: "voice", room: "voice-west", id: "voice-west-22", x: -7.079, z: 19.072, r: 0.55, floor: 29.8 },
    { level: "body", room: "body-east", id: "body-east-1", x: 9.921, z: -17.45, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-2", x: 8.801, z: -14.935, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-3", x: 5.209, z: -16.534, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-4", x: 6.329, z: -19.049, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-5", x: 15.86, z: -12.675, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-6", x: 13.63, z: -10.444, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-7", x: 10.444, z: -13.63, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-8", x: 12.675, z: -15.86, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-9", x: 19.326, z: -5.89, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-10", x: 16.581, z: -4.724, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-11", x: 14.917, z: -8.645, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-12", x: 17.662, z: -9.811, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-13", x: 20.522, z: 2.744, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-14", x: 16.679, z: 2.744, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-15", x: 16.679, z: -2.744, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-16", x: 20.522, z: -2.744, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-17", x: 17.662, z: 9.811, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-18", x: 14.917, z: 8.645, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-19", x: 16.581, z: 4.724, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-20", x: 19.326, z: 5.89, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-21", x: 12.675, z: 15.86, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-22", x: 10.444, z: 13.63, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-23", x: 13.63, z: 10.444, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-24", x: 15.86, z: 12.675, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-25", x: 6.329, z: 19.049, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-26", x: 5.209, z: 16.534, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-27", x: 8.801, z: 14.935, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-east", id: "body-east-28", x: 9.921, z: 17.45, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-1", x: -9.921, z: -17.45, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-2", x: -8.801, z: -14.935, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-3", x: -5.209, z: -16.534, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-4", x: -6.329, z: -19.049, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-5", x: -15.86, z: -12.675, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-6", x: -13.63, z: -10.444, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-7", x: -10.444, z: -13.63, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-8", x: -12.675, z: -15.86, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-9", x: -19.326, z: -5.89, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-10", x: -16.581, z: -4.724, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-11", x: -14.916, z: -8.645, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-12", x: -17.662, z: -9.811, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-13", x: -20.521, z: 2.744, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-14", x: -16.678, z: 2.744, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-15", x: -16.678, z: -2.744, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-16", x: -20.521, z: -2.744, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-17", x: -17.662, z: 9.811, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-18", x: -14.916, z: 8.645, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-19", x: -16.581, z: 4.724, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-20", x: -19.326, z: 5.89, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-21", x: -12.675, z: 15.86, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-22", x: -10.444, z: 13.63, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-23", x: -13.63, z: 10.444, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-24", x: -15.86, z: 12.675, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-25", x: -6.329, z: 19.049, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-26", x: -5.209, z: 16.534, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-27", x: -8.801, z: 14.935, r: 0.35, floor: 40.4 },
    { level: "body", room: "body-west", id: "body-west-28", x: -9.921, z: 17.45, r: 0.35, floor: 40.4 },
    { level: "sky", room: "sky-east", id: "sky-east-1", x: 5.317, z: -11.753, r: 0.5, floor: 46.4 },
    { level: "sky", room: "sky-east", id: "sky-east-2", x: 9.315, z: -8.924, r: 0.5, floor: 46.4 },
    { level: "sky", room: "sky-east", id: "sky-east-3", x: 11.97, z: -4.809, r: 0.5, floor: 46.4 },
    { level: "sky", room: "sky-east", id: "sky-east-4", x: 12.9, z: 0, r: 0.5, floor: 46.4 },
    { level: "sky", room: "sky-east", id: "sky-east-5", x: 11.97, z: 4.809, r: 0.5, floor: 46.4 },
    { level: "sky", room: "sky-east", id: "sky-east-6", x: 9.315, z: 8.924, r: 0.5, floor: 46.4 },
    { level: "sky", room: "sky-east", id: "sky-east-7", x: 5.317, z: 11.753, r: 0.5, floor: 46.4 },
    { level: "sky", room: "sky-east", id: "sky-east-8", x: 8.108, z: -14.797, r: 0.7, floor: 46.4 },
    { level: "sky", room: "sky-east", id: "sky-east-9", x: 15.242, z: -9.028, r: 0.7, floor: 46.4 },
    { level: "sky", room: "sky-east", id: "sky-east-10", x: 18.951, z: 0, r: 0.7, floor: 46.4 },
    { level: "sky", room: "sky-east", id: "sky-east-11", x: 17.435, z: 10.327, r: 0.7, floor: 46.4 },
    { level: "sky", room: "sky-east", id: "sky-east-12", x: 10.215, z: 18.643, r: 0.7, floor: 46.4 },
    { level: "sky", room: "sky-west", id: "sky-west-1", x: -5.317, z: -11.753, r: 0.5, floor: 46.4 },
    { level: "sky", room: "sky-west", id: "sky-west-2", x: -9.315, z: -8.924, r: 0.5, floor: 46.4 },
    { level: "sky", room: "sky-west", id: "sky-west-3", x: -11.97, z: -4.809, r: 0.5, floor: 46.4 },
    { level: "sky", room: "sky-west", id: "sky-west-4", x: -12.9, z: 0, r: 0.5, floor: 46.4 },
    { level: "sky", room: "sky-west", id: "sky-west-5", x: -11.97, z: 4.809, r: 0.5, floor: 46.4 },
    { level: "sky", room: "sky-west", id: "sky-west-6", x: -9.315, z: 8.924, r: 0.5, floor: 46.4 },
    { level: "sky", room: "sky-west", id: "sky-west-7", x: -5.317, z: 11.753, r: 0.5, floor: 46.4 },
    { level: "sky", room: "sky-west", id: "sky-west-8", x: -8.108, z: -14.797, r: 0.7, floor: 46.4 },
    { level: "sky", room: "sky-west", id: "sky-west-9", x: -15.242, z: -9.028, r: 0.7, floor: 46.4 },
    { level: "sky", room: "sky-west", id: "sky-west-10", x: -18.951, z: 0, r: 0.7, floor: 46.4 },
    { level: "sky", room: "sky-west", id: "sky-west-11", x: -17.435, z: 10.327, r: 0.7, floor: 46.4 },
    { level: "sky", room: "sky-west", id: "sky-west-12", x: -10.215, z: 18.643, r: 0.7, floor: 46.4 },
    { level: "lamp", room: "lamp-east", id: "lamp-east-1", x: 4.367, z: -11.766, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-east", id: "lamp-east-2", x: 7.071, z: -10.369, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-east", id: "lamp-east-3", x: 9.358, z: -8.362, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-east", id: "lamp-east-4", x: 11.096, z: -5.864, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-east", id: "lamp-east-5", x: 12.181, z: -3.021, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-east", id: "lamp-east-6", x: 12.55, z: 0, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-east", id: "lamp-east-7", x: 12.181, z: 3.021, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-east", id: "lamp-east-8", x: 11.096, z: 5.864, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-east", id: "lamp-east-9", x: 9.358, z: 8.362, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-east", id: "lamp-east-10", x: 7.071, z: 10.369, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-east", id: "lamp-east-11", x: 4.367, z: 11.766, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-east", id: "lamp-east-12", x: 8.687, z: -17.681, r: 0.5, floor: 56 },
    { level: "lamp", room: "lamp-east", id: "lamp-east-13", x: 15.46, z: -12.21, r: 0.5, floor: 56 },
    { level: "lamp", room: "lamp-east", id: "lamp-east-14", x: 19.213, z: -4.353, r: 0.5, floor: 56 },
    { level: "lamp", room: "lamp-east", id: "lamp-east-15", x: 19.213, z: 4.353, r: 0.5, floor: 56 },
    { level: "lamp", room: "lamp-east", id: "lamp-east-16", x: 15.46, z: 12.21, r: 0.5, floor: 56 },
    { level: "lamp", room: "lamp-east", id: "lamp-east-17", x: 8.687, z: 17.681, r: 0.5, floor: 56 },
    { level: "lamp", room: "lamp-west", id: "lamp-west-1", x: -4.367, z: -11.766, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-west", id: "lamp-west-2", x: -7.071, z: -10.369, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-west", id: "lamp-west-3", x: -9.358, z: -8.362, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-west", id: "lamp-west-4", x: -11.096, z: -5.864, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-west", id: "lamp-west-5", x: -12.181, z: -3.021, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-west", id: "lamp-west-6", x: -12.55, z: 0, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-west", id: "lamp-west-7", x: -12.181, z: 3.021, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-west", id: "lamp-west-8", x: -11.096, z: 5.864, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-west", id: "lamp-west-9", x: -9.358, z: 8.362, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-west", id: "lamp-west-10", x: -7.071, z: 10.369, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-west", id: "lamp-west-11", x: -4.367, z: 11.766, r: 0.5, floor: 56, sacred: true },
    { level: "lamp", room: "lamp-west", id: "lamp-west-12", x: -8.687, z: -17.681, r: 0.5, floor: 56 },
    { level: "lamp", room: "lamp-west", id: "lamp-west-13", x: -15.46, z: -12.21, r: 0.5, floor: 56 },
    { level: "lamp", room: "lamp-west", id: "lamp-west-14", x: -19.213, z: -4.353, r: 0.5, floor: 56 },
    { level: "lamp", room: "lamp-west", id: "lamp-west-15", x: -19.213, z: 4.353, r: 0.5, floor: 56 },
    { level: "lamp", room: "lamp-west", id: "lamp-west-16", x: -15.46, z: 12.21, r: 0.5, floor: 56 },
    { level: "lamp", room: "lamp-west", id: "lamp-west-17", x: -8.687, z: 17.681, r: 0.5, floor: 56 },
    { level: "house", room: "house-hall-north", id: "house-herald-north", x: 2.499, z: -19.238, r: 0.5, floor: 8.6, herald: true },
    { level: "house", room: "house-hall-south", id: "house-herald-south", x: -2.499, z: 19.238, r: 0.5, floor: 8.6, herald: true },
    { level: "market", room: "market-hall-north", id: "market-herald-north", x: 2.499, z: -19.238, r: 0.5, floor: 15.4, herald: true },
    { level: "market", room: "market-hall-south", id: "market-herald-south", x: -2.499, z: 19.238, r: 0.5, floor: 15.4, herald: true },
    { level: "field", room: "field-hall-north", id: "field-herald-north", x: 2.782, z: -21.42, r: 0.5, floor: 20.8, herald: true },
    { level: "field", room: "field-hall-south", id: "field-herald-south", x: -2.782, z: 21.42, r: 0.5, floor: 20.8, herald: true },
    { level: "voice", room: "voice-hall-north", id: "voice-herald-north", x: 2.885, z: -22.213, r: 0.5, floor: 29.8, herald: true },
    { level: "voice", room: "voice-hall-south", id: "voice-herald-south", x: -2.885, z: 22.213, r: 0.5, floor: 29.8, herald: true },
    { level: "body", room: "body-hall-north", id: "body-herald-north", x: 2.885, z: -22.213, r: 0.5, floor: 40.4, herald: true },
    { level: "body", room: "body-hall-south", id: "body-herald-south", x: -2.885, z: 22.213, r: 0.5, floor: 40.4, herald: true },
    { level: "sky", room: "sky-hall-north", id: "sky-herald-north", x: 2.524, z: -19.437, r: 0.5, floor: 46.4, herald: true },
    { level: "sky", room: "sky-hall-south", id: "sky-herald-south", x: -2.524, z: 19.437, r: 0.5, floor: 46.4, herald: true },
    { level: "lamp", room: "lamp-hall-north", id: "lamp-herald-north", x: 2.563, z: -19.734, r: 0.5, floor: 56, herald: true },
    { level: "lamp", room: "lamp-hall-south", id: "lamp-herald-south", x: -2.563, z: 19.734, r: 0.5, floor: 56, herald: true },
    { level: "mouth", room: "copper", id: "copper-1", x: -14.618, z: 35.292, r: 0.9, floor: 0, sacred: false },
    { level: "mouth", room: "copper", id: "copper-2", x: -18.255, z: 39.551, r: 0.45, floor: 0 },
    { level: "mouth", room: "copper", id: "copper-3", x: -22.3, z: 37.136, r: 0.45, floor: 0 },
    { level: "mouth", room: "copper", id: "copper-4", x: -19.792, z: 33.149, r: 0.45, floor: 0 },
    { level: "mouth", room: "copper", id: "copper-5", x: -18.746, z: 28.556, r: 0.45, floor: 0 },
    { level: "mouth", room: "copper", id: "copper-6", x: -14.179, z: 29.71, r: 0.45, floor: 0 },
    { level: "mouth", room: "copper", id: "copper-7", x: -9.488, z: 29.285, r: 0.45, floor: 0 },
    { level: "mouth", room: "copper", id: "copper-8", x: -9.173, z: 33.985, r: 0.45, floor: 0 },
    { level: "mouth", room: "copper", id: "copper-9", x: -7.32, z: 38.315, r: 0.45, floor: 0 },
    { level: "mouth", room: "copper", id: "copper-10", x: -11.692, z: 40.067, r: 0.45, floor: 0 },
    { level: "mouth", room: "copper", id: "copper-11", x: -15.238, z: 43.168, r: 0.45, floor: 0 },
    { level: "mouth", room: "bronze", id: "bronze-1", x: -35.292, z: 14.619, r: 0.9, floor: 0, sacred: true },
    { level: "mouth", room: "bronze", id: "bronze-2", x: -40.875, z: 15.058, r: 0.45, floor: 0 },
    { level: "mouth", room: "bronze", id: "bronze-3", x: -42.028, z: 10.491, r: 0.45, floor: 0 },
    { level: "mouth", room: "bronze", id: "bronze-4", x: -37.435, z: 9.445, r: 0.45, floor: 0 },
    { level: "mouth", room: "bronze", id: "bronze-5", x: -33.448, z: 6.937, r: 0.45, floor: 0 },
    { level: "mouth", room: "bronze", id: "bronze-6", x: -31.034, z: 10.982, r: 0.45, floor: 0 },
    { level: "mouth", room: "bronze", id: "bronze-7", x: -27.417, z: 13.999, r: 0.45, floor: 0 },
    { level: "mouth", room: "bronze", id: "bronze-8", x: -30.517, z: 17.545, r: 0.45, floor: 0 },
    { level: "mouth", room: "bronze", id: "bronze-9", x: -32.269, z: 21.917, r: 0.45, floor: 0 },
    { level: "mouth", room: "bronze", id: "bronze-10", x: -36.599, z: 20.064, r: 0.45, floor: 0 },
    { level: "mouth", room: "bronze", id: "bronze-11", x: -41.299, z: 19.749, r: 0.45, floor: 0 },
    { level: "mouth", room: "brass", id: "brass-1", x: -35.292, z: -14.618, r: 0.9, floor: 0, sacred: false },
    { level: "mouth", room: "brass", id: "brass-2", x: -39.55, z: -18.255, r: 0.45, floor: 0 },
    { level: "mouth", room: "brass", id: "brass-3", x: -37.136, z: -22.3, r: 0.45, floor: 0 },
    { level: "mouth", room: "brass", id: "brass-4", x: -33.149, z: -19.792, r: 0.45, floor: 0 },
    { level: "mouth", room: "brass", id: "brass-5", x: -28.556, z: -18.746, r: 0.45, floor: 0 },
    { level: "mouth", room: "brass", id: "brass-6", x: -29.709, z: -14.179, r: 0.45, floor: 0 },
    { level: "mouth", room: "brass", id: "brass-7", x: -29.285, z: -9.488, r: 0.45, floor: 0 },
    { level: "mouth", room: "brass", id: "brass-8", x: -33.985, z: -9.173, r: 0.45, floor: 0 },
    { level: "mouth", room: "brass", id: "brass-9", x: -38.315, z: -7.32, r: 0.45, floor: 0 },
    { level: "mouth", room: "brass", id: "brass-10", x: -40.067, z: -11.692, r: 0.45, floor: 0 },
    { level: "mouth", room: "brass", id: "brass-11", x: -43.168, z: -15.238, r: 0.45, floor: 0 },
    { level: "mouth", room: "thread", id: "thread-1", x: -14.618, z: -35.292, r: 0.9, floor: 0, sacred: false },
    { level: "mouth", room: "thread", id: "thread-2", x: -15.058, z: -40.875, r: 0.45, floor: 0 },
    { level: "mouth", room: "thread", id: "thread-3", x: -10.491, z: -42.028, r: 0.45, floor: 0 },
    { level: "mouth", room: "thread", id: "thread-4", x: -9.445, z: -37.435, r: 0.45, floor: 0 },
    { level: "mouth", room: "thread", id: "thread-5", x: -6.937, z: -33.448, r: 0.45, floor: 0 },
    { level: "mouth", room: "thread", id: "thread-6", x: -10.982, z: -31.034, r: 0.45, floor: 0 },
    { level: "mouth", room: "thread", id: "thread-7", x: -13.999, z: -27.417, r: 0.45, floor: 0 },
    { level: "mouth", room: "thread", id: "thread-8", x: -17.544, z: -30.517, r: 0.45, floor: 0 },
    { level: "mouth", room: "thread", id: "thread-9", x: -21.917, z: -32.269, r: 0.45, floor: 0 },
    { level: "mouth", room: "thread", id: "thread-10", x: -20.064, z: -36.599, r: 0.45, floor: 0 },
    { level: "mouth", room: "thread", id: "thread-11", x: -19.749, z: -41.299, r: 0.45, floor: 0 },
    { level: "mouth", room: "iron", id: "iron-1", x: 14.619, z: -35.292, r: 0.9, floor: 0, sacred: false },
    { level: "mouth", room: "iron", id: "iron-2", x: 18.255, z: -39.55, r: 0.45, floor: 0 },
    { level: "mouth", room: "iron", id: "iron-3", x: 22.3, z: -37.136, r: 0.45, floor: 0 },
    { level: "mouth", room: "iron", id: "iron-4", x: 19.792, z: -33.149, r: 0.45, floor: 0 },
    { level: "mouth", room: "iron", id: "iron-5", x: 18.746, z: -28.556, r: 0.45, floor: 0 },
    { level: "mouth", room: "iron", id: "iron-6", x: 14.179, z: -29.709, r: 0.45, floor: 0 },
    { level: "mouth", room: "iron", id: "iron-7", x: 9.488, z: -29.285, r: 0.45, floor: 0 },
    { level: "mouth", room: "iron", id: "iron-8", x: 9.173, z: -33.985, r: 0.45, floor: 0 },
    { level: "mouth", room: "iron", id: "iron-9", x: 7.32, z: -38.315, r: 0.45, floor: 0 },
    { level: "mouth", room: "iron", id: "iron-10", x: 11.693, z: -40.067, r: 0.45, floor: 0 },
    { level: "mouth", room: "iron", id: "iron-11", x: 15.238, z: -43.168, r: 0.45, floor: 0 },
    { level: "mouth", room: "bidri", id: "bidri-1", x: 35.292, z: -14.618, r: 0.9, floor: 0, sacred: false },
    { level: "mouth", room: "bidri", id: "bidri-2", x: 40.875, z: -15.058, r: 0.45, floor: 0 },
    { level: "mouth", room: "bidri", id: "bidri-3", x: 42.028, z: -10.491, r: 0.45, floor: 0 },
    { level: "mouth", room: "bidri", id: "bidri-4", x: 37.435, z: -9.445, r: 0.45, floor: 0 },
    { level: "mouth", room: "bidri", id: "bidri-5", x: 33.448, z: -6.937, r: 0.45, floor: 0 },
    { level: "mouth", room: "bidri", id: "bidri-6", x: 31.034, z: -10.982, r: 0.45, floor: 0 },
    { level: "mouth", room: "bidri", id: "bidri-7", x: 27.417, z: -13.999, r: 0.45, floor: 0 },
    { level: "mouth", room: "bidri", id: "bidri-8", x: 30.517, z: -17.544, r: 0.45, floor: 0 },
    { level: "mouth", room: "bidri", id: "bidri-9", x: 32.269, z: -21.917, r: 0.45, floor: 0 },
    { level: "mouth", room: "bidri", id: "bidri-10", x: 36.6, z: -20.064, r: 0.45, floor: 0 },
    { level: "mouth", room: "bidri", id: "bidri-11", x: 41.299, z: -19.749, r: 0.45, floor: 0 },
    { level: "mouth", room: "silver", id: "silver-1", x: 35.292, z: 14.619, r: 0.9, floor: 0, sacred: false },
    { level: "mouth", room: "silver", id: "silver-2", x: 39.551, z: 18.255, r: 0.45, floor: 0 },
    { level: "mouth", room: "silver", id: "silver-3", x: 37.136, z: 22.3, r: 0.45, floor: 0 },
    { level: "mouth", room: "silver", id: "silver-4", x: 33.149, z: 19.792, r: 0.45, floor: 0 },
    { level: "mouth", room: "silver", id: "silver-5", x: 28.556, z: 18.746, r: 0.45, floor: 0 },
    { level: "mouth", room: "silver", id: "silver-6", x: 29.71, z: 14.179, r: 0.45, floor: 0 },
    { level: "mouth", room: "silver", id: "silver-7", x: 29.285, z: 9.488, r: 0.45, floor: 0 },
    { level: "mouth", room: "silver", id: "silver-8", x: 33.985, z: 9.173, r: 0.45, floor: 0 },
    { level: "mouth", room: "silver", id: "silver-9", x: 38.315, z: 7.32, r: 0.45, floor: 0 },
    { level: "mouth", room: "silver", id: "silver-10", x: 40.067, z: 11.693, r: 0.45, floor: 0 },
    { level: "mouth", room: "silver", id: "silver-11", x: 43.168, z: 15.238, r: 0.45, floor: 0 },
    { level: "mouth", room: "gold", id: "gold-1", x: 14.619, z: 35.292, r: 0.9, floor: 0, sacred: false },
    { level: "mouth", room: "gold", id: "gold-2", x: 15.058, z: 40.875, r: 0.45, floor: 0 },
    { level: "mouth", room: "gold", id: "gold-3", x: 10.491, z: 42.028, r: 0.45, floor: 0 },
    { level: "mouth", room: "gold", id: "gold-4", x: 9.445, z: 37.435, r: 0.45, floor: 0 },
    { level: "mouth", room: "gold", id: "gold-5", x: 6.937, z: 33.448, r: 0.45, floor: 0 },
    { level: "mouth", room: "gold", id: "gold-6", x: 10.982, z: 31.034, r: 0.45, floor: 0 },
    { level: "mouth", room: "gold", id: "gold-7", x: 13.999, z: 27.417, r: 0.45, floor: 0 },
    { level: "mouth", room: "gold", id: "gold-8", x: 17.545, z: 30.517, r: 0.45, floor: 0 },
    { level: "mouth", room: "gold", id: "gold-9", x: 21.917, z: 32.269, r: 0.45, floor: 0 },
    { level: "mouth", room: "gold", id: "gold-10", x: 20.064, z: 36.6, r: 0.45, floor: 0 },
    { level: "mouth", room: "gold", id: "gold-11", x: 19.749, z: 41.299, r: 0.45, floor: 0 },
    { level: "mouth", room: "round", id: "round-1", x: 8.6, z: -14.896, r: 0.8, floor: 0 },
    { level: "mouth", room: "round", id: "round-2", x: 17.2, z: 0, r: 0.8, floor: 0 },
    { level: "mouth", room: "round", id: "round-3", x: 8.6, z: 14.896, r: 0.8, floor: 0 },
    { level: "mouth", room: "round", id: "round-4", x: -8.6, z: 14.896, r: 0.8, floor: 0 },
    { level: "mouth", room: "round", id: "round-5", x: -17.2, z: 0, r: 0.8, floor: 0 },
    { level: "mouth", room: "round", id: "round-6", x: -8.6, z: -14.896, r: 0.8, floor: 0 },
    { level: "fire", room: "fire-west", id: "trip hammer", x: -7.307, z: 17.213, r: 2.3, floor: -9 },
    { level: "fire", room: "fire-west", id: "mumbling hammer", x: -12.647, z: 14.045, r: 2.1, floor: -9 },
    { level: "fire", room: "fire-west", id: "Lancashire hearth", x: -16.53, z: 9.163, r: 2.2, floor: -9 },
    { level: "fire", room: "fire-west", id: "steam hammer", x: -18.613, z: 3.282, r: 2.2, floor: -9 },
    { level: "fire", room: "fire-west", id: "blowing engine", x: -18.416, z: -3.247, r: 2.4, floor: -9 },
    { level: "fire", room: "fire-west", id: "rolling mill", x: -16.195, z: -9.35, r: 2.5, floor: -9 },
    { level: "fire", room: "fire-west", id: "heavy rolling mill", x: -12.02, z: -14.325, r: 2.5, floor: -9 },
    { level: "fire", room: "fire-west", id: "shear", x: -7.08, z: -17.524, r: 1.8, floor: -9 },
    { level: "fire", room: "fire-east", id: "making-1", x: 6.7, z: -11.605, r: 0.5, floor: -9 },
    { level: "fire", room: "fire-east", id: "making-2", x: 10.841, z: -7.876, r: 0.5, floor: -9 },
    { level: "fire", room: "fire-east", id: "making-3", x: 13.107, z: -2.786, r: 0.5, floor: -9 },
    { level: "fire", room: "fire-east", id: "making-4", x: 13.107, z: 2.786, r: 0.5, floor: -9 },
    { level: "fire", room: "fire-east", id: "making-5", x: 10.841, z: 7.876, r: 0.5, floor: -9 },
    { level: "fire", room: "fire-east", id: "making-6", x: 6.7, z: 11.605, r: 0.5, floor: -9 },
    { level: "lip", room: "lip-east", id: "lip-1", x: 24.262, z: -58.574, r: 0.6, floor: 15.4 },
    { level: "lip", room: "lip-east", id: "lip-2", x: 58.574, z: -24.262, r: 0.6, floor: 15.4 },
    { level: "lip", room: "lip-east", id: "lip-3", x: 58.574, z: 24.262, r: 0.6, floor: 15.4 },
    { level: "lip", room: "lip-east", id: "lip-4", x: 24.262, z: 58.574, r: 0.6, floor: 15.4 },
    { level: "lip", room: "lip-west", id: "lip-5", x: -24.262, z: 58.574, r: 0.6, floor: 15.4 },
    { level: "lip", room: "lip-west", id: "lip-6", x: -58.574, z: 24.262, r: 0.6, floor: 15.4 },
    { level: "lip", room: "lip-west", id: "lip-7", x: -58.574, z: -24.262, r: 0.6, floor: 15.4 },
    { level: "lip", room: "lip-west", id: "lip-8", x: -24.262, z: -58.574, r: 0.6, floor: 15.4 },
    { level: "crown", room: "crown", id: "crown-6862a3c6", x: 0, z: 0, r: 0.44, floor: 64.82, sacred: true, image: true },
    { level: "crown", room: "crown", id: "crown-ec12fc2c", x: -1.22, z: 5, r: 0.265, floor: 64.82, sacred: true, image: true },
    { level: "crown", room: "crown", id: "crown-fc83df98", x: 1.22, z: 5, r: 0.2595, floor: 64.82, sacred: true, image: false },
    { level: "crown", room: "crown", id: "crown-dbdf5dff", x: 2.936, z: -4.352, r: 0.251, floor: 64.82, sacred: true, image: true },
    { level: "crown", room: "crown", id: "crown-81441583", x: -4.352, z: 2.936, r: 0.118, floor: 64.82, sacred: true, image: false },
    { level: "crown", room: "crown", id: "crown-7aae42d3", x: 6.3, z: 4.93, r: 0.112, floor: 64.82, sacred: true, image: false },
    { level: "crown", room: "crown", id: "crown-596a42bd", x: -4.719, z: -2.301, r: 0.186, floor: 64.82, sacred: true, image: true },
    { level: "crown", room: "crown", id: "crown-80446812", x: 4.352, z: 2.936, r: 0.1735, floor: 64.82, sacred: true, image: false },
    { level: "crown", room: "crown", id: "crown-42bbd99b", x: 5.237, z: 0.366, r: 0.28, floor: 64.82, sacred: true, image: false },
    { level: "crown", room: "crown", id: "crown-de059263", x: -6.304, z: -4.925, r: 0.221, floor: 64.82, sacred: true, image: false },
    { level: "crown", room: "crown", id: "crown-0f5e1ad4", x: 4.719, z: -2.301, r: 0.124, floor: 64.82, sacred: true, image: true },
    { level: "crown", room: "crown", id: "crown-6a04aa6f", x: -5.237, z: 0.366, r: 0.1515, floor: 64.82, sacred: true, image: false },
    { level: "crown", room: "crown", id: "crown-c4377b02", x: -2.936, z: -4.352, r: 0.41, floor: 64.82, sacred: true, image: true }
  ],
  solids: [
    { level: "mouth", p: [[-4.7, 53.5], [-4.82, 53.875], [-4.929, 54.25], [-5.028, 54.625], [-5.117, 55], [-5.195, 55.375], [-5.262, 55.75], [-5.32, 56.125], [-5.367, 56.5], [-5.403, 56.875], [-5.429, 57.25], [-5.445, 57.625], [-5.45, 58], [-5.445, 58.375], [-5.429, 58.75], [-5.403, 59.125], [-5.367, 59.5], [-5.32, 59.875], [-5.262, 60.25], [-5.195, 60.625], [-5.117, 61], [-5.028, 61.375], [-4.929, 61.75], [-4.82, 62.125], [-4.7, 62.5], [-4.65, 62.5], [-4.65, 53.5]] },
    { level: "mouth", p: [[4.7, 53.5], [4.82, 53.875], [4.929, 54.25], [5.028, 54.625], [5.117, 55], [5.195, 55.375], [5.263, 55.75], [5.32, 56.125], [5.367, 56.5], [5.403, 56.875], [5.429, 57.25], [5.445, 57.625], [5.45, 58], [5.445, 58.375], [5.429, 58.75], [5.403, 59.125], [5.367, 59.5], [5.32, 59.875], [5.263, 60.25], [5.195, 60.625], [5.117, 61], [5.028, 61.375], [4.929, 61.75], [4.82, 62.125], [4.7, 62.5], [4.65, 62.5], [4.65, 53.5]] }
  ],
  profile: [[13.2, 60], [13.5, 60.15], [13.8, 60.32], [14.1, 60.474], [14.4, 60.577], [14.7, 60.592], [15, 60.482], [15.3, 60.265], [15.6, 59.97], [15.9, 59.626], [16.2, 59.263], [16.5, 58.91], [16.8, 58.576], [17.1, 58.211], [17.4, 57.817], [17.7, 57.399], [18, 56.963], [18.3, 56.514], [18.6, 56.058], [18.9, 55.601], [19.2, 55.147], [19.5, 54.703], [19.8, 54.275], [20.1, 53.865], [20.4, 53.461], [20.7, 53.057], [21, 52.653], [21.3, 52.25], [21.6, 51.849], [21.9, 51.451], [22.2, 51.055], [22.5, 50.663], [22.8, 50.274], [23.1, 49.89], [23.4, 49.512], [23.7, 49.138], [24, 48.771], [24.3, 48.411], [24.6, 48.058], [24.9, 47.713], [25.2, 47.375], [25.5, 47.039], [25.8, 46.705], [26.1, 46.373], [26.4, 46.045], [26.7, 45.719], [27, 45.397], [27.3, 45.079], [27.6, 44.765], [27.9, 44.455], [28.2, 44.15], [28.5, 43.85], [28.8, 43.556], [29.1, 43.268], [29.4, 42.986], [29.7, 42.71], [30, 42.442], [30.3, 42.18], [30.6, 41.926], [30.9, 41.68], [31.2, 41.441], [31.5, 41.205], [31.8, 40.972], [32.1, 40.742], [32.4, 40.515], [32.7, 40.291], [33, 40.071], [33.3, 39.854], [33.6, 39.64], [33.9, 39.431], [34.2, 39.225], [34.5, 39.023], [34.8, 38.825], [35.1, 38.631], [35.4, 38.442], [35.7, 38.257], [36, 38.077], [36.3, 37.901], [36.6, 37.73], [36.9, 37.564], [37.2, 37.404], [37.5, 37.248], [37.8, 37.097], [38.1, 36.952], [38.4, 36.811], [38.7, 36.672], [39, 36.537], [39.3, 36.405], [39.6, 36.275], [39.9, 36.148], [40.2, 36.024], [40.5, 35.903], [40.8, 35.783], [41.1, 35.667], [41.4, 35.552], [41.7, 35.439], [42, 35.329], [42.3, 35.22], [42.6, 35.113], [42.9, 35.008], [43.2, 34.905], [43.5, 34.803], [43.8, 34.703], [44.1, 34.604], [44.4, 34.506], [44.7, 34.409], [45, 34.313], [45.3, 34.218], [45.6, 34.124], [45.9, 34.031], [46.2, 33.939], [46.5, 33.849], [46.8, 33.762], [47.1, 33.677], [47.4, 33.593], [47.7, 33.512], [48, 33.432], [48.3, 33.353], [48.6, 33.275], [48.9, 33.199], [49.2, 33.122], [49.5, 33.047], [49.8, 32.971], [50.1, 32.895], [50.4, 32.819], [50.7, 32.743], [51, 32.665], [51.3, 32.587], [51.6, 32.508], [51.9, 32.427], [52.2, 32.346], [52.5, 32.266], [52.8, 32.187], [53.1, 32.108], [53.4, 32.031], [53.7, 31.953], [54, 31.875], [54.3, 31.796], [54.6, 31.717], [54.9, 31.636], [55.2, 31.553], [55.5, 31.468], [55.8, 31.381], [56.1, 31.291], [56.4, 31.198], [56.7, 31.101], [57, 31], [57.3, 30.896], [57.6, 30.788], [57.9, 30.676], [58.2, 30.56], [58.5, 30.439], [58.8, 30.314], [59.1, 30.184], [59.4, 30.049], [59.7, 29.907], [60, 29.76], [60.3, 29.606], [60.6, 29.446], [60.9, 29.279], [61.2, 29.105], [61.5, 28.922], [61.8, 28.726], [62.1, 28.517], [62.4, 28.292], [62.7, 28.049], [63, 27.787], [63.3, 27.501], [63.6, 27.165], [63.9, 26.779], [64.2, 26.352], [64.5, 25.892], [64.8, 25.407], [65.1, 24.907], [65.4, 24.4], [65.7, 23.864], [66, 23.282], [66.3, 22.669], [66.6, 22.041], [66.9, 21.413], [67.2, 20.8], [67.5, 20.174], [67.8, 19.524], [68.1, 18.892], [68.4, 18.324], [68.7, 17.857], [69, 17.48], [69.3, 17.142], [69.6, 16.8]],
  roof: [[11.3, 7.6], [11.488, 7.588], [11.677, 7.576], [11.865, 7.566], [12.053, 7.556], [12.242, 7.547], [12.43, 7.537], [12.618, 7.528], [12.807, 7.517], [12.995, 7.506], [13.183, 7.494], [13.372, 7.481], [13.56, 7.466], [13.748, 7.449], [13.937, 7.431], [14.125, 7.409], [14.313, 7.382], [14.502, 7.337], [14.69, 7.275], [14.878, 7.197], [15.067, 7.107], [15.255, 7.006], [15.443, 6.898], [15.632, 6.783], [15.82, 6.664], [16.008, 6.544], [16.197, 6.425], [16.385, 6.309], [16.573, 6.19], [16.762, 6.06], [16.95, 5.921], [17.138, 5.776], [17.327, 5.626], [17.515, 5.474], [17.703, 5.322], [17.892, 5.173], [18.08, 5.028], [18.268, 4.891], [18.457, 4.762], [18.645, 4.631], [18.833, 4.494], [19.022, 4.354], [19.21, 4.212], [19.398, 4.069], [19.587, 3.928], [19.775, 3.789], [19.963, 3.654], [20.152, 3.526], [20.34, 3.404], [20.528, 3.292], [20.717, 3.19], [20.905, 3.1], [21.093, 3.024], [21.282, 2.964], [21.47, 2.92], [21.658, 2.894], [21.847, 2.875], [22.035, 2.86], [22.223, 2.847], [22.412, 2.836], [22.6, 2.825]],
  orbits: [
    { id: "house", r: 77.4, axis: "north-south", low: -72, high: 72 },
    { id: "market", r: 81.9, axis: "east-west", low: -76, high: 17 },
    { id: "field", r: 86.4, axis: "north-south", low: -72, high: 72 },
    { id: "voice", r: 90.9, axis: "east-west", low: -76, high: 17 },
    { id: "body", r: 95.4, axis: "north-south", low: -72, high: 72 },
    { id: "sky", r: 99.9, axis: "east-west", low: -76, high: 17 },
    { id: "lamp", r: 104.4, axis: "north-south", low: -72, high: 72 }
  ],
  sphere: { y: 38, wide: 2.4, deep: 0.9 },
  bells: [
    { id: "copper", name: "The Copper Bell", craft: "raised with the hammer from one sheet", az: 202.5, centre: [-14.618, 35.292], lip: 2.2, high: 14.6 },
    { id: "bronze", name: "The Bronze Bell", craft: "cast in bell metal, almond in plan, so that it has two notes", az: 247.5, centre: [-35.292, 14.619], lip: 2.2, high: 15.4 },
    { id: "brass", name: "The Brass Bell", craft: "cast, turned and polished to a mirror", az: 292.5, centre: [-35.292, -14.618], lip: 2.2, high: 14.2 },
    { id: "thread", name: "The Thread Bell", craft: "Dhokra: wax threads laid over a clay core, then cast", az: 337.5, centre: [-14.618, -35.292], lip: 2.2, high: 13.8 },
    { id: "iron", name: "The Iron Bell", craft: "forged sheet, folded and riveted", az: 22.5, centre: [14.619, -35.292], lip: 2.2, high: 13.4 },
    { id: "bidri", name: "The Bidri Bell", craft: "zinc alloy, blackened, with silver let in", az: 67.5, centre: [35.292, -14.618], lip: 2.2, high: 14 },
    { id: "silver", name: "The Silver Bell", craft: "chased from both sides", az: 112.5, centre: [35.292, 14.619], lip: 2.2, high: 13.6 },
    { id: "gold", name: "The Gold Bell", craft: "granulation and hanging drops", az: 157.5, centre: [14.619, 35.292], lip: 2.2, high: 14.8 }
  ]
};

// src/metal/world/base.ts
var NAMES = {
  link: "The Last Link",
  chain: "The Chain",
  cymbals: "The Cymbals",
  round: "The Round",
  copper: "The Copper Bell",
  bronze: "The Bronze Bell",
  brass: "The Brass Bell",
  thread: "The Thread Bell",
  iron: "The Iron Bell",
  bidri: "The Bidri Bell",
  silver: "The Silver Bell",
  gold: "The Gold Bell",
  gong: "The Gong",
  treasury: "The Treasury",
  drawers: "The Drawers",
  lamps: "The Lamps",
  images: "The Images",
  steps: "The Last Steps",
  dancer: "The Dancer",
  table: "The Table",
  house: "The House",
  counter: "The Counter",
  scales: "The Scales",
  blade: "The Blade",
  shield: "The Shield",
  struck: "The Struck",
  blown: "The Blown",
  necklace: "The Necklace",
  mirror: "The Mirror",
  heavens: "The Heavens",
  hours: "The Hours",
  fire: "The Fire",
  ironworks: "The Ironworks",
  carillon: "The Carillon",
  bazaar: "The Bazaar"
};
var BY_NAME = new Map(Object.entries(NAMES).map(([id, name]) => [name, id]));
var zoneNamed = (name) => {
  const z = BY_NAME.get(name);
  if (!z) throw new Error(`The plan has a room called “${name}”, which base.ts does not know`);
  return z;
};

// src/metal/world/gong.ts
var FAST = 3.2;
var GAIN = 0.8;
var GATE = 1.4;
var THIN = 0.35;
var GATE_WIDE = 2.4;
var SILL = { from: 9.2, to: 11.6, wall: 10.8 };
var Gong = class {
  constructor(stops, form, start = 0, dock = null) {
    this.stops = stops;
    this.form = form;
    this.dock = dock;
    this.at = this.to = start;
    this.y = stops[start].y;
  }
  stops;
  form;
  dock;
  y;
  dy = 0;
  v = 0;
  state = "open";
  gate = 1;
  at;
  to;
  high(k) {
    return k === this.stops.length ? this.dock : this.stops[k].y;
  }
  get aloft() {
    return this.at === this.stops.length;
  }
  get still() {
    return this.state === "open" && this.to === this.at;
  }
  isOpen(id) {
    return this.state === "open" && this.gate > 0.8 && this.stops[this.at]?.id === id;
  }
  gateAt(id) {
    return this.state !== "moving" && this.stops[this.at]?.id === id ? this.gate : 0;
  }
  send(id) {
    const k = id === "dock" ? this.dock === null ? -1 : this.stops.length : this.stops.findIndex((s) => s.id === id);
    if (k < 0) return false;
    if (this.state === "moving") return false;
    this.to = k;
    return true;
  }
  set(id) {
    const k = this.stops.findIndex((s) => s.id === id);
    if (k < 0) return;
    this.at = this.to = k;
    this.dy = 0;
    this.y = this.stops[k].y;
    this.v = 0;
    this.gate = 1;
    this.state = "open";
  }
  holds(x, z) {
    const q = Math.hypot(x, z);
    return q > this.form.hole && q < this.form.edge;
  }
  aboard(p) {
    return Math.hypot(p.x, p.z) < this.form.edge && p.y > this.y - 0.6 && p.y < this.y + 3;
  }
  between(p) {
    const q = Math.hypot(p.x, p.z), s = this.stops[this.at];
    return !!s && Math.abs(p.y - s.y) < 1.4 && q > this.form.walkTo - 0.25 && q < SILL.wall + 0.3 && Math.abs(p.x) < GATE_WIDE / 2 + 0.4;
  }
  step(dt, who) {
    this.dy = 0;
    const y0 = this.y;
    if (this.state === "open") {
      if (this.to !== this.at) {
        if (this.to === this.stops.length && who.aboard) {
          this.to = this.at;
          return;
        }
        this.state = "closing";
      } else return;
    }
    if (this.state === "closing") {
      if (who.between) {
        this.gate = Math.min(1, this.gate + dt / GATE);
        return;
      }
      if (this.to === this.stops.length && who.aboard) {
        this.to = this.at;
        this.state = "opening";
        return;
      }
      this.gate = Math.max(0, this.gate - dt / GATE);
      if (this.gate === 0) {
        this.state = "moving";
        this.v = 0;
      }
      return;
    }
    if (this.state === "opening") {
      if (this.aloft) {
        this.state = "open";
        this.gate = 0;
        return;
      }
      this.gate = Math.min(1, this.gate + dt / GATE);
      if (this.gate === 1) this.state = "open";
      return;
    }
    const goal = this.high(this.to), left = goal - this.y, way = Math.sign(left), stop = this.v * this.v / (2 * GAIN);
    this.v = Math.abs(left) <= stop + Math.abs(this.v) * dt ? Math.max(0.05, Math.abs(this.v) - GAIN * dt) : Math.min(FAST, Math.abs(this.v) + GAIN * dt);
    const go = Math.min(Math.abs(left), this.v * dt);
    this.y += way * go;
    this.v *= way || 1;
    this.dy = this.y - y0;
    if (Math.abs(goal - this.y) < 4e-3) {
      this.dy += goal - this.y;
      this.y = goal;
      this.v = 0;
      this.at = this.to;
      this.state = "opening";
    }
  }
  shove(p, lo, hi, r) {
    const q = Math.hypot(p.x, p.z), f = this.form;
    if (q > SILL.to + r + 0.6) return null;
    const ux = q > 1e-4 ? p.x / q : 1, uz = q > 1e-4 ? p.z / q : 0;
    let dep = 0, s = 1;
    const on = p.y + hi > this.y && p.y + lo < this.y + f.rim && q < f.edge + 0.3;
    if (p.y + hi > this.y - THIN && p.y + lo < this.y + f.tableHigh && q < f.table + r) {
      dep = f.table + r - q;
      s = 1;
    } else if (on && q > f.walkTo - r) {
      const inward = q - (f.walkTo - r), side = Math.abs(p.x) - (GATE_WIDE / 2 - r);
      if (this.state !== "moving" && this.gate > 0.8 && Math.abs(p.z) > 5 && side < 0.6) {
        if (side <= 0) return null;
        if (side < inward) return { dep: side, x: -Math.sign(p.x), z: 0 };
      }
      dep = inward;
      s = -1;
    } else if (!on || q > f.edge) {
      const stop = this.stops.find((k) => Math.abs(p.y - k.y) < 1.4);
      if (stop && !this.isOpen(stop.id) && Math.abs(p.x) < GATE_WIDE / 2 + r && q < SILL.wall + r && q > SILL.wall - 1.2) {
        dep = SILL.wall + r - q;
        s = 1;
      }
    }
    return dep > 0 ? { dep, x: ux * s, z: uz * s } : null;
  }
};

// src/metal/world/plan.ts
var PLAN = drawn_default;
var EYE = PLAN.eye;
var FLOORS = PLAN.floors;
var GONG = PLAN.gong;
var POST = PLAN.post;
var SHAFT = PLAN.shaft;
var O = [0, 0];
var GROUND_LEVEL = "mouth";
var legOf = (r) => r.ramp ? PLAN.legs.find((l) => l.from === r.ramp.from && l.side === r.ramp.side) : PLAN.stairs.find((l) => r.id === `stair-${l.side}`);
var slope = (line2) => {
  const a0 = line2[0][0], turn = Math.sign(line2[line2.length - 1][0] - a0), span = Math.abs(line2[line2.length - 1][0] - a0), n = line2.length - 1;
  return (x, z) => {
    let a = ((azimuth(O, [x, z]) - a0) * turn % 360 + 360) % 360;
    if (a > span + (360 - span) / 2) a = 0;
    const u = Math.min(a, span) / span * n, i = Math.min(n - 1, Math.floor(u));
    return line2[i][1] + (line2[i + 1][1] - line2[i][1]) * (u - i);
  };
};
var along = (line2, t) => {
  const u = t * (line2.length - 1), i = Math.min(line2.length - 2, Math.floor(u)), f = u - i, m2 = (k) => line2[i][k] + (line2[i + 1][k] - line2[i][k]) * f, [x, z] = polar(O, m2(2), m2(0));
  return { x, y: m2(1), z };
};
var between = (l, v) => {
  if (v <= l[0][0]) return l[0][1];
  const i = l.findIndex((q) => q[0] >= v);
  if (i < 0) return l[l.length - 1][1];
  const [a, b] = [l[i - 1], l[i]];
  return a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0]);
};
var lampRoof = (r) => between(PLAN.roof, r);
var FIRST_LEVELS = /* @__PURE__ */ new Set(["mouth", "lamp", "crown"]);
var FIRST = (id) => {
  const r = PLAN.rooms.find((q) => q.id === id);
  if (!r) return false;
  if (r.ramp) return r.ramp.from !== "fire";
  if (r.level === "fire" || r.level === "lip") return false;
  return FIRST_LEVELS.has(r.level) || /^[a-z]+-(north|south)$/.test(r.id);
};
var shapeOf = (r) => ({ k: "poly", p: r.p, ...r.hole ? { holes: [r.hole] } : {} });
var stopsOf = (part) => PLAN.order.filter((l) => l !== "crown" && PLAN.links.some(([a, b]) => b === "gong" && part(a) && PLAN.rooms.find((r) => r.id === a).level === l)).map((id) => ({ id, y: FLOORS[id] }));
var gongOf = (part) => {
  const stops = stopsOf(part);
  return new Gong(stops, GONG, Math.max(0, stops.findIndex((s) => s.id === GROUND_LEVEL)), GONG.dock);
};
function joint(A, B) {
  const a = outline(shapeOf(A)), b = outline(shapeOf(B));
  let best = null, near2 = Infinity;
  A.p.forEach((u, i) => {
    const v = A.p[(i + 1) % A.p.length], m2 = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], l = Math.hypot(v[0] - u[0], v[1] - u[1]), n = [(v[1] - u[1]) / l, (u[0] - v[0]) / l], s = a.holds(m2[0] + n[0] * 0.3, m2[1] + n[1] * 0.3) ? -1 : 1;
    for (let d = -1.2; d <= 1.6; d += 0.2) {
      const q = [m2[0] + n[0] * s * d, m2[1] + n[1] * s * d];
      if (Math.abs(d) < near2 && b.holds(...q, 0.5)) {
        near2 = Math.abs(d);
        best = [[q[0] - n[0] * s * 0.8, q[1] - n[1] * s * 0.8], q];
      }
    }
  });
  if (!best) throw new Error(`${A.id} and ${B.id} do not meet`);
  return best;
}
function layoutOf(part, gong) {
  const on = (id) => part(id), kept = PLAN.rooms.filter((r) => on(r.id)), level = (l) => l === GROUND_LEVEL ? void 0 : l;
  const rooms = kept.map((r) => {
    const base = { id: r.id, zone: zoneNamed(r.name), shape: shapeOf(r), level: level(r.level), h: r.h };
    const leg = legOf(r);
    if (!leg) return { ...base, y: r.y, ...r.level === "lamp" && !r.way ? { clear: (x, z) => lampRoof(Math.hypot(x, z)) } : {} };
    const { line: line2 } = leg, out = outline(shapeOf(r)), middle = [...Array(61)].map((_, i) => along(line2, i / 60)).filter((p) => out.holds(p.x, p.z));
    return { ...base, y: slope(line2), line: middle };
  });
  rooms.push({ id: "gong", zone: "gong", shape: { k: "ring", c: O, r0: GONG.walkFrom, r1: GONG.walkTo }, y: () => gong.y, h: 4, level: "gong", pad: 0.32 });
  const doors = PLAN.doors.filter((d) => on(d.a) && on(d.b)).map((d) => ({ a: d.a, b: d.b, p: d.p, q: d.q, w: d.w, level: level(d.level) }));
  for (const [a, b] of PLAN.links) {
    if (!on(a)) continue;
    const A = PLAN.rooms.find((r) => r.id === a);
    if (b === "gong") {
      const sides = A.id === "round" ? ["north", "south"] : [A.id.endsWith("north") ? "north" : "south"];
      for (const s of sides) {
        const z = s === "north" ? -1 : 1;
        doors.push({ a, b, p: [0, z * SILL.to], q: [0, z * SILL.from], w: GATE_WIDE - 0.5, y: [A.y, A.y], level: level(A.level), over: [0.5, 0.4], open: () => gong.isOpen(A.level), seen: false });
      }
      continue;
    }
    if (!on(b)) continue;
    const leg = legOf(A), B = PLAN.rooms.find((r) => r.id === b);
    if (!leg) {
      const [p2, q2] = joint(A, B);
      doors.push({ a, b, p: p2, q: q2, w: 2.2, y: [A.y, B.y], level: level(A.level), seen: false });
      continue;
    }
    const { line: line2, wide } = leg, [t0, t1] = B.ramp ? [0.415, 0.445] : A.ramp ? [0.95, 0.98] : [0.975, 1], p = along(line2, t0), q = along(line2, t1), on1 = A.ramp ? [q.x, q.z] : [q.x + (q.x - p.x) * 0.9, q.z + (q.z - p.z) * 0.9];
    doors.push({ a, b, p: [p.x, p.z], q: on1, w: wide - 0.2, y: [p.y, q.y], level: level(A.level), seen: false });
  }
  const solids = PLAN.solids.filter((s) => s.level === GROUND_LEVEL).map((s) => ({ shape: { k: "poly", p: s.p }, gap: 0.25 }));
  return { rooms, doors, solids, state: () => gong.at + (gong.still ? 0 : 0.5) };
}
var PART = FIRST;
var THE_GONG = gongOf(PART);
var LAYOUT = layoutOf(PART, THE_GONG);
var MUSEUM = lay(LAYOUT);
var MEANT = MUSEUM.meant;
var { walkable, groundY, zoneAt, zoneUnder, parted } = MUSEUM;
var LINES = {
  link: "Where one arrives",
  chain: "A bridge that hangs from its own links",
  cymbals: "The gate, two discs apart",
  round: "The floor about the gong",
  gong: "It rises with those who stand on it",
  treasury: "The way up through the west wall",
  drawers: "The way up through the east wall",
  lamps: "Lamps that hang and lamps that stand",
  images: "Images, each in a niche",
  steps: "The way draws in towards the crown",
  dancer: "The hall under the crown of the bell"
};
var bell = (id) => PLAN.bells.find((b) => b.id === id);
var ARRIVE = {
  link: ["start", [0, 150, 0]],
  chain: ["chain", [0, 136, 0]],
  cymbals: ["gate", [0, 63, 0]],
  round: ["round", [0, 19.6, 0]],
  gong: ["gong", [0, 7.4, 0]],
  treasury: ["mouth-south", [-0.6, 24.3, 270]],
  drawers: ["mouth-north", [0.6, -24.3, 90]],
  lamps: ["lamp-hall-south", [0, 20.4, 0]],
  images: ["lamp-west", [-15.4, 8.6, 300]],
  steps: ["lamp-south", [-0.6, 25.6, 270]],
  dancer: ["crown", [0, 8.6, 0]]
};
var here = new Set(LAYOUT.rooms.map((r) => r.zone));
var ZONES = Object.keys(NAMES).filter((z) => here.has(z)).map((id) => {
  const b = bell(id), fixed = ARRIVE[id], first = LAYOUT.rooms.find((r) => r.zone === id), room = fixed ? LAYOUT.rooms.find((r) => r.id === fixed[0]) ?? first : first;
  const at = fixed?.[1] ?? (b ? [...polar(b.centre, 8.8, b.az + 180), b.az] : [...middleOf(room), 0]);
  return { id, name: NAMES[id], line: LINES[id] ?? (b ? b.craft[0].toUpperCase() + b.craft.slice(1) : ""), arrive: at, floor: id === "gong" ? FLOORS[GROUND_LEVEL] : typeof room.y === "function" ? room.y(at[0], at[1]) : room.y ?? 0 };
});
function middleOf(r) {
  if (r.line) {
    const p = r.line[r.line.length >> 1];
    return [p.x, p.z];
  }
  const b = outline(r.shape).box;
  return [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2];
}
var PLINTH = 0.95;
var roomBy = new Map(LAYOUT.rooms.map((r) => [r.id, r]));
var outs = new Map(LAYOUT.rooms.map((r) => [r.id, outline(r.shape)]));
var faces = (s) => {
  const b = bell(s.room);
  if (b) {
    const d = Math.hypot(s.x - b.centre[0], s.z - b.centre[1]), out = azimuth(b.centre, [s.x, s.z]);
    return d < 1 ? b.az + 180 : d < 6.8 ? out : out + 180;
  }
  const o = outs.get(s.room);
  let best = 0, most = -1;
  for (let k = 0; k < 24; k++) {
    let d = 0;
    while (d < 6 && o.holds(...polar([s.x, s.z], d, k * 15), 0.4)) d += 0.25;
    const next = polar([s.x, s.z], 1.6, k * 15), room = d + 0.3 * Math.min(4, o.depth(...next));
    if (room > most) {
      most = room;
      best = k * 15;
    }
  }
  return best;
};
var SLOTS = PLAN.stands.filter((s) => roomBy.has(s.room)).map((s) => ({ id: s.id, room: s.room, zone: roomBy.get(s.room).zone, x: s.x, z: s.z, yaw: (faces(s) % 360 + 360) % 360, stand: "plinth", y: s.floor + PLINTH, r: s.r, ...s.sacred ? { sacred: true } : {}, ...s.image ? { image: true } : {}, ...s.herald ? { herald: true } : {} }));
var SLOT_BY_ID = Object.fromEntries(SLOTS.map((s) => [s.id, s]));
var FOOT = Object.fromEntries(PLAN.stands.map((s) => [s.id, s.floor]));
var STATIONS = [];
var STATION_BY_ID = Object.fromEntries(STATIONS.map((s) => [s.id, s]));
var near = new Map(ZONES.map((z) => [z.id, /* @__PURE__ */ new Set([z.id])]));
for (const d of LAYOUT.doors) {
  const a = roomBy.get(d.a).zone, b = roomBy.get(d.b).zone;
  near.get(a).add(b);
  near.get(b).add(a);
}
var SEES = Object.fromEntries(Object.keys(NAMES).map((z) => {
  const one = near.get(z);
  if (!one) return [z, []];
  const two = new Set(one);
  for (const q of one) for (const k of near.get(q)) two.add(k);
  return [z, [...two]];
}));

// src/metal/world/stand.ts
var RIM = 0.1;
function standOf(s, radius, foot) {
  const side = Math.max(s.r, Math.min(radius * 1.12, s.r * 1.9)) / 1.09, long = foot ? Math.abs(foot[0]) + foot[2] + RIM : 0;
  if (long <= side) return { along: side, across: side };
  return { along: long, across: Math.max(s.r / 1.09, Math.min(side, Math.abs(foot[1]) + foot[3] + RIM * 2)) };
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

// src/metal/content/dims.json
var dims_default = {
  "21495772": { w: 0.235, h: 0.1818, d: 0.1027, triangles: 34e3, bytes: 2012676, fine: [1.34, 0.3, 0.15] },
  "42514874": { w: 0.0545, h: 0.0703, d: 0.0223, triangles: 14510, bytes: 1068896, fine: [0.4, 0.08, 0.04] },
  "80446812": { w: 0.2326, h: 0.3529, d: 0.2473, triangles: 45414, bytes: 3780924, fine: [5.84, 5.94, 0.25] },
  "81441583": { w: 0.1291, h: 0.165, d: 0.1358, triangles: 34e3, bytes: 2146648, fine: [1.01, 0.25, 0.13] },
  "82596352": { w: 0.0876, h: 0.2021, d: 0.0528, triangles: 33998, bytes: 2154612, fine: [1.76, 0.2, 0.09] },
  "00263509": { w: 0.2774, h: 0.4919, d: 0.1589, triangles: 34e3, bytes: 1308088, fine: [3.72, 1.66, 0.26] },
  "55a10e60": { w: 0.1825, h: 0.4292, d: 0.214, triangles: 48068, bytes: 3076864, fine: [3.24, 10.24, 0.23] },
  b6b1ea06: { w: 0.0269, h: 0.0257, d: 52e-4, triangles: 34e3, bytes: 2063652, fine: [0.14, 0.03, 0.02] },
  "88b3bd9c": { w: 0.2381, h: 0.15, d: 0.2334, triangles: 44766, bytes: 3312200, fine: [3.94, 5.68, 0.18] },
  "396bb981": { w: 0.184, h: 0.2794, d: 0.1844, triangles: 34e3, bytes: 1633672, fine: [1.5, 0.38, 0.19] },
  "46a7d32c": { w: 0.1831, h: 0.1852, d: 0.0739, triangles: 34e3, bytes: 658268, fine: [1.08, 0.35, 0.17] },
  "712d1e5c": { w: 0.6742, h: 0.47, d: 0.5329, triangles: 34e3, bytes: 1506672, fine: [4.46, 0.98, 0.49] },
  "4393d15c": { w: 0.4257, h: 1.46, d: 0.5472, triangles: 34e3, bytes: 1354440, fine: [5.7, 1.31, 0.65] },
  de43d186: { w: 0.3347, h: 1.2827, d: 0.356, triangles: 33998, bytes: 2052020, fine: [7.28, 1.22, 0.51] },
  "05a8ca5e": { w: 0.4059, h: 0.269, d: 0.1851, triangles: 33998, bytes: 3221736, fine: [5.86, 0.86, 0.34] },
  "39a6a95b": { w: 0.7422, h: 0.2535, d: 0.1251, triangles: 38507, bytes: 2542112, fine: [4.34, 5.98, 0.44] },
  "8f45c5ab": { w: 0.6203, h: 0.5487, d: 0.6467, triangles: 34e3, bytes: 2422692, fine: [12.34, 1.84, 0.53] },
  af15e798: { w: 0.1959, h: 0.2457, d: 0.203, triangles: 34e3, bytes: 2680664, fine: [3.38, 0.6, 0.19] },
  "399da740": { w: 0.1719, h: 0.1723, d: 0.0103, triangles: 34e3, bytes: 1405164, fine: [1.28, 0.22, 0.09] },
  "322c07af": { w: 0.125, h: 0.1515, d: 0.1331, triangles: 48378, bytes: 2266840, fine: [1.1, 1.5, 0.12] },
  f7343740: { w: 0.2033, h: 0.1847, d: 0.0767, triangles: 34e3, bytes: 2165632, fine: [2.88, 0.3, 0.13] },
  e78b31c8: { w: 0.6322, h: 1.343, d: 0.6321, triangles: 33999, bytes: 2076700, fine: [9.78, 1.74, 1.02] },
  d68c2760: { w: 0.0293, h: 0.0203, d: 0.0286, triangles: 33999, bytes: 1158628, fine: [0.22, 0.05, 0.02] },
  bf101cec: { w: 0.2014, h: 0.0829, d: 0.37, triangles: 34e3, bytes: 1642920, fine: [1.42, 0.35, 0.18] },
  "530bd21e": { w: 0.2285, h: 0.2822, d: 0.0278, triangles: 34e3, bytes: 2282596, fine: [1.26, 0.3, 0.14] },
  "385fa9f0": { w: 0.5977, h: 0.6814, d: 0.5208, triangles: 33999, bytes: 1688e3, fine: [4.21, 1.05, 0.53] },
  "4b8e1759": { w: 0.2917, h: 0.3955, d: 0.3183, triangles: 39800, bytes: 1894760, fine: [2.35, 0.59, 0.29] },
  "si-c7c58": { w: 0.122, h: 0.6643, d: 0.2656, triangles: 34e3, bytes: 2748556, fine: [4.4, 1.38, 0.27] },
  fd59ac58: { w: 0.1357, h: 0.12, d: 0.0326, triangles: 33995, bytes: 1670936, fine: [1.2, 0.5, 0.1] },
  "36abcaca": { w: 0.21, h: 0.0669, d: 0.0619, triangles: 33998, bytes: 2152376, fine: [2.08, 0.34, 0.09] },
  "8aed0978": { w: 0.1736, h: 0.2047, d: 0.129, triangles: 33963, bytes: 3168608, fine: [1.22, 1.42, 0.15] },
  "8dec5f5b": { w: 0.389, h: 0.4129, d: 0.0893, triangles: 33999, bytes: 3406160, fine: [5.46, 1.74, 0.33] },
  "pit-1987.33.1": { w: 0.035, h: 0.0253, d: 0.0199, triangles: 10220, bytes: 596532, fine: [0.26, 0.05, 0.02] },
  "pit-1987.33.19": { w: 0.037, h: 0.0291, d: 0.0252, triangles: 34e3, bytes: 945456, fine: [0.3, 0.05, 0.05] },
  ed831937: { w: 0.1193, h: 0.0208, d: 0.0316, triangles: 34e3, bytes: 2727528, fine: [0.42, 0.08, 0.04] },
  db9e1456: { w: 0.0859, h: 0.1778, d: 0.0486, triangles: 33995, bytes: 2329672, fine: [1.62, 0.28, 0.09] },
  ab195eaf: { w: 0.0224, h: 0.0245, d: 0.012, triangles: 34e3, bytes: 1666300, fine: [0.34, 0.04, 0.02] },
  bb5d1a75: { w: 0.0538, h: 0.0769, d: 0.0233, triangles: 15e3, bytes: 2129748, fine: [0.88, 0.09, 0.04] },
  zen4560326: { w: 0.0443, h: 0.043, d: 97e-4, triangles: 33993, bytes: 2322572, fine: [0.54, 0.28, 0.05] },
  b18ec4cc: { w: 1.5667, h: 1.568, d: 0.2948, triangles: 35445, bytes: 3213552, fine: [23.12, 9.92, 1.87] },
  de271b80: { w: 0.1699, h: 0.0527, d: 89e-4, triangles: 34e3, bytes: 1295380, fine: [0.43, 0.11, 0.05] },
  f8914000: { w: 0.0817, h: 0.6546, d: 0.0881, triangles: 34e3, bytes: 2335052, fine: [1.4, 0.35, 0.17] },
  "05ba93c6": { w: 0.0717, h: 0.075, d: 0.0102, triangles: 34e3, bytes: 1515688, fine: [0.58, 0.2, 0.04] },
  "0bc8645f": { w: 0.6343, h: 0.4072, d: 0.2612, triangles: 33927, bytes: 4186216, fine: [4.46, 2.3, 0.52] },
  zen17749998: { w: 0.1637, h: 0.2148, d: 0.2146, triangles: 34e3, bytes: 949060, fine: [1.54, 0.35, 0.17] },
  f79b558e: { w: 0.2367, h: 0.0486, d: 0.3086, triangles: 33962, bytes: 1639796, fine: [1.68, 0.34, 0.16] },
  "0fc3feb7": { w: 0.2882, h: 0.2881, d: 0.2269, triangles: 34e3, bytes: 1802e3, fine: [2.38, 0.52, 0.23] },
  "81a15818": { w: 0.1428, h: 0.1081, d: 0.1435, triangles: 33998, bytes: 1861056, fine: [0.92, 0.29, 0.15] },
  "4d4dfba6": { w: 0.1611, h: 0.0993, d: 0.1604, triangles: 33998, bytes: 2113824, fine: [1.08, 0.24, 0.12] },
  "6469bce9": { w: 0.1006, h: 0.179, d: 0.0997, triangles: 34e3, bytes: 1712448, fine: [1.7, 0.28, 0.11] },
  a61a3ecc: { w: 0.3147, h: 0.2481, d: 0.2948, triangles: 34e3, bytes: 2036564, fine: [3.78, 0.66, 0.25] },
  d31e7161: { w: 0.1813, h: 0.1804, d: 0.162, triangles: 34e3, bytes: 1554568, fine: [1.94, 0.35, 0.18] },
  "4ec3a01b": { w: 0.3375, h: 0.3396, d: 0.1263, triangles: 33999, bytes: 3482676, fine: [3.74, 0.64, 0.23] },
  "717a24b2": { w: 0.05, h: 0.1318, d: 0.0629, triangles: 34e3, bytes: 1288144, fine: [0.56, 0.14, 0.07] },
  "0fd4f91f": { w: 0.0829, h: 0.1676, d: 0.0517, triangles: 34e3, bytes: 2273748, fine: [1.16, 0.28, 0.08] },
  "88430fc4": { w: 0.2336, h: 0.2236, d: 0.078, triangles: 34e3, bytes: 2581084, fine: [3.1, 0.32, 0.15] },
  c03c9b68: { w: 0.2464, h: 0.3427, d: 0.2354, triangles: 59968, bytes: 4397260, fine: [2.68, 1.42, 0.24] },
  "5802382f": { w: 0.3199, h: 0.2906, d: 0.1477, triangles: 34e3, bytes: 1207992, fine: [1.74, 0.43, 0.22] },
  "4848ad09": { w: 0.2784, h: 0.161, d: 0.1396, triangles: 34e3, bytes: 2760440, fine: [2.42, 0.52, 0.17] },
  "3244236d": { w: 0.0982, h: 0.2278, d: 0.0978, triangles: 34e3, bytes: 2068228, fine: [1.78, 0.3, 0.12] },
  f3553efb: { w: 0.1263, h: 0.2157, d: 0.1765, triangles: 34e3, bytes: 2882884, fine: [2.46, 0.38, 0.15] },
  "57ba611b": { w: 0.206, h: 0.0461, d: 0.2071, triangles: 30084, bytes: 1334108, fine: [1.01, 0.25, 0.13] },
  "928b2980": { w: 0.0133, h: 0.0122, d: 27e-4, triangles: 34e3, bytes: 2203332, fine: [0.06, 0.02, 0.01] },
  "19d374be": { w: 0.02, h: 0.0193, d: 44e-4, triangles: 34e3, bytes: 1956152, fine: [0.12, 0.04, 0.01] },
  a254ffe2: { w: 0.1912, h: 0.1616, d: 0.0992, triangles: 33998, bytes: 2488620, fine: [3.66, 0.46, 0.13] },
  d9b3c2dd: { w: 0.1815, h: 0.3245, d: 0.2059, triangles: 128832, bytes: 3306632, fine: [2, 0.67, 0.41] },
  "26dee141": { w: 0.1368, h: 0.1232, d: 58e-4, triangles: 72e3, bytes: 2347328, fine: [1.06, 0.14, 0.07] },
  c0ee4ef3: { w: 0.1921, h: 0.1131, d: 0.1571, triangles: 34e3, bytes: 2158884, fine: [1.07, 0.28, 0.13] },
  "3c65b1b7": { w: 72e-4, h: 98e-4, d: 77e-4, triangles: 34e3, bytes: 1281212, fine: [0.12, 0.02, 0.01] },
  zen20371912: { w: 0.0205, h: 0.0202, d: 15e-4, triangles: 33959, bytes: 1740796, fine: [0.36, 0.04, 0.03] },
  "1ca2ab06": { w: 0.0828, h: 0.0305, d: 0.0577, triangles: 33999, bytes: 2234660, fine: [0.82, 0.16, 0.05] },
  "3864c014": { w: 0.0689, h: 0.0346, d: 0.0521, triangles: 34e3, bytes: 2140420, fine: [0.42, 0.09, 0.09] },
  "5bf26e20": { w: 0.0237, h: 0.03, d: 85e-4, triangles: 34e3, bytes: 2225800, fine: [0.48, 0.12, 0.02] },
  f5f6785f: { w: 0.0419, h: 0.058, d: 87e-4, triangles: 43496, bytes: 2318276, fine: [0.4, 0.12, 0.03] },
  "83f15d05": { w: 0.2696, h: 0.4993, d: 0.1829, triangles: 34e3, bytes: 2004780, fine: [5.24, 0.66, 0.27] },
  "1dbca904": { w: 0.1554, h: 0.4613, d: 0.1262, triangles: 34e3, bytes: 1770160, fine: [3.12, 0.56, 0.2] },
  "5bc151d9": { w: 0.5075, h: 0.7281, d: 0.2969, triangles: 34e3, bytes: 2453168, fine: [7.66, 0.98, 0.44] },
  "6ca1b0e9": { w: 0.1282, h: 0.2917, d: 0.1294, triangles: 33998, bytes: 2691980, fine: [5.7, 0.94, 0.18] },
  "9fde8186": { w: 0.098, h: 0.1016, d: 0.0827, triangles: 34e3, bytes: 1598140, fine: [1.46, 0.28, 0.08] },
  d2e466c9: { w: 0.313, h: 0.483, d: 0.2723, triangles: 33999, bytes: 2935800, fine: [6.12, 1.88, 0.31] },
  a2c46e73: { w: 0.3111, h: 0.4262, d: 0.202, triangles: 33992, bytes: 2703992, fine: [5.64, 1.18, 0.27] },
  a0f8ccfe: { w: 0.1668, h: 0.2161, d: 0.0808, triangles: 34e3, bytes: 1694424, fine: [3.08, 0.38, 0.13] },
  eeccd2bb: { w: 0.0811, h: 0.1226, d: 0.0724, triangles: 34e3, bytes: 1783476, fine: [1.22, 0.16, 0.08] },
  a1bda431: { w: 0.0944, h: 0.1104, d: 0.0548, triangles: 33999, bytes: 1908728, fine: [1.46, 0.18, 0.07] },
  c2de7dd4: { w: 0.0613, h: 0.2104, d: 0.0327, triangles: 34e3, bytes: 1702752, fine: [0.94, 0.15, 0.08] },
  c1c3d5a4: { w: 0.4713, h: 0.533, d: 0.2629, triangles: 34e3, bytes: 2425596, fine: [6.32, 0.96, 0.36] },
  "2d214e38": { w: 0.1224, h: 0.224, d: 0.096, triangles: 34e3, bytes: 2163292, fine: [2.1, 0.3, 0.13] },
  de8310ea: { w: 0.2923, h: 0.5864, d: 0.1704, triangles: 33994, bytes: 2548956, fine: [4.72, 1.26, 0.29] },
  "07b33958": { w: 0.1887, h: 0.3962, d: 0.047, triangles: 34e3, bytes: 2769060, fine: [4.16, 0.64, 0.23] },
  "576fcff6": { w: 0.0995, h: 0.1832, d: 0.0843, triangles: 34e3, bytes: 1791956, fine: [1.86, 0.28, 0.1] },
  "1a9fe5cc": { w: 0.1872, h: 0.4159, d: 0.1355, triangles: 33985, bytes: 2345656, fine: [3.88, 0.94, 0.31] },
  d15b7543: { w: 0.0672, h: 0.208, d: 0.0614, triangles: 33996, bytes: 2492608, fine: [1.62, 0.26, 0.09] },
  "19f2d33e": { w: 0.0765, h: 0.181, d: 0.0392, triangles: 34e3, bytes: 1776492, fine: [1.28, 0.16, 0.08] },
  bcceaf7e: { w: 0.3015, h: 0.3958, d: 0.2058, triangles: 34e3, bytes: 1671116, fine: [3.04, 0.58, 0.26] },
  "60c29a8c": { w: 0.1888, h: 0.4937, d: 0.2044, triangles: 34e3, bytes: 2496784, fine: [3.74, 0.8, 0.25] },
  "40c2bc86": { w: 0.5402, h: 0.401, d: 0.1556, triangles: 34e3, bytes: 3081400, fine: [8.06, 1.08, 0.31] },
  fcf2c297: { w: 0.2582, h: 0.3092, d: 0.2565, triangles: 46e3, bytes: 1787848, fine: [1.96, 0.8, 0.24] },
  eaf19353: { w: 0.1342, h: 0.338, d: 0.1279, triangles: 34e3, bytes: 1146844, fine: [2.38, 0.64, 0.17] },
  "1946d782": { w: 0.2848, h: 0.1823, d: 0.1124, triangles: 34e3, bytes: 2003584, fine: [2.3, 0.33, 0.16] },
  "024b32db": { w: 0.2732, h: 0.64, d: 0.2759, triangles: 34e3, bytes: 1467056, fine: [5.3, 1.56, 0.33] },
  "52a0567c": { w: 0.0428, h: 0.0486, d: 0.0798, triangles: 33999, bytes: 1768112, fine: [0.76, 0.16, 0.05] },
  c0308e64: { w: 0.1815, h: 0.298, d: 0.1807, triangles: 34e3, bytes: 1446976, fine: [1.53, 0.38, 0.19] },
  "1034cd8e": { w: 0.2252, h: 0.2718, d: 0.1523, triangles: 34e3, bytes: 2675064, fine: [2.06, 0.64, 0.19] },
  "260cdf80": { w: 0.0799, h: 0.118, d: 0.0442, triangles: 33998, bytes: 3344988, fine: [1.46, 0.58, 0.07] },
  "40fd0379": { w: 0.0657, h: 0.1761, d: 0.0653, triangles: 50356, bytes: 2570496, fine: [1.64, 1.74, 0.08] },
  b487349b: { w: 0.1418, h: 0.2293, d: 0.1413, triangles: 34e3, bytes: 2459296, fine: [2.96, 0.34, 0.15] },
  "187cc45f": { w: 0.1439, h: 0.1715, d: 0.1444, triangles: 34e3, bytes: 1380372, fine: [1.32, 0.27, 0.13] },
  "78cc9857": { w: 0.0682, h: 0.1111, d: 0.0196, triangles: 34e3, bytes: 2926408, fine: [1.56, 0.11, 0.05] },
  c6cbf2bb: { w: 0.4787, h: 0.7228, d: 0.3906, triangles: 34e3, bytes: 3282528, fine: [7.98, 1.84, 0.46] },
  "1c7cbe00": { w: 0.1084, h: 0.124, d: 0.0661, triangles: 33968, bytes: 1536200, fine: [1.06, 0.18, 0.09] },
  "6862a3c6": { w: 1.0059, h: 1.1223, d: 0.3579, triangles: 34e3, bytes: 2399028, fine: [7.44, 1.48, 0.7] },
  ec12fc2c: { w: 0.4303, h: 0.7615, d: 0.2602, triangles: 34e3, bytes: 3071276, fine: [6.24, 0.9, 0.41] },
  fc83df98: { w: 0.4189, h: 0.55, d: 0.3477, triangles: 59994, bytes: 3022212, fine: [8.02, 1.48, 0.38] },
  dbdf5dff: { w: 0.4018, h: 0.9732, d: 0.1738, triangles: 34e3, bytes: 2477664, fine: [7.6, 1.42, 0.4] },
  "7aae42d3": { w: 0.1235, h: 0.0795, d: 0.1242, triangles: 33991, bytes: 1712220, fine: [1.68, 0.46, 0.1] },
  "596a42bd": { w: 0.2715, h: 0.3753, d: 0.2086, triangles: 34e3, bytes: 2325292, fine: [3.9, 0.56, 0.25] },
  "42bbd99b": { w: 0.4875, h: 0.2839, d: 0.5, triangles: 34e3, bytes: 1687120, fine: [2.94, 0.74, 0.37] },
  de059263: { w: 0.3422, h: 0.1765, d: 0.3419, triangles: 34e3, bytes: 2294052, fine: [2.64, 0.5, 0.25] },
  "0f5e1ad4": { w: 0.1478, h: 0.5214, d: 0.0985, triangles: 34e3, bytes: 2319152, fine: [3.16, 0.46, 0.19] },
  "6a04aa6f": { w: 0.2091, h: 0.4429, d: 0.2019, triangles: 34e3, bytes: 2775968, fine: [1.93, 0.48, 0.24] },
  c4377b02: { w: 0.6703, h: 0.6104, d: 0.3388, triangles: 33998, bytes: 2908308, fine: [10.78, 2.54, 0.47] }
};

// src/metal/content/fit.ts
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
var obstacles = (p, s) => rounds(s, standUnder(p, s)).map((o) => ({ ...o, y0: s.y - 1.2, y1: s.y + p.height }));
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
  if (top < 0.05) add("block", "height", `Too tall here: the ceiling leaves ${m(Math.max(0, ceilingAt(s) - s.y - 0.05))}.`);
  else if (top < 0.35) add("warn", "height", `Only ${m(top)} left above it.`);
  const f = footprint(p, s);
  if (!f) {
    add("block", "model", "The size of this model is unknown. Upload it again.");
    return out;
  }
  const wall = wallRoom(s, f);
  if (wall < -0.12) add("block", "height", `It goes ${m(-wall)} into the wall. Make it smaller, turn it, or choose another place.`);
  const foot = footOf(p), st = standUnder(p, s), over = foot ? Math.max(Math.abs(foot[0]) + foot[2] - st.along, Math.abs(foot[1]) + foot[3] - st.across) : f.r > s.r * 1.9 ? f.r - st.along : 0;
  if (over > 0.02) add("warn", "height", `Wider than its stand can be, so its edges hang ${m(over)} in the air.`);
  for (const o of others) {
    const t = SLOT_BY_ID[o.slot], g = t && o.id !== p.id && o.slot !== p.slot && t.zone === s.zone ? footprint(o, t) : null;
    if (g && boxGap(s, f, t.x, t.z, g.ex, g.ez) < 0.05) add("block", "height", `It touches “${o.title}”.`);
  }
  return out;
}
function unreachable(pieces, also = []) {
  const near2 = walkFrom([...also, ...pieces.flatMap((p) => SLOT_BY_ID[p.slot] ? obstacles(p, SLOT_BY_ID[p.slot]) : [])]);
  empty ??= walkFrom([]);
  const shut = (x, z, y) => empty(x, z, 1, y) && !near2(x, z, 1, y);
  return {
    rooms: ZONES.filter((z) => shut(z.arrive[0], z.arrive[1], z.floor)).map((z) => z.name),
    pieces: pieces.filter((p) => {
      const s = SLOT_BY_ID[p.slot];
      return s && !obstacles(p, s).some((o) => near2(o.x, o.z, o.r + 3, groundY(s.x, s.z, s.y)));
    }).map((p) => p.id)
  };
}
var empty;
var walkFrom = (obs) => {
  const { arrive: [x, z], floor } = ZONES[0];
  return flood(MUSEUM, [{ x, y: groundY(x, z, floor), z }], 0.5, obs).near;
};

// src/metal/content/types.ts
var LICENSES = ["CC0", "CC BY 4.0", "Workshop"];

// src/metal/content/check.ts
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
var OPENINGS = [...HOURS, "local"];
var isOpening = (v) => OPENINGS.includes(v);
var TEXT_MAX = { title: 120, place: 120, date: 120, material: 120, text: 1200, credit: 240, source: 500, releaseNote: 600 };
var RANGE = { height: [0.01, 8], real: [5e-3, 40], turn: [-180, 180], warmth: [1800, 9e3], light: [0, 3], polish: [0, 1] };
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
  const slot = v.slot === void 0 || v.slot === null ? "" : typeof v.slot === "string" ? v.slot : no("slot", "Choose where it stands.");
  if (slot && !SLOT_BY_ID[slot]) no("slot", `“${slot}” is not a place in this building.`);
  const p = {
    id: v.id,
    kind: "stone-piece",
    title,
    place: s("place"),
    date: s("date"),
    material: s("material"),
    text: s("text"),
    slot,
    model,
    height: n("height") ?? no("height", "Set the height it is shown at."),
    credit: s("credit"),
    confirmed: flag("confirmed", false),
    visible: flag("visible", true)
  };
  for (const k of ["real", "turn", "warmth", "light", "polish"]) {
    const x = n(k);
    if (x !== void 0) p[k] = x;
  }
  if (v.license) p.license = v.license;
  if (source) p.source = source;
  if (v.tint) p.tint = String(v.tint).toLowerCase();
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
var block = (on, field, message) => ({ level: "block", on, field, message });
var warn = (on, field, message) => ({ level: "warn", on, field, message });
function checkRecord(p) {
  const out = [];
  if (!p.model) out.push(block(p.id, "model", "It has no 3D model."));
  if (!p.license) out.push(block(p.id, "license", "Choose its licence."));
  if (!p.credit) out.push(block(p.id, "credit", "Credit whoever made or scanned it."));
  if (p.license === "CC BY 4.0" && !p.source) out.push(block(p.id, "source", "CC BY needs a link to the original."));
  if (p.license === "CC0" && !p.source) out.push(warn(p.id, "source", "Add a link to the original, so others can find it."));
  if (NOT_STONE.test(p.material)) out.push(block(p.id, "material", `“${p.material}” is not stone, so it cannot be shown here.`));
  if (heldModels.has(p.model)) {
    const why = holdReason(p);
    if (why) out.push(block(p.id, why.field, why.message));
  }
  if (p.license === "Workshop" && (p.place || p.date || p.material) && !p.confirmed) out.push(warn(p.id, "confirmed", "The label states facts nobody has confirmed yet."));
  if (!p.text) out.push(warn(p.id, "text", "It has no story."));
  if (p.dims && p.dims.bytes > 6e7) out.push(block(p.id, "model", `The model is ${Math.round(p.dims.bytes / 1e6)} MB. Visitors need it under 60 MB.`));
  else if (p.dims && p.dims.bytes > 2e7) out.push(warn(p.id, "model", `The model is ${Math.round(p.dims.bytes / 1e6)} MB, which is slow on a phone.`));
  return out;
}
var isShown = (p) => p.visible && !p.held;
function checkContent(c, opts = {}) {
  const shown = c.pieces.filter(isShown), out = shown.flatMap((p) => [...checkRecord(p), ...checkFit(p, shown)]);
  if (!shown.length) out.push(block("collection", "pieces", "Nothing would be on show."));
  try {
    normalizeFilm(c.film);
  } catch (e) {
    out.push(block("film", e instanceof FieldError ? e.field : "", e.message));
  }
  if (opts.routes !== false) {
    const u = unreachable(shown);
    for (const r of u.rooms) out.push(block("route", "slot", `Visitors could no longer walk to ${r}.`));
    for (const id of u.pieces) out.push(block(id, "slot", "Visitors could not get close to it."));
  }
  return out;
}
var FILM_MAX = 80;
var EYE_MIN = 0.4;
function normalizeFilm(v) {
  if (!Array.isArray(v)) return no("film", "A film is a list of stops.");
  if (v.length < 2 || v.length > FILM_MAX) return no("film", `A film has between 2 and ${FILM_MAX} stops.`);
  let last = -1;
  return v.map((s, i) => {
    const at = `film[${i}]`, name = `Stop ${i + 1}`;
    if (!isObj(s)) return no(at, `${name} cannot be read.`);
    const vec = (k) => {
      const a = s[k];
      if (!Array.isArray(a) || a.length !== 3 || !a.every((x) => finite(x) && Math.abs(x) <= 400)) return no(`${at}.${k}`, `${name}: the ${k === "p" ? "camera" : "view"} position must be three numbers within 400 m.`);
      return a;
    };
    const t = finite(s.t) ? s.t : no(`${at}.t`, `${name} needs a time.`);
    if (i === 0 && t !== 0) no(`${at}.t`, "The first stop is at 0 seconds.");
    if (i > 0 && t - last < 0.5) no(`${at}.t`, `${name} must come at least half a second after the one before.`);
    if (t > 1800) no(`${at}.t`, "A film lasts at most 30 minutes.");
    last = t;
    const p = vec("p"), l = vec("l");
    if (Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]) < 0.1) no(`${at}.l`, `${name} must look at something other than itself.`);
    if (p[1] < 14 && p[1] < groundY(p[0], p[2], p[1] - NEAR) + EYE_MIN) no(`${at}.p`, `${name} is under the floor.`);
    const out = { t, p, l };
    if (s.say !== void 0 && s.say !== "") out.say = typeof s.say === "string" && s.say.trim().length <= 240 ? s.say.trim() : no(`${at}.say`, `${name}: the line may have at most 240 characters.`);
    if (s.hour !== void 0 && s.hour !== "") out.hour = HOURS.includes(s.hour) ? s.hour : no(`${at}.hour`, `${name}: the hour is day, gold or night.`);
    if (!out.say) delete out.say;
    return out;
  });
}

// src/site.ts
var SITE = {
  id: "metal",
  defaultExhibitionId: "metal-bell",
  defaultExhibitionTitle: "The Great Bell",
  defaultExhibitionSubtitle: "A museum of metal",
  liveRoom: "metal-bell",
  metaPrefix: "metal:",
  name: "The Great Bell, a museum of metal",
  shortName: "The Great Bell",
  description: "Walk into a great bell that hangs above the clouds. Eight bells show how metal is worked, and works from museums in many countries show what it is for. In your browser, nothing to install.",
  fileStem: "great-bell"
};

// src/metal/ui/Map.en.ts
var MAP_WORDS = {
  "map.round": "Near",
  "map.group": "Plan of this floor. Choose a place to go there",
  "map.floor.crown": "Crown",
  "map.floor.lamp": "Lamp",
  "map.floor.sky": "Sky",
  "map.floor.body": "Body",
  "map.floor.voice": "Voice",
  "map.floor.field": "Field",
  "map.floor.market": "Market",
  "map.floor.house": "House",
  "map.floor.mouth": "Bells",
  "map.floor.fire": "Fire",
  "map.short.copper": "Copper",
  "map.short.bronze": "Bronze",
  "map.short.brass": "Brass",
  "map.short.thread": "Thread",
  "map.short.iron": "Iron",
  "map.short.bidri": "Bidri",
  "map.short.silver": "Silver",
  "map.short.gold": "Gold",
  "map.shut": "Not open yet",
  "map.shutAt": "{room}: not open yet",
  "map.hereAt": "{room}: you are here",
  "map.worksIn": "Works in {room}",
  "map.noWorks": "No works stand here",
  "map.ways": "The way through the wall is open. The rooms of this floor are not.",
  "plan.title": "The bell, floor by floor",
  "plan.key": "Dots are works. The red drop is you.",
  "gong.strike": "Strike",
  "gong.call": "Strike to call it",
  "gong.crown": "By the last steps",
  "gong.stops": "Stops of the gong",
  "gong.where": "Where to?",
  "gong.at": "It waits at {floor}",
  "gong.up": "Rising to {floor}",
  "gong.down": "Sinking to {floor}",
  "gong.coming": "Coming to you",
  "gong.busy": "The gong is on its way",
  "gong.closing": "The gates close",
  "gong.opening": "The gates open",
  "gong.blocked": "Somebody stands in the gate",
  "gong.step": "Step onto it",
  "gong.fade": "Fade instead of the ride",
  "gong.fade.note": "The view goes dark and comes back on the other floor. On by itself when motion is reduced"
};

// src/metal/i18n/en.ts
var en = {
  ...MAP_WORDS,
  "door.line": "A great bell to walk into. Below: what metal is. Above: what it is for.",
  "door.opening": "Opening the great bell",
  "door.enter": "Enter",
  "door.film": "Watch the film, {time}",
  "door.sound": "With sound",
  "door.still": "Motion is reduced: you start on foot, at the end of the chain.",
  "door.arrive": "You arrive from the air. Skip whenever you like.",
  "account.kept": "Works I kept",
  "account.visitor": "Visitor",
  "again.go": "Take me there",
  "entry.name": SITE.shortName,
  "entry.full": SITE.name,
  "entry.kicker": "A museum of metal",
  "entry.footer": "Metal crafts of India and the world",
  "entry.presentedBy": "Presented by",
  "entry.logoIit": "Indian Institute of Technology Kharagpur",
  "room.coming": "Bringing in this room, whole",
  "entry.works": "Bringing in every work, whole",
  "entry.light": "Preparing the light",
  "entry.step.rooms": "Works",
  "entry.step.light": "Light",
  "entry.step.ready": "Ready",
  "entry.slow": "The first visit takes a little longer. Your browser keeps the rooms for the next one.",
  "entry.slower": "Nearly there. Large pictures take a moment on a slow connection.",
  "entry.tip": "Tip",
  "entry.note.touch": "Best held sideways, with headphones",
  "entry.note.desk": "Best on a computer, with headphones",
  "entry.hint.touch": "Drag to look · Joystick to walk · Tap a work for details",
  "entry.hint.desk": "Drag to look · W A S D to walk · Click a work for details",
  "hour.live": "Live",
  "hud.controls": "Museum controls",
  "hud.more": "More controls",
  "hud.less": "Fewer controls",
  "hud.film": "Watch the film",
  "hud.filmEnd": "Leave the film",
  "hud.photo": "Photo mode · P",
  "hud.help": "Help · H",
  "hud.soundMute": "Turn the sound off",
  "hud.soundPlay": "Turn the sound on",
  "hud.soundOn": "Sound on",
  "hud.soundOff": "Sound off",
  "hud.fullscreen": "Full screen",
  "hud.fullscreenExit": "Leave full screen",
  "hud.reset": "Return to the entrance",
  "hud.mapShow": "Show the map (M)",
  "hud.mapHide": "Hide the map (M)",
  "hud.quality": "Graphics quality: {label}",
  "hud.qualityTitle": "Graphics quality",
  "hud.graphics": "Graphics",
  "hud.applying": "Applying graphics settings…",
  "quality.auto": "Auto",
  "quality.low": "Low",
  "quality.medium": "Medium",
  "quality.high": "High",
  "quality.ultra": "Ultra",
  "quality.autoNote": "Adapts to device",
  "quality.ultraNote": "Never lowered",
  "map.button": "Map",
  "map.kind": "How much the map shows",
  "map.whole": "Whole",
  "map.full": "Open the full plan",
  "floor.fire": "The Fire",
  "floor.fire.line": "Where metal is melted and worked",
  "floor.mouth": "The Round",
  "floor.mouth.line": "Eight bells: what metal is",
  "floor.house": "House",
  "floor.house.line": "Table and house",
  "floor.market": "Market",
  "floor.market.line": "Trade and weights",
  "floor.lip": "The Lip",
  "floor.lip.line": "Above the clouds: a bazaar, and bells to play",
  "floor.field": "Field",
  "floor.field.line": "Arms",
  "floor.voice": "Voice",
  "floor.voice.line": "Music",
  "floor.body": "Body",
  "floor.body.line": "Adornment",
  "floor.sky": "Sky",
  "floor.sky.line": "Sky and time",
  "floor.lamp": "Lamp",
  "floor.lamp.line": "Worship",
  "floor.crown": "The Dancer",
  "floor.crown.line": "Shiva, Lord of the Dance",
  "floor.up": "Floor above",
  "floor.down": "Floor below",
  "half.east": "East half",
  "half.west": "West half",
  "shut.title": "Not open yet",
  "shut.text": "{name} will open later. This is the first part of the museum.",
  "way.west": "Way up in the west wall",
  "way.east": "Way up in the east wall",
  "way.bells": "To the eight bells",
  "way.gong": "To the gong",
  "way.round": "To the Round",
  "way.lamps": "To the lamps",
  "way.dancer": "To the dancer",
  "way.lip": "To the lip",
  "way.out": "To the chain and the way out",
  "gong.title": "The gong",
  "gong.alone": "The last part the gong goes alone. The last steps lead up to the dancer.",
  "bell.strike": "Strike the bell",
  "bell.note": "{name} sounds {note}",
  "bell.answer": "Softly in answer: {names}",
  "cymbals.strike": "Touch the cymbals",
  "cymbals.note": "The two discs sing",
  "note.sa": "Sa",
  "note.re": "Re",
  "note.ga": "Ga",
  "note.ma": "Ma",
  "note.pa": "Pa",
  "note.dha": "Dha",
  "note.ni": "Ni",
  "note.high": "high Sa",
  "map.floors": "Which floor the map shows",
  "map.goTo": "Go to {room}",
  "help.kicker": "Visitor guide",
  "help.title": "Getting around the museum",
  "help.desk": "Mouse and keyboard",
  "help.touch": "Touch",
  "help.drag": "Drag",
  "help.turn": "Turn",
  "help.run": "Run",
  "help.walkTo": "Walk to a spot",
  "help.clickFloor": "Click the floor",
  "help.details": "Details of a work",
  "help.clickWork": "Click a work",
  "help.nearby": "Open what is near you",
  "help.workKeys": "With a work open: turn, zoom, next",
  "help.lamp": "Your lamp, with a work open",
  "help.map": "Show or hide the map",
  "help.worksTodo": "Works · To do",
  "help.passBook": "Passport · Guest book",
  "help.photo": "Photo mode",
  "help.tab": "Move between the buttons",
  "help.dragFinger": "Drag with one finger",
  "help.joystick": "Joystick",
  "help.tapFloor": "Tap the floor",
  "help.jumpButton": "The jump button",
  "help.tapWork": "Tap a work",
  "help.travel": "Travel between rooms",
  "help.tapRoom": "Tap a room on the map",
  "help.routeButton": "The route button, top right",
  "help.foot": "A click on the floor walks you there, round whatever stands in the way. Any movement key, a drag or Esc stops you. Everything here can also be reached from the keyboard, and the map takes you to any room in one step.",
  "help.settings": "Display and accessibility",
  "help.contrast": "High contrast",
  "help.contrast.note": "Solid panels and darker text",
  "help.large": "Larger text",
  "help.large.note": "Enlarges the text on screen",
  "hint.look": "to look",
  "hint.walk": "to walk",
  "hint.work": "to see it close",
  "hint.help": "for help",
  "hint.dismiss": "Dismiss the hint",
  "hint.there": "to walk there",
  "hint.clickFloor": "Click the floor",
  "hint.tapFloor": "Tap the floor",
  "hint.clickWork": "Click a work",
  "hint.tapWork": "Tap a work",
  "help.lean": "Look closer",
  "help.wheel": "Wheel or pinch",
  "help.pinch": "Pinch with two fingers",
  "more.buzz": "Vibration",
  "more.buzz.note": "A light tremor when a seal is pressed, you land or a bell is struck",
  "prompt.press": "Press [E] or click for details",
  "prompt.key": "Press [E] or click",
  "prompt.tap": "Tap for details",
  "photo.hint.desk": "Photo mode · [Enter] to capture · [Esc] to leave",
  "photo.hint.touch": "Photo mode · Frame the view, then capture",
  "photo.capture": "Capture",
  "photo.exit": "Leave photo mode (Esc)",
  "photo.trace": "Ray-trace",
  "photo.trace.note": "Traces the light from where you stand. It takes a while",
  "panel.title": "The museum",
  "panel.tip": "Everything in the museum",
  "panel.kicker": "Your visit",
  "panel.now": "Now",
  "panel.see": "To see and do",
  "panel.people": "People and help",
  "panel.help": "Help and settings",
  "panel.india": "Map of India",
  "sky.weather": "Weather",
  "sky.clear": "Clear sky",
  "torch.carry": "Carry a lamp",
  "torch.note": "It lights the way while you walk.",
  "map.none": "Hidden",
  "trouble.nogl": "This browser cannot draw the museum",
  "trouble.nogl.text": "It needs WebGL 2, which is switched off or missing here. A current version of Chrome, Edge, Firefox or Safari has it; if yours is current, look for “hardware acceleration” in its settings.",
  "trouble.lost": "The picture was interrupted",
  "trouble.lost.text": "The graphics processor stopped answering. This happens when a device runs short of memory. Opening the museum again uses a lighter picture.",
  "trouble.load": "The museum did not open",
  "trouble.load.text": "Part of the museum could not be downloaded. Check the connection and try again.",
  "trouble.read": "Read the museum as a page",
  "trouble.check": "Check again",
  "trouble.again": "Open it again",
  "trouble.lighter": "Loaded again with a lighter picture",
  "canvas.label": "The museum in three dimensions. Arrow keys and W, A, S, D move you; Enter opens what is in front of you. Every work can also be reached from Works, and everything to do from To do.",
  "bar.works": "Works",
  "bar.todo": "To do",
  "bar.passport": "Passport",
  "bar.film": "Film",
  "bar.photo": "Photograph",
  "hour.label": "Hour of the day",
  "hour.here": "your own sky",
  "hour.near": "near {place}",
  "hour.yours": "by your clock",
  "hour.chosen": "a time you chose",
  "hour.sun": "Time of day. Drag the sun",
  "sun.title": "Where the sun stands",
  "sun.note": "The light follows the real height of the sun where you are, judged from your device’s time zone. Your exact position makes it more precise. It stays on this device.",
  "sun.use": "Use my position",
  "sun.forget": "Forget my position",
  "sun.none": "Your device did not give a position. The time zone is used.",
  "hour.day": "Day",
  "hour.gold": "Evening",
  "hour.night": "Night",
  "near.watch": "Watch it being done",
  "near.play": "Play",
  "near.browse": "Go in",
  "jump.button": "Jump",
  "lamp.more": "More light",
  "lamp.own": "Your own lamp",
  "lamp.move": "Move the pointer over the work to move the lamp. Held low and to one side, it shows the tool marks.",
  "more.sense": "Look speed",
  "keys.jump": "Jump and climb",
  "keys.strike": "Strike the bell you stand in",
  "film.play": "Play",
  "film.pause": "Pause",
  "film.place": "Place in the film",
  "film.time": "{at} of {end}",
  "film.skip": "Skip the arrival",
  "film.walk": "Walk from here",
  "work.read": "Read",
  "work.look": "Look",
  "work.back": "Step back",
  "work.loading": "Loading every detail of the scan",
  "work.place": "Made in",
  "work.date": "Date",
  "work.stone": "Material",
  "work.unconfirmed": "From the workshop’s own collection. Its metal, maker and date are not stated here because the workshop has not confirmed them yet.",
  "work.size.unknown": "Shown {shown} tall. Its real size is not stated by the source.",
  "work.size.real": "Shown at its real size, {real} tall.",
  "work.size.scaled": "{real} tall in life. Shown at {k} times that size.",
  "work.source": "Original scan",
  "work.inroom": "Works in this room",
  "work.previous": "Previous",
  "work.next": "Next",
  "work.keep": "Keep",
  "work.kept": "Kept",
  "work.share": "Share",
  "lamp.title": "Light",
  "lamp.hint": "The work stands in the light of its own room. Add more, or light a lamp of your own.",
  "lamp.left": "From the left",
  "lamp.above": "From above",
  "lamp.right": "From the right",
  "lamp.front": "From in front",
  "lamp.x": "Left to right",
  "lamp.y": "Low to high",
  "lamp.turnLeft": "Turn left",
  "lamp.turnRight": "Turn right",
  "lamp.nearer": "Nearer",
  "lamp.further": "Further",
  "photo.preparing": "Preparing the photograph",
  "photo.preparing.text": "The first one can take half a minute to begin.",
  "photo.tracing": "Tracing the light",
  "photo.tracing.text": "Hold still. The picture clears as it goes.",
  "photo.stopping": "Stopping",
  "photo.stopping.text": "The view moves again as soon as this step ends.",
  "photo.cancel": "Cancel",
  "photo.done": "Your photograph",
  "photo.done.text": "While you walk, you see light that was traced beforehand. In this picture it was traced just now, from where you stand.",
  "photo.alt": "Your photograph of {room}",
  "photo.back": "Back to the museum",
  "photo.saved": "Picture saved",
  "photo.unsaved": "The picture could not be saved",
  "photo.resized": "The window changed size, so the photograph stopped",
  "photo.failed": "The photograph could not be made. {why}",
  "sheet.close": "Close",
  "sheet.download": "Download",
  "plan.here": "You are here",
  "count.work": "1 work",
  "count.works": "{n} works",
  "count.todo": "1 thing to do",
  "count.todos": "{n} things to do",
  "works.title": "The works",
  "works.find": "Find by name, place, date or metal",
  "works.none": "Nothing here matches “{q}”. Try a country, or a metal such as silver.",
  "works.from": "Collection",
  "works.all": "All",
  "works.workshop": "The workshop’s own",
  "works.india": "India and its neighbours",
  "works.world": "The rest of the world",
  "works.kept": "Only the ones I kept",
  "works.nokept": "You have not kept any yet. Open a work and choose Keep.",
  "todo.title": "To do",
  "todo.lead": "Nothing here is timed, and nothing can be broken.",
  "todo.making": "Watch it being made",
  "todo.game": "Games",
  "todo.market": "The market",
  "todo.go": "Take me there",
  "todo.done": "Seal earned",
  "station.loading": "Laying out the tools",
  "station.missing": "This is not ready yet",
  "station.missing.text": "It is still being set up. Everything else in the room is open.",
  "pass.title": "Your passport",
  "pass.lead": "A seal is struck for every room you walk into and everything you finish. It stays on this device.",
  "pass.count": "{n} of {all} seals",
  "pass.rooms": "Rooms",
  "pass.done": "Things done",
  "pass.empty": "Not yet",
  "pass.new": "New seal: {name}",
  "pass.full": "Every seal is struck. You have seen the whole museum.",
  "pass.save": "Save it as a picture",
  "pass.clear": "Start again",
  "pass.sure": "Remove every seal?",
  "pass.yes": "Yes, start again",
  "pass.no": "Keep them",
  "again.title": "Have a moment again",
  "again.lead": "You are taken there at once.",
  "again.arrival": "The flight in",
  "again.whole": "The whole bell, from the last link",
  "again.up": "Looking up the shaft",
  "again.lamps": "Among the lamps",
  "again.dancer": "Before the dancer",
  "pass.picture": "Walked through on {date}",
  "tip.1": "Stand in one of the eight bells and press B. It is struck, and the bells tuned to it answer softly.",
  "tip.2": "Step on to the gong in the middle of the Round and look up.",
  "tip.3": "Press H for every key, and the languages.",
  "tip.4": "The gong rises from the Round to the lamps in 24 seconds.",
  "tip.5": "Click the floor, and you walk there round whatever stands in the way.",
  "tip.6": "Two ways lead up inside the wall, one in the west and one in the east.",
  "tip.7": "Any work opens when you stand near it and press Enter.",
  "tip.8": "Take the short tour from the menu. It waits whenever you take a step of your own.",
  "more.language": "Language",
  "lang.draft": "This translation is a first draft, made by machine. No fluent reader has checked it yet.",
  "more.still": "Reduce motion",
  "more.still.note": "The film becomes a series of still views, and walking does not sway",
  "more.captions": "Captions in the film",
  "more.labels": "Name what is in front of me",
  "more.sound": "Sound",
  "more.rooms": "Sound of the rooms",
  "more.rooms.note": "Bells, wind and footsteps, with each room’s echo",
  "more.volume": "Volume",
  "more.voice": "Read the film and the guided tour aloud",
  "more.voice.note": "Your device’s own voice",
  "more.voice.none": "This device has no voice for this language, so the captions stay silent",
  "more.take": "Take it with you",
  "more.photo": "Take a photograph",
  "more.view": "Save the view as it is",
  "more.link": "Copy a link to this spot",
  "more.card": "Make a card of this view",
  "more.credits": "Credits and licences",
  "link.copied": "Link copied",
  "keys.look": "Look",
  "keys.walk": "Walk",
  "keys.hour": "Day, evening, night",
  "card.title": "A card to share",
  "card.alt": "A card with a picture of {title}",
  "card.share": "Share",
  "card.link": "Copy the link",
  "card.failed": "The card could not be made",
  "account.title": "Sign in",
  "account.why": "Signing in lets you write in the guest book and find the works you kept on another device.",
  "account.join": "Make an account",
  "account.email": "Email",
  "account.password": "Password",
  "account.password.note": "At least eight characters",
  "account.name": "Name to show",
  "account.name.note": "Shown beside what you write",
  "account.in": "Sign in",
  "account.create": "Make the account",
  "account.have": "I have an account",
  "account.need": "I am new here",
  "account.out": "Sign out",
  "account.as": "Signed in as {name}",
  "account.wait": "One moment",
  "account.wrong": "That email and password do not match.",
  "account.taken": "There is already an account with this email.",
  "account.many": "Too many tries. Please wait a minute.",
  "account.offline": "The museum’s desk did not answer. Please try again.",
  "account.failed": "That did not work. Please check what you wrote.",
  "book.title": "Guest book",
  "book.lead": "Leave a line for the people who work in metal, and for whoever comes after you.",
  "book.write": "Your line",
  "book.post": "Leave it",
  "book.left": "{n} characters left",
  "book.pending": "Thank you. It will appear once someone at the museum has read it.",
  "book.thanks": "Thank you. Your line is in the book.",
  "book.empty": "No one has written here yet.",
  "book.loading": "Opening the book",
  "book.closed": "The book is closed at the moment.",
  "book.signin": "Sign in to write",
  "book.fast": "Please wait a minute before you write again.",
  "book.notes": "What visitors wrote about this work",
  "live.title": "Other visitors",
  "live.see": "See others as lights",
  "live.see.note": "Your place in the museum is shown to others as a small light with no name",
  "live.alone": "You are the only one here",
  "live.one": "1 other person is here",
  "live.many": "{n} other people are here",
  "live.connecting": "Looking for others",
  "live.lost": "The connection was lost. Trying again",
  "live.invite": "{name} is leading a tour",
  "live.join": "Come along",
  "live.notnow": "Not now",
  "live.with": "On tour with {name}",
  "live.leave": "Leave the tour",
  "live.paused": "You have wandered off. The tour goes on without you.",
  "live.rejoin": "Catch up",
  "live.waiting": "Waiting for {name} to come back",
  "live.showing": "Being shown: {title}",
  "live.open": "Look at it",
  "live.hand": "Raise my hand",
  "live.handdown": "Lower my hand",
  "live.seen": "{name} has seen your hand",
  "live.ended": "The tour has ended. Thank you for coming.",
  "live.host": "Lead a tour",
  "live.host.note": "Everyone in the museum is invited. They follow where you walk.",
  "live.stop": "End the tour",
  "live.group": "Following you: {n}",
  "live.hands": "Hands raised",
  "live.ack": "Seen",
  "live.chat": "Talk",
  "live.say": "Say something to the group",
  "live.send": "Send",
  "live.guide": "guide",
  "live.you": "You",
  "live.visitor": "Visitor",
  "live.mute": "Mute {name}",
  "live.unmute": "Unmute {name}",
  "live.muted": "The guide has muted you",
  "live.slow": "A little slower, please",
  "live.refused": "The tour could not start",
  "ar.start": "See it in your own room",
  "ar.busy": "Getting it ready",
  "ar.open": "Open it in your room",
  "ar.look": "Point at the floor or a table and move slowly.",
  "ar.tap": "Tap where it should stand.",
  "ar.move": "Walk round it. Tap somewhere else to move it.",
  "ar.done": "Done",
  "ar.size": "Height: {n} cm",
  "ar.unknown": "Its real size is not known, so you choose how large it is.",
  "ar.failed": "That did not work on this device.",
  "vr.enter": "Enter with a headset",
  "vr.note": "Push the stick forward to choose a place to stand, sideways to turn, and pull the trigger on a work to read about it.",
  "hud.mouseLook": "Look with the mouse",
  "help.mouseLook": "Look with the mouse (Esc lets go)",
  "vr.none": "No headset was found. Open this page in the headset’s own browser, or connect one to this computer, and this button takes you inside.",
  "vr.failed": "The headset did not start",
  "vr.close": "Pull the trigger here to close",
  "guide.title": "The museum as a page",
  "guide.lead": "Every room and every work, in the order you would meet them.",
  "guide.count": "{works} works in {rooms} rooms.",
  "guide.print": "Print this page",
  "guide.rooms": "Rooms",
  "guide.stand": "Stand in this room",
  "guide.todo": "To do here",
  "guide.unconfirmed": "Metal, maker and date are waiting for the workshop to confirm them.",
  "guide.scan": "original scan",
  "guide.see": "See it in the museum",
  "guide.seeName": "See {title} in the museum",
  "guide.go": "Go there",
  "guide.labels": "The labels were translated from English by machine. No native speaker has checked them yet. Sources are named as they were written.",
  "guide.how": "Taking part without 3D",
  "guide.how.text": "Every room and every work can be reached from the keyboard: press L for the works, Shift M for the plan and H for every key.",
  "shared.step": "Step {n} of {all}",
  "shared.play": "Play",
  "shared.pause": "Pause",
  "shared.again": "Again",
  "shared.start": "Start",
  "shared.next": "Next",
  "shared.back": "Back",
  "shared.done": "Done",
  "shared.hint": "Give me a hint",
  "shared.score": "Score: {n}",
  "shared.sources": "Sources",
  "shared.loading": "Loading",
  "shared.error": "Something went wrong. Please try again.",
  "walk.title": "Guided tour",
  "walk.start": "Take the short tour",
  "walk.end": "End the tour",
  "walk.stop": "Stop {i} of {n}",
  "walk.going": "On the way: {place}",
  "walk.held": "The tour is paused.",
  "walk.strayed": "Paused while you look round.",
  "walk.on": "Go on",
  "walk.back": "Previous stop",
  "walk.next": "Next stop",
  "walk.skip": "Be there at once",
  "walk.voice": "Read the stops aloud",
  "walk.more": "More about this",
  "walk.moreShort": "More",
  "walk.done": "The tour ends here",
  "walk.done.text": "This was the last stop. The last steps lead back down to the lamps, and from there the gong goes down to the Round.",
  "walk.again": "Start again",
  "walk.free": "Walk on by yourself",
  "walk.keys": "Guided tour: pause, back, next",
  "tour.link": "You stand on the last link of the chain. Ahead hangs the great bell, with seven rings turning round it. Below, eight bells show what metal is. Higher up you see what it is for. Take a step of your own whenever you like: the tour waits.",
  "tour.chain": "The bridge hangs between two chains. The lip of the great bell grows until it covers the sky, and under it shine the lights of the eight bells. The two thin lines ahead are the gate.",
  "tour.gate": "The gate is a pair of cymbals: two discs of brass, nine metres across. The left one carries a map of India in relief. The right one carries the logos of the two partners who present this museum.",
  "tour.hollow.title": "Under the great bell",
  "tour.hollow": "You are inside now. Look up: the hollow is forty-five metres high. Eight bells hang round you in a ring, each in its own metal and its own craft.",
  "tour.copper": "The Copper Bell is raised with the hammer, as from one sheet, and every blow stays visible. It is struck for you now. Its tone is Sa. Listen: the bells tuned to it answer softly.",
  "tour.round": "The Round is a low hall with the shaft in its middle. From here a way leads to each of the eight bells. The great disc ahead is a gong. It is also the way up.",
  "tour.gong": "Step on and look up. The shaft rises fifty-six metres above you. The post with its lamps begins in the fire below and ends under the dancer’s feet. Now the gong is struck.",
  "tour.ride.title": "Rising",
  "tour.ride": "One long note, and the gong rises. The gates you pass lead to the rings in between: house, market, field, voice, body and sky. They will open later.",
  "tour.images": "This is the highest ring, the ring of worship. Its only light is fire. Twenty-two sacred images stand here, raised, and nobody walks above them. They were made to be honoured. There is no game with them, and they are not for sale.",
  "tour.steps": "The gong goes no farther with people on it. The last part everybody goes on foot: seven times seven steps, with one lamp on each landing.",
  "tour.dancer": "Shiva Nataraja, the Lord of the Dance, made in Tamil Nadu in the 1000s. The Cleveland Museum of Art keeps him. Here he stands at his true size, raised, so that your eyes meet his foot. Eight leaves of eight metals have opened above him.",
  "help.filmButton": "More controls, then the film",
  "closer.title": "A close look",
  "closer.of": "A close look at {title}",
  "closer.open": "Look closely",
  "closer.key": "A close look at the open work",
  "closer.close": "Back to the work",
  "closer.reset": "As at the start",
  "closer.tools": "Tools for looking",
  "closer.measure": "Measure: this length on the real work",
  "closer.unknown": "The true size of this work is not recorded here, so no measure is shown.",
  "closer.hint.desk": "Scroll to go nearer, drag to move, double-click to go to a spot. [F] lights your lamp.",
  "closer.hint.touch": "Pinch to go nearer, drag to move, tap twice to go to a spot.",
  "frame.title": "Good views",
  "frame.key": "Good views, in photo mode",
  "frame.whole": "The whole bell",
  "frame.chain": "On the chain",
  "frame.gate": "Between the cymbals",
  "frame.hollow": "Under the great bell",
  "frame.copper": "In the Copper Bell",
  "frame.bidri": "In the Bidri Bell",
  "frame.round": "The Round",
  "frame.up": "Up the shaft",
  "frame.images": "Before the images",
  "frame.dancer": "Before the dancer",
  "live.trace": "Live light",
  "live.trace.key": "Live light, in photo mode",
  "live.trace.note": "Whenever you hold still, the light is traced again where you stand",
  "live.trace.rest": "Hold still",
  "live.trace.busy": "Tracing the light",
  "live.trace.done": "The light is traced. Capture it, or move on.",
  "heard.title": "Sounds in words",
  "heard.note": "Names what can be heard, at the foot of the window",
  "heard.stroke": "one deep stroke, far off",
  "heard.wind": "wind",
  "heard.links": "the links of the chain",
  "heard.small": "many small bells, very soft",
  "heard.hum": "a low hum, made of eight tones",
  "heard.wall": "the hum, behind the wall",
  "heard.bell": "a bell is struck, and others answer softly",
  "heard.cymbals": "two great discs sing",
  "heard.rise": "one long note that rises",
  "heard.fall": "one long note that falls",
  "heard.flame": "small flames, and now and then one small bell",
  "heard.steps": "only your own steps",
  "heard.still": "almost silence",
  "heard.great": "one stroke of the great bell",
  "heard.land": "a heavy landing",
  "heard.find": "a chime",
  "sound.one": "one small bell",
  "sound.flames": "small flames",
  "sound.steps": "your own steps",
  "aloft.title": "Seen from above",
  "aloft.key": "Be lifted up, and set down again",
  "aloft.bells": "Over the eight bells",
  "aloft.rings": "Between the turning rings",
  "aloft.whole": "The whole bell",
  "aloft.down": "Set me down",
  "expo.title": "Exhibitions",
  "staff.title": "Curators’ tools",
  "staff.only": "These tools are for signed-in curators.",
  "staff.here": "Where you stand",
  "staff.view": "Copy a link to this view",
  "staff.near": "The work in front of you",
  "staff.edit": "Edit in the studio",
  "staff.slot": "Copy the name of its place",
  "staff.needs": "Labels that lack something",
  "staff.count": "{n} works",
  "staff.none": "Every label is complete.",
  "staff.confirmed": "not confirmed",
  "staff.text": "no text",
  "staff.material": "no material named",
  "staff.real": "true size not known",
  "staff.copied": "Copied",
  "staff.uncopied": "It could not be copied",
  "land.text": "A great bell hangs above the clouds. You cross a chain and walk in. Eight bells below show eight ways of working metal. A gong carries you up to the lamps, and a last stair leads to the dancer in the crown.",
  "land.works": "{n} works from museums and collections in many countries",
  "land.free": "Free, in the browser. Nothing to install.",
  "land.part": "This is the first part. More floors will open later.",
  "land.about": "About",
  "land.keeps": "What we keep",
  "land.picture": "The great bell above the clouds at dusk, with seven rings round it and a chain leading in",
  "about.title": "About this museum",
  "about.form": "This is a museum of metal, made for the browser. It has the form of a great bell that hangs above the clouds. You walk into it over a chain.",
  "about.idea": "Eight bells hang above its floor. Each shows one way of working metal: copper raised with the hammer, bronze cast, brass turned and polished, wax thread turned into metal, iron forged and riveted, bidri with silver let in, silver chased, gold in grains and wire. They say what metal is. Above them, seven rings say what it is for: house, market, field, music, adornment, sky and time, worship. One post joins them all. It begins in the fire and ends under the dancer’s feet.",
  "about.works": "The works are three-dimensional copies of real things. Museums, universities and single people made them and share them openly. Each label says who keeps the work, who made the copy, and under which licence.",
  "about.unknown": "Where a date, a place or a maker is not known, the label says so. Nothing was guessed.",
  "about.sacred": "Images that are honoured in worship stand in the highest ring and in the crown. They are raised, and nobody walks above them. There is no game with them, and they are not for sale.",
  "about.sound": "The bells you hear were made from real ones: from recordings of bells and sounding jewellery of the time between 800 BC and 800 AD, shared by the Natural History Museum Vienna. We made them deeper and longer, so that they sound as large as the bells here look.",
  "about.part": "This is the first part of the museum: the chain, the gate, the eight bells, the Round with its gong, the ring of the lamps and the crown. The six rings in between, the lip and the fire will open later.",
  "about.by": "The museum is presented by DC Handicrafts and the Indian Institute of Technology Kharagpur.",
  "credits.title": "Credits and licences",
  "credits.lead": "The great bell and its rooms were made for this museum. The works in it were copied in three dimensions, and its bells recorded, by the people named here, who chose to share them.",
  "credits.works": "The works",
  "credits.works.text": "What we changed: each work was turned upright, brought to its true size where that is known, and set on a stand. For the browser we made lighter copies with fewer triangles and smaller pictures. Where a file did not say how a surface shines, we estimated it from the photographs, and some photographs were made brighter. Apart from this we did not change the form of any work. Works marked CC BY 4.0 ask to be credited, and these lines are their credit.",
  "credits.sounds": "Sounds",
  "credits.sounds.text": "What we changed: a stroke of a great bell begins with the first touch of the recording. Its ringing was measured tone by tone in the recording and built again from these tones, deeper and longer. The cymbals, the links of the chain and the small bells are cut from the recordings, cleaned of noise and played more slowly. The hum of the house and the long note of the gong are built from the measured tones of the bells. CC BY 4.0 asks us to say so.",
  "credits.sounds.made": "These sounds are not recordings. They were computed for this museum: {names}.",
  "credits.made": "Made for this museum",
  "credits.software": "Lettering and software",
  "credits.by": "by {name}",
  "credits.for": "heard as: {what}"
};
var FILM = [
  "A great bell hangs above the clouds.",
  "Seven rings turn round it, and eight bells hang inside.",
  "A chain leads in. This is its last link."
];

// src/metal/content/film.ts
var FILM_STOPS = [
  { t: 0, p: [-196, 92, 236], l: [0, 34, 0] },
  { t: 1.2, p: [-190, 89, 236], l: [0, 34, 0], say: FILM[0] },
  { t: 8, p: [-128, 60, 226], l: [0, 34, 2], say: FILM[1] },
  { t: 15, p: [-46, 27, 204], l: [0, 30, 22] },
  { t: 17, p: [-26, 18, 192], l: [0, 26, 36], say: FILM[2] },
  { t: 21, p: [-3.5, 4.6, 166], l: [0, 12, 80] },
  { t: 24, p: [0, 1.62, 150], l: [0, 1.62, 110] }
];
var ARRIVED = FILM_STOPS[FILM_STOPS.length - 1].t;

// src/metal/content/seed.ts
var bundledPieces = () => PIECES.map((p) => ({ ...p, kind: "stone-piece", visible: true })).filter((p) => dimsOf(p));

// src/metal/market/types.ts
var CATEGORIES = [
  { id: "sculpture", label: "Sculpture" },
  { id: "vessel", label: "Vessels" },
  { id: "architecture", label: "For buildings" },
  { id: "inlay", label: "Inlay" },
  { id: "gift", label: "Small gifts" },
  { id: "commission", label: "Made for you" }
];
var AVAILABILITY = [
  { id: "ask", label: "Ask the workshop" },
  { id: "available", label: "Available" },
  { id: "order", label: "Made to order" },
  { id: "sold", label: "Sold" },
  { id: "none", label: "Not for sale" }
];
var CURRENCIES = ["INR", "USD", "EUR", "GBP"];
var LIMITS = { title: 120, description: 2e3, material: 120, size: 120, leadTime: 120, photos: 8, alt: 200, name: 80, email: 200, phone: 30, message: 2e3, inscription: 120, items: 20, qty: 99, note: 2e3 };

// src/metal/market/form.ts
var FieldError2 = class extends Error {
  constructor(field, message) {
    super(message);
    this.field = field;
  }
  field;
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

// src/metal/market/rules.ts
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
var siteId = () => "metal";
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
  for (const lang of ["hi", "bn"]) {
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
    const at = `stops[${i}]`;
    const n = i + 1;
    if (!isRecord(s)) return bad(at, `Stop ${n} couldn’t be read as a stop.`);
    if (typeof s.id !== "string" || !ID_RE.test(s.id)) return bad(`${at}.id`, `Stop ${n} needs an “id” of letters, digits, “-” or “_”.`);
    if (ids.has(s.id)) return bad(`${at}.id`, `Stop ${n} has the same id as an earlier stop (“${s.id}”).`);
    ids.add(s.id);
    const out = { id: s.id };
    for (const [k, max] of [["place", 120], ["title", 200], ["text", 4e3]]) {
      if (typeof s[k] !== "string") return bad(`${at}.${k}`, `Stop ${n} needs a “${k}”.`);
      if (s[k].length > max) return bad(`${at}.${k}`, `Stop ${n}: “${k}” is too long (at most ${max} characters).`);
      out[k] = s[k];
    }
    const v = s.view;
    if (!isRecord(v)) return bad(`${at}.view`, `Stop ${n} needs a “view” with x, z and yawDeg.`);
    for (const k of ["x", "z", "yawDeg"]) {
      if (!num(v[k])) return bad(`${at}.view.${k}`, `Stop ${n}: “view.${k}” must be a number.`);
    }
    if (Math.abs(v.x) > 200 || Math.abs(v.z) > 200) return bad(`${at}.view`, `Stop ${n}: the standing point is outside the building.`);
    if (v.pitchDeg !== void 0 && (!num(v.pitchDeg) || Math.abs(v.pitchDeg) > 90)) return bad(`${at}.view.pitchDeg`, `Stop ${n}: “view.pitchDeg” must be a number between -90 and 90.`);
    out.view = { x: v.x, z: v.z, yawDeg: v.yawDeg, ...v.pitchDeg !== void 0 ? { pitchDeg: v.pitchDeg } : {} };
    if (s.dwellSec !== void 0) {
      if (!num(s.dwellSec) || s.dwellSec < 1 || s.dwellSec > 600) return bad(`${at}.dwellSec`, `Stop ${n}: “dwellSec” must be between 1 and 600 seconds.`);
      out.dwellSec = s.dwellSec;
    }
    if (s.item !== void 0 && s.item !== null) {
      if (!isRecord(s.item)) return bad(`${at}.item`, `Stop ${n}: “item” needs a kind and an id.`);
      if (!isItemKind(s.item.kind)) return bad(`${at}.item.kind`, `Stop ${n}: “item.kind” must be one of ${ITEM_KINDS.join(", ")}.`);
      if (typeof s.item.id !== "string" || !ID_RE.test(s.item.id)) return bad(`${at}.item.id`, `Stop ${n}: “item.id” must be an item id.`);
      out.item = { kind: s.item.kind, id: s.item.id };
    }
    const i18n = cleanI18n(s.i18n, ["place", "title", "text"]);
    if (i18n) out.i18n = i18n;
    if (s.narrationAudio !== void 0) {
      if (!isRecord(s.narrationAudio)) return bad(`${at}.narrationAudio`, `Stop ${n}: “narrationAudio” maps a language to an audio address.`);
      const audio = {};
      for (const [lang, url] of Object.entries(s.narrationAudio)) {
        if (!["en", "hi", "bn"].includes(lang)) return bad(`${at}.narrationAudio.${lang}`, `Stop ${n}: narration languages are en, hi and bn.`);
        if (typeof url !== "string" || url.length > 1e3 || !/^(https?:\/\/|\/)\S*$/i.test(url)) {
          return bad(`${at}.narrationAudio.${lang}`, `Stop ${n}: the ${lang} narration must be an http(s) address or a /path.`);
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
    about: Object.freeze({ museum: "metal", commit: "683ea27ea646112cb3b5b060b861d0a03628b497" }),
    types: Object.freeze(Object.keys(types)),
    normalise(type, item, previous = null, writer = {}) {
      if (!Object.hasOwn(types, type)) throw new Error(`This museum has no “${type}”.`);
      if (!isRecord2(item)) return refuse("", "A record must be an object.");
      return plain(types[type](plain(item), previous ? plain(previous) : null, writer));
    },
    check: (content, options = {}) => plain(check(plain(content), options))
  });
}

// .sutradhar/gate-metal.mjs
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
var gate_metal_default = gate({ sculptures: sculpture, film, opening, introduction: shared.introduction, listings: listing, makers: shared.makers, exhibitions: shared.exhibitions }, (content, { quick = false }) => {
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
  gate_metal_default as default
};
