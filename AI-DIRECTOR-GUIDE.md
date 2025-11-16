# AI Director - Intelligent Code Review Tool

An automated code review tool that analyzes your code for security vulnerabilities, code quality issues, best practices violations, and documentation gaps.

## Features

- **Security Analysis**: Detects hardcoded credentials, SQL injection risks, XSS vulnerabilities, and dangerous functions
- **Code Quality Checks**: Analyzes cyclomatic complexity, line length, and code smells
- **Best Practices**: Enforces modern coding standards for JavaScript, TypeScript, Python, and Java
- **Documentation Review**: Identifies missing function documentation
- **Multi-Language Support**: JavaScript, TypeScript, Python, Java

## Installation

No installation needed! Just run the script with Node.js:

```bash
node ai-director.js <file-or-directory>
```

## Usage

### Analyze a Single File

```bash
node ai-director.js myfile.js
```

### Analyze an Entire Directory

```bash
node ai-director.js src/
```

### Analyze Current Directory

```bash
node ai-director.js .
```

### Analyze Without Recursion

```bash
node ai-director.js src/ --no-recursive
```

### Disable Specific Checks

```bash
# Disable security checks
node ai-director.js myfile.js --no-security

# Disable complexity checks
node ai-director.js myfile.js --no-complexity

# Disable best practices checks
node ai-director.js myfile.js --no-best-practices
```

## What It Checks

### Security Issues (CRITICAL/HIGH Priority)

- Hardcoded passwords, API keys, and secrets
- Use of dangerous functions like `eval()`
- SQL injection vulnerabilities
- XSS vulnerabilities (innerHTML, document.write)
- Command injection risks
- Insecure random number generation

### Code Quality (MEDIUM Priority)

- High cyclomatic complexity (>10)
- Long lines (>120 characters)
- Console.log statements left in code
- Missing error handling for promises
- Missing try-catch for async/await

### Best Practices (LOW Priority)

- Use of `var` instead of `const`/`let`
- Use of `==` instead of `===`
- Missing type hints (Python)
- Use of `any` type (TypeScript)
- Bare except clauses (Python)

### Documentation

- Missing function documentation
- Undocumented complex logic

## Example Output

```
📋 Analyzing: src/app.js

================================================================================
CODE REVIEW REPORT: src/app.js
================================================================================

🚨 ISSUES (Must Fix):

  [CRITICAL] Line 12: Hardcoded API key detected
  Code: const apiKey = "sk-1234567890abcdef";
  💡 Use environment variables for sensitive data

  [HIGH] Line 45: Use of eval() is dangerous - allows arbitrary code execution
  Code: eval(userInput);
  💡 Find alternative solutions to eval()

⚠️  WARNINGS (Should Fix):

  [MEDIUM] Line 23: Function has high cyclomatic complexity: 15
  💡 Consider breaking this function into smaller functions

💡 SUGGESTIONS (Consider):

  Line 8: Use const or let instead of var
  💡 Modern JavaScript uses const/let for better scoping

================================================================================
Summary: 2 issues, 1 warnings, 1 suggestions
================================================================================
```

## Configuration

Create a `.ai-director.config.json` file to customize the analysis:

```json
{
  "checkComplexity": true,
  "checkSecurity": true,
  "checkBestPractices": true,
  "checkDocumentation": true,
  "maxComplexity": 10,
  "ignorePaths": [
    "node_modules",
    "dist",
    "build",
    ".git"
  ]
}
```

## Use Cases

### Pre-Commit Hook

Add to your git pre-commit hook:

```bash
#!/bin/bash
node ai-director.js src/
```

### CI/CD Pipeline

Add to your CI pipeline:

```yaml
- name: Code Review
  run: node ai-director.js . --no-recursive
```

### Manual Review

Run before submitting pull requests:

```bash
node ai-director.js $(git diff --name-only main)
```

## Severity Levels

- **CRITICAL**: Must be fixed immediately (security vulnerabilities)
- **HIGH**: Should be fixed before deployment
- **MEDIUM**: Should be addressed soon
- **LOW**: Nice to have improvements

## Supported Languages

- JavaScript (.js, .jsx)
- TypeScript (.ts, .tsx)
- Python (.py)
- Java (.java)

## Tips for Best Results

1. **Run regularly**: Integrate into your development workflow
2. **Fix critical issues first**: Prioritize security vulnerabilities
3. **Address warnings**: They often indicate real problems
4. **Consider suggestions**: They improve code maintainability
5. **Customize for your project**: Adjust settings in config file

## Examples of Common Issues

### Security

```javascript
// BAD
const password = "mypassword123";
eval(userInput);

// GOOD
const password = process.env.PASSWORD;
JSON.parse(userInput);
```

### Best Practices

```javascript
// BAD
var x = 10;
if (x == "10") { }

// GOOD
const x = 10;
if (x === 10) { }
```

### Error Handling

```javascript
// BAD
async function getData() {
  const data = await fetch(url);
}

// GOOD
async function getData() {
  try {
    const data = await fetch(url);
  } catch (error) {
    console.error(error);
  }
}
```

## Limitations

- Static analysis only (doesn't execute code)
- May have false positives
- Context-dependent issues may be missed
- Regular expression based (not AST analysis)

## Contributing

Feel free to extend the AI Director with:
- Additional language support
- More security patterns
- Custom rule sets
- Better complexity analysis

## License

Free to use and modify for your projects.
