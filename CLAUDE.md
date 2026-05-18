# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Webix-based Cron expression picker component written in TypeScript, designed for Chinese enterprise users. Features dual modes: a visual "simple mode" for non-technical users and a "professional mode" for direct cron expression editing. All user-facing text is in Chinese.

## Commands

### Development
```bash
# Install dependencies
npm install

# Build TypeScript to dist/
npm run build

# Development mode (watch)
npm run dev

# Serve with http-server on port 8080
npm run serve
```

### Testing
```bash
# Run all tests
npm test

# Run specific test file
npm test -- parser.test.ts

# Run with coverage
npm test -- --coverage
```

### Docker Deployment
```bash
# Start all services (frontend on :8080, backend on :3000)
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Quick Demo
```bash
# No build needed - open in browser directly
examples/simple-demo.html
```

## Architecture

### Layered Structure

The codebase follows a strict layered architecture:

**Core Layer** (`src/components/cronpicker/core/`)
- `parser.ts` - Parses 5-field cron expressions into typed config objects
- `generator.ts` - Generates cron expressions from config objects
- `validator.ts` - Validates cron expressions and configurations

**Service Layer** (`src/components/cronpicker/services/`)
- `descriptor.ts` - Generates Chinese language descriptions with intelligent time period detection

**State Layer** (`src/components/cronpicker/state/`)
- `CronState.ts` - Centralized state management with event emission

**UI Layer** (`src/components/cronpicker/`)
- `CronPicker.ts` - Main Webix component integrating all layers

### Cron Expression Format

Uses standard 5-field format: `minute hour day month week`

```
0 9 * * 1-5
│ │ │ │ └─ Week (0-6, 0=Sunday)
│ │ │ └─── Month (1-12)
│ │ └───── Day (1-31)
│ └─────── Hour (0-23)
└───────── Minute (0-59)
```

### Configuration Types

The system categorizes cron expressions into typed configurations:

- **Daily** (`day=*, month=*, week=*`) - Executes at specific times every day
- **Weekly** (`day=*, month=*, week≠*`) - Specific days of week
- **Monthly** (`day≠*, month=*, week=*`) - Specific days of month
- **Yearly** (`day≠*, month≠*, week=*`) - Specific dates in specific months
- **Quarterly** - Maps quarters to months (Q1→1,4,7,10)
- **Custom** - Expressions that don't fit above patterns

See `types.ts` for complete type definitions.

### Parser Logic Flow

1. Split expression into 5 fields
2. Identify pattern based on wildcard positions
3. Parse number lists handling: single values, ranges (`1-5`), multiple values (`1,3,5`), steps (`*/5`)
4. Extract time pairs from minute/hour fields
5. Return typed config object

If pattern is unrecognizable, returns `CustomConfig` with raw expression.

### Chinese Description Generation

The `ChineseDescriptor` service intelligently formats descriptions:

**Time Period Detection:**
- 0-5: 凌晨 (early morning)
- 6-8: 早上 (morning)
- 9-11: 上午 (late morning)
- 12: 中午 (noon)
- 13-17: 下午 (afternoon)
- 18-23: 晚上 (evening/night)

**Special Pattern Recognition:**
- `1-5` in week field → "工作日(周一至周五)" (weekdays)
- `0,6` in week field → "周末" (weekend)

### Mode Switching

When switching between simple and professional modes:
- **Simple → Professional**: Config object → cron expression via `CronGenerator`
- **Professional → Simple**: Cron expression → config object via `CronParser`
- If expression cannot be parsed into simple mode patterns, keeps it as `CustomConfig`

### State Management Pattern

`CronState` uses observer pattern:
- Maintains single source of truth for current config
- Emits events (`configChange`, `modeChange`) on state updates
- UI components subscribe to state changes
- Updates trigger automatic description regeneration

## Key Design Decisions

### Target Users
This component serves two distinct user groups:
1. **中老年普通用户** (Older non-technical users) - Need visual interface with large fonts (16px recommended)
2. **技术人员** (Technical staff) - Need direct cron expression access

Design accommodates both through dual mode system.

### Font Size Configuration
The component accepts `fontSize` option (default 14px) for accessibility. Chinese characters require more space than Latin text, so generous sizing is important.

### Time Pair Extraction
When generating cron from multiple `TimePoint[]`:
- If all times share same minute value → single minute, comma-separated hours
- Otherwise → comma-separated minutes and hours (parallel arrays)

Example: `[{h:9,m:0}, {h:14,m:0}]` → `"0 9,14 * * *"`

### Validation Strategy
Validation occurs at multiple levels:
1. Field range validation (minute 0-59, hour 0-23, etc.)
2. Pattern recognition validation (does expression match expected type?)
3. Logical validation (e.g., day 31 doesn't exist in all months)

## File Organization

**Core source**: `src/components/cronpicker/`
**Tests**: `tests/` (root level)
**Examples**: `examples/` (root level)
**Build output**: `dist/` (root level)
**Config files**: Root level (tsconfig.json, jest.config.js, package.json)

Note: Frontend files are intentionally at root level due to Windows file permission constraints documented in PROJECT_STRUCTURE.md.

## Documentation

- `DESIGN.md` - Comprehensive design specification with Chinese UI mockups
- `README.md` - User-facing documentation in Chinese
- `PROJECT_STRUCTURE.md` - Docker architecture and deployment
- `QUICKSTART.md` - Testing guide without build tools
