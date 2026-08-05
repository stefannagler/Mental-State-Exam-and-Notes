# Mental State Exam and Notes

Standalone Mental State Examination (MSE) tool and clinical documentation examples for therapists.

## Contents

| File | Purpose |
|---|---|
| `mental-state-exam.html` | Interactive MSE form (11 domains, auto-save, printable) |
| `MSE_GUIDE.md` | Full guide with clinical context and best practices |
| `MSE_QUICK_REFERENCE.md` | Quick reference card |
| `CLINICAL_NOTE_EXAMPLES.md` | Sample notes (assessment, session, SOAP) |
| `firebase.json` | Optional Firebase Hosting config (serves MSE at `/`) |

## Quick start

Open locally:

```bash
open mental-state-exam.html
```

Or with any static server from this folder:

```bash
npx --yes serve .
```

## Features

- 11 assessment domains (appearance, behavior, speech, mood/affect, thought process/content, perceptions, cognition, insight, judgment, reliability)
- Risk prompts for suicidal/homicidal ideation
- Auto-save / session-oriented form state in the browser
- Printable clinical output
- Educational note templates

## Origin

Moved from branch [`cursor/add-mental-state-exam-b3e4`](https://github.com/stefannagler/EMDR-Web-BLE-App-firebase/tree/cursor/add-mental-state-exam-b3e4) in `EMDR-Web-BLE-App-firebase` into this dedicated repository.

## Disclaimer

Educational / clinical documentation aid only. Not a substitute for professional judgment, formal training, or your jurisdiction’s documentation requirements.
