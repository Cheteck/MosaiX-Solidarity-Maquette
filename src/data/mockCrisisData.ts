import { NeedItem, DonationItem, Hub, Mission, CrisisScenario, CrisisType } from '../types/crisis';

export const CRISIS_SCENARIOS: CrisisScenario[] = [
  {
    id: 'crisis-wildfire',
    type: 'wildfire',
    name: 'Feux de Forêts & Massifs',
    nameAr: 'حرائق الغابات والمناطق الجبلية',
    region: 'Jijel (Texenna, Babors, Taher)',
    wilayaCode: 'DZ-18',
    tagline: 'Coordination urgente des brûlures, ravitaillement en eau et évacuation du bétail',
    alertLevel: 'critical',
    weatherConditions: '38°C · Vent Sirocco Sud 45 km/h · Humidité 16%',
    keyRisks: ['Propagation rapide des flammes', 'Intoxication aux fumées', 'Isolement des douars'],
    primaryNeedsSummary: 'Kits Biafine, compresses stériles, citernes eau potable, fourrage cheptel, masques FFP2',
    defaultZoomLat: 36.75,
    defaultZoomLng: 5.80,
    emergencyHotlines: [
      { label: 'Protection Civile (الحماية المدنية)', number: '14 / 1021' },
      { label: 'Gendarmerie Nationale (الدرك الوطني)', number: '1055' },
      { label: 'SAMU Urgences (الإسعاف)', number: '115' },
      { label: 'Conservation des Forêts', number: '034 47 22 10' }
    ]
  },
  {
    id: 'crisis-earthquake',
    type: 'earthquake',
    name: 'Séisme & Déblaiement d’Urgence',
    nameAr: 'زلزال وإنقاذ العالقين تحت الأنقاض',
    region: 'Faille Tellurique Nord (Mila / Jijel Sud)',
    wilayaCode: 'DZ-43',
    tagline: 'Recherche & Sauvetage, hébergement des sans-abri et traumatologie d’urgence',
    alertLevel: 'critical',
    weatherConditions: '24°C · Risque de répliques sismiques magnitude 4.8+',
    keyRisks: ['Effondrements secondaires', 'Réseaux d’eau rompus', 'Blessures par écrasement'],
    primaryNeedsSummary: 'Tentes familiales, groupes électrogènes, attelles traumatologie, projecteurs de nuit, eau embouteillée',
    defaultZoomLat: 36.45,
    defaultZoomLng: 6.26,
    emergencyHotlines: [
      { label: 'Secours & Sauvetage Déblaiement', number: '14' },
      { label: 'Centre Sismologique CRAAG', number: '023 37 14 14' },
      { label: 'Croissant Rouge Algérien (CRA)', number: '021 63 31 55' },
      { label: 'Urgences Traumatologie CHU', number: '115' }
    ]
  },
  {
    id: 'crisis-flood',
    type: 'flood',
    name: 'Inondations & Crues Subites',
    nameAr: 'فيضانات وسيول جارفة للأودية',
    region: 'Bassin Oued Djen Djen & Plaines Côtières',
    wilayaCode: 'DZ-18',
    tagline: 'Évacuation des zones inondables, pompage des eaux et kits d’assainissement',
    alertLevel: 'high',
    weatherConditions: '14°C · Pluies diluviennes torrentielles · Crue oued 2.8m',
    keyRisks: ['Courants violents', 'Contamination des puits', 'Habitations submergées'],
    primaryNeedsSummary: 'Motopompes d’épuisement, pastilles purification eau, bottes cuissardes, barques, couvertures',
    defaultZoomLat: 36.78,
    defaultZoomLng: 5.92,
    emergencyHotlines: [
      { label: 'Sauvetage Nautique Protection Civile', number: '14 / 1021' },
      { label: 'Gendarmerie Sécurité Routière', number: '1055' },
      { label: 'Algérienne des Eaux (ADE Urgences)', number: '1593' }
    ]
  },
  {
    id: 'crisis-snowstorm',
    type: 'snowstorm',
    name: 'Tempête de Neige & Isolement Hivernal',
    nameAr: 'عاصفة ثلجية وعزلة القرى الجبلية',
    region: 'Massifs d’Altitude (Guerrouche & Babors 1400m+)',
    wilayaCode: 'DZ-18',
    tagline: 'Ravitaillement des douars coupés du monde, gaz butane et soins d’urgence',
    alertLevel: 'high',
    weatherConditions: '-4°C · Épaisseur neige 85 cm · Cols de montagne fermés',
    keyRisks: ['Hypothermie', 'Pénurie de gaz et pain', 'Accès ambulances impossible'],
    primaryNeedsSummary: 'Bouteilles gaz butane, chaînes à neige 4x4, doudounes thermiques, médicaments chroniques, farine',
    defaultZoomLat: 36.68,
    defaultZoomLng: 5.65,
    emergencyHotlines: [
      { label: 'Déneigement Travaux Publics', number: '034 49 10 00' },
      { label: 'Protection Civile Secours Montagne', number: '14' },
      { label: 'Sonelgaz Dépannage Hiver', number: '3303' }
    ]
  },
  {
    id: 'crisis-humanitarian',
    type: 'humanitarian',
    name: 'Crise Humanitaire & Accueil Déplacés',
    nameAr: 'أزمة إنسانية وإيواء العائلات المنكوبة',
    region: 'Centres d’Hébergement et Stades Municipaux',
    wilayaCode: 'DZ-18',
    tagline: 'Accueil d’urgence, cantines solidaires, hygiène petite enfance et soutien psychologique',
    alertLevel: 'warning',
    weatherConditions: '28°C · 420 familles réparties sur 5 centres temporaires',
    keyRisks: ['Détresse psychologique', 'Promiscuité', 'Rupture de lait infantile'],
    primaryNeedsSummary: 'Lits de camp, lait 1er/2e âge, packs hygiène féminine, repas chauds, soutien d’urgence',
    defaultZoomLat: 36.81,
    defaultZoomLng: 5.76,
    emergencyHotlines: [
      { label: 'Cellule Solidarité Wilaya', number: '034 47 11 00' },
      { label: 'Croissant Rouge Coordination', number: '034 47 33 20' },
      { label: 'Scouts Musulmans Algériens (SMA)', number: '021 73 88 90' }
    ]
  },
  {
    id: 'crisis-epidemic',
    type: 'epidemic',
    name: 'Urgence Sanitaire & Épidémie',
    nameAr: 'طوارئ صحية ومكافحة انتشار الوباء',
    region: 'Agglomérations et Foyers Sanitaires',
    wilayaCode: 'DZ-18',
    tagline: 'Équipements de protection, solutés d’hydratation, oxygène et isolement préventif',
    alertLevel: 'high',
    weatherConditions: 'Surveillance épidémiologique active · Isolement des cas',
    keyRisks: ['Transmission communautaire', 'Saturation des dispensaires', 'Pénurie de matériel stérile'],
    primaryNeedsSummary: 'Combinaisons EPI, masques FFP2, concentrateurs d’oxygène, chlore, sérums de réhydratation',
    defaultZoomLat: 36.80,
    defaultZoomLng: 5.77,
    emergencyHotlines: [
      { label: 'Veille Sanitaire DSP', number: '034 47 15 15' },
      { label: 'SAMU Évacuation Sanitaire', number: '115' },
      { label: 'Institut Pasteur d’Algérie', number: '021 67 24 44' }
    ]
  }
];

export const INITIAL_NEEDS: NeedItem[] = [
  // Wildfire needs
  {
    id: 'need-test-water',
    crisisType: 'wildfire',
    title: 'Citerne Eau Potable 1000L (Test BAC §2.2)',
    titleAr: 'صهريج مياه صالحة للشرب 1000 لتر (اختبار المسؤوليات)',
    category: 'water',
    priority: 'critical',
    location: 'Douar Beni Foughal (Hauteurs)',
    commune: 'Texenna',
    lat: 36.6982,
    lng: 5.7712,
    isEnclaved: true,
    quantityNeeded: '1000 L',
    quantityCovered: '200 L',
    coverageStatus: 'partial',
    contactPerson: 'Mourad Cheriet (Comité de village)',
    phone: '0661 88 43 12',
    timestamp: 'Il y a 32 min',
    description: 'Cas de validation §2.2 : 1000L demandés, 300L réservés (promesse), 200L en transit, 200L distribués. Couverture affichée = strictement 20% (promesse et transit sans effet sur la couverture).',
    // Compteurs BAC stricts
    requested: 1000,
    reserved: 300,
    inTransit: 200,
    distributed: 200,
    remaining: 800,
    unit: 'L',
    reportedAt: '2026-10-09T08:15:00Z',
    verifiedAt: '2026-10-09T08:45:00Z',
    updatedAt: '2026-10-09T09:10:00Z',
    reviewDueAt: '2026-10-09T14:00:00Z',
    expiresAt: '2026-10-10T18:00:00Z',
    reportIds: ['rep-002', 'rep-003'],
    priorityAssessment: {
      gravity: 5,
      deficit: 4,
      confidence: 5,
      reasons: [
        'Accès eau potable vital pour survie (gravité 5/5)',
        'Déficit sévère : 80% restant à acheminer (800L restants)',
        'Source certifiée Protection Civile + Relais Citoyen (confiance 5/5)'
      ],
      verifyUrgently: false
    }
  },
  {
    id: 'need-unverified-vital',
    crisisType: 'wildfire',
    title: 'Poches sang O- & solutés perfusion (Vital Non Vérifié)',
    titleAr: 'أكياس دم ومحاليل وريدية (حالة حيوية غير مؤكدة)',
    category: 'medical',
    priority: 'critical',
    location: 'Poste Avancé Bordj Thar',
    commune: 'Bordj Thar',
    lat: 36.7088,
    lng: 5.7410,
    isEnclaved: true,
    quantityNeeded: '40 poches',
    quantityCovered: '0 poche',
    coverageStatus: 'uncovered',
    contactPerson: 'Appel citoyen anonyme radio',
    phone: '0555 12 34 56',
    timestamp: 'Il y a 10 min',
    description: 'Règle §2.2 : Besoin vital (médical d’urgence) sans vérification formelle terrain => verifyUrgently=true déclenché, interdiction de déclasser silencieusement.',
    requested: 40,
    reserved: 0,
    inTransit: 0,
    distributed: 0,
    remaining: 40,
    unit: 'poches',
    reportedAt: '2026-10-09T09:47:00Z',
    verifiedAt: undefined, // NON vérifié !
    updatedAt: '2026-10-09T09:47:00Z',
    reviewDueAt: '2026-10-09T10:15:00Z',
    expiresAt: '2026-10-09T14:00:00Z',
    reportIds: ['rep-004'],
    priorityAssessment: {
      gravity: 5,
      deficit: 5,
      confidence: 2,
      reasons: [
        'Médical vital grand danger : polytraumatisés',
        'Déficit total : 0% distribué',
        '⚠️ ALERTE VITALE NON VÉRIFIÉE : Vérification terrain requise en urgence absolue (pas de déclassement)'
      ],
      verifyUrgently: true
    }
  },
  {
    id: 'need-1',
    crisisType: 'wildfire',
    title: 'Pansements Biafine, compresses stériles & sérum physio',
    titleAr: 'ضمادات حروق بيافين، شاش معقم ومصل فيزيولوجي',
    category: 'medical',
    priority: 'critical',
    location: 'Douar Tamesguida',
    commune: 'Texenna',
    lat: 36.7214,
    lng: 5.7928,
    isEnclaved: true,
    quantityNeeded: '60 kits brûlures d’urgence',
    quantityCovered: '15 kits',
    coverageStatus: 'uncovered',
    contactPerson: 'Dr. Amine Boumaza (Poste avancé)',
    phone: '0550 24 11 89',
    timestamp: 'Il y a 14 min',
    description: 'Secours locaux débordés suite aux départs de feu en lisière de forêt. Plusieurs civils et secouristes avec brûlures 1er et 2nd degré.',
    requested: 60,
    reserved: 25,
    inTransit: 0,
    distributed: 15,
    remaining: 45,
    unit: 'kits',
    reportedAt: '2026-10-09T08:45:00Z',
    verifiedAt: '2026-10-09T08:50:00Z',
    updatedAt: '2026-10-09T09:05:00Z',
    reviewDueAt: '2026-10-09T12:00:00Z',
    expiresAt: '2026-10-10T12:00:00Z',
    reportIds: ['rep-001'],
    priorityAssessment: {
      gravity: 5,
      deficit: 4,
      confidence: 5,
      reasons: [
        'Médical grand brûlés urgence vitale (gravité 5/5)',
        'Déficit 75% : 45 kits restants à acheminer',
        'Source vérifiée par Dr. Boumaza sur place (confiance 5/5)'
      ],
      verifyUrgently: false
    }
  },
  {
    id: 'need-2',
    crisisType: 'wildfire',
    title: 'Citernes d’eau potable & packs d’eau minérale',
    titleAr: 'صهاريج مياه صالحة للشرب وطرود مياه معدنية',
    category: 'water',
    priority: 'critical',
    location: 'Douar Beni Foughal (Hauteurs)',
    commune: 'Texenna',
    lat: 36.6982,
    lng: 5.7712,
    isEnclaved: true,
    quantityNeeded: '250 packs (6x1.5L) + 2 citernes 1000L',
    quantityCovered: '80 packs',
    coverageStatus: 'partial',
    contactPerson: 'Mourad Cheriet (Comité de village)',
    phone: '0661 88 43 12',
    timestamp: 'Il y a 32 min',
    description: 'Réseau d’alimentation en eau coupé par les flammes. Plus de 95 familles isolées sans accès à l’eau potable.'
  },
  {
    id: 'need-3',
    crisisType: 'wildfire',
    title: 'Bottes de foin & fourrage pour bétail sauvé',
    titleAr: 'حزم تبن وأعلاف للماشية التي تم إجلاؤها',
    category: 'livestock',
    priority: 'high',
    location: 'Zone Agricole Oued Djen Djen',
    commune: 'Taher',
    lat: 36.7725,
    lng: 5.8941,
    isEnclaved: false,
    quantityNeeded: '180 bottes de foin sec',
    quantityCovered: '0 botte',
    coverageStatus: 'uncovered',
    contactPerson: 'Brahim Kaced (Éleveur)',
    phone: '0772 31 09 44',
    timestamp: 'Il y a 1h',
    description: 'Bétail évacué d’urgence vers les plaines. Risque immédiat de famine pour 140 têtes bovines et ovines.'
  },

  // Earthquake needs
  {
    id: 'need-eq-1',
    crisisType: 'earthquake',
    title: 'Tentes familiales 6 places & bâches polyéthylène',
    titleAr: 'خيم عائلية لإيواء المتضررين من الزلزال',
    category: 'shelter',
    priority: 'critical',
    location: 'Quartier Vieux Bâti',
    commune: 'Mila Centre',
    lat: 36.4510,
    lng: 6.2640,
    isEnclaved: false,
    quantityNeeded: '120 tentes renforcées',
    quantityCovered: '20 tentes',
    coverageStatus: 'uncovered',
    contactPerson: 'Abdelkader (Comité d’Accueil Séisme)',
    phone: '0555 90 12 34',
    timestamp: 'Il y a 40 min',
    description: 'Fissures majeures sur plus de 60 immeubles. Les familles dorment à ciel ouvert sur le terrain de football.'
  },
  {
    id: 'need-eq-2',
    crisisType: 'earthquake',
    title: 'Groupes électrogènes industriels & projecteurs',
    titleAr: 'مولدات كهربائية قوية لإنارة فرق البحث والإنقاذ',
    category: 'equipment',
    priority: 'critical',
    location: 'Site Décombres Rue Principale',
    commune: 'El Milia Sud',
    lat: 36.7410,
    lng: 6.2510,
    isEnclaved: false,
    quantityNeeded: '8 générateurs 10kVA + câblages',
    quantityCovered: '2 générateurs',
    coverageStatus: 'partial',
    contactPerson: 'Capitaine Youcef (Protection Civile)',
    phone: '0660 77 11 22',
    timestamp: 'Il y a 1h',
    description: 'Coupure générale de courant sur 4 pâtés de maisons. Nécessaire pour poursuivre les recherches déblaiement de nuit.'
  },

  // Flood needs
  {
    id: 'need-fl-1',
    crisisType: 'flood',
    title: 'Motopompes d’évacuation des eaux boueuses & tuyaux',
    titleAr: 'مضخات لسحب مياه الفيضانات وأوحال السيول',
    category: 'equipment',
    priority: 'critical',
    location: 'Quartier Bas de Ville (Bord Oued)',
    commune: 'Taher',
    lat: 36.7650,
    lng: 5.8820,
    isEnclaved: true,
    quantityNeeded: '12 motopompes à haut débit',
    quantityCovered: '4 motopompes',
    coverageStatus: 'partial',
    contactPerson: 'Kamel B. (Comité Quartier)',
    phone: '0770 44 55 66',
    timestamp: 'Il y a 25 min',
    description: 'Niveau des eaux à 1.20m dans les rez-de-chaussée. 45 maisons inondées par la crue soudaine de l’oued.'
  },
  {
    id: 'need-fl-2',
    crisisType: 'flood',
    title: 'Bottes étanches cuissardes & pastilles de chlore Aquatabs',
    titleAr: 'أحذية مطاطية واقية وأقراص تعقيم مياه الشرب',
    category: 'water',
    priority: 'high',
    location: 'Zone Maraîchère El Kennar',
    commune: 'Chekfa',
    lat: 36.7811,
    lng: 5.9622,
    isEnclaved: false,
    quantityNeeded: '200 paires bottes + 5000 pastilles chlore',
    quantityCovered: '200 paires',
    coverageStatus: 'covered',
    contactPerson: 'Salim (Croissant Rouge)',
    phone: '0540 11 22 33',
    timestamp: 'Il y a 3h',
    description: 'Réseaux de puits pollués par le débordement. Risque épidémique de gastroentérite sans eau assainie.'
  },

  // Snowstorm needs
  {
    id: 'need-sn-1',
    crisisType: 'snowstorm',
    title: 'Bouteilles de gaz butane Naftal & sacs de farine',
    titleAr: 'قارورات غاز بوتان وأكياس دقيق للقرى المحاصرة بالثلوج',
    category: 'food',
    priority: 'critical',
    location: 'Village Perché Erraguene (Altitude 1100m)',
    commune: 'Erraguene',
    lat: 36.6320,
    lng: 5.5780,
    isEnclaved: true,
    quantityNeeded: '150 bouteilles gaz + 80 sacs farine 25kg',
    quantityCovered: '0',
    coverageStatus: 'uncovered',
    contactPerson: 'Maire APC Erraguene',
    phone: '034 48 00 12',
    timestamp: 'Il y a 50 min',
    description: 'Route d’accès CW137 coupée par 90 cm de neige et congères. Le village est sans électricité ni chauffage depuis 36h.'
  },

  // Humanitarian needs
  {
    id: 'need-hu-1',
    crisisType: 'humanitarian',
    title: 'Lait infantile 1er/2e âge & couches bébés',
    titleAr: 'حليب أطفال رضع وحفاضات للعائلات المنكوبة',
    category: 'hygiene',
    priority: 'high',
    location: 'Centre d’hébergement d’urgence Collège',
    commune: 'El Aouana',
    lat: 36.7758,
    lng: 5.6142,
    isEnclaved: false,
    quantityNeeded: '100 boîtes lait + 80 paquets couches',
    quantityCovered: '45 boîtes',
    coverageStatus: 'partial',
    contactPerson: 'Samia Mansouri (Croissant Rouge)',
    phone: '0555 12 77 63',
    timestamp: 'Il y a 2h',
    description: 'Familles avec nourrissons évacuées. Fort besoin en hygiène petite enfance et biberons stérilisés.'
  }
];

export const INITIAL_DONATIONS: DonationItem[] = [
  {
    id: 'don-1',
    crisisType: 'wildfire',
    trackingCode: 'DZ-JIL-9421',
    donorName: 'Association El Kheir Constantine',
    donorCity: 'Constantine',
    donorPhone: '0552 14 88 01',
    category: 'medical',
    description: '50 boîtes Biafine, 200 compresses brûlures, 100 flacons sérum',
    quantity: '6 cartons médicaux',
    targetHubId: 'hub-taher',
    status: 'in_transit',
    matchedNeedId: 'need-1',
    createdAt: 'Aujourd’hui, 07:15',
    updatedAt: 'Aujourd’hui, 09:20',
    progressPercent: 70
  },
  {
    id: 'don-2',
    crisisType: 'wildfire',
    trackingCode: 'DZ-JIL-8812',
    donorName: 'Collectif Citoyen Béjaïa Solidaire',
    donorCity: 'Béjaïa',
    donorPhone: '0663 90 22 17',
    category: 'water',
    description: '300 packs eau minérale Ifri 1.5L + 50 bidons 5L',
    quantity: '3 palettes',
    targetHubId: 'hub-jijel',
    status: 'hub_received',
    matchedNeedId: 'need-2',
    createdAt: 'Aujourd’hui, 06:30',
    updatedAt: 'Aujourd’hui, 08:45',
    progressPercent: 45
  },
  {
    id: 'don-eq-1',
    crisisType: 'earthquake',
    trackingCode: 'DZ-MILA-4010',
    donorName: 'Industries Plastiques Sétif',
    donorCity: 'Sétif',
    donorPhone: '0561 22 99 00',
    category: 'shelter',
    description: '50 tentes familiales 6 places ignifugées + piquets',
    quantity: '1 camion plateau 5T',
    targetHubId: 'hub-elmilia',
    status: 'hub_received',
    matchedNeedId: 'need-eq-1',
    createdAt: 'Hier, 22:00',
    updatedAt: 'Aujourd’hui, 08:15',
    progressPercent: 45
  },
  {
    id: 'don-sn-1',
    crisisType: 'snowstorm',
    trackingCode: 'DZ-JIL-1192',
    donorName: 'Dépôt Gaz Distributeur Agréé',
    donorCity: 'Taher',
    donorPhone: '0662 11 00 99',
    category: 'food',
    description: '60 bonbonnes de gaz butane recharge',
    quantity: '60 unités',
    targetHubId: 'hub-taher',
    status: 'intent',
    matchedNeedId: 'need-sn-1',
    createdAt: 'Aujourd’hui, 09:30',
    updatedAt: 'Aujourd’hui, 09:30',
    progressPercent: 20
  }
];

export const INITIAL_HUBS: Hub[] = [
  {
    id: 'hub-taher',
    name: 'Hub 1 : Salle Omnisports Taher (Polyvalent)',
    commune: 'Taher',
    address: 'Boulevard 1er Novembre, près RN43',
    lat: 36.7725,
    lng: 5.8941,
    manager: 'Karim Zerrouki',
    phone: '034 49 22 18',
    capacityPercent: 88,
    isSaturated: true,
    inventory: [
      { name: 'Packs eau minérale & citernes', category: 'water', currentStock: 1450, maxCapacity: 1500, unit: 'packs', isSaturated: true, status: 'saturated' },
      { name: 'Kits pansements, brûlures & attelles', category: 'medical', currentStock: 25, maxCapacity: 120, unit: 'kits', isSaturated: false, status: 'critical_low' },
      { name: 'Rations alimentaires & farine', category: 'food', currentStock: 890, maxCapacity: 1000, unit: 'kg', isSaturated: false, status: 'optimal' },
      { name: 'Fourrage, foin & aliments bétail', category: 'livestock', currentStock: 30, maxCapacity: 200, unit: 'bottes', isSaturated: false, status: 'critical_low' },
      { name: 'Tentes, couvertures thermiques & lits', category: 'shelter', currentStock: 320, maxCapacity: 400, unit: 'unités', isSaturated: false, status: 'optimal' },
      { name: 'Motopompes & générateurs secours', category: 'equipment', currentStock: 6, maxCapacity: 20, unit: 'unités', isSaturated: false, status: 'critical_low' }
    ],
    recentMovements: [
      { id: 'm-1', type: 'in', description: 'Arrivée don Constantine (packs eau & soins)', quantity: '+300 packs', time: '09:20', actor: 'Bénévole Samir' },
      { id: 'm-2', type: 'out', description: 'Départ Convoi Alpha-7 vers Texenna', quantity: '-45 kits', time: '08:50', actor: 'Chef Convoi Nabil' }
    ]
  },
  {
    id: 'hub-jijel',
    name: 'Hub 2 : Hangar Portuaire Maritime Jijel',
    commune: 'Jijel Centre',
    address: 'Zone Portuaire Djendjen Est',
    lat: 36.8205,
    lng: 5.7667,
    manager: 'Yacine Meziane',
    phone: '034 47 05 91',
    capacityPercent: 42,
    isSaturated: false,
    inventory: [
      { name: 'Eau potable en bouteilles', category: 'water', currentStock: 1200, maxCapacity: 3000, unit: 'packs', isSaturated: false, status: 'optimal' },
      { name: 'Matériel médical & perfusions', category: 'medical', currentStock: 95, maxCapacity: 150, unit: 'kits', isSaturated: false, status: 'optimal' },
      { name: 'Lits de camp & tentes imperméables', category: 'shelter', currentStock: 110, maxCapacity: 300, unit: 'unités', isSaturated: false, status: 'optimal' },
      { name: 'Rations sèches & conserves', category: 'food', currentStock: 650, maxCapacity: 2000, unit: 'kg', isSaturated: false, status: 'optimal' }
    ],
    recentMovements: [
      { id: 'm-4', type: 'in', description: 'Arrivée don Béjaïa (3 palettes)', quantity: '+300 packs', time: '08:45', actor: 'Chauffeur Walid' }
    ]
  },
  {
    id: 'hub-elmilia',
    name: 'Hub 3 : Lycée Mixte Régional El Milia',
    commune: 'El Milia',
    address: 'Avenue de la République, El Milia',
    lat: 36.7512,
    lng: 6.2647,
    manager: 'Sofiane Hamza',
    phone: '034 44 80 12',
    capacityPercent: 61,
    isSaturated: false,
    inventory: [
      { name: 'Eau potable & jerricans', category: 'water', currentStock: 620, maxCapacity: 1000, unit: 'packs', isSaturated: false, status: 'optimal' },
      { name: 'Farine, semoule & conserves', category: 'food', currentStock: 740, maxCapacity: 1200, unit: 'kg', isSaturated: false, status: 'optimal' },
      { name: 'Couvertures d’hiver & sacs couchage', category: 'shelter', currentStock: 145, maxCapacity: 250, unit: 'unités', isSaturated: false, status: 'optimal' }
    ],
    recentMovements: [
      { id: 'm-6', type: 'in', description: 'Don Famille Boukhalfa Alger', quantity: '+3 colis', time: '07:40', actor: 'Relais Poste' }
    ]
  },
  {
    id: 'hub-ziama',
    name: 'Hub 4 : Centre de Secours Ziama Mansouriah',
    commune: 'Ziama Mansouriah',
    address: 'Corniche Ouest, près Protection Civile',
    lat: 36.6741,
    lng: 5.4853,
    manager: 'Malik Touati',
    phone: '034 46 19 33',
    capacityPercent: 28,
    isSaturated: false,
    inventory: [
      { name: 'Masques respiratoires & collyres', category: 'medical', currentStock: 500, maxCapacity: 600, unit: 'unités', isSaturated: false, status: 'optimal' },
      { name: 'Eau minérale', category: 'water', currentStock: 210, maxCapacity: 800, unit: 'packs', isSaturated: false, status: 'critical_low' }
    ],
    recentMovements: [
      { id: 'm-7', type: 'out', description: 'Distribution directe pompiers', quantity: '-250 masques', time: '08:10', actor: 'Protection Civile' }
    ]
  }
];

export const INITIAL_MISSIONS: Mission[] = [
  {
    id: 'miss-1',
    crisisType: 'wildfire',
    code: 'ALPHA-7',
    title: 'Convoi 4x4 Ravitaillement Brûlures & Eau Potable',
    type: 'convoy',
    status: 'in_route',
    departureHub: 'Hub 1 : Taher',
    destination: 'Douar Beni Foughal & Tamesguida',
    destCommune: 'Texenna',
    lat: 36.7098,
    lng: 5.7820,
    distanceKm: 24.3,
    difficulty: 'piste_4x4',
    volunteersCount: 4,
    leadVolunteer: 'Nabil Berrabah (Secouriste)',
    leadPhone: '0664 12 90 77',
    vehicleType: 'Toyota Hilux 4x4 Tout-Terrain',
    cargoSummary: '45 kits brûlures + 80 packs eau potable + radio VHF',
    checklist: [
      { id: 'c-1', text: 'Vérification pression pneus tout-terrain & jerricans carburant', done: true },
      { id: 'c-2', text: 'Chargement kits Biafine & pansements stériles scellés', done: true },
      { id: 'c-3', text: 'Validation couloir sécurisé avec la Protection Civile (Poste RN77)', done: true },
      { id: 'c-4', text: 'Contact radio établi avec Dr. Boumaza à l’arrivée', done: false },
      { id: 'c-5', text: 'Signature bordereau remise en main propre + photo géolocalisée', done: false }
    ],
    eta: '10:25 (dans 25 min)',
    startedAt: '08:50',
  },
  {
    id: 'miss-2',
    crisisType: 'earthquake',
    code: 'BRAVO-2',
    title: 'Acheminement tentes & projecteurs sauvetage',
    type: 'distribution',
    status: 'prep',
    departureHub: 'Hub 3 : El Milia',
    destination: 'Quartier Vieux Bâti',
    destCommune: 'Mila',
    lat: 36.4510,
    lng: 6.2640,
    distanceKm: 34.0,
    difficulty: 'degraded_road',
    volunteersCount: 3,
    leadVolunteer: 'Sofiane Hamza',
    leadPhone: '034 44 80 12',
    vehicleType: 'Camionnette Isuzu 4x4',
    cargoSummary: '20 tentes familiales 6 places + 2 groupes électrogènes',
    checklist: [
      { id: 'c-e1', text: 'Contrôle niveau d’huile générateurs', done: true },
      { id: 'c-e2', text: 'Itinéraire validé contournant les ponts fragilisés', done: true },
      { id: 'c-e3', text: 'Émargement comité de quartier à l’arrivée', done: false }
    ],
    eta: '11:45',
    startedAt: 'En préparation'
  },
  {
    id: 'miss-3',
    crisisType: 'flood',
    code: 'DELTA-4',
    title: 'Déploiement motopompes & sauvetage oued',
    type: 'rescue',
    status: 'in_route',
    departureHub: 'Hub 1 : Taher',
    destination: 'Quartier Bas de Ville Bord Oued',
    destCommune: 'Taher',
    lat: 36.7650,
    lng: 5.8820,
    distanceKm: 5.4,
    difficulty: 'flooded_path',
    volunteersCount: 4,
    leadVolunteer: 'Karim Zerrouki',
    leadPhone: '034 49 22 18',
    vehicleType: 'Tracteur + remorque étanche & barque',
    cargoSummary: '4 motopompes 1000L/min + 200 paires de bottes',
    checklist: [
      { id: 'c-f1', text: 'Vérification gilets de sauvetage équipe', done: true },
      { id: 'c-f2', text: 'Mise en route pompes sur site inondé', done: false }
    ],
    eta: 'Dans 12 min',
    startedAt: '09:20'
  }
];

export const CRISIS_INFO = CRISIS_SCENARIOS[0];
