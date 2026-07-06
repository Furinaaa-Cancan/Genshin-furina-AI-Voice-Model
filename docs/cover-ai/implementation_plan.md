# Furina Cover AI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Preserve the existing Furina TTS/chat projects and create an isolated Furina 《春日影》 AI cover experiment workspace.

**Architecture:** The cover project is a separate workspace that references existing voice material by path instead of moving or duplicating large files. It stores song inputs, voice dataset slices, model outputs, intermediate audio, final renders, and documentation in clearly separated folders.

**Tech Stack:** RVC/Applio-style voice conversion, local audio source separation, WAV/FLAC audio assets, Markdown documentation.

---

## File Structure

- `README.md`: Project overview, boundaries, and next steps.
- `TASKS.md`: Role-based task ownership and phase checklist.
- `docs/pipeline.md`: End-to-end cover workflow.
- `docs/dataset_notes.md`: Known voice sources and dataset preparation rules.
- `docs/legal_notes.md`: Copyright and release boundaries.
- `docs/workspace_safety.md`: Rules for protecting existing projects.
- `.gitignore`: Prevents large audio/model artifacts from being accidentally tracked.
- `assets/`: Input materials and references.
- `models/`: RVC/SVC models and checkpoints.
- `work/`: Intermediate separation, conversion, and mix files.
- `outputs/`: Local cover renders.

## Task 1: Workspace Scaffolding

- [x] Create `furina-cover-ai/`.
- [x] Create input, model, work, output, and docs directories.
- [x] Add README placeholders to preserve empty directories.

## Task 2: Documentation

- [x] Document the project goal and boundaries.
- [x] Document the role split.
- [x] Document the full cover pipeline.
- [x] Document known existing voice sources.
- [x] Document legal and release boundaries.

## Task 3: Safety Verification

- [ ] Confirm `furina-ai/` remains unchanged.
- [ ] Confirm `GPT-SoVITS/` remains unchanged.
- [ ] Confirm no large audio or model file was copied into `furina-cover-ai/`.
- [ ] Confirm the project contains all expected README and docs files.

## Task 4: Future Dataset Audit

- [ ] Compare `../语言/fyningna.wav` and `../furina-ai/data/voice_raw/fyningna.wav` by size/hash to confirm whether they are duplicates.
- [ ] Inspect `../furina-ai/data/voice_processed/fyningna_mono.wav` to confirm sample rate, channels, and duration.
- [ ] Create a slicing plan for `assets/furina_voice_dataset/`.

## Task 5: Future Song Intake

- [ ] Wait for user to provide legally owned《春日影》audio.
- [ ] Store source file in `assets/haruhikage_source/`.
- [ ] Record file name, source, and intended use in a local experiment note.
- [ ] Run source separation only after audio is provided.

