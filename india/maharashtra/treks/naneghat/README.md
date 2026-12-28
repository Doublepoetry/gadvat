---
id: '295'
name: 'Naneghat'
nameMarathi: 'नाणेघाट'
nameHindi: 'नाणेघाट'
# The top of the pass, where OSM's path up from the Konkan ends on the plateau road. OSM's own
# "Naneghat" point is 90 m to the north-east, Wikidata's 50 m to the east
coordinates: [19.29207, 73.6755]
locationAccuracy: 'close'
type: 'Trek'
district: 'Pune'
region: 'Western Maharashtra'
notable: false
# OSM maps Umbarwadi nearest the road head; every source starts the walk from Vaishakhare
startNames: [['Umbarwadi', 'Vaishakhare', 'वैशाखरे']]
# The plateau road reaches the top, and the other mapped way up starts on it: no source describes either
skipRoutesFrom: ['Kaathewadi']
place:
  goesTo: 'pass'
  access:
    - kind: rule
      text: 'In heavy rain in July 2026 the sub-divisional officer barred entering fast water, standing under the falls and filming at dangerous spots at the Naneghat reverse waterfall.'
      textMr: 'जुलै 2026 मधील मुसळधार पावसात उपविभागीय अधिकाऱ्यांनी नाणेघाटच्या उलट्या धबधब्याजवळ वेगवान पाण्यात उतरणे, धबधब्याखाली उभे राहणे आणि धोकादायक ठिकाणी चित्रीकरण करणे यांवर बंदी घातली.'
      textHi: 'जुलाई 2026 की भारी बारिश में उप-मंडल अधिकारी ने नाणेघाट के उल्टे झरने के पास तेज़ पानी में उतरने, झरने के नीचे खड़े होने और ख़तरनाक जगहों पर फ़िल्म बनाने पर रोक लगाई.'
      short: 'Heavy rain, July 2026: no going into fast water or under the falls'
      shortMr: 'मुसळधार पाऊस, जुलै 2026: वेगवान पाण्यात किंवा धबधब्याखाली जाण्यास बंदी'
      shortHi: 'भारी बारिश, जुलाई 2026: तेज़ पानी में या झरने के नीचे जाने पर रोक'
      source: 'https://www.punekarnews.in/heavy-rain-restrictions-imposed-at-tourist-spots-in-junnar-ambegaon-to-ensure-visitor-safety/'
      checked: '2026-11-29'
  # One operator gives "the peak monsoon season (July to September)", another "June to February", so
  # no months are shown
  sources: {}
routes:
  - ways: ['way/860286929', 'way/1351165363']
    end: 'Naneghat'
    endMr: 'नाणेघाट'
    endHi: 'नाणेघाट'
# "The ascent to the Naneghat summit typically takes 2.5 to 3 hours", and "2-3 hours one way", both
# from Vaishakhare
routeTimes:
  - from: 'Vaishakhare'
    hours: [2, 3]
    covers: 'one way'
    sources:
      - {
          url: 'https://www.mischieftreks.com/tours/naneghat-waterfall-trek',
          checked: '2026-11-29'
        }
      - { url: 'https://mumbaitreks.com/naneghat-trek-mumbai/', checked: '2026-11-29' }
wikipediaLink: 'https://en.wikipedia.org/wiki/Naneghat'
wikidata: 'Q3309717'
commonsCategory: 'Naneghat'
images:
  - file: 'Naneghat Junnar Pune (1) 12.jpg'
    alt: 'A paved way running between two walls of rock towards the open sky'
    caption: 'The pass cut through the rock at the top'
    captionMarathi: 'माथ्यावर कातळ कोरून केलेली घाटवाट'
    captionHindi: 'शिखर पर चट्टान काटकर बना घाट मार्ग'
---

## Short description

An ancient trade pass from the Konkan to the Deccan, climbed from Vaishakhare to a rock-cut cave with Satavahana inscriptions at the top

# Marathi

## Short description

कोकणातून देशावर जाणारी प्राचीन व्यापारी घाटवाट; वैशाखरेहून चढून माथ्यावरील सातवाहनकालीन शिलालेख असलेल्या कोरीव गुहेपर्यंत

# Hindi

## Short description

कोंकण से दक्कन जाने वाला प्राचीन व्यापारी घाट मार्ग; वैशाखरे से चढ़ाई करके शिखर पर सातवाहन काल के शिलालेखों वाली चट्टान में कटी गुफ़ा तक
