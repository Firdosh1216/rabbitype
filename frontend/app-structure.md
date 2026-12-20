# PROJECT OVERVIEW:

# Typing Application

A progressive typing practice application designed to improve typing speed, accuracy, and keyboard confidence.

The application follows a level-based learning system where users unlock new keys gradually:
- Beginner → Learn basic letters
- Intermediate → Improve sentence typing
- Pro → Practice real-world typing with numbers and symbols


# KEY UNLOCKING SYSTEM:

# Key Progression System
The application introduces new keyboard keys gradually.

Example:

Level 1:
- User learns alphabet typing
- Focus: accuracy and finger movement

Level 2:
- Introduces basic punctuation
- Focus: sentence structure

Level 3-5:
- Introduces capitalization and advanced punctuation
- Focus: normal writing skills

Level 6-7:
- Introduces numbers and programming symbols
- Focus: professional typing

# levels
🟢 Beginner
├── Level 1 → a-z + space
└── Level 2 → . ,

🟡 Intermediate
├── Level 3 → A-Z (Shift)
├── Level 4 → ? !
└── Level 5 → : ;

🔴 Pro
├── Level 6 → 0-9
└── Level 7 → " ' ( ) [ ] { } @ # $ % & * + - = / \ _ < >

# data object configuration
const typingData = {
  beginner: {
    level1: [],n
    level2: [],
  },
  intermediate: {
    level3: [],
    level4: [],
    level5: [],
  },
  pro: {
    level6: [],
    level7: [],
  },
};

# The file structure
src
└── data
    ├── beginner
    │   ├── level1.js
    │   └── level2.js
    ├── intermediate
    │   ├── level3.js
    │   ├── level4.js
    │   └── level5.js
    └── pro
        ├── level6.js
        └── level7.js

# TYPING FEATURES

## Typing Practice
- Random passages
- Real time character checking
- Error highlighting

## Statistics
- Words per minute
- Accuracy percentage
- Total characters typed
- Mistake count

## Progress System
- Level unlocking
- Practice history
- Best score tracking

## User Experience
- Timer modes
- Dark mode
- Responsive design


# TYPING METRICS

## WPM Calculation
WPM = total characters / 5 / time in minutes

## Accuracy Calculation
Accuracy = (correct characters / total typed characters) * 100


# Roadmap

[x] Create typing levels
[x] Add typing data
[ ] Build typing engine
[ ] Add WPM calculation
[ ] Add accuracy calculation
[ ] Add progress tracking
[ ] Add leaderboard-----
[ ] Add user profiles
[ ] Deploy application


| Purpose        | Color     |
| -------------- | --------- |
| Primary        | `#0F2E67` |
| Accent         | `#18B7FF` |
| Background     | `#F8FAFC` |
| Card           | `#FFFFFF` |
| Text           | `#111827` |
| Secondary Text | `#6B7280` |
| Border         | `#E5E7EB` |
| Success        | `#22C55E` |
| Error          | `#EF4444` |
| Warning        | `#F59E0B` |

Navy: #384d6a
Navy Shadow: #14283F
Navy Shadow: #2c3f59
Cyan: #00D4FF
Cyan Dark: #00B8E6

heading: #1E3A5F
text: #384d6a
error: #d85e5e

border: #a1b8e6

#a8a8a8
#e0e8f0