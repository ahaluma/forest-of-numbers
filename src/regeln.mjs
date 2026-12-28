// Wann die Phase Anwenden bestanden ist. Dieselbe Regel wie eine Station im Aufgabenwald von primary-math:
// 10 Fragen, mindestens 8 ohne Hilfe und 9 insgesamt richtig. Unter 5 richtig gilt als gescheitert.
export const STATION = { fragen: 10, gescheitertUnter: 5, ohneHilfe: 8, mitHilfe: 9 };

// antworten: je Frage 'ohne' (ohne Hilfe richtig), 'mit' (mit Hilfe richtig) oder 'falsch'
export function bewerteStation(antworten) {
  if (antworten.length !== STATION.fragen) throw new Error(`Eine Station hat ${STATION.fragen} Fragen`);
  const ohne = antworten.filter((a) => a === 'ohne').length, richtig = ohne + antworten.filter((a) => a === 'mit').length;
  if (ohne >= STATION.ohneHilfe && richtig >= STATION.mitHilfe) return 'gekonnt';
  if (richtig < STATION.gescheitertUnter) return 'gescheitert';
  return 'weiter';
}
