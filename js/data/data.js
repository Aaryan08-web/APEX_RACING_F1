/* Static domain data and camera configurations for Apex Racing. */
(() => {
  'use strict';

  const Apex = (window.Apex = window.Apex || {});

  const PARTS = [
    [
      'Front wing',
      'frontwing',
      'The first surface to meet the air. It makes downforce and steers the airflow around the front tyres. Its flaps move in Straight mode.',
      [28, 18, 5.4, 2.4, 0.25, 0]
    ],
    [
      'Nose and chassis',
      'chassis',
      'A carbon-fibre survival cell holds the driver and the fuel tank. It must pass FIA crash tests before it can race.',
      [55, 26, 7, 1.1, 0.45, 0]
    ],
    [
      'Halo',
      'halo',
      'A titanium hoop over the cockpit, compulsory since 2018. It weighs about 7 kg and deflects wheels and debris away from the driver\u2019s head.',
      [40, 26, 3.8, 0.3, 0.75, 0]
    ],
    [
      'Engine cover',
      'engine',
      'The airbox above the driver feeds the engine. The bodywork behind it is wrapped tightly around the power unit.',
      [118, 22, 6, -0.9, 0.7, 0]
    ],
    [
      'Sidepods',
      'sidepods',
      'They house the radiators. Their shape also guides air towards the rear of the car.',
      [62, 30, 5.6, -0.3, 0.4, 0.5]
    ],
    [
      'Floor',
      'floor',
      'The underside and the rear diffuser produce a large share of the downforce by speeding up the air beneath the car.',
      [112, 48, 7.6, -0.6, 0.2, 0]
    ],
    [
      'Rear wing',
      'rearwing',
      'Big downforce for rear grip. The upper flap flattens on straights to shed drag.',
      [142, 20, 5.2, -2.3, 0.8, 0]
    ],
    [
      'Wheels',
      'wheels',
      '18-inch wheels. Carbon brake discs behind them can glow at around 1,000 \u00b0C under braking.',
      [62, 10, 4.6, 1.7, 0.36, 0.8]
    ],
    [
      'Suspension',
      'suspension',
      'Wishbones and pushrods or pullrods keep the tyres flat on the road while holding the floor at the right height.',
      [30, 44, 5, 1.55, 0.35, 0.35]
    ]
  ];

  const UNITS = [
    ['V6 engine', 'ice', '1.6 litres, six cylinders in a V, revving to a permitted 15,000 rpm. It burns advanced sustainable fuel and gives roughly 400 kW.'],
    ['Turbocharger', 'turbo', 'Exhaust gas spins a turbine that pushes more air into the engine. The MGU-H heat recovery unit of earlier years was removed for 2026.'],
    ['MGU-K', 'mguk', 'The motor-generator on the crankshaft. It adds up to 350 kW when deploying and recharges the battery under braking.'],
    ['Battery', 'battery', 'The energy store. Drivers manage when to spend and when to recharge it, lap after lap.'],
    ['Gearbox', 'gearbox', 'Eight forward gears and reverse, shifted by paddles behind the steering wheel in a few hundredths of a second.']
  ];

  const TYRES = [
    ['Soft', '#ff2d20', 'Most grip and the quickest over one lap, but it wears out first. The usual choice for qualifying.'],
    ['Medium', '#ffd21f', 'The balance of speed and life. A common choice to start a race.'],
    ['Hard', '#eef0f3', 'Slowest to warm up and the longest lasting. Built for long stints.'],
    ['Intermediate', '#2fd67b', 'Grooved tyre for a damp or drying track.'],
    ['Full wet', '#3aa0ff', 'Deep grooves that clear standing water in heavy rain.']
  ];

  /* [name, primaryColour, secondaryColour, drivers, powerUnit, position, points] */
  const TEAMS = [
    ['Mercedes', '#0fbfae', '#0d0f12', 'Kimi Antonelli, George Russell', 'Mercedes', 1, 736],
    ['Ferrari', '#d8121f', '#f4f5f7', 'Charles Leclerc, Lewis Hamilton', 'Ferrari', 2, 545],
    ['Red Bull Racing', '#17285c', '#ffc400', 'Max Verstappen, Isack Hadjar', 'Red Bull Ford', 3, 485],
    ['McLaren', '#ff7a00', '#15171c', 'Lando Norris, Oscar Piastri', 'Mercedes', 4, 484],
    ['Racing Bulls', '#e9edf6', '#2347c5', 'Liam Lawson, Arvid Lindblad', 'Red Bull Ford', 5, 116],
    ['Alpine', '#0a70c9', '#ff7fc1', 'Pierre Gasly, Franco Colapinto', 'Mercedes', 6, 89],
    ['Haas', '#e6e7ea', '#d0021b', 'Esteban Ocon, Oliver Bearman', 'Ferrari', 7, 32],
    ['Audi', '#a9aeb6', '#e4002b', 'Nico Hulkenberg, Gabriel Bortoleto', 'Audi', 8, 29],
    ['Williams', '#0b45d6', '#f4f5f7', 'Alex Albon, Carlos Sainz', 'Mercedes', 9, 16],
    ['Aston Martin', '#00665a', '#cfe000', 'Fernando Alonso, Lance Stroll', 'Honda', 10, 7],
    ['Cadillac', '#1b1d23', '#f4f5f7', 'Valtteri Bottas, Sergio Perez', 'Ferrari', 11, 0]
  ];

  const DRIVERS = [
    ['Kimi Antonelli', 0, 442], ['Max Verstappen', 2, 341], ['George Russell', 0, 294], ['Lando Norris', 3, 284], ['Lewis Hamilton', 1, 283],
    ['Charles Leclerc', 1, 262], ['Oscar Piastri', 3, 200], ['Isack Hadjar', 2, 130], ['Liam Lawson', 4, 91], ['Pierre Gasly', 5, 54],
    ['Arvid Lindblad', 4, 38], ['Franco Colapinto', 5, 35], ['Oliver Bearman', 6, 24], ['Gabriel Bortoleto', 7, 15], ['Nico Hulkenberg', 7, 14],
    ['Carlos Sainz', 8, 11], ['Esteban Ocon', 6, 7], ['Fernando Alonso', 9, 7], ['Alex Albon', 8, 5], ['Yuki Tsunoda', 4, 1],
    ['Ryo Hirakawa', 6, 1], ['Lance Stroll', 9, 0], ['Valtteri Bottas', 10, 0], ['Sergio Perez', 10, 0], ['Rafael Camara', 6, 0]
  ];

  const CAL = [
    ['03-14', 'Bahrain', 'Sakhir', 1], ['03-21', 'Saudi Arabia', 'Jeddah', 0], ['04-04', 'Australia', 'Melbourne', 1], ['04-11', 'Japan', 'Suzuka', 1],
    ['04-18', 'China', 'Shanghai', 0], ['05-02', 'Miami', 'Miami', 0], ['05-23', 'Canada', 'Montreal', 1], ['06-06', 'Monaco', 'Monte Carlo', 1],
    ['06-20', 'Portugal', 'Portim\u00e3o', 0], ['07-04', 'Great Britain', 'Silverstone', 1], ['07-11', 'Austria', 'Spielberg', 0], ['07-25', 'Belgium', 'Spa-Francorchamps', 0],
    ['08-01', 'Hungary', 'Budapest', 0], ['09-05', 'Italy', 'Monza', 1], ['09-12', 'Spain', 'Madrid', 0], ['09-26', 'Azerbaijan', 'Baku', 0],
    ['10-03', 'T\u00fcrkiye', 'Istanbul', 0], ['10-10', 'Singapore', 'Marina Bay', 0], ['10-24', 'United States', 'Austin', 0], ['10-31', 'Mexico City', 'Mexico City', 0],
    ['11-07', 'S\u00e3o Paulo', 'Interlagos', 1], ['11-20', 'Las Vegas', 'Las Vegas (Saturday)', 0], ['12-05', 'Qatar', 'Lusail', 1], ['12-12', 'Abu Dhabi', 'Yas Marina', 1]
  ];

  const CHAMPIONS = (
    'Farina,Alfa Romeo|Fangio,Alfa Romeo|Ascari,Ferrari|Ascari,Ferrari|Fangio,Maserati / Mercedes|Fangio,Mercedes|Fangio,Ferrari|Fangio,Maserati|Hawthorn,Ferrari|Brabham,Cooper|' +
    'Brabham,Cooper|P. Hill,Ferrari|G. Hill,BRM|Clark,Lotus|Surtees,Ferrari|Clark,Lotus|Brabham,Brabham|Hulme,Brabham|G. Hill,Lotus|Stewart,Matra|' +
    'Rindt,Lotus|Stewart,Tyrrell|Fittipaldi,Lotus|Stewart,Tyrrell|Fittipaldi,McLaren|Lauda,Ferrari|Hunt,McLaren|Lauda,Ferrari|Andretti,Lotus|Scheckter,Ferrari|' +
    'Jones,Williams|Piquet,Brabham|K. Rosberg,Williams|Piquet,Brabham|Lauda,McLaren|Prost,McLaren|Prost,McLaren|Piquet,Williams|Senna,McLaren|Prost,McLaren|' +
    'Senna,McLaren|Senna,McLaren|Mansell,Williams|Prost,Williams|M. Schumacher,Benetton|M. Schumacher,Benetton|D. Hill,Williams|J. Villeneuve,Williams|H\u00e4kkinen,McLaren|H\u00e4kkinen,McLaren|' +
    'M. Schumacher,Ferrari|M. Schumacher,Ferrari|M. Schumacher,Ferrari|M. Schumacher,Ferrari|M. Schumacher,Ferrari|Alonso,Renault|Alonso,Renault|R\u00e4ikk\u00f6nen,Ferrari|Hamilton,McLaren|Button,Brawn|' +
    'Vettel,Red Bull|Vettel,Red Bull|Vettel,Red Bull|Vettel,Red Bull|Hamilton,Mercedes|Hamilton,Mercedes|N. Rosberg,Mercedes|Hamilton,Mercedes|Hamilton,Mercedes|Hamilton,Mercedes|' +
    'Hamilton,Mercedes|Verstappen,Red Bull|Verstappen,Red Bull|Verstappen,Red Bull|Verstappen,Red Bull|Norris,McLaren|Antonelli,Mercedes'
  ).split('|').map((s, i) => [1950 + i, ...s.split(',')]);

  const TIMELINE = [
    [1950, 'The first World Championship race, at Silverstone.'],
    [1958, 'A constructors\u2019 title is awarded for the first time.'],
    [1968, 'Sponsor liveries arrive on the grid.'],
    [1981, 'McLaren races the first carbon-fibre monocoque.'],
    [1994, 'The deaths of Ratzenberger and Senna start a safety overhaul.'],
    [2014, 'Turbo-hybrid power units take over.'],
    [2018, 'The halo becomes compulsory.'],
    [2022, 'Ground-effect cars return.'],
    [2026, 'Smaller cars, active aero and near-equal electric power.']
  ];

  const WEEK = {
    std: [
      ['Friday', [['Practice 1', '60 min'], ['Practice 2', '60 min']]],
      ['Saturday', [['Practice 3', '60 min'], ['Qualifying', 'sets the grid', 1]]],
      ['Sunday', [['Grand Prix', '305 km+', 1]]]
    ],
    spr: [
      ['Friday', [['Practice 1', '60 min'], ['Sprint qualifying', 'sets sprint grid', 1]]],
      ['Saturday', [['Sprint', 'about 100 km', 1], ['Qualifying', 'sets the grid', 1]]],
      ['Sunday', [['Grand Prix', '305 km+', 1]]]
    ]
  };

  const PTS = {
    std: [25, 18, 15, 12, 10, 8, 6, 4, 2, 1],
    spr: [8, 7, 6, 5, 4, 3, 2, 1]
  };

  const CHEQUER = 'repeating-conic-gradient(#fff 0 25%,#111 0 50%) 0 0/10px 10px';
  const FLAGS = [
    ['#2fd67b', 'Green: track clear'],
    ['#ffd21f', 'Yellow: danger, slow down'],
    ['#e5231b', 'Red: session stopped'],
    ['#2467e8', 'Blue: let the faster car by'],
    ['#f4f5f7', 'White: slow vehicle ahead'],
    ['#050505', 'Black: you are disqualified'],
    ['linear-gradient(135deg,#050505 50%,#f4f5f7 50%)', 'Black and white: conduct warning'],
    [CHEQUER, 'Chequered: finish']
  ];

  /* [label, azimuthDeg, elevationDeg, distance, targetX, targetY, targetZ, aeroFlap, xray] */
  const SHOTS = [
    ['Three-quarter front', 34, 14, 8.6, 0, 0.4, 0, 0, 0],
    ['Side profile', 90, 3, 10.4, 0, 0.45, 0, 0, 0],
    ['Rear attack', 146, 17, 8.6, -0.3, 0.45, 0, 0, 0],
    ['From above', 90, 88, 11, 0, 0, 0, 0, 0],
    ['Head on, Straight mode', 0, 6, 7.4, 0, 0.45, 0, 1, 0],
    ['Power unit x-ray', 122, 32, 7, -0.6, 0.4, 0, 0, 1]
  ];

  /* camera shot per chapter: [azimuth, elevation, distance, targetX, targetY, targetZ, sideShift, veilOpacity] */
  const VIEWS = {
    grid: [38, 11, 9.4, 0, 0.35, 0, 0.2, 0],
    car: [72, 17, 10.6, 0, 0.4, 0, 0.19, 0],
    aero: [94, 7, 11, -0.2, 0.6, 0, -0.19, 0],
    power: [122, 34, 8.2, -0.6, 0.38, 0, 0.19, 0],
    tyres: [56, 11, 6.6, 1.3, 0.4, 0.5, -0.19, 0],
    weekend: [20, 68, 13, 0, 0, 0, 0, 0.8],
    teams: [42, 17, 10.4, 0, 0.4, 0, 0.23, 0],
    season: [146, 14, 11, 0, 0.4, 0, 0.2, 0.78],
    calendar: [200, 42, 13, 0, 0.2, 0, 0, 0.85],
    history: [262, 10, 11, 0, 0.4, 0, 0, 0.82],
    gallery: [318, 20, 11, 0, 0.4, 0, 0, 0.85],
    play: [180, 14, 12.5, 0, 0.5, 0, 0, 0.05]
  };

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DECADES = [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];

  Apex.data = Object.freeze({
    PARTS,
    UNITS,
    TYRES,
    TEAMS,
    DRIVERS,
    CAL,
    CHAMPIONS,
    TIMELINE,
    WEEK,
    PTS,
    FLAGS,
    SHOTS,
    VIEWS,
    MONTHS,
    DECADES
  });
})();
