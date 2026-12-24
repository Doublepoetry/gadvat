---
id: '298'
name: "Duke's Nose"
nameMarathi: 'नागफणी'
nameHindi: 'नागफणी'
# OSM's Duke's Nose peak, at the end of the paths up from Khandala
coordinates: [18.74078, 73.35979]
locationAccuracy: 'close'
type: 'Trek'
district: 'Pune'
region: 'Western Maharashtra'
notable: false
# Other mapped ways up that no source describes: from Dhangarwada and an unnamed house on the Kurvande
# side, and from where a path passes under the expressway's Missing Link, which is no road to start from
skipRoutesFrom: ['Dhangarwada', 'Isolated Dwelling']
skipRoutesAt: [[18.74481, 73.36244]]
place:
  goesTo: 'pinnacle'
  months: [7, 2]
  # An operator: "between July to February"
  sources:
    months: { url: 'https://adventure-pulse.com/trek/dukes-nose-trek/', checked: '2026-11-29' }
routes:
  # Kurvande, where most walks start, is not on OSM. From the road at Khandala, on OSM's "Hiking path"
  # and "Duke's nose" paths (ways 1234299559, 1234299560, 1234299776, 1234299775, 866534584 and
  # 1233547083). Those ways cross and join each other part-way along, which a route of whole ways
  # cannot follow, so the line is their own nodes from the road to the top, simplified to 5 m
  - name: 'Khandala'
    nameMr: 'खंडाळा'
    nameHi: 'खंडाला'
    tail:
      [
        [18.75117, 73.36749],
        [18.75074, 73.36727],
        [18.75076, 73.36702],
        [18.75067, 73.3669],
        [18.75083, 73.36649],
        [18.75051, 73.36629],
        [18.75037, 73.36575],
        [18.74969, 73.36555],
        [18.7492, 73.36506],
        [18.74907, 73.36464],
        [18.74876, 73.36453],
        [18.74869, 73.36391],
        [18.74862, 73.36379],
        [18.74821, 73.36359],
        [18.74797, 73.36376],
        [18.74727, 73.36379],
        [18.7469, 73.36326],
        [18.74677, 73.36319],
        [18.74662, 73.36329],
        [18.74627, 73.36312],
        [18.74615, 73.36299],
        [18.74594, 73.36304],
        [18.74587, 73.36269],
        [18.74606, 73.3622],
        [18.74626, 73.36208],
        [18.74628, 73.36194],
        [18.74558, 73.36189],
        [18.74508, 73.36218],
        [18.74483, 73.36245],
        [18.7446, 73.36246],
        [18.74437, 73.36235],
        [18.74403, 73.36249],
        [18.74365, 73.36254],
        [18.74348, 73.36232],
        [18.74241, 73.36175],
        [18.74192, 73.36115],
        [18.74104, 73.36119],
        [18.74081, 73.36107],
        [18.74165, 73.36076],
        [18.74225, 73.36028],
        [18.74274, 73.36],
        [18.74277, 73.3599],
        [18.74238, 73.36004],
        [18.74167, 73.36006],
        [18.74124, 73.35999],
        [18.74101, 73.36007],
        [18.74071, 73.36],
        [18.74068, 73.35991],
        [18.74074, 73.35978]
      ]
    end: "Duke's Nose"
    endMr: 'नागफणी'
    endHi: 'नागफणी'
images:
  - file: "Duke's Nose (51428494482).jpg"
    alt: 'Green woods in front of a long ridge that ends in a sharp point against the clouds'
    caption: "Duke's Nose"
    captionMarathi: 'नागफणी'
    captionHindi: 'नागफणी'
  - file: 'Duke Nose point(Lonavala).jpg'
    alt: 'A bare rocky spur dropping into a green valley, seen from above'
    caption: 'The view down from the top'
    captionMarathi: 'माथ्यावरून खाली दिसणारे दृश्य'
    captionHindi: 'शिखर से नीचे दिखता नज़ारा'
# "It takes an average of two hours to get to the top and the same to return" (ixigo), and "Khandala –
# offbeat hiking route (about 2-3 hours one way)" (Adventure Pulse)
routeTimes:
  - route: 'Khandala'
    hours: [2, 3]
    covers: 'one way'
    sources:
      - {
          url: 'https://www.ixigo.com/climbing-the-cobras-hood-dukes-nose-story-1105914',
          checked: '2026-12-24'
        }
      - { url: 'https://adventure-pulse.com/trek/dukes-nose-trek/', checked: '2026-12-24' }
---

## Short description

A pointed rock above the Bhor Ghat, known locally as Nagphani, walked to from Khandala along the ridge

# Marathi

## Short description

बोर घाटाच्या वर उभा असलेला टोकदार कातळ, स्थानिक नाव नागफणी; खंडाळ्याहून डोंगरधारेने जाणारी वाट

# Hindi

## Short description

भोर घाट के ऊपर खड़ी नुकीली चट्टान, स्थानीय नाम नागफणी; खंडाला से पहाड़ी धार के रास्ते जाने वाली राह
