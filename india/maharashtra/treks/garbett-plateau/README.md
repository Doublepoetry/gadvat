---
id: '303'
name: 'Garbett Plateau'
nameMarathi: 'गारबेट पठार'
nameHindi: 'गारबेट पठार'
# OSM's Garbut Point viewpoint (node 2494695362), where the mapped paths up from Diksal end
coordinates: [18.98443, 73.28917]
locationAccuracy: 'close'
type: 'Trek'
district: 'Raigad'
region: 'Konkan'
notable: false
# The point is where the walk ends, not on higher ground in Matheran behind it
summit: [18.98443, 73.28917]
place:
  guide: false
  # One guide gives "July-September", another operator "June to February", so no months are shown.
  # An operator has water at Sagachiwadi and none on the plateau, so no water line
  sources:
    # "the trail is appropriately marked & hence you do not require a local guide"
    guide:
      {
        url: 'https://nomadsofindia.com/trekking-destinations/garbett-plateau-complete-guide/',
        checked: '2026-12-01'
      }
routes:
  # From the road end at Diksal on OSM's paths and tracks (ways 563997644, 775859066, 775859064,
  # 1530041075, 864209194 and 1530041076). The path from Diksal meets track 775859066 part-way along
  # and leaves it part-way along, which a route of whole ways cannot follow, so the line is their own
  # nodes from the road to the point, simplified to 5 m
  - name: 'Diksal'
    nameMr: 'डिकसळ'
    nameHi: 'डिकसल'
    tail:
      [
        [18.96821, 73.32308],
        [18.96844, 73.32311],
        [18.96828, 73.32224],
        [18.96878, 73.32167],
        [18.96958, 73.32096],
        [18.96991, 73.32053],
        [18.97039, 73.31921],
        [18.97042, 73.31872],
        [18.96998, 73.3181],
        [18.96918, 73.31816],
        [18.96892, 73.3181],
        [18.96884, 73.31795],
        [18.96891, 73.31717],
        [18.96885, 73.31694],
        [18.96837, 73.31639],
        [18.96802, 73.31635],
        [18.96772, 73.31621],
        [18.96751, 73.31599],
        [18.96742, 73.31522],
        [18.96696, 73.31469],
        [18.96692, 73.31448],
        [18.96716, 73.31408],
        [18.96759, 73.3137],
        [18.96762, 73.31344],
        [18.96736, 73.31249],
        [18.96714, 73.31226],
        [18.96705, 73.31117],
        [18.96687, 73.31047],
        [18.96643, 73.30942],
        [18.96623, 73.30819],
        [18.96626, 73.30723],
        [18.96619, 73.30694],
        [18.96621, 73.30685],
        [18.96656, 73.30709],
        [18.96667, 73.30697],
        [18.96684, 73.30693],
        [18.96737, 73.30718],
        [18.96751, 73.30696],
        [18.96724, 73.30659],
        [18.96703, 73.30597],
        [18.96695, 73.30543],
        [18.96673, 73.30491],
        [18.96661, 73.3042],
        [18.96725, 73.30283],
        [18.96711, 73.30235],
        [18.96737, 73.30238],
        [18.96803, 73.30209],
        [18.9684, 73.30148],
        [18.9685, 73.30141],
        [18.96971, 73.30192],
        [18.97022, 73.30188],
        [18.97071, 73.30173],
        [18.97093, 73.30138],
        [18.97105, 73.30133],
        [18.97125, 73.3016],
        [18.97133, 73.30081],
        [18.97106, 73.30039],
        [18.97088, 73.30031],
        [18.97027, 73.30068],
        [18.9698, 73.30067],
        [18.96951, 73.3005],
        [18.96927, 73.29997],
        [18.96893, 73.30003],
        [18.9687, 73.29992],
        [18.96883, 73.29963],
        [18.96927, 73.29933],
        [18.9694, 73.29913],
        [18.97023, 73.29774],
        [18.97033, 73.29747],
        [18.97041, 73.29705],
        [18.97032, 73.2958],
        [18.97037, 73.29428],
        [18.97042, 73.29389],
        [18.97058, 73.29353],
        [18.97069, 73.29334],
        [18.97135, 73.29286],
        [18.97219, 73.29277],
        [18.97347, 73.29175],
        [18.97501, 73.29097],
        [18.97615, 73.29058],
        [18.9771, 73.29036],
        [18.97913, 73.28969],
        [18.9812, 73.28922],
        [18.98165, 73.28921],
        [18.98263, 73.28903],
        [18.98322, 73.2893],
        [18.9836, 73.28919],
        [18.98443, 73.28917]
      ]
    end: 'Garbett Point'
    endMr: 'गारबेट पॉइंट'
    endHi: 'गारबेट पॉइंट'
# The operators' times start at Bhivpuri Road station, 1.4 km of road before Diksal, or run on to
# Matheran, so no time is given
images:
  - file: 'Garbett plateau seen from Garbett Point (52790307688).jpg'
    alt: 'A bare grassy ridge running out to rocky hills, with a lake on the dry plain far below'
    caption: 'The Garbett plateau from Garbett Point'
    captionMarathi: 'गारबेट पॉइंटवरून दिसणारे गारबेट पठार'
    captionHindi: 'गारबेट पॉइंट से दिखता गारबेट पठार'
  # The uploader's title; a guide has the trek start "from Dhom lake to Sagachiwadi"
  - file: 'Dhom lake, seen from Garbett trail (52787281402).jpg'
    alt: 'Dry trees framing a lake in the haze far below'
    caption: 'Dhom lake from the trail'
    captionMarathi: 'वाटेवरून दिसणारा धोम तलाव'
    captionHindi: 'रास्ते से दिखती धोम झील'
---

## Short description

A climb from Diksal, near Bhivpuri Road station, onto the Garbett plateau to Garbett Point, at the edge of Matheran

# Marathi

## Short description

भिवपुरी रोड स्थानकाजवळील डिकसळपासून गारबेट पठारावर चढून माथेरानच्या कडेवरील गारबेट पॉइंटपर्यंतची वाट

# Hindi

## Short description

भिवपुरी रोड स्टेशन के पास डिकसल से गारबेट पठार पर चढ़कर माथेरान के किनारे गारबेट पॉइंट तक का रास्ता
