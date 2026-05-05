# Calculator Service Design

**Date:** 2026-05-05  
**Status:** Approved

## Overview

A simple Java command-line calculator service that sums two double numbers passed as command-line arguments.

**Usage:**
```bash
java Calculator 5.5 3.2
# Output: 8.7
```

## Requirements

- Accept exactly 2 numeric arguments from command line
- Support `double` type numbers (positive, negative, decimal)
- Sum the two numbers and print the result
- Show clear error messages for invalid input and exit with error code 1
- Include unit tests for the calculation logic

## Architecture

### Project Structure

Maven standard layout:
```
projects/calculator-service/
├── pom.xml
├── src/
│   ├── main/java/com/example/calculator/
│   │   ├── Calculator.java          (calculation logic)
│   │   └── CalculatorApp.java       (CLI entry point)
│   └── test/java/com/example/calculator/
│       └── CalculatorTest.java      (unit tests)
└── README.md
```

### Components

#### Calculator.java
- **Purpose:** Pure calculation logic, no dependencies
- **Method:** `public static double sum(double a, double b)`
- **Behavior:** Returns a + b
- **Testability:** Static method, no side effects

#### CalculatorApp.java
- **Purpose:** Command-line interface and argument handling
- **Entry Point:** `public static void main(String[] args)`
- **Responsibilities:**
  1. Validate argument count (exactly 2)
  2. Parse arguments as doubles (handle NumberFormatException)
  3. Call Calculator.sum()
  4. Print result to stdout
  5. Exit with code 1 on error, 0 on success

### Error Handling

| Scenario | Message | Exit Code |
|----------|---------|-----------|
| < 2 arguments | `Usage: java Calculator <number1> <number2>` | 1 |
| > 2 arguments | `Usage: java Calculator <number1> <number2>` | 1 |
| Non-numeric argument | `Error: invalid number format` | 1 |
| Success | `<result>` (the sum) | 0 |

## Testing

Unit tests in `CalculatorTest.java`:
- `testSumPositiveNumbers()` → 5.0 + 3.0 = 8.0
- `testSumNegativeNumbers()` → -5.0 + -3.0 = -8.0
- `testSumMixed()` → 5.5 + -2.5 = 3.0
- `testSumZero()` → 0.0 + 0.0 = 0.0

**Run tests:**
```bash
mvn test
```

## Build & Run

**Build:**
```bash
mvn clean package
```

**Run:**
```bash
java -cp target/calculator-service-1.0.jar com.example.calculator.CalculatorApp 5.5 3.2
```

Or after packaging with shade plugin:
```bash
java -jar target/calculator-service-1.0-jar-with-dependencies.jar 5.5 3.2
```

## Implementation Notes

- Use JUnit 4 or 5 for testing
- Follow standard Java naming conventions
- Keep methods small and focused
- No external dependencies beyond JUnit
