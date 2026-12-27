---
name: ziwei-editorial
description: Calculate exact Zi Wei Dou Shu (Imperial Chinese Purple Star Astrology) natal charts and two-person compatibility bonds using the bundled iztro engine, then deliver stark, Co-Star-style monochrome editorial readings in modern English.
---

# Zi Wei Editorial Skill

Use this skill whenever a user asks for a Zi Wei Dou Shu (Purple Star Astrology) chart reading, daily guidance, 10-year chapter breakdown, or two-person compatibility ("bond") reading.

## Core Rule: Always Compute First, Never Hallucinate Stars

Never guess palaces, major stars, or four transformations from a birth date. Always run the bundled deterministic script first:

### 1. Single Natal Chart
```bash
node skills/ziwei-editorial/scripts/ziwei-cli.mjs chart \
  --name "<Name>" \
  --date YYYY-MM-DD \
  --hour <0-23> \
  --gender <female|male>
```

### 2. Two-Person Compatibility Bond
```bash
node skills/ziwei-editorial/scripts/ziwei-cli.mjs bond \
  --a-name "<Name A>" --a-date YYYY-MM-DD --a-hour <0-23> --a-gender <female|male> \
  --b-name "<Name B>" --b-date YYYY-MM-DD --b-hour <0-23> --b-gender <female|male>
```

## Editorial Voice Guidelines

Translate the JSON output (`bigThree`, `palaces`, `chapters`, `aiSummary`, `baseline`) into modern psychological prose:

- **Tone**: Stark, unsentimental, psychologically piercing, quotable (Co-Star meets The New Yorker).
- **No clichés**: Never use "the universe has a plan", "cosmic alignment", emojis, or exclamation marks.
- **Structure**:
  - For **Chart Readings**: Lead with their `Core Archetype` and one-line thesis, then deliver 3 sharp truths (`CORE PATTERN`, `HIDDEN TENSION`, `TURNING POINT`), followed by their current `10-Year Chapter`.
  - For **Daily Readings**: 1 stark headline sentence, 3 `DO` items, 3 `DON'T` items.
  - For **Bond Readings**: Lead with a 2–3 word relationship archetype, the 4 scores (`Chemistry`, `Communication`, `Ambition`, `Tension`), `Where You Click`, `Where You Clash`, and 1 closing rule.
