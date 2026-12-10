export interface GuideSection {title:string; paragraphs:string[]; table?:{headers:string[];rows:string[][]};}
export interface Guide {slug:string;title:string;description:string;category:string;intro:string;sections:GuideSection[];checklist:string[];related:string[];action:string;href:string;source?:{label:string;url:string};}
export const guideUpdated='2026-12-10';
export const guides:Guide[]=[
  {
    "slug": "things-to-check-before-renting-a-car-in-sri-lanka",
    "title": "Things to Check Before Renting a Car in Sri Lanka",
    "description": "Plan the route, driver arrangement, vehicle suitability and written rental terms before contacting an owner.",
    "category": "Renting",
    "intro": "A rental listing is a starting point for a conversation. Before agreeing to a car, work out what the trip requires and ask the owner to confirm the details that matter to you. Rentify connects you to owners; a contact click does not reserve a vehicle.",
    "sections": [
      {
        "title": "Start with the trip, not the first available car",
        "paragraphs": [
          "Write down the pickup and return locations, dates, passenger count and luggage. Consider parking access, road access at your destination and whether your plans involve a late return. A compact car can be convenient in town but unsuitable for a group carrying several large bags.",
          "Tell the owner about the intended journey. Confirm any geographic or use restrictions rather than assuming that a listing accepts every route. Allow time for stops and ask what happens if your itinerary changes."
        ]
      },
      {
        "title": "Confirm who will drive",
        "paragraphs": [
          "Compare self-drive and with-driver listings. For self-drive, check that the owner accepts your driving eligibility and that the insurance arrangement covers the intended drivers and use. For a driver service, clarify working hours, waiting time, overnight arrangements and any charges outside the quoted period.",
          "Do not assume a driving licence, international document or insurance policy is accepted merely because you can view a listing. Obtain confirmation from the owner and the relevant official or insurer where needed."
        ]
      },
      {
        "title": "Ask for a complete price",
        "paragraphs": [
          "Ask whether the displayed rate applies to your dates and rental duration. Confirm the included kilometres, excess kilometre rate, fuel policy, driver charges, pickup fees, deposit and conditions for returning it. Compare complete quotes for the same trip rather than daily prices alone.",
          "Request the agreed terms in a form you can keep. Include the cancellation arrangements and the process for an extension or late return. Rentify does not collect this payment or decide a refund between the parties."
        ]
      },
      {
        "title": "Check the actual vehicle before handover",
        "paragraphs": [
          "Confirm that the vehicle you inspect is the vehicle being offered. Review the condition together, photograph existing damage and record the odometer and fuel level. Ask about warning lights or faults and arrange professional advice if you are unsure about roadworthiness. Do not begin a journey in a vehicle you believe is unsafe."
        ]
      }
    ],
    "checklist": [
      "Dates, locations and passengers match the quote.",
      "Accepted drivers and insurance use are confirmed.",
      "Rates, kilometres, deposit and return terms are recorded.",
      "Vehicle condition and emergency contact process are checked."
    ],
    "related": [
      "first-time-car-rental-checklist",
      "questions-to-ask-a-vehicle-owner"
    ],
    "action": "Browse rental listings",
    "href": "/explore"
  },
  {
    "slug": "first-time-car-rental-checklist",
    "title": "Car Rental Checklist for First-Time Renters",
    "description": "A practical sequence from the first inquiry to handover and return, with records to keep at each stage.",
    "category": "Renting",
    "intro": "Your first rental is easier to manage when you separate the inquiry, handover and return. Use this checklist to organise the conversation and your records. It helps you ask questions; it does not replace the owner’s terms or an assessment of the vehicle.",
    "sections": [
      {
        "title": "Before making an inquiry",
        "paragraphs": [
          "Decide your dates, pickup point, passenger and luggage needs, and whether you need a driver. Compare suitable listings and make a shortlist. Note what each listing actually includes and what you still need to ask.",
          "Keep the listing URL and description you relied on. Check that the owner’s contact information relates to that listing. If a conversation introduces a different vehicle or materially different terms, reassess the offer instead of treating it as the same arrangement."
        ]
      },
      {
        "title": "Before agreeing to proceed",
        "paragraphs": [
          "Ask for the full quote, deposit conditions, cancellation rules and any driver or kilometre charges. Confirm which drivers are allowed and what documents the owner needs to inspect. Supply only what is necessary through an appropriate channel; do not publish personal documents in a listing or report.",
          "Record the agreed pickup time and the person you will meet. Ask what to do if either party is delayed, if the vehicle becomes unavailable or if you need to extend the hire. Do not describe an unanswered inquiry as a confirmed booking."
        ]
      },
      {
        "title": "At pickup",
        "paragraphs": [
          "Read the arrangement before accepting the keys. Walk around the vehicle with the owner and record existing marks, fuel level and odometer reading. Locate the controls you need, ask about unfamiliar warnings and check that the agreed equipment is present.",
          "Save the owner’s contact number and their instructions for a breakdown or accident. Keep copies of the agreed terms and any payment acknowledgement. If a significant issue is unresolved, address it before leaving rather than relying on an oral promise to sort it out later."
        ]
      },
      {
        "title": "During the rental and at return",
        "paragraphs": [
          "Follow the agreed driver and use restrictions. Discuss extensions before the return deadline and report faults or incidents promptly using the agreed process. Avoid making an unauthorised repair or change to the vehicle.",
          "Return at the agreed time and location. Record the final fuel level, odometer and condition together, confirm key handover and ask for written confirmation of outstanding charges or deposit status. Retain the records until any questions are resolved."
        ]
      }
    ],
    "checklist": [
      "Save the listing and written quote.",
      "Confirm eligibility, terms and collection details.",
      "Document pickup condition and contacts.",
      "Document return, final charges and deposit status."
    ],
    "related": [
      "vehicle-handover-checks",
      "questions-to-ask-a-vehicle-owner"
    ],
    "action": "Find a rental vehicle",
    "href": "/explore"
  },
  {
    "slug": "vehicle-handover-checks",
    "title": "What to Check Before Renting a Vehicle",
    "description": "A focused handover checklist for the vehicle, condition records, controls and agreed equipment.",
    "category": "Renting",
    "intro": "A photo in a listing cannot show every aspect of a vehicle’s condition. Leave time for a handover in a place where you can inspect it safely with the owner. The checks below help identify questions; they are not a substitute for a qualified inspection.",
    "sections": [
      {
        "title": "Match the vehicle to the arrangement",
        "paragraphs": [
          "Compare the make, model and registration with the vehicle you agreed to rent and the documents the owner presents. Confirm the seating and equipment you need are actually available. Ask about any substitution or missing item before accepting it.",
          "If you need a child restraint, luggage carrier or other special equipment, ask how it will be provided and whether it is suitable. Do not assume that an accessory shown in a photo is included in the rental."
        ]
      },
      {
        "title": "Record the exterior and interior condition",
        "paragraphs": [
          "Walk around the parked vehicle together. Look at visible body damage, glass, mirrors, wheels and the general condition of tyres. Inside, record existing damage or missing items and check that seats and seat belts can be used as intended.",
          "Take clear photos with the owner’s knowledge and keep them with the handover record. Note the fuel level and odometer reading. A shared written record is more useful than a set of photos that neither party has connected to the arrangement."
        ]
      },
      {
        "title": "Understand controls and warning signs",
        "paragraphs": [
          "Ask the owner to explain the lights, wipers, air conditioning, fuel requirements and any unfamiliar controls. Ask about warning lights or unusual behaviour rather than dismissing them as normal for that model.",
          "Any test drive should be authorised, insured and conducted safely by an eligible driver. Do not attempt to diagnose or repair an unfamiliar fault yourself. If you doubt the vehicle is safe, pause the rental and seek qualified advice or a suitable alternative."
        ]
      },
      {
        "title": "Agree the help and return process",
        "paragraphs": [
          "Locate the supplied emergency or roadside equipment and ask how to use the owner’s assistance process. Confirm whom to call for a breakdown or incident and whether the insurer has particular reporting requirements.",
          "Before departure, agree how fuel, mileage, cleaning and condition will be assessed at return. Keep the signed or otherwise agreed record. Contact-button analytics on Rentify do not establish what was supplied, agreed or handed over."
        ]
      }
    ],
    "checklist": [
      "Vehicle and documents match the agreed offer.",
      "Existing condition, fuel and odometer are recorded.",
      "Controls, equipment and assistance process are understood.",
      "No unresolved safety concern remains."
    ],
    "related": [
      "first-time-car-rental-checklist",
      "things-to-check-before-renting-a-car-in-sri-lanka"
    ],
    "action": "Compare rental vehicles",
    "href": "/explore"
  },
  {
    "slug": "car-vs-van-rental-family-trip",
    "title": "Car vs Van Rental for a Family Trip",
    "description": "Compare usable space, access, driver arrangements and total cost when choosing a family rental.",
    "category": "Planning",
    "intro": "Choose a family rental around the people and luggage travelling together. A larger vehicle is not automatically the better choice, and a lower daily rate is not necessarily a lower trip cost. Ask about the exact vehicle and seating arrangement rather than relying on its category.",
    "sections": [
      {
        "title": "Count people and bags separately",
        "paragraphs": [
          "List all passengers and the luggage that will travel with them. Ask for photos or measurements of the luggage space with the seats in the configuration you will use. A vehicle may have enough seats but insufficient space for bags once every seat is occupied.",
          "Consider access needs, child restraints and the comfort of passengers on a long journey. Confirm usable seat belts and any required child equipment directly. Never plan to carry more people than the vehicle can lawfully and safely accommodate."
        ]
      },
      {
        "title": "Compare the trade-offs",
        "paragraphs": [
          "Use the same itinerary when comparing the owner’s quotes. These are questions to investigate, not guarantees about every car or van."
        ],
        "table": {
          "headers": [
            "Factor",
            "Car: questions to ask",
            "Van: questions to ask"
          ],
          "rows": [
            [
              "Space",
              "Will all bags fit with passengers seated?",
              "Which seating layout and luggage area are supplied?"
            ],
            [
              "Access",
              "Can everyone enter and exit comfortably?",
              "Are steps, doors and seating practical for your group?"
            ],
            [
              "Route and parking",
              "Does it suit the route and parking spaces?",
              "Are height, width or parking restrictions relevant?"
            ],
            [
              "Driver arrangement",
              "Is self-drive or a driver available?",
              "Who is eligible to drive this exact vehicle?"
            ]
          ]
        }
      },
      {
        "title": "Compare complete costs and driver needs",
        "paragraphs": [
          "Include the rental duration, included kilometres, fuel expectations, extra mileage, driver charges and pickup arrangements. Ask the owner for a quote for the actual trip; avoid treating a general category estimate as a confirmed price.",
          "A larger group may benefit from travelling together, but only if the vehicle and driver arrangement suit the journey. Confirm working hours, waiting time and overnight arrangements if a driver is included. Check the driver eligibility and insurance position before choosing self-drive."
        ]
      },
      {
        "title": "Verify the vehicle before departure",
        "paragraphs": [
          "Check that the delivered vehicle matches the layout and equipment discussed. Load bags without blocking access or creating unsafe conditions. If the agreed capacity or equipment is unavailable, resolve the change with the owner before setting off.",
          "Keep the quote and arrangement details, including what happens if the vehicle is replaced. Rentify’s listings help you compare options; the owner confirms the actual vehicle, availability and terms."
        ]
      }
    ],
    "checklist": [
      "Count passengers and luggage.",
      "Confirm exact layout and access needs.",
      "Compare a full-trip quote and driver terms.",
      "Verify the supplied vehicle at handover."
    ],
    "related": [
      "choosing-a-long-distance-rental",
      "questions-to-ask-a-vehicle-owner"
    ],
    "action": "Browse family rental options",
    "href": "/explore"
  },
  {
    "slug": "choosing-a-long-distance-rental",
    "title": "How to Choose a Rental Vehicle for a Long-Distance Trip",
    "description": "Assess route suitability, driver comfort, mileage terms and assistance before a longer journey.",
    "category": "Planning",
    "intro": "For a longer trip, vehicle suitability and support arrangements matter as much as the displayed daily rate. Give the owner a realistic outline of the route and duration. Leave room for stops and changes instead of building the plan around an optimistic travel time.",
    "sections": [
      {
        "title": "Describe the route and the load",
        "paragraphs": [
          "Explain the planned destinations, passenger and luggage numbers and any access constraints. Ask whether the owner permits the intended route and whether the vehicle suits it. Confirm pickup and return locations, including any one-way arrangement.",
          "Think about passenger comfort, luggage security and the driver’s familiarity with the vehicle. If the journey or driving conditions exceed your experience, consider an appropriate driver arrangement rather than assuming any self-drive listing will be suitable."
        ]
      },
      {
        "title": "Understand mileage and fuel terms",
        "paragraphs": [
          "Ask how included kilometres are calculated: per day or for the whole rental, and whether unused kilometres can be carried between days. Confirm the extra-kilometre rate and how the final distance will be recorded.",
          "Request a complete quote that separates rental, driver, pickup and other known charges. Discuss fuel type and the return-fuel requirement. Keep your own route estimate as a planning aid, but use the owner’s agreed terms to understand how charges will be assessed."
        ]
      },
      {
        "title": "Plan for interruptions",
        "paragraphs": [
          "Ask what assistance is available if the vehicle develops a fault far from the pickup location. Confirm who to contact, whether a replacement is possible and what authorisation is needed before spending money on repairs.",
          "Discuss extensions and delays before departure. Save the agreed contact process where you can access it during the trip. Do not assume that Rentify provides roadside assistance or that the owner can immediately supply a replacement everywhere on the route."
        ]
      },
      {
        "title": "Make the final condition and comfort check",
        "paragraphs": [
          "At handover, document condition, fuel and odometer readings. Ask about maintenance concerns and warning lights. A qualified professional should assess any unresolved roadworthiness concern; a clean interior or attractive photograph does not establish mechanical condition.",
          "Set a realistic plan for rest and breaks and ensure the driver is fit to continue. If the agreed vehicle, equipment or support arrangement changes, reassess the trip before proceeding. A careful conversation now is more useful than an assumption during a distant breakdown."
        ]
      }
    ],
    "checklist": [
      "Route and intended use are accepted.",
      "Mileage calculation and full quote are recorded.",
      "Assistance, delays and extension procedures are agreed.",
      "Vehicle condition and driver suitability are checked."
    ],
    "related": [
      "car-vs-van-rental-family-trip",
      "vehicle-handover-checks"
    ],
    "action": "Search for a suitable rental",
    "href": "/explore"
  },
  {
    "slug": "questions-to-ask-a-vehicle-owner",
    "title": "Questions to Ask a Vehicle Owner Before Renting",
    "description": "A structured conversation covering the vehicle, drivers, costs, handover, incidents and return.",
    "category": "Renting",
    "intro": "Send a focused inquiry instead of asking only whether a vehicle is available. Include your dates, locations and intended use so the owner can give a relevant answer. The questions below can help both parties identify assumptions before an arrangement is made.",
    "sections": [
      {
        "title": "Availability and the actual vehicle",
        "paragraphs": [
          "Is this exact vehicle available for my dates? What are the pickup and return times and locations? Who will hand it over? Are the current photos and specifications accurate, and could a replacement be supplied?",
          "If the answer depends on another rental ending on time, ask how a delay would be handled. A listing shown as active on the marketplace is not a confirmed reservation for your dates."
        ]
      },
      {
        "title": "Drivers and permitted use",
        "paragraphs": [
          "Which drivers are accepted, and what documents need to be checked? Is my intended route and use allowed? What insurance applies to this arrangement, and what responsibilities or exclusions should I understand?",
          "For a vehicle with a driver, ask about working hours, breaks, waiting time and overnight costs. Obtain clarification from the owner or insurer about coverage; Rentify does not issue an insurance policy for the arrangement."
        ]
      },
      {
        "title": "The complete price and deposit",
        "paragraphs": [
          "What is the full rental quote for this trip? Which kilometres, fuel, driver or pickup charges are included? How is excess mileage calculated? Is there a deposit, when is it returned and what deductions could be considered?",
          "Ask how a cancellation, late return or extension changes the amount. Request a record of the agreed terms and any payment acknowledgement. Do not assume a displayed daily rate includes charges that the listing has not specified."
        ]
      },
      {
        "title": "Handover, incidents and return",
        "paragraphs": [
          "How will existing damage, fuel and mileage be recorded? What equipment comes with the vehicle? Who should I contact if there is a fault, accident or delay, and what should I avoid doing without authorisation?",
          "At return, who checks the vehicle and confirms handover? How will any disagreement about condition or charges be documented? Keep the responses with the listing URL and your arrangement records so that both parties can refer to the same information."
        ]
      }
    ],
    "checklist": [
      "Give dates, locations and intended use.",
      "Ask about the exact vehicle and accepted drivers.",
      "Record all charges and cancellation terms.",
      "Save handover, incident and return instructions."
    ],
    "related": [
      "things-to-check-before-renting-a-car-in-sri-lanka",
      "first-time-car-rental-checklist"
    ],
    "action": "Contact an owner through a listing",
    "href": "/explore"
  },
  {
    "slug": "checks-before-buying-a-used-vehicle",
    "title": "Things to Check Before Buying a Used Vehicle",
    "description": "Organise seller questions, document checks, an independent inspection and a clear handover plan.",
    "category": "Buying",
    "intro": "A used-vehicle advertisement describes an offer; it is not an inspection report or proof of the seller’s authority. Use it to prepare questions, then verify the important details before committing to a purchase. Rentify does not guarantee a vehicle’s condition or ownership.",
    "sections": [
      {
        "title": "Match the advertisement to the vehicle",
        "paragraphs": [
          "Compare the vehicle you view with the make, model, year, registration and other identifiers presented in the listing and documents. Ask about discrepancies, modifications, mileage and the reason for selling. Note which statements are supported by records and which remain unconfirmed.",
          "Look for a consistent explanation rather than relying on a seller’s confidence or the appearance of a listing. If you cannot establish that the person is authorised to sell, pause the process and obtain appropriate advice."
        ]
      },
      {
        "title": "Arrange an independent inspection",
        "paragraphs": [
          "Use a qualified professional who can assess the areas you do not understand. Discuss accident repairs, mechanical condition and any concerns relevant to the particular vehicle. A viewing or short test drive alone may not reveal all faults.",
          "Any test drive must be authorised and appropriately covered. Agree its conditions first. Ask for the findings in a form you can retain and use them to decide whether further checks are needed rather than treating a generic checklist as a guarantee."
        ]
      },
      {
        "title": "Check paperwork and outstanding interests",
        "paragraphs": [
          "Ask to see the relevant original records and evidence of the seller’s authority. Ask about finance, restrictions or other interests that could affect the sale. Seek confirmation through the relevant institution or qualified adviser where necessary.",
          "Use the Department of Motor Traffic’s current official guidance for the ownership-transfer process and required documents. Requirements and charges can change, so this article does not supply a fixed fee, deadline or promise that a particular set of documents is sufficient."
        ]
      },
      {
        "title": "Agree payment and handover clearly",
        "paragraphs": [
          "Record the agreed vehicle, price, included items, conditions and handover arrangements. Confirm who is responsible for each paperwork step and what acknowledgement you will receive. Do not assume that a payment or an advertisement itself completes a legal transfer.",
          "Resolve unanswered questions before proceeding, and keep the listing, inspection findings and agreement records. Rentify connects buyers and sellers but does not receive the purchase money or provide escrow."
        ]
      }
    ],
    "checklist": [
      "Match vehicle identifiers and seller authority.",
      "Obtain an appropriate independent inspection.",
      "Check documents and relevant finance interests.",
      "Use current official transfer guidance and record handover."
    ],
    "related": [
      "questions-before-buying-used-vehicle",
      "creating-a-good-vehicle-sale-listing"
    ],
    "action": "Browse vehicles for sale",
    "href": "/buy",
    "source": {
      "label": "Department of Motor Traffic: ownership transfer",
      "url": "https://dmt.gov.lk/index.php?Itemid=148&id=24&lang=en&option=com_content&view=article"
    }
  },
  {
    "slug": "creating-a-good-vehicle-sale-listing",
    "title": "How to Create a Good Vehicle Sale Listing",
    "description": "Prepare accurate specifications, useful photographs, a clear asking price and contact details buyers can use.",
    "category": "Selling",
    "intro": "A useful listing answers the questions a buyer would otherwise have to ask one by one. Clear information can reduce unnecessary inquiries, but it does not guarantee a quick sale or a particular price. Only publish a vehicle you are authorised to offer.",
    "sections": [
      {
        "title": "Prepare the facts before opening the form",
        "paragraphs": [
          "Gather the make, model, year, mileage, transmission, fuel type and condition. Check the information against your records rather than guessing. Write down relevant maintenance history, modifications and known issues you should explain.",
          "Use an accurate title that identifies the vehicle. Avoid ranking claims, unsupported guarantees or language implying that Rentify has inspected or endorsed it. If a detail is uncertain, say so and explain how a buyer can check it."
        ]
      },
      {
        "title": "Take photos that answer real questions",
        "paragraphs": [
          "Use current photos of the actual vehicle from several exterior angles, along with the interior, seating, luggage area and relevant features. Include a clear view of visible damage or wear instead of hiding it with filters or selective framing.",
          "Remove unnecessary personal information from the scene. Do not upload identity papers, private ownership documents or unrelated people’s details as public listing images. Share any necessary documents through an appropriate channel when a legitimate buyer needs to inspect them."
        ]
      },
      {
        "title": "Explain price, condition and contact preferences",
        "paragraphs": [
          "Enter your asking price and indicate whether it is negotiable. Distinguish included accessories from items that are being sold separately. Explain known condition issues in straightforward language and avoid treating an asking price as a confirmed valuation.",
          "Provide a reachable number and choose the contact options you can respond to. State useful viewing information without publishing a private home address unnecessarily. Arrange the exact meeting details directly with interested buyers."
        ]
      },
      {
        "title": "Review and keep the listing current",
        "paragraphs": [
          "Preview the published details and photos from the buyer’s perspective. Correct mistakes and answer recurring questions by improving the description. Keep availability current and remove or update the listing when it is no longer offered.",
          "Use your dashboard to manage the sale listing. Basic listings are free; the separate sale-management workspace is not required to publish your own advertisement. Keep a record of the final arrangement and do not ask buyers to rely on the platform as proof of vehicle condition or ownership."
        ]
      }
    ],
    "checklist": [
      "Use checked specifications and a truthful description.",
      "Show the actual vehicle and visible issues.",
      "Set an asking price and usable contact details.",
      "Review, update and remove unavailable listings."
    ],
    "related": [
      "questions-before-buying-used-vehicle",
      "checks-before-buying-a-used-vehicle"
    ],
    "action": "Create a vehicle sale listing",
    "href": "/dashboard?tab=sales&openAdd=true"
  },
  {
    "slug": "questions-before-buying-used-vehicle",
    "title": "Questions to Ask Before Buying a Used Vehicle",
    "description": "Ask about ownership, history, condition, finance, inspection and the proposed sale arrangement.",
    "category": "Buying",
    "intro": "Good questions identify what needs evidence or professional checking. They do not replace verification. Ask the seller for clear answers, note what is still unknown, and be prepared to pause if important details cannot be established.",
    "sections": [
      {
        "title": "Who is offering the vehicle?",
        "paragraphs": [
          "Are you the owner or authorised to sell for the owner? What records support that authority? Why is the vehicle being sold, how long has it been held and who will complete the sale and handover?",
          "If another person will sign or receive payment, ask why and how their authority will be confirmed. A name in an online profile or a phone conversation alone is not proof that the person can transfer the vehicle."
        ]
      },
      {
        "title": "What is known about its history and condition?",
        "paragraphs": [
          "What service records are available? Has the vehicle had significant repairs, accidents or modifications? Are there current faults, warning lights or work that will be needed soon? How was the stated mileage established?",
          "Ask the seller to distinguish facts supported by records from their own understanding. Take unresolved points to an independent inspector. A statement such as 'no issues' should not discourage a proper assessment of the particular vehicle."
        ]
      },
      {
        "title": "Can the documents and inspection be checked?",
        "paragraphs": [
          "Will you allow an appropriate independent inspection and an authorised test drive? Which original documents can be reviewed? Is there outstanding finance, an ownership interest or a restriction that must be resolved before sale?",
          "Ask how the relevant institution or qualified adviser can confirm important information. Check current ownership-transfer guidance with the Department of Motor Traffic rather than relying on a copied checklist or an old fee estimate."
        ]
      },
      {
        "title": "What exactly is included in the agreement?",
        "paragraphs": [
          "What is the agreed price, which items are included and are there conditions before proceeding? Who completes each paperwork step, when will the vehicle and keys be handed over and what records will each party receive?",
          "Put the material terms into a form both parties can retain. Resolve differences between the listing, the vehicle and the agreement before payment or handover. Rentify does not collect purchase money, settle the private agreement or guarantee a refund if the parties disagree."
        ]
      }
    ],
    "checklist": [
      "Establish seller authority.",
      "Separate supported history from unverified claims.",
      "Arrange document and condition checks.",
      "Record price, conditions, paperwork and handover."
    ],
    "related": [
      "checks-before-buying-a-used-vehicle",
      "creating-a-good-vehicle-sale-listing"
    ],
    "action": "Compare sale listings",
    "href": "/buy",
    "source": {
      "label": "Current ownership-transfer guidance from DMT",
      "url": "https://dmt.gov.lk/index.php?Itemid=148&id=24&lang=en&option=com_content&view=article"
    }
  }
];
export const guideWordCount=(guide:Guide)=>[guide.intro,...guide.sections.flatMap(s=>[s.title,...s.paragraphs,...(s.table?.rows.flat()||[])]),...guide.checklist].join(' ').split(/\s+/).length;
