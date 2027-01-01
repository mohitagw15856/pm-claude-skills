<!-- Skill: project-status-report (de). Input: examples/inputs/meeting-raw-notes.md. Written by Claude in a Claude Code session on 2027-01-01, following skills-i18n/de/project-status-report/SKILL.md. NOT reviewed by a native speaker: treat the language as a draft. -->

# Projektstatus: Neugestaltung des Checkouts

**Stand:** 19. März · **Gesamtstatus:** Gelb, Termin gefährdet

## Kurzfassung

Der Starttermin 6. April ist nicht mehr zu halten. Im Gespräch ist der 20. April; er hängt davon ab, dass die Rechtsabteilung den Vertrag mit dem Anbieter der Postleitzahlensuche freigibt, der dort seit zwei Wochen liegt.

## Erreicht

- Neues Adressformular ist fertig und hinter einem Feature-Flag.
- Entwurf für den Gast-Checkout (Version 3) liegt vor: eine Seite statt drei.
- Entschieden: Der Gast-Checkout startet ohne gespeicherte Karten; diese folgen später.

## Risiken und Hindernisse

| Thema | Auswirkung | Verantwortlich |
|---|---|---|
| Vertrag Postleitzahlensuche nicht unterschrieben | Blockiert den Start | Rechtsabteilung; Nachfassen: Imani |
| Steueraufschlüsselung auf der Bestätigungsseite für die deutsche Gesellschaft, nötig vor dem 1. Mai | Ohne sie kein Verkauf in Deutschland | Imani klärt die genaue Vorgabe |
| Ereignis `checkout_started` wird auf Android doppelt ausgelöst | Conversion nicht verlässlich messbar | Joel, Person noch offen |

## Kennzahlen

Conversion heute: 2,1 % mobil, 3,4 % Desktop. Ziel für den neuen Ablauf noch nicht vereinbart (Vorschlag: 2,8 % mobil).

## Nächste Schritte

- Texte für Fehlerzustände an Sofia: Imani, bis Dienstag.
- Nächster Termin: gleiche Zeit in einer Woche.
