const matchedLooks = [
  {
    "num": "08",
    "name": "Redline",
    "source": "a"
  },
  {
    "num": "09",
    "name": "Pelagic",
    "source": "b"
  },
  {
    "num": "10",
    "name": "Wool Jacket",
    "source": "c"
  },
  {
    "num": "11",
    "name": "Boiler Room",
    "source": "d"
  },
  {
    "num": "12",
    "name": "Stone Steps",
    "source": "e"
  },
  {
    "num": "13",
    "name": "Harbor Blue",
    "source": "f"
  },
  {
    "num": "14",
    "name": "Backstroke",
    "source": "g"
  },
  {
    "num": "15",
    "name": "Solar Flare",
    "source": "h"
  },
  {
    "num": "16",
    "name": "Sunday Morning",
    "source": "i"
  },
  {
    "num": "17",
    "name": "Juniper",
    "source": "j"
  },
  {
    "num": "18",
    "name": "Silver Plain",
    "source": "k"
  },
  {
    "num": "19",
    "name": "Confetti",
    "source": "l"
  },
  {
    "num": "20",
    "name": "Amber Room",
    "source": "m"
  },
  {
    "num": "21",
    "name": "Center Court",
    "source": "n"
  },
  {
    "num": "22",
    "name": "Sun Dial",
    "source": "o"
  },
  {
    "num": "23",
    "name": "Carousel",
    "source": "p"
  },
  {
    "num": "24",
    "name": "Glasshouse",
    "source": "q"
  },
  {
    "num": "25",
    "name": "After Dark",
    "source": "r"
  },
  {
    "num": "26",
    "name": "Switchback",
    "source": "s"
  },
  {
    "num": "27",
    "name": "First Dance",
    "source": "t"
  },
  {
    "num": "28",
    "name": "Patch Bay",
    "source": "u"
  },
  {
    "num": "29",
    "name": "Old Oak",
    "source": "v"
  },
  {
    "num": "30",
    "name": "Saddle Brown",
    "source": "w"
  },
  {
    "num": "31",
    "name": "Highlands",
    "source": "x"
  },
  {
    "num": "32",
    "name": "Headwind",
    "source": "y"
  },
  {
    "num": "33",
    "name": "Platinum",
    "source": "z"
  },
  {
    "num": "34",
    "name": "Apricot Sky",
    "source": "aa"
  },
  {
    "num": "35",
    "name": "Black Tie",
    "source": "ab"
  },
  {
    "num": "36",
    "name": "Sun Shower",
    "source": "ac"
  },
  {
    "num": "37",
    "name": "Adriatic",
    "source": "ad"
  },
  {
    "num": "38",
    "name": "Terracotta",
    "source": "ae"
  },
  {
    "num": "39",
    "name": "Umber",
    "source": "af"
  },
  {
    "num": "40",
    "name": "Garden Lace",
    "source": "ag"
  },
  {
    "num": "41",
    "name": "Coral Tide",
    "source": "ah"
  },
  {
    "num": "42",
    "name": "Powder",
    "source": "ai"
  },
  {
    "num": "43",
    "name": "Soundcheck",
    "source": "aj"
  },
  {
    "num": "44",
    "name": "Alpine",
    "source": "ak"
  },
  {
    "num": "45",
    "name": "Deck Chair",
    "source": "al"
  },
  {
    "num": "46",
    "name": "Spotlight",
    "source": "am"
  },
  {
    "num": "47",
    "name": "Autumn Lake",
    "source": "an"
  },
  {
    "num": "48",
    "name": "Stillwater",
    "source": "ao"
  },
  {
    "num": "49",
    "name": "Russet",
    "source": "ap"
  },
  {
    "num": "50",
    "name": "Cinnamon",
    "source": "aq"
  },
  {
    "num": "51",
    "name": "Summit",
    "source": "ar"
  },
  {
    "num": "52",
    "name": "Chrome",
    "source": "as"
  },
  {
    "num": "53",
    "name": "Old Quarter",
    "source": "at"
  },
  {
    "num": "54",
    "name": "Outrider",
    "source": "au"
  },
  {
    "num": "55",
    "name": "Rockpool",
    "source": "av"
  },
  {
    "num": "56",
    "name": "Clay Road",
    "source": "aw"
  },
  {
    "num": "57",
    "name": "Acoustic",
    "source": "ax"
  },
  {
    "num": "58",
    "name": "Orchard",
    "source": "ay"
  },
  {
    "num": "59",
    "name": "Poolside",
    "source": "az"
  },
  {
    "num": "60",
    "name": "Cabana",
    "source": "ba"
  },
  {
    "num": "61",
    "name": "Vows",
    "source": "bb"
  },
  {
    "num": "62",
    "name": "Honey Cove",
    "source": "bc"
  },
  {
    "num": "63",
    "name": "Sunburst",
    "source": "bd"
  },
  {
    "num": "64",
    "name": "Steel City",
    "source": "be"
  },
  {
    "num": "65",
    "name": "Chalk Cliffs",
    "source": "bf"
  },
  {
    "num": "66",
    "name": "Boardwalk",
    "source": "bg"
  },
  {
    "num": "67",
    "name": "Mistwood",
    "source": "bh"
  },
  {
    "num": "68",
    "name": "Marigold",
    "source": "bi"
  },
  {
    "num": "69",
    "name": "Panchromatic",
    "source": "bj"
  },
  {
    "num": "70",
    "name": "Red Velvet",
    "source": "bk"
  },
  {
    "num": "71",
    "name": "Dune",
    "source": "bl"
  },
  {
    "num": "72",
    "name": "Veil",
    "source": "bm"
  },
  {
    "num": "73",
    "name": "Persimmon",
    "source": "bn"
  },
  {
    "num": "74",
    "name": "Bracken",
    "source": "bo"
  },
  {
    "num": "75",
    "name": "Brick Lane",
    "source": "bp"
  },
  {
    "num": "76",
    "name": "Grand Prix",
    "source": "bq"
  },
  {
    "num": "77",
    "name": "Salt Flats",
    "source": "br"
  },
  {
    "num": "78",
    "name": "Ranch Hand",
    "source": "bs"
  },
  {
    "num": "79",
    "name": "Grotto",
    "source": "bt"
  },
  {
    "num": "80",
    "name": "Hickory",
    "source": "bu"
  },
  {
    "num": "81",
    "name": "Undertow",
    "source": "bv"
  },
  {
    "num": "82",
    "name": "Horizon",
    "source": "bw"
  },
  {
    "num": "83",
    "name": "Meadow",
    "source": "bx"
  },
  {
    "num": "84",
    "name": "Gilded",
    "source": "by"
  },
  {
    "num": "85",
    "name": "Base Camp",
    "source": "bz"
  },
  {
    "num": "86",
    "name": "Courtyard",
    "source": "ca"
  },
  {
    "num": "87",
    "name": "Riviera",
    "source": "cb"
  },
  {
    "num": "88",
    "name": "Open Road",
    "source": "cc"
  },
  {
    "num": "89",
    "name": "Night Watch",
    "source": "cd"
  },
  {
    "num": "90",
    "name": "Rickshaw",
    "source": "ce"
  },
  {
    "num": "91",
    "name": "Tortoise",
    "source": "cf"
  },
  {
    "num": "92",
    "name": "Lake House",
    "source": "cg"
  },
  {
    "num": "93",
    "name": "Lagoon",
    "source": "ch"
  },
  {
    "num": "94",
    "name": "Chestnut",
    "source": "ci"
  },
  {
    "num": "95",
    "name": "Wild Horses",
    "source": "cj"
  },
  {
    "num": "96",
    "name": "Rosewood",
    "source": "ck"
  },
  {
    "num": "97",
    "name": "Spinnaker",
    "source": "cl"
  },
  {
    "num": "98",
    "name": "Bassline",
    "source": "cm"
  },
  {
    "num": "99",
    "name": "Canopy",
    "source": "cn"
  },
  {
    "num": "100",
    "name": "Gateway",
    "source": "co"
  },
  {
    "num": "101",
    "name": "Causeway",
    "source": "cp"
  },
  {
    "num": "102",
    "name": "Hushed",
    "source": "cq"
  },
  {
    "num": "103",
    "name": "Copper Grove",
    "source": "cr"
  },
  {
    "num": "104",
    "name": "Silver Lake",
    "source": "cs"
  },
  {
    "num": "105",
    "name": "Freewheel",
    "source": "ct"
  },
  {
    "num": "106",
    "name": "Golden Bough",
    "source": "cu"
  },
  {
    "num": "107",
    "name": "Ember Bay",
    "source": "cv"
  }
];
