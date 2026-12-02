/* Circular guide walkthrough: data layer.
 * Everything here points into "Circular Report Action 3.1" (45 pages; printed page
 * numbers equal PDF page numbers). Descriptions are short paraphrases, not copies.
 * If the guide is re-issued with different page numbers, only this file needs editing. */
window.GUIDE = {
  name: "Circular Report Action 3.1",

  archetypes: [
    {
      id: "single", name: "Single-use", question: "Used once, or only for a short time",
      blurb: "Made to do its job once, or briefly, before it is thrown away.",
      examples: ["Waste bags", "Cotton buds", "Disposable cutlery", "Razor blades", "Colouring books"],
      table: 9
    },
    {
      id: "multiple", name: "Multiple-use", question: "Used again and again, for more than a year",
      blurb: "Made to be used repeatedly over a long period.",
      examples: ["Headphones", "Drills", "Watches", "Vacuum cleaners", "Bathrobes"],
      table: 10
    },
    {
      id: "dissipating", name: "Dissipating", question: "Used up or released while it does its job",
      blurb: "Consumed, dispersed or otherwise used up in the process of working.",
      examples: ["Soap", "Candles", "Fertiliser", "Deodorant", "Lubricants"],
      table: 11
    }
  ],

  strategies: [
    { id: "renewable", name: "Renewable", ask: "Could a renewable or recyclable material, or ingredient, do the same job?",
      idea: "Switch to materials that regenerate naturally and are sourced responsibly, ideally ones that still fit recycling systems." },
    { id: "design", name: "Design", ask: "Could the same function be delivered with less material?",
      idea: "Use fewer resources for the same or better function: lighter, simpler, more concentrated, better sized." },
    { id: "use", name: "Use", ask: "Could it last longer or be used more than once?",
      idea: "Extend the life through durability, repair, refill, reuse and modular design, and help people care for it." },
    { id: "recycling", name: "Recycling", ask: "Could the material be recovered and fed back into new products?",
      idea: "Make recovery at end of life easy and use recycled content in new products." }
  ],

  /* Page where each archetype x strategy is explained, for product and for packaging.
   * Dissipating products have no separate Use chapter. */
  pages: {
    product: {
      single:      { renewable: 12, design: 14, use: 16, recycling: 18 },
      multiple:    { renewable: 20, design: 22, use: 24, recycling: 27 },
      dissipating: { renewable: 29, design: 31, use: null, recycling: 33 }
    },
    packaging: {
      single:      { renewable: 13, design: 15, use: 17, recycling: 19 },
      multiple:    { renewable: 21, design: 23, use: 25, recycling: 28 },
      dissipating: { renewable: 30, design: 32, use: null, recycling: 33 }
    }
  },

  /* The core principles each strategy page walks through (names only). */
  principles: {
    "single.renewable":      ["Rapidly renewable and natural materials", "Bio-based recyclable plastics", "Low-impact and local cultivation"],
    "single.design":         ["Simplify to reduce material use", "Right-size products and quantities", "Optimise function through design efficiency"],
    "single.use":            ["Design to last", "Design for reuse and reusability", "Minimise the part that flows"],
    "single.recycling":      ["Design for recycling", "Use recycled content where possible", "Support correct sorting with clear labelling"],
    "multiple.renewable":    ["Restorative agriculture", "Bio-based materials", "Ecosystem-supportive materials", "Biodegradability"],
    "multiple.design":       ["Design lean", "Avoid the unnecessary", "Reduce product redundancy", "Commit to long-term usability"],
    "multiple.use":          ["Design for longevity", "Design for maintenance and repair", "Design for adaptability and upgradability", "Service and support models"],
    "multiple.recycling":    ["Design for recyclability", "Use recycled content", "Simplify material separation", "Enable reverse logistics"],
    "dissipating.renewable": ["Bio-based ingredients", "Renewable feedstocks for chemicals", "Natural, non-toxic formulations"],
    "dissipating.design":    ["Concentration and dose control", "Multi-functional products", "Reduce packaging and accessories", "Manufacturing efficiency"],
    "dissipating.recycling": ["Reuse of by-products", "Recycled feedstock", "Biodegradability and environmental assimilation"]
  },

  /* [archetype, strategy, kind, difficulty, page, title]
   * difficulty is as rated in the guide (Easy / Medium / Hard); the guide's
   * "Moderate" is shown as Medium. Packaging ideas carry no rating in the guide. */
  examples: [
    ["single","renewable","product","easy",12,"Biodegradable party decorations"],
    ["single","renewable","product","easy",12,"Unbleached paper sandwich or snack bags"],
    ["single","renewable","product","medium",12,"Bio-based recyclable drink bottle"],
    ["single","renewable","product","medium",12,"Coconut coir or loofah cleaning sponges"],
    ["single","renewable","product","hard",12,"Recyclable bio-based stationery"],
    ["single","renewable","packaging",null,13,"Seaweed-based wrapping for dry goods and disposable items"],
    ["single","renewable","packaging",null,13,"Labels and printed boxes with algae-based inks"],
    ["single","renewable","packaging",null,13,"Inner trays and rigid boxes from agricultural waste fibres"],

    ["single","design","product","easy",14,"Thinner mono-PE waste bags"],
    ["single","design","product","easy",14,"Smaller, lighter decorative perfume lid"],
    ["single","design","product","medium",14,"Right-sized product sets (razor blades, batteries)"],
    ["single","design","packaging",null,15,"Unified packaging formats across products"],
    ["single","design","packaging",null,15,"Stationery packaging: pens, markers, glue sticks"],
    ["single","design","packaging",null,15,"Packaging for sponges and microfibre cloths"],

    ["single","use","product","easy",16,"Reusable cotton pads"],
    ["single","use","product","medium",16,"Refillable spray bottles with concentrate refills"],
    ["single","use","product","medium",16,"Modular product design to minimise waste"],
    ["single","use","product","medium",16,"“Rinse after use” tags on brushes and scourers"],
    ["single","use","product","hard",16,"QR-linked digital care guidance"],
    ["single","use","packaging",null,17,"Spray bottle with refill and care instructions on pack"],
    ["single","use","packaging",null,17,"Paint brush sold with a rinse-and-hang tag"],
    ["single","use","packaging",null,17,"Rigid tray for soap bars or sponges"],
    ["single","use","packaging",null,17,"Colouring pencils in a reusable cardboard tube"],
    ["single","use","packaging",null,17,"Soap bars sold in travel tins"],

    ["single","recycling","product","easy",18,"Hard plastic products with embedded recycling symbols"],
    ["single","recycling","product","easy",18,"Clear labelling on school folders and stationery pouches"],
    ["single","recycling","product","medium",18,"Seasonal home décor from recycled plastic or cardboard"],
    ["single","recycling","product","medium",18,"Mono-material plastic party hats and masks"],
    ["single","recycling","packaging",null,19,"Scouring pads in recycled cardboard sleeves"],
    ["single","recycling","packaging",null,19,"Removable sleeve for clean recycling"],
    ["single","recycling","packaging",null,19,"Mono-material blister packs for school supplies"],
    ["single","recycling","packaging",null,19,"Snap-on lids for stackable food containers"],

    ["multiple","renewable","product","easy",20,"Certified (rapidly) renewable material"],
    ["multiple","renewable","product","medium",20,"Biodegradable gardening tools and accessories"],
    ["multiple","renewable","product","medium",21,"Alternative materials (see the bio-plastics example)"],
    ["multiple","renewable","product","hard",21,"Lab-grown renewable materials"],
    ["multiple","renewable","packaging",null,21,"Protective moulded alternatives for consumer electronics"],
    ["multiple","renewable","packaging",null,21,"Compostable and non-coated rigid packaging"],
    ["multiple","renewable","packaging",null,21,"Soil-compatible, low-impact packaging"],

    ["multiple","design","product","easy",22,"Modular cool boxes with interchangeable lids"],
    ["multiple","design","product","medium",22,"Cable-free electronics with optional accessories"],
    ["multiple","design","product","medium",22,"Built-in energy-saving behaviour in small appliances"],
    ["multiple","design","packaging",null,23,"Paper wraps and vacuum-sealed packaging for textiles and clothing"],
    ["multiple","design","packaging",null,23,"Moulded pulp trays and less ink for electronics"],

    ["multiple","use","product","easy",24,"Durable everyday goods"],
    ["multiple","use","product","easy",24,"Easy-to-maintain designs"],
    ["multiple","use","product","medium",24,"Modular and repairable designs"],
    ["multiple","use","product",null,26,"Category tips: clothing and linen, household, décor, toys"],
    ["multiple","use","packaging",null,25,"Repair instructions for footwear"],
    ["multiple","use","packaging",null,25,"Reusable camping gear packaging"],
    ["multiple","use","packaging",null,25,"Tool kits in functional packaging"],

    ["multiple","recycling","product","easy",27,"Mono-material plastic storage bins"],
    ["multiple","recycling","product","medium",27,"Recycled content in non-visible parts"],
    ["multiple","recycling","product","medium",27,"Clear material marking for recyclability"],
    ["multiple","recycling","product","hard",28,"Electronics with digitally supported disassembly and recycling"],
    ["multiple","recycling","packaging",null,28,"Smart, recyclable packaging for fragile and electronic products"],
    ["multiple","recycling","packaging",null,28,"Communicating end-of-life on packaging"],

    ["dissipating","renewable","product","easy",29,"Plant-based cleaning formulas"],
    ["dissipating","renewable","product","medium",29,"Biodegradable industrial lubricants"],
    ["dissipating","renewable","product","medium",30,"Bio-based textile dyes and finishes"],
    ["dissipating","renewable","product","medium",30,"Recycled material in consumables"],
    ["dissipating","renewable","packaging",null,30,"Paper and bio-based alternatives for personal care"],
    ["dissipating","renewable","packaging",null,30,"Regenerative and recycled packaging for chemicals"],

    ["dissipating","design","product","easy",31,"Concentrated liquid products"],
    ["dissipating","design","product","medium",31,"Dose-controlled formats: pods, tablets, strips"],
    ["dissipating","design","product","medium",31,"Multi-use or longer-lasting consumables"],
    ["dissipating","design","packaging",null,32,"Other formats for laundry and cleaning"],
    ["dissipating","design","packaging",null,32,"Solid formats and flexible pouches for personal care"],
    ["dissipating","design","packaging",null,32,"Less packaging in home fragrance and air care"],
    ["dissipating","design","packaging",null,32,"Lower volume and material use in food packaging"],
    ["dissipating","design","packaging",null,32,"Concentrates and material-efficient DIY packaging"],

    ["dissipating","recycling","product","medium",33,"Take-back of hazardous consumables"],
    ["dissipating","recycling","product","hard",33,"Circular supply chains for chemical ingredients"],
    ["dissipating","recycling","packaging",null,33,"Folding instruction cards inside refillable products"],
    ["dissipating","recycling","packaging",null,33,"Super-concentrated products enable low-impact packaging"],
    ["dissipating","recycling","packaging",null,34,"Single-material packaging for easy recycling"],
    ["dissipating","recycling","packaging",null,34,"Refill sachets alongside regular bottles"],
    ["dissipating","recycling","packaging",null,34,"Smarter design for cosmetics"],
    ["dissipating","recycling","packaging",null,34,"Smarter cleaning formats"],
    ["dissipating","recycling","packaging",null,34,"Smarter electronics disposal"],
    ["dissipating","recycling","packaging",null,34,"Recyclable films and wrapper collection for food packaging"]
  ],

  /* The guide's own structure, for the "Guide map" view. */
  map: [
    { group: "Start here", items: [
      ["Executive summary", 3, "The four strategies and three product types in one page."],
      ["Introduction and document set-up", 4, "Why circularity, and how the guide is organised."],
      ["Action’s four circularity strategies", 5, "Renewable, Design, Use, Recycling, with examples."],
      ["The three product archetypes", 6, "Single-use, multiple-use and dissipating."],
      ["Using the framework, step by step", 7, "Pick the archetype, rate the strategies, open the right page."],
      ["Worked example: supplier engagement", 8, "A blender and an air fryer, from interviews to a redesign."]
    ]},
    { group: "Framework tables", items: [
      ["Strategies for single-use products", 9, "One table; click through to the strategy pages."],
      ["Strategies for multiple-use products", 10, ""],
      ["Strategies for products that dissipate", 11, ""]
    ]},
    { group: "Single-use products", items: [
      ["Renewable", 12, "Packaging ideas on page 13."],
      ["Design", 14, "Packaging ideas on page 15."],
      ["Use", 16, "Packaging ideas on page 17."],
      ["Recycling", 18, "Packaging ideas on page 19."]
    ]},
    { group: "Multiple-use products", items: [
      ["Renewable", 20, "Packaging ideas on page 21."],
      ["Design", 22, "Packaging ideas on page 23."],
      ["Use", 24, "Packaging on 25, category tips on 26."],
      ["Recycling", 27, "Packaging ideas on page 28."]
    ]},
    { group: "Dissipating products", items: [
      ["Renewable", 29, "Packaging ideas on page 30."],
      ["Design", 31, "Packaging ideas on page 32."],
      ["Recycling", 33, "Packaging ideas on pages 33 and 34."]
    ]},
    { group: "Reference", items: [
      ["Glossary of terms", 35, "Definitions, plus how to choose between bio-based, biodegradable and compostable on page 36."],
      ["Extended durability guidance (appendix)", 38, "Repair, disassembly, spare parts, documentation, snap fits, refurbish and reuse, pages 38 to 45."]
    ]}
  ],

  /* The standard question set. Each question speaks to one strategy; "Yes" scores 2, "Partly" 1,
   * "No" and "Not sure" 0. It mirrors the guide's own test (page 7): how applicable and how achievable
   * is each strategy for this product? {thing} becomes "the product", "the packaging" or both. */
  questions: [
    { group: "Materials", strategy: "renewable",
      text: { default: "Is the main material of {thing} plastic, foam, a synthetic fibre or a fossil-based ingredient?",
              dissipating: "Do the main ingredients or materials of {thing} come from fossil or synthetic sources?" },
      hint: "Answer Yes if a renewable or bio-based alternative could replace it. No for materials that are already renewable, such as paper or certified wood.",
      why: "its main material has a renewable alternative" },
    { group: "Materials", strategy: "renewable",
      text: { default: "Could you source a renewable, certified or bio-based alternative at a workable price and quality?" },
      hint: "For example certified wood, bamboo, recyclable bio-based plastic or plant-based ingredients.",
      why: "a renewable alternative is within reach" },

    { group: "Using less", strategy: "design",
      text: { default: "Is there material you could take out of {thing}: extra parts, decoration, thick walls or empty space?",
              dissipating: "Could {thing} use less material: more concentrated, less packaging, fewer accessories?" },
      hint: "Think about what the function does not actually need.",
      why: "there is material that could be taken out" },
    { group: "Using less", strategy: "design",
      text: { default: "Could you change the size, quantity or pack format without hurting how it works?",
              dissipating: "Could you change the concentration, dose or pack format without hurting how it works?" },
      hint: "For example smaller sets, one shared pack format, or a concentrated version.",
      why: "size, quantity or dose can change" },

    { group: "Keeping it in use", groupAlt: { dissipating: "Dose and refills" }, strategy: "use",
      text: { single: "Could people use {thing} more than once, or refill it?",
              multiple: "Do people have to replace the whole product when one part wears out or breaks?",
              dissipating: "Do people often use more than they need, or would refills or easier dosing help?" },
      hint: { single: "A yes points to reuse, refills or a reusable pack.",
              multiple: "A yes points to repair, replaceable parts or a modular design.",
              dissipating: "A yes points to dose control and refill formats." },
      why: { single: "it could be reused or refilled",
             multiple: "one worn part means replacing everything",
             dissipating: "dosing or refills could help" } },
    { group: "Keeping it in use", groupAlt: { dissipating: "Dose and refills" }, strategy: "use",
      text: { single: "Could you add refills, care instructions or a reusable pack?",
              multiple: "Could you offer spare parts, repair instructions or a service option?",
              dissipating: "Could you offer refills, dosing guidance or clear care instructions?" },
      hint: "These are the things that keep a product in use for longer.",
      why: { default: "you could support longer use with parts, refills or instructions" } },

    { group: "End of life", strategy: "recycling",
      text: { default: "Does {thing} combine materials, or have parts that are glued, fused or hard to separate?" },
      hint: "Mixed materials are the most common reason a product cannot be recycled.",
      why: "mixed or hard-to-separate materials" },
    { group: "End of life", strategy: "recycling",
      text: { default: "Could you add recycled content, mark the materials, or give clear disposal instructions?" },
      hint: "Recycled content, material marking and sorting instructions all help recovery.",
      why: "recycled content or clear labelling is possible" }
  ],

  /* The last question sets how ambitious the suggested examples may be (guide difficulty Easy / Medium / Hard). */
  scope: {
    text: "How much change is realistic in the near term?",
    options: [
      ["quick", "Print, labels or packaging only", "No new tooling and no change to materials or formulation. Shows Easy examples."],
      ["balanced", "A material or formulation change, or small tooling changes", "Shows Easy and Medium examples."],
      ["bold", "A redesign or new tooling", "Shows everything, including Hard examples."]
    ]
  },

  glossary: [
    ["Circular economy", 35], ["Product archetype", 35], ["Renewable", 35], ["Optimise", 35],
    ["Repairability", 35], ["Reusability", 35], ["Design for disassembly", 35], ["Modularity", 35],
    ["Recycled content", 35], ["Virgin materials", 35], ["Regenerative agriculture", 35],
    ["Extend", 35], ["Recover", 35], ["Mono-material", 35], ["Recycled material", 35],
    ["Bio-based", 36], ["Biodegradable", 36], ["Compostable", 36], ["Recyclable", 36]
  ],

  appendix: [
    ["Why products are retired, and which strategy fits", 38],
    ["Repairability and replaceable parts", 38],
    ["Ease of disassembly and fasteners", 39],
    ["Price and availability of replacement parts", 41],
    ["Documentation for repair", 41],
    ["Safety and liability, plus tips for fewer disassembly steps", 42],
    ["Snap-fit design tips, and refurbishing", 43],
    ["Reuse", 44],
    ["Category tips: clothing, household, décor, toys", 45]
  ]
};
