import faye from "./img/faye.webp";
import kane from "./img/kane.webp";
import sarr from "./img/sarr.webp";

/* Example data. Texts are [French, English]. Times are minutes since midnight. `day`: 0 is today, then the next open days. */
export const NOW = 620; // 10:20
export const OPEN = 480;
export const CLOSE = 1080;

export const doctors = [
  { id: "sarr", name: "Dr Aïssatou Sarr", short: "Dr Sarr", photo: sarr, job: ["Médecine générale", "General practice"], fee: 15000, length: 30, room: 1 },
  { id: "kane", name: "Dr Malick Kane", short: "Dr Kane", photo: kane, job: ["Pédiatrie", "Paediatrics"], fee: 20000, length: 30, room: 2 },
  { id: "faye", name: "Dr Ndèye Faye", short: "Dr Faye", photo: faye, job: ["Soins dentaires", "Dental care"], fee: 25000, length: 60, room: 3 },
];

const tension = (...values) => ({ name: ["Tension (chiffre du haut)", "Blood pressure (upper figure)"], unit: "mmHg", values });
const sugar = (...values) => ({ name: ["Sucre à jeun", "Fasting glucose"], unit: "g/L", values });
const weight = (...values) => ({ name: ["Poids", "Weight"], unit: "kg", values });
const visit = (month, day, why, note) => ({ month, day, why, note });

/* `age` in years. `visits`: [month offset from now, day]. */
export const patients = [
  { id: "coumba", name: "Coumba Seck", age: 52, phone: "77 418 20 63", doctor: "sarr", blood: "O+", alert: ["Allergie à la pénicilline", "Allergic to penicillin"], care: ["Metformine 850 mg, matin et soir", "Metformin 850 mg, morning and evening"], chart: sugar(1.84, 1.71, 1.62, 1.44, 1.38, 1.26, 1.21), visits: [visit(-1, 24, ["Suivi du diabète", "Diabetes follow-up"], ["Le sucre baisse. Garder le traitement, marcher 30 minutes par jour.", "Sugar is going down. Keep the treatment, walk 30 minutes a day."]), visit(-3, 12, ["Résultats d'analyse", "Test results"], ["Fonction des reins normale.", "Kidney function normal."]), visit(-6, 3, ["Fatigue", "Tiredness"], ["Diabète confirmé, traitement commencé.", "Diabetes confirmed, treatment started."])] },
  { id: "lamine", name: "Lamine Cissé", age: 47, phone: "78 305 11 92", doctor: "sarr", blood: "A+", care: ["Amlodipine 5 mg, le matin", "Amlodipine 5 mg, in the morning"], chart: tension(162, 158, 151, 146, 141, 138, 134), visits: [visit(-1, 9, ["Tension", "Blood pressure"], ["Bilan sanguin demandé. Moins de sel.", "Blood test ordered. Less salt."]), visit(-4, 20, ["Maux de tête", "Headaches"], ["Tension élevée, traitement commencé.", "High pressure, treatment started."])] },
  { id: "assane", name: "Assane Fall", age: 1, phone: "76 512 48 07", doctor: "kane", blood: "B+", chart: weight(3.4, 4.9, 6.2, 7.3, 8.2, 8.9, 9.6), visits: [visit(-3, 28, ["Visite des 9 mois", "9-month visit"], ["Bonne croissance. Il se tient debout.", "Growing well. He stands up."]), visit(-6, 27, ["Vaccin", "Vaccine"], ["Pas de réaction.", "No reaction."])] },
  { id: "ndeye", name: "Ndèye Kébé", age: 29, phone: "77 690 35 18", doctor: "faye", blood: "O+", visits: [visit(-12, 14, ["Détartrage", "Cleaning"], ["Rien à signaler.", "All good."])] },
  { id: "rokhaya", name: "Rokhaya Gueye", age: 34, phone: "70 233 87 41", doctor: "sarr", visits: [] },
  { id: "sokhna", name: "Sokhna Dieng", age: 4, phone: "77 148 90 26", doctor: "kane", blood: "A+", alert: ["Allergie à l'arachide", "Allergic to peanuts"], chart: weight(11.8, 12.6, 13.1, 13.9, 14.6, 15.2, 16), visits: [visit(-2, 6, ["Allergie", "Allergy"], ["Prévenir l'école. Garder le sirop sur soi.", "Tell the school. Keep the syrup at hand."])] },
  { id: "pape", name: "Pape Samb", age: 41, phone: "78 554 09 73", doctor: "faye", blood: "AB+", visits: [visit(-1, 18, ["Douleur", "Pain"], ["Carie profonde, deux séances prévues.", "Deep cavity, two sessions planned."])] },
  { id: "mamadou", name: "Mamadou Thiam", age: 63, phone: "77 802 66 30", doctor: "sarr", blood: "O-", care: ["Aspirine 100 mg, le midi", "Aspirin 100 mg, at noon"], chart: tension(149, 152, 147, 143, 144, 139, 136), visits: [visit(-6, 11, ["Bilan complet", "Full check-up"], ["À revoir dans six mois.", "See again in six months."])] },
  { id: "abdou", name: "Abdou Niang", age: 38, phone: "76 417 52 84", doctor: "faye", visits: [] },
  { id: "cheikh", name: "Cheikh Lo", age: 8, phone: "77 936 21 55", doctor: "kane", blood: "O+", chart: weight(20.4, 21.6, 22.5, 23.7, 24.8, 25.6, 26.9), visits: [visit(-11, 2, ["Certificat de sport", "Sports certificate"], ["Apte au football.", "Fit for football."])] },
  { id: "ibrahima", name: "Ibrahima Sow", age: 58, phone: "70 685 14 29", doctor: "sarr", blood: "B+", chart: tension(155, 150, 148, 145, 142, 140, 137), visits: [] },
  { id: "khady", name: "Khady Mbaye", age: 26, phone: "78 120 73 96", doctor: "sarr", visits: [] },
  { id: "aliou", name: "Aliou Ndour", age: 3, phone: "77 571 38 02", doctor: "kane", chart: weight(9.1, 10.2, 11, 11.9, 12.7, 13.4, 14.1), visits: [] },
  { id: "mame", name: "Mame Diarra Ba", age: 6, phone: "76 294 60 17", doctor: "kane", visits: [] },
  { id: "aminata", name: "Aminata Diallo", age: 45, phone: "77 363 95 48", doctor: "faye", blood: "A-", visits: [] },
];

const at = (day, doctor, start, length, patient, why, status = "booked", more) => ({ day, doctor, at: start, length, patient, why, status, ...more });
const control = ["Contrôle", "Check-up"];
/* status: booked, waiting (since `since`), inside, done, absent */
export const appointments = [
  at(0, "sarr", 480, 30, "ibrahima", ["Tension", "Blood pressure"], "done"),
  at(0, "sarr", 525, 30, "khady", ["Certificat", "Certificate"], "done"),
  at(0, "sarr", 600, 30, "coumba", ["Suivi du diabète", "Diabetes follow-up"], "inside"),
  at(0, "sarr", 645, 30, "lamine", ["Résultats d'analyse", "Test results"], "waiting", { since: 604 }),
  at(0, "sarr", 705, 30, "rokhaya", ["Première visite", "First visit"], "booked", { online: true }),
  at(0, "sarr", 900, 60, "mamadou", ["Bilan complet", "Full check-up"]),
  at(0, "kane", 495, 30, "aliou", ["Vaccin", "Vaccine"], "done"),
  at(0, "kane", 540, 30, "mame", ["Toux", "Cough"], "absent"),
  at(0, "kane", 630, 30, "assane", ["Visite des 12 mois", "12-month visit"], "waiting", { since: 611 }),
  at(0, "kane", 675, 45, "sokhna", ["Allergie", "Allergy"]),
  at(0, "kane", 930, 30, "cheikh", ["Certificat de sport", "Sports certificate"], "booked", { online: true }),
  at(0, "faye", 510, 60, "aminata", ["Couronne", "Crown"], "done"),
  at(0, "faye", 585, 75, "pape", ["Dévitalisation", "Root canal"], "inside"),
  at(0, "faye", 675, 45, "ndeye", ["Détartrage", "Cleaning"]),
  at(0, "faye", 870, 60, "abdou", ["Extraction", "Extraction"]),
  ...[1, 2, 3, 4, 5].flatMap((day) => doctors.flatMap(({ id: doctor, length }, index) => {
    const mine = patients.filter((patient) => patient.doctor === doctor);
    const starts = [[495, 570, 660, 900], [540, 630, 870, 960], [480, 600, 705, 930], [510, 585, 690, 990], [540, 615, 675]][(day + index) % 5];
    return starts.slice(0, mine.length).map((start, place) => at(day, doctor, start, length, mine[(place * 2 + day) % mine.length].id, place % 2 ? control : ["Consultation", "Visit"]));
  })),
].map((one, index) => ({ ...one, id: index + 1 }));

export const reasons = [["Consultation", "Visit"], ["Contrôle", "Check-up"], ["Résultats", "Results"], ["Urgence", "Emergency"]];

/* from: "us" or "them" */
const say = (from, time, fr, en) => ({ from, at: time, text: [fr, en] });
export const threads = {
  rokhaya: [say("us", 480, "Bonjour Rokhaya, votre rendez-vous avec Dr Sarr est aujourd'hui à 11:45. Répondez 1 pour confirmer.", "Hello Rokhaya, your appointment with Dr Sarr is today at 11:45. Reply 1 to confirm."), say("them", 492, "1", "1"), say("us", 492, "C'est noté. À tout à l'heure.", "Noted. See you later."), say("them", 613, "Je dois apporter mon carnet de santé ?", "Should I bring my health booklet?")],
  mamadou: [say("us", 480, "Bonjour Mamadou, votre bilan avec Dr Sarr est aujourd'hui à 15:00. Venez à jeun depuis 10:00.", "Hello Mamadou, your check-up with Dr Sarr is today at 15:00. Do not eat after 10:00."), say("them", 604, "D'accord. Est-ce que je peux boire de l'eau ?", "All right. May I drink water?")],
  sokhna: [say("us", 480, "Bonjour, le rendez-vous de Sokhna avec Dr Kane est aujourd'hui à 11:15. Répondez 1 pour confirmer.", "Hello, Sokhna's appointment with Dr Kane is today at 11:15. Reply 1 to confirm."), say("them", 545, "1", "1"), say("us", 545, "C'est noté. À tout à l'heure.", "Noted. See you later.")],
  cheikh: [say("us", 480, "Bonjour, le rendez-vous de Cheikh avec Dr Kane est aujourd'hui à 15:30. Répondez 1 pour confirmer.", "Hello, Cheikh's appointment with Dr Kane is today at 15:30. Reply 1 to confirm."), say("them", 501, "1 merci", "1 thanks")],
  mame: [say("us", 555, "Bonjour, nous n'avons pas vu Mame Diarra ce matin. Voulez-vous un autre rendez-vous ?", "Hello, we did not see Mame Diarra this morning. Would you like another appointment?")],
};
export const answers = [["Oui, pas de souci.", "Yes, no problem."], ["Oui, apportez-le s'il vous plaît.", "Yes, please bring it."], ["Le docteur vous répond à midi.", "The doctor will answer at noon."]];

/* Visits by week, twelve weeks, and the twelve before. */
export const weeks = [118, 124, 121, 133, 129, 141, 138, 147, 152, 149, 161, 168];
export const weeksBefore = [96, 101, 98, 104, 109, 103, 112, 108, 115, 111, 119, 116];
/* Missed appointments per 100, over the last six months. */
export const missed = [19, 17, 12, 9, 7, 6];
/* Share of booked slots, by day (Monday to Saturday) and by two-hour block. */
export const busy = [[0.7, 0.95, 0.4, 0.6, 0.5], [0.55, 0.8, 0.3, 0.65, 0.7], [0.6, 0.85, 0.35, 0.9, 0.8], [0.5, 0.75, 0.25, 0.55, 0.6], [0.65, 0.7, 0.1, 0.3, 0.55], [0.9, 1, 0.6, 0, 0]];
export const blocks = [8, 10, 12, 14, 16];
