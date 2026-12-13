/* Curated, offline puzzle data. Source: Lichess CC0 starter sample. */
window.ROYAL_ACADEMY_DATA = {
  "schemaVersion": 1,
  "locale": "fa-IR",
  "source": "Lichess puzzle starter sample (300 positions)",
  "license": "CC0",
  "packs": [
    {
      "id": "fork",
      "title": "چنگال",
      "subtitle": "یک حرکت، چند تهدید هم‌زمان",
      "icon": "♞",
      "tone": "اسب و مهره‌های مهاجم",
      "description": "با ایجاد تهدیدهای هم‌زمان، چند هدف را زیر فشار ببر. بعضی تمرین‌ها با یک حرکت و بعضی با محاسبهٔ چندمرحله‌ای حل می‌شوند؛ به خط کامل پاسخ توجه کن.",
      "available": 10,
      "target": 10
    },
    {
      "id": "pin",
      "title": "آچمزی",
      "subtitle": "مهره‌ای که آزادی حرکتش محدود شده",
      "icon": "♝",
      "tone": "آچمزی مطلق و نسبی",
      "description": "خط حمله را از مهرهٔ مهاجم تا هدف ارزشمند پشت مهرهٔ میانی دنبال کن؛ گاهی شاه و گاهی وزیر پشت مهره قرار دارد.",
      "available": 10,
      "target": 10
    },
    {
      "id": "skewer",
      "title": "سیخ‌کشی",
      "subtitle": "هدف ارزشمند را وادار به کنار رفتن کن",
      "icon": "♜",
      "tone": "حملهٔ خطی",
      "description": "در سیخ‌کشی، مهرهٔ ارزشمندتر در جلوی مهرهٔ دیگر قرار می‌گیرد؛ با کنار رفتن آن، مهرهٔ پشت سر در معرض حمله قرار می‌گیرد.",
      "available": 5,
      "target": 10
    },
    {
      "id": "queens-gambit",
      "title": "گامبی وزیر",
      "subtitle": "درک ایده‌های آغاز بازی",
      "icon": "♛",
      "tone": "گشایش و طرح‌های میانی",
      "description": "گامبی وزیر یک گشایش است، نه یک تاکتیک مستقل. این تمرین‌ها از موقعیت‌های واقعی بازی‌های این گشایش انتخاب شده‌اند تا ایده‌های توسعه، مرکز و تاکتیک را ببینی.",
      "available": 4,
      "target": 10
    }
  ],
  "puzzles": [
    {
      "id": "0T4Bw",
      "pack": "fork",
      "title": "چنگال · تمرین 1",
      "fen": "5r1k/6pp/1p1p4/pPpQp1q1/P1P5/R2P4/5rPP/5R1K w - - 2 30",
      "setupMove": "f1f2",
      "solution": [
        "g5c1",
        "f2f1",
        "f8f1"
      ],
      "rating": 876,
      "popularity": 100,
      "themes": [
        "backRankMate",
        "endgame",
        "fork",
        "mate",
        "mateIn2",
        "short"
      ],
      "opening": [],
      "source": "https://lichess.org/BgvHTEDJ#59",
      "difficulty": "آسان"
    },
    {
      "id": "04Vzh",
      "pack": "fork",
      "title": "چنگال · تمرین 2",
      "fen": "1r6/2q2pkp/p3pNp1/2p5/2Pb4/P4Q1P/1R3PP1/4R1K1 b - - 0 35",
      "setupMove": "b8b2",
      "solution": [
        "f6e8",
        "g7g8",
        "e8c7"
      ],
      "rating": 929,
      "popularity": 100,
      "themes": [
        "crushing",
        "endgame",
        "fork",
        "short"
      ],
      "opening": [],
      "source": "https://lichess.org/aVl2Y6ti/black#70",
      "difficulty": "آسان"
    },
    {
      "id": "00Pc8",
      "pack": "fork",
      "title": "چنگال · تمرین 3",
      "fen": "rnb2r2/pp4k1/2p3pp/4Np2/2BP4/8/PP4PP/2KRR3 b - - 0 18",
      "setupMove": "b8d7",
      "solution": [
        "e5d7",
        "c8d7",
        "e1e7",
        "g7f6",
        "e7d7"
      ],
      "rating": 1111,
      "popularity": 100,
      "themes": [
        "advantage",
        "clearance",
        "fork",
        "long",
        "middlegame"
      ],
      "opening": [
        "Caro-Kann_Defense",
        "Caro-Kann_Defense_Hillbilly_Attack"
      ],
      "source": "https://lichess.org/2yTBJXpZ/black#36",
      "difficulty": "آسان"
    },
    {
      "id": "03DTp",
      "pack": "fork",
      "title": "چنگال · تمرین 4",
      "fen": "8/2B2pk1/5q1p/1p1r2p1/pQ6/P6P/5PP1/6K1 b - - 1 39",
      "setupMove": "f6d4",
      "solution": [
        "b4d4",
        "d5d4",
        "c7e5",
        "g7g6",
        "e5d4"
      ],
      "rating": 1321,
      "popularity": 99,
      "themes": [
        "advantage",
        "attraction",
        "endgame",
        "fork",
        "long"
      ],
      "opening": [],
      "source": "https://lichess.org/VNoLoyDr/black#78",
      "difficulty": "متوسط"
    },
    {
      "id": "001wr",
      "pack": "fork",
      "title": "چنگال · تمرین 5",
      "fen": "r4rk1/p3ppbp/Pp1q1np1/3PpbB1/2B5/2N5/1PPQ1PPP/3RR1K1 w - - 4 18",
      "setupMove": "f2f3",
      "solution": [
        "d6c5",
        "g1h1",
        "c5c4"
      ],
      "rating": 989,
      "popularity": 97,
      "themes": [
        "advantage",
        "fork",
        "master",
        "masterVsMaster",
        "middlegame",
        "short"
      ],
      "opening": [
        "Pirc_Defense",
        "Pirc_Defense_Classical_Variation"
      ],
      "source": "https://lichess.org/KnJ2mojX#35",
      "difficulty": "آسان"
    },
    {
      "id": "00BJm",
      "pack": "fork",
      "title": "چنگال · تمرین 6",
      "fen": "r2q1rk1/1Q2bppp/p1N1p3/1p6/2pP1n2/2P5/PP3PPP/R4RK1 b - - 1 18",
      "setupMove": "d8d5",
      "solution": [
        "c6e7",
        "g8h8",
        "e7d5"
      ],
      "rating": 1088,
      "popularity": 97,
      "themes": [
        "advantage",
        "fork",
        "hangingPiece",
        "middlegame",
        "short"
      ],
      "opening": [
        "Queens_Pawn_Game",
        "Queens_Pawn_Game_Colle_System"
      ],
      "source": "https://lichess.org/Umzi5RNZ/black#36",
      "difficulty": "آسان"
    },
    {
      "id": "005nD",
      "pack": "fork",
      "title": "چنگال · تمرین 7",
      "fen": "3rk2r/2qn1pp1/p1Q1R3/3n3p/8/8/PP4PP/5R1K b k - 0 23",
      "setupMove": "f7e6",
      "solution": [
        "c6e6",
        "d5e7",
        "e6f7"
      ],
      "rating": 1111,
      "popularity": 96,
      "themes": [
        "fork",
        "mate",
        "mateIn2",
        "middlegame",
        "short"
      ],
      "opening": [],
      "source": "https://lichess.org/hlgaj6lV/black#46",
      "difficulty": "آسان"
    },
    {
      "id": "00isY",
      "pack": "fork",
      "title": "چنگال · تمرین 8",
      "fen": "rnbqkb1r/ppp3pp/5n2/3P1p2/4pB2/2N5/PP3PPP/R2QKBNR b KQkq - 0 7",
      "setupMove": "f8b4",
      "solution": [
        "d1a4",
        "c7c6",
        "a4b4"
      ],
      "rating": 1538,
      "popularity": 96,
      "themes": [
        "crushing",
        "fork",
        "master",
        "opening",
        "short"
      ],
      "opening": [
        "Blackmar-Diemer_Gambit",
        "Blackmar-Diemer_Gambit_Other_variations"
      ],
      "source": "https://lichess.org/1q2x0Fv6/black#14",
      "difficulty": "متوسط"
    },
    {
      "id": "00NHK",
      "pack": "fork",
      "title": "چنگال · تمرین 9",
      "fen": "r1b2rk1/1p2b1p1/pqn1p1P1/3pP3/1P1P4/P1N1P3/6P1/R2QK2R b KQ - 0 17",
      "setupMove": "c6e5",
      "solution": [
        "h1h8",
        "g8h8",
        "d1h5",
        "h8g8",
        "h5h7"
      ],
      "rating": 1832,
      "popularity": 96,
      "themes": [
        "attraction",
        "fork",
        "long",
        "mate",
        "mateIn3",
        "middlegame",
        "sacrifice"
      ],
      "opening": [
        "French_Defense",
        "French_Defense_Advance_Variation"
      ],
      "source": "https://lichess.org/YWzSZGeb/black#34",
      "difficulty": "سخت"
    },
    {
      "id": "003jb",
      "pack": "fork",
      "title": "چنگال · تمرین 10",
      "fen": "r3kb1r/p4ppp/b1p1p3/3q4/3Q4/4BN2/PPP2PPP/R3K2R b KQkq - 0 11",
      "setupMove": "c6c5",
      "solution": [
        "d4a4",
        "a6b5",
        "a4b5"
      ],
      "rating": 962,
      "popularity": 95,
      "themes": [
        "crushing",
        "fork",
        "master",
        "middlegame",
        "short"
      ],
      "opening": [
        "French_Defense",
        "French_Defense_Classical_Variation"
      ],
      "source": "https://lichess.org/960EzUS0/black#22",
      "difficulty": "آسان"
    },
    {
      "id": "04zUd",
      "pack": "pin",
      "title": "آچمزی · تمرین 1",
      "fen": "4r1k1/r2q2p1/2p2pQp/p2p1N2/8/P6P/1PP3P1/5RK1 b - - 1 24",
      "setupMove": "d7f7",
      "solution": [
        "f5h6",
        "g8f8",
        "h6f7"
      ],
      "rating": 1725,
      "popularity": 97,
      "themes": [
        "crushing",
        "endgame",
        "pin",
        "short"
      ],
      "opening": [],
      "source": "https://lichess.org/Vwq5CRMh/black#48",
      "difficulty": "سخت"
    },
    {
      "id": "003S3",
      "pack": "pin",
      "title": "آچمزی · تمرین 2",
      "fen": "r4k1r/pNqnppb1/6pn/2p3Np/7P/2P2Q2/PP3PP1/R1B1K2R b KQ - 2 15",
      "setupMove": "a8b8",
      "solution": [
        "g5e6",
        "f8g8",
        "e6c7"
      ],
      "rating": 1336,
      "popularity": 95,
      "themes": [
        "advantage",
        "middlegame",
        "pin",
        "short"
      ],
      "opening": [
        "Modern_Defense",
        "Modern_Defense_Other_variations"
      ],
      "source": "https://lichess.org/Eu6S0GPA/black#30",
      "difficulty": "متوسط"
    },
    {
      "id": "03M6W",
      "pack": "pin",
      "title": "آچمزی · تمرین 3",
      "fen": "7k/ppp3rr/1b1p1Q2/4p3/4P1q1/P2P2B1/1PP1RP1P/R5K1 w - - 0 24",
      "setupMove": "f6f5",
      "solution": [
        "g4g3",
        "h2g3",
        "g7g3",
        "g1f1",
        "h7h1"
      ],
      "rating": 2063,
      "popularity": 95,
      "themes": [
        "kingsideAttack",
        "long",
        "mate",
        "mateIn3",
        "middlegame",
        "pin",
        "sacrifice"
      ],
      "opening": [],
      "source": "https://lichess.org/UHx9O7Tk#47",
      "difficulty": "بسیار سخت"
    },
    {
      "id": "00GiQ",
      "pack": "pin",
      "title": "آچمزی · تمرین 4",
      "fen": "5r2/1p3p1k/6pp/p1qp1P2/7Q/5N2/6PP/5N1K b - - 4 31",
      "setupMove": "b7b5",
      "solution": [
        "f3g5",
        "h7g7",
        "f5f6",
        "g7f6",
        "g5e4"
      ],
      "rating": 1830,
      "popularity": 94,
      "themes": [
        "attraction",
        "crushing",
        "discoveredCheck",
        "doubleCheck",
        "endgame",
        "long",
        "pin"
      ],
      "opening": [],
      "source": "https://lichess.org/XLwP4TgT/black#62",
      "difficulty": "سخت"
    },
    {
      "id": "01HQ8",
      "pack": "pin",
      "title": "آچمزی · تمرین 5",
      "fen": "r4rk1/pp2qppp/2pp4/4p1B1/2BnP3/P2P1b2/1PP2P2/R1Q2RK1 b - - 1 15",
      "setupMove": "e7f6",
      "solution": [
        "g5f6",
        "d4e2",
        "g1h2",
        "e2c1",
        "f1g1"
      ],
      "rating": 2236,
      "popularity": 94,
      "themes": [
        "advantage",
        "clearance",
        "long",
        "middlegame",
        "pin"
      ],
      "opening": [
        "Philidor_Defense",
        "Philidor_Defense_Other_variations"
      ],
      "source": "https://lichess.org/5WPd9cpZ/black#30",
      "difficulty": "بسیار سخت"
    },
    {
      "id": "0CNk0",
      "pack": "pin",
      "title": "آچمزی · تمرین 6",
      "fen": "2r2rk1/4Rpp1/pQp3qp/1p2R2n/7P/1BP2bP1/P1P2P1K/8 b - - 3 27",
      "setupMove": "c8d8",
      "solution": [
        "b3f7",
        "g6f7",
        "e7f7",
        "g8f7",
        "e5f5",
        "f7g6",
        "f5f3",
        "f8f3",
        "b6d8"
      ],
      "rating": 2395,
      "popularity": 94,
      "themes": [
        "advantage",
        "attraction",
        "deflection",
        "fork",
        "middlegame",
        "pin",
        "veryLong"
      ],
      "opening": [],
      "source": "https://lichess.org/6l6jWMoJ/black#54",
      "difficulty": "بسیار سخت"
    },
    {
      "id": "0DuJ3",
      "pack": "pin",
      "title": "آچمزی · تمرین 7",
      "fen": "r2q1rk1/pp2bpp1/3p1n1Q/3Np3/2BpP3/3P1b2/PPP2P1P/R3K1R1 b Q - 0 14",
      "setupMove": "f6h5",
      "solution": [
        "e1d2",
        "f8e8",
        "g1g7",
        "h5g7",
        "a1g1",
        "e7f8",
        "d5f6",
        "d8f6",
        "h6f6"
      ],
      "rating": 2506,
      "popularity": 94,
      "themes": [
        "advantage",
        "clearance",
        "fork",
        "middlegame",
        "pin",
        "sacrifice",
        "veryLong"
      ],
      "opening": [
        "Sicilian_Defense",
        "Sicilian_Defense_Closed"
      ],
      "source": "https://lichess.org/aEAzKHbK/black#28",
      "difficulty": "بسیار سخت"
    },
    {
      "id": "02cv1",
      "pack": "pin",
      "title": "آچمزی · تمرین 8",
      "fen": "r1q1kb1r/5pp1/3p3p/3Ppb2/2N4P/1nP2N2/1P2QPP1/R1B1K2R w KQkq - 3 20",
      "setupMove": "c4b6",
      "solution": [
        "a8a1",
        "e2b5",
        "f5d7"
      ],
      "rating": 1538,
      "popularity": 93,
      "themes": [
        "advantage",
        "hangingPiece",
        "middlegame",
        "pin",
        "short"
      ],
      "opening": [],
      "source": "https://lichess.org/vGInJUIS#39",
      "difficulty": "متوسط"
    },
    {
      "id": "001kG",
      "pack": "pin",
      "title": "آچمزی · تمرین 9",
      "fen": "rnbq3r/1p2bkpp/p4n2/8/2pNP3/2N5/PPP3PP/R1BQ1RK1 b - - 1 11",
      "setupMove": "e7c5",
      "solution": [
        "d1h5",
        "f7g8",
        "h5c5"
      ],
      "rating": 1974,
      "popularity": 93,
      "themes": [
        "advantage",
        "opening",
        "pin",
        "short"
      ],
      "opening": [
        "Sicilian_Defense",
        "Sicilian_Defense_Najdorf_Variation"
      ],
      "source": "https://lichess.org/xXAEaVto/black#22",
      "difficulty": "سخت"
    },
    {
      "id": "047t6",
      "pack": "pin",
      "title": "آچمزی · تمرین 10",
      "fen": "2bR4/6pk/1p5p/r2nBp2/8/p2B3P/5PP1/6K1 b - - 5 36",
      "setupMove": "a5c5",
      "solution": [
        "d8c8",
        "d5e7",
        "c8c5"
      ],
      "rating": 1704,
      "popularity": 92,
      "themes": [
        "advantage",
        "endgame",
        "master",
        "masterVsMaster",
        "pin",
        "short",
        "superGM"
      ],
      "opening": [],
      "source": "https://lichess.org/QiFqZaNg/black#72",
      "difficulty": "سخت"
    },
    {
      "id": "0CS5U",
      "pack": "skewer",
      "title": "سیخ‌کشی · تمرین 1",
      "fen": "r2qk1r1/p1pn1pBp/2Q1p3/2b5/5P2/1P6/P1PN2PP/R3K2R w KQq - 1 14",
      "setupMove": "g7f6",
      "solution": [
        "d8f6",
        "c6a8",
        "e8e7",
        "a8g8",
        "f6a1",
        "e1e2",
        "a1h1"
      ],
      "rating": 1820,
      "popularity": 95,
      "themes": [
        "crushing",
        "exposedKing",
        "middlegame",
        "sacrifice",
        "skewer",
        "veryLong"
      ],
      "opening": [
        "Bird_Opening",
        "Bird_Opening_Dutch_Variation"
      ],
      "source": "https://lichess.org/v6g0gkSK#27",
      "difficulty": "سخت"
    },
    {
      "id": "001xl",
      "pack": "skewer",
      "title": "سیخ‌کشی · تمرین 2",
      "fen": "8/4R1k1/p5pp/3B4/5q2/8/5P1P/6K1 b - - 5 40",
      "setupMove": "g7f6",
      "solution": [
        "e7f7",
        "f6e5",
        "f7f4"
      ],
      "rating": 1299,
      "popularity": 94,
      "themes": [
        "advantage",
        "endgame",
        "master",
        "masterVsMaster",
        "short",
        "skewer",
        "superGM"
      ],
      "opening": [],
      "source": "https://lichess.org/bEQkfPQD/black#80",
      "difficulty": "متوسط"
    },
    {
      "id": "00baa",
      "pack": "skewer",
      "title": "سیخ‌کشی · تمرین 3",
      "fen": "1r1qr1k1/p1p2ppp/1p1b1n2/8/3Q4/1PN3P1/PBP1PPKP/R3R3 w - - 1 15",
      "setupMove": "c3d5",
      "solution": [
        "d6e5",
        "d5f6",
        "d8f6",
        "d4c4",
        "e5b2"
      ],
      "rating": 2001,
      "popularity": 94,
      "themes": [
        "advantage",
        "long",
        "middlegame",
        "skewer"
      ],
      "opening": [
        "Zukertort_Opening",
        "Zukertort_Opening_Vos_Gambit"
      ],
      "source": "https://lichess.org/6toE70as#29",
      "difficulty": "بسیار سخت"
    },
    {
      "id": "06YCb",
      "pack": "skewer",
      "title": "سیخ‌کشی · تمرین 4",
      "fen": "1R6/8/8/1k1K4/8/r7/8/8 b - - 7 59",
      "setupMove": "b5a4",
      "solution": [
        "d5c4",
        "a4a5",
        "b8a8",
        "a5b6",
        "a8a3"
      ],
      "rating": 1509,
      "popularity": 76,
      "themes": [
        "crushing",
        "endgame",
        "long",
        "master",
        "rookEndgame",
        "skewer"
      ],
      "opening": [],
      "source": "https://lichess.org/sEDOFxz5/black#118",
      "difficulty": "متوسط"
    },
    {
      "id": "05m0g",
      "pack": "skewer",
      "title": "سیخ‌کشی · تمرین 5",
      "fen": "6k1/3p2p1/p1BNpb1p/2r5/7P/4P3/5P2/4K1R1 w - - 0 32",
      "setupMove": "c6d7",
      "solution": [
        "c5c1",
        "e1e2",
        "c1g1"
      ],
      "rating": 1217,
      "popularity": 50,
      "themes": [
        "advantage",
        "endgame",
        "master",
        "short",
        "skewer"
      ],
      "opening": [],
      "source": "https://lichess.org/EVN00Joy#63",
      "difficulty": "متوسط"
    },
    {
      "id": "03k1D",
      "pack": "queens-gambit",
      "title": "گامبی وزیر · تمرین 1",
      "fen": "2r2rk1/pb1nqppp/1p2p3/3n4/3P4/P1N5/1PQ1NPPP/1BR2RK1 b - - 1 16",
      "setupMove": "e7g5",
      "solution": [
        "c2h7"
      ],
      "rating": 443,
      "popularity": 98,
      "themes": [
        "kingsideAttack",
        "mate",
        "mateIn1",
        "middlegame",
        "oneMove"
      ],
      "opening": [
        "Queens_Gambit_Declined",
        "Queens_Gambit_Declined_Marshall_Defense"
      ],
      "source": "https://lichess.org/hoYAvQQS/black#32",
      "difficulty": "آسان"
    },
    {
      "id": "04ACF",
      "pack": "queens-gambit",
      "title": "گامبی وزیر · تمرین 2",
      "fen": "r4rk1/ppbb2pp/2p1p3/2Pp4/3PpR2/2N1P3/PPQ1B1PP/R1B1q1K1 w - - 4 16",
      "setupMove": "f4f1",
      "solution": [
        "f8f1",
        "e2f1",
        "a8f8",
        "c2e2",
        "f8f1",
        "e2f1",
        "c7h2",
        "g1h2",
        "e1f1"
      ],
      "rating": 2234,
      "popularity": 94,
      "themes": [
        "clearance",
        "crushing",
        "deflection",
        "kingsideAttack",
        "middlegame",
        "veryLong"
      ],
      "opening": [
        "Queens_Gambit_Declined",
        "Queens_Gambit_Declined_Other_variations"
      ],
      "source": "https://lichess.org/rwaHUr9v#31",
      "difficulty": "بسیار سخت"
    },
    {
      "id": "042sd",
      "pack": "queens-gambit",
      "title": "گامبی وزیر · تمرین 3",
      "fen": "2r3k1/pb3ppp/4pn2/2n4q/8/B4NP1/P1Q1PPBP/3R2K1 b - - 0 18",
      "setupMove": "c5e4",
      "solution": [
        "c2c8",
        "b7c8",
        "d1d8",
        "f6e8",
        "d8e8"
      ],
      "rating": 1169,
      "popularity": 93,
      "themes": [
        "backRankMate",
        "fork",
        "long",
        "master",
        "masterVsMaster",
        "mate",
        "mateIn3",
        "middlegame",
        "sacrifice"
      ],
      "opening": [
        "Queens_Gambit_Declined",
        "Queens_Gambit_Declined_Ragozin_Defense"
      ],
      "source": "https://lichess.org/77cGVrk0/black#36",
      "difficulty": "آسان"
    },
    {
      "id": "0FRQv",
      "pack": "queens-gambit",
      "title": "گامبی وزیر · تمرین 4",
      "fen": "2kr2r1/pp1n1p1p/8/2P1pB1b/Q1Pp3q/5P2/P5PP/R1B2RK1 w - - 1 18",
      "setupMove": "a4a7",
      "solution": [
        "g8g2",
        "g1g2",
        "d8g8",
        "c1g5",
        "h4g5",
        "f5g4",
        "h5g4"
      ],
      "rating": 2611,
      "popularity": 93,
      "themes": [
        "attraction",
        "crushing",
        "fork",
        "middlegame",
        "sacrifice",
        "veryLong"
      ],
      "opening": [
        "Queens_Gambit_Declined",
        "Queens_Gambit_Declined_Semi-Tarrasch_Defense"
      ],
      "source": "https://lichess.org/ToRrkVC2#35",
      "difficulty": "بسیار سخت"
    }
  ]
};
