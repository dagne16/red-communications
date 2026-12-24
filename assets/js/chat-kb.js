/* Red Communications: chatbot knowledge base.
   Source: "Red Company Profile" (case studies) and the Holland Dairy presentation (v4).
   Edit this file to teach the assistant new facts; keep statements factual. */
window.RED_KB = {
  contact: { email: 'info@red.et', phones: ['+251 910 410 463', '+251 911 633 729'] },
  pages: { home: 'Home', about: 'About us', services: 'What we do', work: 'Our work', contact: 'Contact' },developer: {
  name: 'Dagnachew',
  aliases: ['dagnachew'],
  response: 'Dagnachew is the developer of this landing page.'
},
  


  clientList: [
    ['Heineken', ['heineken']], ['Safaricom', ['safaricom']], ['M-PESA', ['m-pesa', 'mpesa', 'm pesa']], ['Santim Pay', ['santim pay', 'santimpay', 'santim']],
    ['UNICEF', ['unicef']], ['IFC', ['ifc']], ['Dashen Beer', ['dashen']], ['Samanu', ['samanu']], ['VisionFund', ['visionfund', 'vision fund']],
    ['Marathon', ['marathon']], ['Wilmar', ['wilmar']], ['TECNO', ['tecno']], ['Infinix', ['infinix']], ['itel', ['itel']],
    ['the Africa Internet Governance Forum (AfIGF)', ['afigf', 'internet governance']], ['555', ['555']], ['Cordaid', ['cordaid']],
    ['the Ministry of Agriculture', ['ministry of agriculture']], ['Invest in Oromia', ['invest in oromia', 'oromia']], ['Frank Remit', ['frank remit']],
    ['Amref Flying Doctors', ['amref']], ['Stika Chewing Gum', ['stika']], ['Yango', ['yango']], ['Aifa Foods', ['aifa']], ['Tona Coffee', ['tona']],
    ['USAU', ['usau']], ['Kadisco (Asian Paints)', ['kadisco', 'asian paints', 'asianpaints']], ['Harar Beer', ['harar']], ['Bedele', ['bedele']],
    ['Jano Beer', ['jano']], ['Bertat', ['bertat']], ['Best Bet', ['best bet', 'bestbet']], ['Icona', ['icona']], ['Largo', ['largo']],
    ['Ayat Real Estate', ['ayat']], ['7UP', ['7up', '7 up']], ['Loli Chips', ['loli']], ['Desperados', ['desperados']], ['Holland Dairy', ['holland']],
    ['the World Bank', ['world bank']], ['Yaya Wallet', ['yaya']], ['SOFI', ['sofi']], ['Walia', ['walia']], ['Saqmeda', ['saqmeda']]
  ],

  projects: [
    { id: 'safaricom', n: 'Safaricom: Freedom to Call', a: ['safaricom', 'freedom to call'] },
    { id: '7up', n: '7UP ad film', a: ['7up', 'seven up', '7 up'] },
    { id: 'loli', n: 'Loli Chips ad film', a: ['loli', 'loli chips', 'chips'] },
    { id: 'sofi', n: 'SOFI Great Run campaign', a: ['sofi', 'great run'] },
    { id: 'bedele-special', n: 'Bedele Special', a: ['bedele special'] },
    { id: 'bedele-regular', n: 'Bedele Regular', a: ['bedele regular', 'bedele'] },
    { id: 'heineken-afterwork', n: 'Heineken Afterwork', a: ['afterwork', 'heineken afterwork'] },
    { id: 'tecno', n: 'TECNO × Infinix × itel', a: ['tecno', 'infinix', 'itel'] },
    { id: 'jano', n: 'Jano Beer', a: ['jano'] },
    { id: 'doc-derash', n: 'Heineken: Tomorrow made better', a: ['derash', 'tomorrow made better', 'kechene'] },
    { id: 'doc-barley', n: 'Heineken: Barley Field (CREATE)', a: ['barley', 'create documentary'] },
    { id: 'doc-ambulance', n: 'Heineken: Ambulance delivery', a: ['ambulance', 'digelu', 'assela'] },
    { id: 'worldbank', n: 'World Bank: National Warehouse Receipt System', a: ['world bank', 'warehouse'] },
    { id: 'bestbet', n: 'Best Bet', a: ['best bet', 'bestbet'] },
    { id: 'stika', n: 'Stika Gum', a: ['stika'] },
    { id: 'icona', n: 'Icona', a: ['icona'] },
    { id: 'largo', n: 'Largo', a: ['largo'] },
    { id: 'lewtma', n: 'Lewtma Ale: Walia rebrand', a: ['lewtma', 'lewtima', 'walia'] },
    { id: 'santim-pay', n: 'Santim Pay', a: ['santim'] },
    { id: 'frank-remit', n: 'Frank Remit', a: ['frank remit', 'frank'] },
    { id: 'bertat', n: 'Bertat', a: ['bertat'] },
    { id: 'jaja', n: 'Jaja × Carter × Harar Beer', a: ['jaja', 'carter', 'harar beer'] },
    { id: 'shik', n: 'Shik Bilenal effect', a: ['shik bilenal', 'shik'] },
    { id: 'ayat', n: 'Ayat Real Estate', a: ['ayat'] }
  ],

  chunks: [
    { id: 'overview', title: 'Who Red Communications is', kw: ['red', 'company', 'agency', 'about', 'who', 'what', 'overview', 'introduce', 'ethiopia', 'advertising', 'marketing', 'bee', 'licensed', 'motto', 'tagline', 'mindset', 'insight', 'impact'],
      text: 'Red Communications is a strategic and creative advertising agency in Ethiopia. It specialises in marketing strategy, 360° digital campaigns, branding, event management, video production, activation and media placement, and has extensive experience working with prominent companies in the country.\nIt describes itself as a creative marketing agency focused on the modern way of advertising, with a strong focus on insight and impact. Its mindset: "Modern mindset of thinking for modern way of marketing."\nThe name: red is the colour that signifies passion, vigour and emotion. The team’s motto is "Marketers by day, still marketers by night."\nRed Communications is licensed under Bee Advertising P.L.C.',
      a: ['page:about'], q: ['What services do you offer?', 'Who are your clients?', 'Show me your work'] },

    { id: 'services', title: 'Services overview', kw: ['service', 'services', 'offer', 'offers', 'provide', 'specialise', 'specialize', 'capabilities', 'strategy', 'creative', 'digital', 'atl', 'btl', 'help', 'discipline'],
      text: 'Red works across five disciplines, which the team jokingly calls "what we bore people at parties with": Strategy, Creative, Digital, ATL and BTL.\n- Strategy: marketing strategy built on insight\n- Creative: branding, campaign concepts, photoshoots, video production and documentaries\n- Digital: 360° digital campaigns, influencer campaigns, interactive effects and campaign websites\n- ATL: mass-media campaigns and media placement\n- BTL: activations and event management\nClients can pick one discipline or hand over the whole brief.',
      a: ['page:services'], q: ['Tell me about your digital work', 'Do you do video production?', 'How do I contact you?'] },

    { id: 'strategy', title: 'Strategy', kw: ['strategy', 'strategies', 'strategic', 'plan', 'planning', 'insight', 'competitor', 'research', 'positioning', 'big', 'idea'],
      text: 'Strategy at Red starts with insight: studying the category, competitors and audience, then building the marketing strategy around one clear, relatable big idea. A worked example is the Holland Dairy plan, which includes competitor analysis, an audience profile, a communication strategy, an insight and a big idea.',
      a: ['page:services', 'project:holland'], q: ['Tell me about the Holland Dairy campaign'] },

    { id: 'creative', title: 'Creative, production and photoshoots', kw: ['creative', 'branding', 'brand', 'production', 'video', 'videos', 'photoshoot', 'photo', 'photography', 'film', 'commercial', 'tvc', 'shoot', 'documentary', 'content', 'design'],
      text: 'The creative side covers branding, campaign concepts and the production to bring them to life: photoshoots, commercials and documentaries, produced by one team. Work in this area includes SOFI Great Run, Stika Gum, Yaya Wallet, Santim Pay, Frank Remit, Best Bet, Bedele Regular and Bedele Special, Harar Beer, Heineken Afterwork, Icona, Largo, Bertat, Jano Beer, Ayat Real Estate and Marathon, plus ad films for Safaricom, 7UP and Loli Chips. Documentary work includes Heineken Corporate Affairs documentaries and the World Bank warehouse receipt system.',
      a: ['page:work'], q: ['Show me your video work', 'Do you make documentaries?'] },

    { id: 'digital', title: 'Digital and influencer work', kw: ['digital', 'social', 'influencer', 'influencers', 'tiktok', 'instagram', 'interactive', 'filter', 'filters', 'viral', 'online', '360', 'website', 'websites', 'campaign', 'campaigns', 'stats', 'numbers', 'results'],
      text: 'Red runs 360° digital campaigns. Overall: more than 64 influencer campaigns and 20+ interactive digital campaigns.\nHighlights:\n- TECNO × Infinix × itel: 80+ influencers nationwide and more than 45M organic impressions across 6 campaigns\n- Lewtma Ale: Walia rebrand: 7 influencers, 18M+ reach\n- Jaja × Carter series for Harar Beer: more than 2.5M organic views\n- Shik Bilenal TikTok effect: 4.1M+ reach and 5.6K+ videos generated\n- 4Kilo Entertainment original-sound campaign: 13 influencers, 3.5M+ reach, 92% success rate\n- 7UP interactive filter: 70,000 user-generated posts, reaching 35 million people\n- Saqmeda: grew from zero to one of the biggest brand-owned TikTok pages, with 324K+ followers\n- Harar’s Holiday Wish websites: 650K+ users at the first launch, now running for 4 years',
      a: ['page:work', 'project:tecno'], q: ['How do you define success?', 'Tell me about the 7UP filter'] },

    { id: 'atl-btl', title: 'ATL and BTL', kw: ['atl', 'btl', 'above', 'below', 'line', 'media', 'placement', 'activation', 'activations', 'event', 'events', 'radio', 'print', 'tv', 'outdoor', 'truck', 'trucks'],
      text: 'ATL (above the line): mass-media campaigns and media placement that put an idea in front of the whole country, including TV commercials, radio and print.\nBTL (below the line): activations and event management that bring a campaign to life face to face. For example, the Holland Dairy plan includes print ads, revamped delivery trucks, shop adaptations, price communication and 15-second radio spots at lunchtime.',
      a: ['page:services'], q: ['Tell me about the Holland Dairy campaign'] },

    { id: 'pillars', title: 'The four pillars', kw: ['pillar', 'pillars', 'values', 'philosophy', 'principles', 'culture', 'enthralling', 'perfectionism', 'pedantics', 'quill', 'hands', 'light', 'work'],
      text: 'Red says its name is built on four pillars:\n- Enthralling the masses: "We craft captivating ideas that open endless possibilities."\n- Many hands make light work: every project is taken on as a unit, with many experienced hands making one perfect package.\n- Perfectionism or pedantics: precise work, nothing leaves the team’s hands without being shaped into perfection.\n- The quill to scratch your itch: ideas stuck on the tip of your tongue can be captured and realised the moment you voice them.',
      a: ['page:about'], q: ['Tell me about the team'] },

    { id: 'team', title: 'The team and the numbers', kw: ['team', 'people', 'staff', 'employees', 'specialists', 'how', 'many', 'size', 'numbers', 'stats', 'designs', 'brands', 'campaigns', 'launched', 'ocd', 'roof', 'founder', 'cofounder', 'co-founder', 'ceo', 'owner', 'leader', 'leadership', 'management', 'who', 'run'],
      text: 'The team motto is "Thirty varieties of OCD, one roof." Headline numbers: 38 creative specialists, 60+ campaigns launched, 30+ brands shaped and 15K+ designs shipped.\nThe website has a founder and co-founder section on the About page. Their names and bios are not listed in the information I have, so please contact the team directly for details about leadership.',
      a: ['page:about', 'mail'], q: ['What are your core values?', 'How do I contact you?'] },

    { id: 'clients', title: 'Clients', kw: ['client', 'clients', 'customer', 'customers', 'brand', 'brands', 'work', 'worked', 'who', 'companies', 'partners', 'heineken', 'tecno', 'unicef', 'ifc', 'safaricom', 'mpesa', 'm-pesa', 'dashen', 'wilmar', 'marathon', 'cordaid', 'amref', 'yango', 'kadisco'],
      text: 'Clients and partners shown by Red include: Heineken, Safaricom, M-PESA, Santim Pay, UNICEF, IFC, Dashen Beer, Samanu, VisionFund, Marathon, Wilmar, TECNO, Infinix, the Africa Internet Governance Forum (AfIGF), 555, Cordaid, the Ministry of Agriculture, Invest in Oromia, Frank Remit, Amref Flying Doctors, Stika Chewing Gum, Yango, Aifa Foods, Tona Coffee, USAU and Kadisco (Asian Paints). Project work also includes Harar Beer, Bedele, Jano, Bertat, Best Bet, Icona, Largo, Ayat Real Estate, 7UP, Loli Chips, Desperados, Holland Dairy and the World Bank.\nIn total the team says it has shaped 30+ brands.',
      a: ['page:about', 'page:work'], q: ['Show me your work', 'Tell me about your Heineken work'] },

    { id: 'success', title: 'How Red defines success', kw: ['success', 'kpi', 'measure', 'results', 'impact', 'culture', 'consumer', 'goal', 'goals', 'achievements', 'highlights', 'proud', 'best'],
      text: 'Red defines success as "extending beyond the KPI and having the campaign as part of the consumer culture."\nFour highlights:\n- Saqmeda grew from zero into one of the biggest brand-owned TikTok pages, with 324K+ followers.\n- TECNO and Infinix: six phone launches on social media to drive sales, two of which set records for the highest phone sales.\n- Lewtma Ale: Walia’s rebrand campaign was the highest-engaged user trend during its launch and was featured as the trend of the week on Seifu on EBS.\n- Harar’s Holiday Wish websites: the first became a trend with 650K+ users at launch and has been the main holiday activity for the past 4 years.',
      a: ['project:tecno', 'project:lewtma'], q: ['Tell me about your digital work', 'Who are your clients?'] },

    { id: 'tecno', title: 'TECNO, Infinix and itel campaigns', kw: ['tecno', 'infinix', 'itel', 'phone', 'phones', 'afcon', 'camon', 'saved', 'seat', 'launch', 'launches', 'spark', 'sponsor', 'telegram', 'unboxing'],
      text: 'TECNO × Infinix × itel: 80+ influencers nationwide and more than 45M organic impressions across 6 campaigns. Six phone launches on social media drove sales, and two set records for the highest phone sales.\nTECNO AFCON TVC campaign: Red developed and executed "TECNO Saved You a Seat" to highlight TECNO’s role as official AFCON sponsor, with influencer collaborations and a series of video assets: TVCs, short-form videos and teasers.\nTECNO CAMON 40 campaign: an integrated pre-, during and post-launch campaign with a teaser ad, a full-production shoot with six influencers, social skits, unboxing and key-selling-point videos, interactive filters and Telegram Reels, delivering roughly 20 to 30 video assets across digital touchpoints.',
      a: ['project:tecno'], q: ['How do you define success?'] },

    { id: 'mpesa', title: 'M-PESA value proposition campaign', kw: ['mpesa', 'm-pesa', 'pesa', 'money', 'mobile', 'value', 'proposition', 'safaricom'],
      text: 'M-PESA value proposition campaign: a functional, consumer-focused campaign communicating M-PESA’s services and benefits. It featured a TV commercial, a five-part series of service-focused ads and three additional digital campaigns to strengthen awareness and engagement.',
      a: ['page:work'], q: ['Tell me about Safaricom Freedom to Call'] },

    { id: 'safaricom', title: 'Safaricom: Freedom to Call', kw: ['safaricom', 'freedom', 'call', 'comedy', 'donts', 'hero', 'films', 'teasers', '07', '09', 'telecom', 'network'],
      text: 'Freedom to Call (እንደ ሙዳችን) for Safaricom Ethiopia flips everyday Ethiopian "don’ts" into relatable comedy across social teasers and four punchy hero films. It positions Safaricom as the one place young people never hear "no" when calling 07 to 09.\nThe ad film plays on the home page and has its own project page.',
      a: ['project:safaricom'], q: ['Tell me about the M-PESA campaign'] },

    { id: '7up', title: '7UP: ad film and interactive filter', kw: ['7up', 'seven', 'filter', 'soft', 'drink', 'moha', 'ugc', 'user', 'generated', 'posts', 'refreshing'],
      text: '7UP interactive filter campaign: Red launched an engaging branded filter that encouraged audience participation and user-generated content, generating 70,000 user-generated posts and reaching 35 million people.\nThere is also a 7UP ad film on the Our work page: a relaxed family gathering, a cold bottle and the first sip (about 1 minute 11 seconds). A short part of it plays in the home page header.',
      a: ['project:7up'], q: ['Tell me about your digital work'] },

    { id: 'loli', title: 'Loli Chips ad film', kw: ['loli', 'chips', 'snack', 'crisps', 'couple', 'sofa'],
      text: 'Loli Chips ad film: a cosy night in where a couple share a sofa and a bowl of chips while a game plays on TV. It ends on the red Loli Chips pack with a holiday greeting. The film is about 23 seconds long, and part of it plays in the home page header.',
      a: ['project:loli'], q: ['Show me your video work'] },

    { id: 'desperados', title: 'Desperados launch', kw: ['desperados', 'launch', 'teaser', 'reveal', 'africa', 'global', 'beer'],
      text: 'Desperados brand launch: Red coordinated the launch of Desperados in Ethiopia, overseeing teaser and reveal video production, influencer engagement and campaign execution. The high production quality earned recognition from the global team, and the launch video was selected for use across multiple African markets.',
      a: ['page:work'], q: ['Who are your clients?'] },

    { id: 'beer', title: 'Beer and beverage work', kw: ['beer', 'beers', 'bedele', 'harar', 'jano', 'bertat', 'heineken', 'afterwork', 'dashen', 'marathon', 'drink', 'drinks', 'beverage', 'sofi', 'stika', 'gin', 'vodka'],
      text: 'Beverage work includes:\n- Heineken Afterwork: vertical social videos built around the first sip after work\n- Bedele Regular (video and photoshoot) and Bedele Special (photoshoot)\n- Harar Beer: video, the Jaja × Carter series (2.5M+ organic views) and the Holiday Wish websites\n- Jano Beer: photoshoot and video\n- Bertat: video\n- Marathon spirits (gin, vodka, ginger beer and tonic water): creative and social content\n- SOFI Great Run campaign: photoshoot and video\n- Desperados launch, plus 7UP and Stika Gum',
      a: ['page:work', 'project:heineken-afterwork'], q: ['Tell me about the Desperados launch'] },

    { id: 'finance', title: 'Finance and fintech work', kw: ['bank', 'finance', 'fintech', 'pay', 'payment', 'wallet', 'yaya', 'santim', 'frank', 'remit', 'money', 'best', 'bet', 'betting', 'ayat', 'real', 'estate'],
      text: 'Finance, fintech and property work includes: Santim Pay (video), Frank Remit (video), Yaya Wallet (video), Best Bet (video), M-PESA (value proposition campaign), Harar Saq Pay (an interactive branded pay experience) and Ayat Real Estate (video).',
      a: ['project:santim-pay', 'project:frank-remit'], q: ['Tell me about M-PESA'] },

    { id: 'consumer', title: 'Consumer product photoshoots', kw: ['icona', 'largo', 'product', 'products', 'photoshoot', 'packshot', 'consumer', 'detergent', 'toothpaste', 'tissue', 'lotion'],
      text: 'Consumer-product photoshoots include Icona (tissue, toothpaste and body lotion on colour-blocked sets with a family moment) and Largo (a bold blue shoot built around a giant silver ring, plus a pack shot with an Amharic headline).',
      a: ['project:icona', 'project:largo'], q: ['Show me your photoshoots'] },

    { id: 'documentary', title: 'Documentaries', kw: ['documentary', 'documentaries', 'derash', 'kechene', 'barley', 'create', 'ambulance', 'digelu', 'assela', 'world', 'bank', 'warehouse', 'receipt', 'corporate', 'affairs', 'heineken'],
      text: 'Red produces documentaries, mostly for Heineken Corporate Affairs and the World Bank:\n- Derash: "Tomorrow made better": people around Kechene were living in houses in poor condition, and Heineken launched a project to demolish and rebuild homes. Red developed the concept and handled video and audio production to document the project step by step.\n- Barley Field (CREATE): Heineken gave farmers imported barley seeds, which helped increase their productivity and profits. Red documented the overview, including farmers, shareholders and other important figures.\n- Ambulance delivery mini-documentary: Heineken provided an ambulance for Digelu Health Center in Assela, and Red documented the occasion.\n- World Bank / National Warehouse Receipt System: the World Bank constructed warehouses to take produce from farmers, store it and distribute it to consumers. Red took part in the commencement of the warehouses and documented the event with shareholders and important figures.',
      a: ['project:doc-derash', 'project:worldbank'], q: ['Who are your clients?'] },

    { id: 'holland', title: 'Holland Dairy campaign: overview', kw: ['holland', 'dairy', 'yoghurt', 'yogurt', 'milk', 'gouda', 'campaign', 'objective', 'about', 'big', 'idea', 'tagline', 'yazibet', 'yazbet'],
      text: 'Holland Dairy PLC is an Ethiopian dairy producer best known for milk and yoghurt. It sources milk locally and works with Ethiopian smallholder farmers. Its natural yoghurt uses Dutch processing methods, the range includes natural, vanilla, strawberry (real Ethiopian strawberries), mango and banana, and its Gouda follows a traditional Dutch recipe (250 g blocks and grated packs).\nRed’s integrated digital and BTL plan is built on a big idea that celebrates comfort, care and familiarity, the kind you only get from home. It takes a functional approach (a refreshing, nourishing drink) and an emotional one (the warmth of a mother’s care).\nObjective: create a relatable and impactful campaign linking Holland’s brand strengths with key category associations, showing the brand in everyday social moments with family and friends.\nBig idea: "ሆላንድ ያዝበት!" (Holland yazbet). A second big idea explored: "ኖርማል ነው!".',
      a: ['project:holland'], q: ['Who is the Holland target audience?', 'How did you analyse the competition?'] },

    { id: 'holland-strategy', title: 'Holland Dairy: audience, insight and strategy', kw: ['holland', 'target', 'audience', 'insight', 'mother', 'mom', 'strategy', 'positioning', 'communication', 'phrase', 'standout', 'stand', 'out', 'norma', 'normal', 'pillar', 'pillars', 'functional', 'emotional'],
      text: 'Holland Dairy target audience: an everyday Ethiopian consumer who values quality, nutrition and trust in what they bring home, from parents choosing nutritious options for their children to young consumers looking for enjoyable everyday treats.\nInsight: moms say "ይቺን ያዝበት" (take this one more); it is a mother’s love language, the gentle insistence on one more spoonful because love is never measured in portions. This became the tagline.\nHow to stand out: Holland as the go-to drink that is comforting, nourishing and familiar: "Holland is that feeling packaged."\nCommunication strategy: position Holland as a caring, nurturing personality. Functionally it looks out for consumers; emotionally it keeps the warmth without the "mom brand" label: Holland for everyone who wants a little care in every spoonful.\nCampaign pillars: functional (why people drink Holland, its nourishing qualities, real-life use cases) and emotional (the nurturing warmth of a mom’s care, a small act of care in everyday moments).',
      a: ['project:holland'], q: ['What ads did you propose for Holland?'] },

    { id: 'holland-comp', title: 'Holland Dairy: competitor analysis', kw: ['holland', 'competitor', 'competitors', 'competition', 'analysis', 'yorgo', 'shola', 'mama', 'lame', 'sebeta', 'pros', 'cons', 'observation', 'opportunity'],
      text: 'Competitor analysis for Holland Dairy looked at Yorgo Yoghurt (Lame Dairy), Shola Yoghurt (Sebeta Agro) and Mama.\n- Yorgo: fairly active on social with varied, nutritionist and recipe-led content that focuses on probiotics, but engagement is low and the content is easily forgettable. Observation: Yorgo treats yoghurt like a wellness assignment; Holland shouldn’t lecture people, it should own the craving, such as peeling back the foil lid and licking the thick yoghurt off the underside.\n- Shola: strong visual consistency and recall, but a weak digital presence.\n- Mama: a household name that used to be the word for pasteurised milk, but a fading one with an analog-era online presence. Holland can earn that household trust while speaking the language of how Ethiopians live today.',
      a: ['project:holland'], q: ['Who is the Holland target audience?'] },

    { id: 'holland-exec', title: 'Holland Dairy: campaign executions', kw: ['holland', 'ads', 'ad', 'print', 'digital', 'influencer', 'takeover', 'story', 'stories', 'radio', 'real-time', 'realtime', 'content', 'series', 'pillars', 'trucks', 'shop', 'price', 'fridge', 'door', 'parliament', 'emotional', 'functional'],
      text: 'Proposed executions for Holland Dairy:\n- Functional campaign: print ads plus adaptations on revamped delivery trucks, in shops and in price communication.\n- Three digital ads built on "Hollandን ያዝበት!": a man staring blankly into the fridge, a man pulling a "PUSH" door, and a man nodding off in a parliamentary session who perks up with a cup of Holland.\n- Emotional campaign: lines such as "ከልብ ለልብ ወግ ሆላንድ ያዝበት!" and "ልክ እንደ እናት ፍቅር ሆላንድ ያዝበት!".\n- Digital content: formats that start with a strong hook, content series and indirect, creative storytelling. Pillars: entertainment, storytelling, challenges, episodic, hook with humour, reliability and social ritual.\n- Real-time content around everyday habits (forgetting lunch) and seasons (wedding season), with 15-second radio spots at lunchtime.\n- Influencer story takeover: a wave of creators booked at a fraction of standard rates to post yoghurt-first Instagram Story mock-ups across a 24-hour holiday cycle.',
      a: ['project:holland'], q: ['How did you analyse the competition?'] },

    { id: 'awards', title: 'Awards and recognition', kw: ['award', 'awards', 'recognition', 'recognised', 'recognized', 'trophy', 'prize', 'winning', 'appreciation', 'thank', 'plaque'],
      text: 'Recognition shown on the Red profile: a plaque from Harar Beer thanking the team for "creative brilliance in shaping Harar Beer into an award-winning brand", a Heineken Ethiopia plaque thanking Red for being "an invaluable partner" and looking forward to winning together in 2024 and beyond, and thank-you messages from clients, including a TikTok team cake. The Desperados launch video was also selected for use across multiple African markets by the global team.',
      a: ['page:about'], q: ['Tell me about the Desperados launch'] },

    { id: 'contact', title: 'How to contact Red', kw: ['contact', 'reach', 'email', 'mail', 'phone', 'call', 'number', 'telephone', 'whatsapp', 'talk', 'meeting', 'meet', 'speak', 'hire', 'start', 'project', 'brief', 'quote', 'proposal', 'enquiry', 'inquiry', 'get', 'touch', 'connect'],
      text: 'You can reach Red Communications at:\n- Email: info@red.et\n- Phone: +251 910 410 463 or +251 911 633 729\n- Instagram: @redcomethiopia, TikTok: @redcomethio, and LinkedIn: Red Communications\nThe Contact page has a form that opens your email app with your message ready to send. A good first message says what you are planning and who the audience is.',
      a: ['mail', 'call', 'page:contact'], q: ['How much does a project cost?', 'What services do you offer?'] },

    { id: 'pricing', title: 'Pricing, timelines and process', kw: ['price', 'prices', 'pricing', 'cost', 'costs', 'budget', 'fee', 'fees', 'rate', 'rates', 'charge', 'quote', 'how', 'much', 'long', 'timeline', 'time', 'deadline', 'process', 'steps', 'brief', 'proposal'],
      text: 'Red does not publish prices or fixed timelines, because every brief is different. I don’t have rates to share, and I don’t want to guess. The fastest route is to email info@red.et or call +251 910 410 463 with a short description of what you are planning. The team usually starts with a conversation.',
      a: ['mail', 'call', 'page:contact'], q: ['What services do you offer?'] },

    { id: 'location', title: 'Location and hours', kw: ['where', 'location', 'located', 'address', 'office', 'addis', 'ababa', 'visit', 'hours', 'open', 'map', 'city', 'country', 'based'],
      text: 'Red Communications is an advertising agency in Ethiopia. A street address and opening hours aren’t listed in the information I have, so please email info@red.et or call +251 910 410 463 and the team will tell you where to meet.',
      a: ['mail', 'call'], q: ['How do I contact you?'] },

    { id: 'site', title: 'Website guide', kw: ['website', 'site', 'page', 'pages', 'navigate', 'menu', 'find', 'where', 'tour', 'guide', 'show', 'open', 'go'],
      text: 'The website has five pages: Home (short overview), About us (story, numbers, team photos, founders, pillars, success and the full client list), What we do (the five services in detail), Our work (all projects with filters; every project opens its own detail page) and Contact (email, phone, social links and a message form). I can open any of them for you.',
      a: ['page:about', 'page:services', 'page:work', 'page:contact'], q: ['Show me your work', 'What services do you offer?'] }
  ]
};
