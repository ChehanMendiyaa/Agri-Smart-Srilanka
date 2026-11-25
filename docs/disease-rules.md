# Weather-Driven Disease Risk Rules (Part A)

> **Validation Notice:** These rules implement deterministic, weather-driven advisory thresholds (`validationStatus = "rule-based, not statistically validated"`). They are strictly separate from **Part B** (AI leaf image screening) and **Part C** (crowdsourced app user report clusters).

| Rule ID | Crop | Disease | Pathogen | Growth Stages | Favourable Weather Thresholds | Verified | Citation |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `rule-rice-blast` | `paddy-bg352` | Rice Blast (Leaf & Neck Blast) | *Magnaporthe grisea* | Tillering, Panicle Initiation, Heading | Temp 20–28°C, RH >= 85% for >= 2 days, 3-day rain >= 20 mm | Yes | [RRDI Rice Blast Advisory](https://doa.gov.lk/rrdi_rice_diseases_blast/) (Pathology Division) |
| `rule-rice-blb` | `paddy-bg352` | Bacterial Leaf Blight (BLB) | *Xanthomonas oryzae* | Seedling, Vegetative, Maturity | Temp 25–34°C, RH >= 80% for >= 2 days, 3-day rain >= 35 mm | Yes | [RRDI BLB Control Guidelines](https://doa.gov.lk/rrdi_rice_diseases_blb/) |
| `rule-rice-sheath-blight` | `paddy-bg352` | Rice Sheath Blight | *Rhizoctonia solani* | Maximum Tillering, Booting | Temp 28–34°C, RH >= 88% for >= 2 days, 3-day rain >= 15 mm | Yes | [RRDI Sheath Blight Bulletin](https://doa.gov.lk/rrdi_rice_diseases_sheathblight/) |
| `rule-tomato-late-blight` | `tomato` | Late Blight | *Phytophthora infestans* | Vegetative, Flowering, Fruiting | Temp 14–23°C, RH >= 85% for >= 2 days, 3-day rain >= 20 mm | Yes | [HORDI Tomato Management](https://doa.gov.lk/hordi-crop-tomato/) |
| `rule-potato-late-blight` | `potato` | Potato Late Blight | *Phytophthora infestans* | Vegetative, Tuber Initiation | Temp 12–22°C, RH >= 85% for >= 2 days, 3-day rain >= 18 mm | Yes | [HORDI Potato Cultivation & Disease](https://doa.gov.lk/hordi-crop-potato/) |
| `rule-tomato-early-blight` | `tomato` | Early Blight | *Alternaria solani* | Flowering, Fruiting | Temp 24–30°C, RH >= 78% for >= 1 day, 3-day rain >= 10 mm | Yes | [HORDI Tomato Early Blight Note](https://doa.gov.lk/hordi-crop-tomato/) |
| `rule-chilli-leaf-curl` | `chilli` | Chilli Leaf Curl Complex | Vector complex (*S. dorsalis* / *P. latus* / Begomovirus) | Seedling, Vegetative, Flowering | Dry spell buildup: Temp 28–36°C, RH <= 72%, 3-day rain < 5 mm | Yes | [FCRDI Chilli IPM Guide](https://doa.gov.lk/fcrdi-crop-chilli/) |
| `rule-rice-bph-unverified` | `paddy-bg352` | Brown Planthopper Weather Threshold | *Nilaparvata lugens* | Tillering, Milk Stage | Numeric weather thresholds currently `null` (pending verification) | **No (`verified=false`)** | Excluded from default UI unless Admin sets `adminOptIn=true` |
