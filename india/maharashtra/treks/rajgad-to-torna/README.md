---
id: '291'
name: 'Rajgad to Torna'
nameMarathi: 'राजगड ते तोरणा'
nameHindi: 'राजगढ़ से तोरणा'
# The start of the trek: the road head at Gunjavane, Rajgad's base village to the east, where OSM's
# "Base to Rajgad" begins. A trek that is the walk itself is pinned at its start
coordinates: [18.25475, 73.70473]
locationAccuracy: 'close'
type: 'Trek'
district: 'Pune'
region: 'Western Maharashtra'
notable: false
place:
  months: [10, 2]
  access:
    - kind: closure
      text: 'Rajgad and Torna forts, which this walk crosses, were closed to visitors until 30 September in the 2025 monsoon by order of the district administration.'
      textMr: '2025 च्या पावसाळ्यात जिल्हा प्रशासनाच्या आदेशाने राजगड आणि तोरणा किल्ले 30 सप्टेंबरपर्यंत पर्यटकांसाठी बंद होते. ही वाट याच दोन किल्ल्यांवरून जाते.'
      textHi: '2025 के मानसून में ज़िला प्रशासन के आदेश से राजगढ़ और तोरणा किले 30 सितंबर तक पर्यटकों के लिए बंद थे. यह रास्ता इन्हीं दो किलों से होकर जाता है.'
      short: 'Both forts, 2025 monsoon, until 30 September'
      shortMr: 'दोन्ही किल्ले, 2025 चा पावसाळा, 30 सप्टेंबरपर्यंत'
      shortHi: 'दोनों किले, 2025 का मानसून, 30 सितंबर तक'
      closed: [6, 9]
      source: 'https://www.punekarnews.in/pune-tourism-banned-at-rajgad-torna-forts-madhe-ghat-and-dam-areas-until-september-30-due-to-heavy-rainfall-risk/'
      checked: '2026-11-13'
  # Indiahikes' Rajgad page says the ridge itinerary is "best attempted post-monsoon or winter", and
  # gives "October to February; Post-Monsoon and Winter" as a heading in its season section for Rajgad
  sources:
    months: { url: 'https://indiahikes.com/documented-trek/rajgad-trek', checked: '2026-11-13' }
routes:
  - name: 'Rajgad to Torna'
    nameMr: 'राजगड ते तोरणा'
    nameHi: 'राजगढ़ से तोरणा'
    shape: 'crossing'
    from: [18.25475, 73.70473]
    # Base village to base village, all on OSM: "Base to Rajgad" from Gunjavane by Chor Darwaza to
    # Padmavati Machi, the path on to the junction below Alu Darwaja, the "Rajgad - Torna trail" along
    # the ridge, and "Velhe to Torna" over Torna by Bini Darwaza down to Velhe. OSM maps no path up
    # from Pali, the start the trek page below names. The 44 m stub to Alu Darwaja itself
    # (way/1530537234) is a dead end the walk passes
    ways:
      [
        'way/772034046',
        'way/772034047',
        'way/868208162',
        'way/772034048',
        'way/1530537235',
        'way/1151102844',
        'way/860650105'
      ]
    end: 'Velhe'
    endMr: 'वेल्हे'
    endHi: 'वेल्हे'
# The one page that times it starts the trek from Pali, not Gunjavane, and disagrees with itself: "6 to
# 8 hours" and "12 to 14 kilometers" in its FAQ, "8-9 hours" and "around 13 km" in its overview. So no
# time is shown
routeTimes:
  - route: 'Rajgad to Torna'
    hours: 'none'
    sources:
      - {
          url: 'https://www.maharashtragadkille.com/rajgad-to-torna-range-trek',
          checked: '2026-11-13'
        }
plan:
  features: []
images:
  - file: 'Way to Rajgad from Torna.jpg'
    alt: 'A grassy green ridge with a fort wall running along its crest, dropping towards hills under cloud'
    caption: 'The ridge towards Rajgad, seen from Torna in the monsoon'
    captionMarathi: 'पावसाळ्यात तोरण्यावरून दिसणारी राजगडाकडे जाणारी डोंगरधार'
    captionHindi: 'बरसात में तोरणा से दिखती राजगढ़ की ओर जाती पहाड़ी धार'
  - file: 'Torna fort view from Rajgad.jpg'
    alt: 'A broad flat-topped hill across a hazy valley, with ruined fort walls in the foreground'
    caption: 'Torna seen from Rajgad'
    captionMarathi: 'राजगडावरून दिसणारा तोरणा'
    captionHindi: 'राजगढ़ से दिखता तोरणा'
  - file: 'Western Ghats Rajgad view from Torna fort.jpg'
    alt: 'A narrow ridge leading away to a distant hill with a rock knob on top, in haze'
    caption: 'Rajgad at the far end of the ridge, seen from Torna'
    captionMarathi: 'तोरण्यावरून डोंगरधारेच्या टोकाला दिसणारा राजगड'
    captionHindi: 'तोरणा से पहाड़ी धार के छोर पर दिखता राजगढ़'
---

## Short description

A trek over two forts: up Rajgad from Gunjavane, out by Alu Darwaja on Sanjivani Machi, along the ridge to Torna, and down by Bini Darwaza to Velhe

# Marathi

## Short description

दोन किल्ल्यांवरून जाणारा ट्रेक: गुंजवणेहून राजगडावर चढून, संजीवनी माचीवरील आळू दरवाजातून बाहेर पडून, डोंगरधारेने तोरण्यापर्यंत, आणि बिनी दरवाजाने वेल्ह्याला उतरून

# Hindi

## Short description

दो किलों से होकर जाने वाला ट्रेक: गुंजवणे से राजगढ़ पर चढ़कर, संजीवनी माची के आलू दरवाज़े से निकलकर, पहाड़ी धार से तोरणा तक, और बिनी दरवाज़े से वेल्हे उतरकर
