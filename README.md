# Mental State Exam and Notes

Standalone Mental State Examination (MSE) tool and clinical documentation examples for therapists.

## Contents

| File | Purpose |
|---|---|
| `mental-state-exam.pdf` | **Standalone fillable PDF** — open and type in Preview/Acrobat; no HTML needed |
| `mental-state-exam.html` | Interactive web form (also can export HTML / Word / fillable PDF) |
| `pdf-lib.min.js` | Library used by the HTML page to export fillable PDFs |
| `MSE_GUIDE.md` | Full guide with clinical context and best practices |
| `MSE_QUICK_REFERENCE.md` | Quick reference card |
| `CLINICAL_NOTE_EXAMPLES.md` | Sample notes (assessment, session, SOAP) |
| `CLINICAL_NOTE_EXAMPLES.doc` | Same examples as a formatted Word document |
| `firebase.json` | Optional Firebase Hosting config (serves MSE at `/`) |

## Quick start

**Standalone PDF (easiest for clinical use):**

```bash
open mental-state-exam.pdf
```

Fill the fields, then save/duplicate the file for that client.

**Web form:**

```bash
open mental-state-exam.html
```

Or with any static server from this folder:

```bash
npx --yes serve .
```

Regenerate the standalone PDF after form changes:

```bash
npm install
npm run generate-pdf
```

## Features

- 11 assessment domains (appearance, behavior, speech, mood/affect, thought process/content, perceptions, cognition, insight, judgment, reliability)
- Risk prompts for suicidal/homicidal ideation
- Fresh blank form on each refresh
- Save as HTML, Word (.doc), or editable (fillable) PDF
- Printable clinical output
- Educational note templates

## Origin

Moved from branch [`cursor/add-mental-state-exam-b3e4`](https://github.com/stefannagler/EMDR-Web-BLE-App-firebase/tree/cursor/add-mental-state-exam-b3e4) in `EMDR-Web-BLE-App-firebase` into this dedicated repository.

## Disclaimer

Educational / clinical documentation aid only. Not a substitute for professional judgment, formal training, or your jurisdiction’s documentation requirements.
