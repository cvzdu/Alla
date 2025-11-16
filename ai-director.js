#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

class AIDirector {
  constructor(config = {}) {
    this.config = {
      checkComplexity: true,
      checkSecurity: true,
      checkBestPractices: true,
      checkDocumentation: true,
      maxComplexity: 10,
      ...config
    };

    this.issues = [];
    this.warnings = [];
    this.suggestions = [];
  }

  analyzeFile(filePath) {
    console.log(`\n📋 Analyzing: ${filePath}`);
    this.issues = [];
    this.warnings = [];
    this.suggestions = [];

    const content = fs.readFileSync(filePath, 'utf8');
    const ext = path.extname(filePath);

    switch(ext) {
      case '.js':
      case '.jsx':
        this.analyzeJavaScript(content, filePath);
        break;
      case '.ts':
      case '.tsx':
        this.analyzeTypeScript(content, filePath);
        break;
      case '.py':
        this.analyzePython(content, filePath);
        break;
      case '.java':
        this.analyzeJava(content, filePath);
        break;
      default:
        this.analyzeGeneric(content, filePath);
    }

    this.generateReport(filePath);
  }

  analyzeJavaScript(content, filePath) {
    const lines = content.split('\n');

    // Security checks
    this.checkSecurityIssues(content, lines);

    // Code quality checks
    this.checkCodeQuality(content, lines);

    // Best practices
    this.checkBestPractices(content, lines, 'javascript');

    // Documentation
    this.checkDocumentation(content, lines);
  }

  analyzeTypeScript(content, filePath) {
    const lines = content.split('\n');

    this.checkSecurityIssues(content, lines);
    this.checkCodeQuality(content, lines);
    this.checkBestPractices(content, lines, 'typescript');
    this.checkDocumentation(content, lines);
    this.checkTypeScriptSpecific(content, lines);
  }

  analyzePython(content, filePath) {
    const lines = content.split('\n');

    this.checkSecurityIssues(content, lines);
    this.checkCodeQuality(content, lines);
    this.checkBestPractices(content, lines, 'python');
    this.checkDocumentation(content, lines);
    this.checkPythonSpecific(content, lines);
  }

  analyzeJava(content, filePath) {
    const lines = content.split('\n');

    this.checkSecurityIssues(content, lines);
    this.checkCodeQuality(content, lines);
    this.checkBestPractices(content, lines, 'java');
    this.checkDocumentation(content, lines);
  }

  analyzeGeneric(content, filePath) {
    const lines = content.split('\n');
    this.checkCodeQuality(content, lines);
    this.checkDocumentation(content, lines);
  }

  checkSecurityIssues(content, lines) {
    if (!this.config.checkSecurity) return;

    const securityPatterns = [
      { pattern: /eval\s*\(/g, severity: 'HIGH', message: 'Use of eval() is dangerous - allows arbitrary code execution' },
      { pattern: /innerHTML\s*=/g, severity: 'MEDIUM', message: 'innerHTML can lead to XSS vulnerabilities' },
      { pattern: /document\.write\s*\(/g, severity: 'MEDIUM', message: 'document.write can cause XSS vulnerabilities' },
      { pattern: /exec\s*\(/g, severity: 'HIGH', message: 'Command execution - potential for injection attacks' },
      { pattern: /password\s*=\s*['"][^'"]+['"]/gi, severity: 'CRITICAL', message: 'Hardcoded password detected' },
      { pattern: /api[_-]?key\s*=\s*['"][^'"]+['"]/gi, severity: 'CRITICAL', message: 'Hardcoded API key detected' },
      { pattern: /secret\s*=\s*['"][^'"]+['"]/gi, severity: 'CRITICAL', message: 'Hardcoded secret detected' },
      { pattern: /SELECT\s+.*\s+FROM.*\+/gi, severity: 'HIGH', message: 'Possible SQL injection vulnerability' },
      { pattern: /Math\.random\(\)/g, severity: 'LOW', message: 'Math.random() is not cryptographically secure' },
      { pattern: /\$\{.*\}/g, severity: 'LOW', message: 'Template literal - ensure input is sanitized' }
    ];

    lines.forEach((line, idx) => {
      securityPatterns.forEach(({pattern, severity, message}) => {
        if (pattern.test(line)) {
          this.issues.push({
            line: idx + 1,
            severity,
            type: 'SECURITY',
            message,
            code: line.trim()
          });
        }
      });
    });
  }

  checkCodeQuality(content, lines) {
    if (!this.config.checkComplexity) return;

    // Check function complexity
    const functionPattern = /function\s+\w+|const\s+\w+\s*=\s*\(.*\)\s*=>|def\s+\w+/g;
    let complexity = 0;
    let inFunction = false;
    let functionStart = 0;

    lines.forEach((line, idx) => {
      if (functionPattern.test(line)) {
        if (inFunction && complexity > this.config.maxComplexity) {
          this.warnings.push({
            line: functionStart + 1,
            severity: 'MEDIUM',
            type: 'COMPLEXITY',
            message: `Function has high cyclomatic complexity: ${complexity}`,
            suggestion: 'Consider breaking this function into smaller functions'
          });
        }
        inFunction = true;
        functionStart = idx;
        complexity = 1;
      }

      if (inFunction) {
        // Count decision points
        if (/\b(if|else if|for|while|case|catch|&&|\|\||\?)\b/.test(line)) {
          complexity++;
        }
      }
    });

    // Check line length
    lines.forEach((line, idx) => {
      if (line.length > 120) {
        this.warnings.push({
          line: idx + 1,
          severity: 'LOW',
          type: 'STYLE',
          message: `Line too long (${line.length} chars)`,
          suggestion: 'Keep lines under 120 characters for readability'
        });
      }
    });

    // Check for console.log statements
    lines.forEach((line, idx) => {
      if (/console\.(log|debug|info)/.test(line) && !line.includes('//')) {
        this.warnings.push({
          line: idx + 1,
          severity: 'LOW',
          type: 'DEBUG',
          message: 'Console statement found',
          suggestion: 'Remove console statements before production'
        });
      }
    });
  }

  checkBestPractices(content, lines, language) {
    if (!this.config.checkBestPractices) return;

    if (language === 'javascript' || language === 'typescript') {
      // Check for var usage
      lines.forEach((line, idx) => {
        if (/\bvar\b/.test(line)) {
          this.suggestions.push({
            line: idx + 1,
            type: 'BEST_PRACTICE',
            message: 'Use const or let instead of var',
            suggestion: 'Modern JavaScript uses const/let for better scoping'
          });
        }
      });

      // Check for == usage
      lines.forEach((line, idx) => {
        if (/[^=!><]={2}[^=]/.test(line)) {
          this.suggestions.push({
            line: idx + 1,
            type: 'BEST_PRACTICE',
            message: 'Use === instead of ==',
            suggestion: 'Strict equality prevents type coercion bugs'
          });
        }
      });

      // Check for missing error handling
      if (/\.then\(/.test(content) && !/\.catch\(/.test(content)) {
        this.warnings.push({
          severity: 'MEDIUM',
          type: 'ERROR_HANDLING',
          message: 'Promise without .catch() handler',
          suggestion: 'Always handle promise rejections'
        });
      }

      // Check for async without try-catch
      const asyncFunctions = content.match(/async\s+function[^{]*{[^}]*}/gs) || [];
      asyncFunctions.forEach(func => {
        if (func.includes('await') && !func.includes('try')) {
          this.suggestions.push({
            type: 'ERROR_HANDLING',
            message: 'Async function without try-catch',
            suggestion: 'Wrap await calls in try-catch blocks'
          });
        }
      });
    }

    if (language === 'python') {
      // Check for bare except
      lines.forEach((line, idx) => {
        if (/except\s*:/.test(line)) {
          this.warnings.push({
            line: idx + 1,
            severity: 'MEDIUM',
            type: 'ERROR_HANDLING',
            message: 'Bare except clause',
            suggestion: 'Specify exception types to catch'
          });
        }
      });
    }
  }

  checkTypeScriptSpecific(content, lines) {
    // Check for 'any' type usage
    lines.forEach((line, idx) => {
      if (/:\s*any\b/.test(line)) {
        this.warnings.push({
          line: idx + 1,
          severity: 'LOW',
          type: 'TYPE_SAFETY',
          message: 'Use of any type',
          suggestion: 'Prefer specific types for better type safety'
        });
      }
    });

    // Check for @ts-ignore
    lines.forEach((line, idx) => {
      if (/@ts-ignore/.test(line)) {
        this.warnings.push({
          line: idx + 1,
          severity: 'MEDIUM',
          type: 'TYPE_SAFETY',
          message: '@ts-ignore comment found',
          suggestion: 'Fix TypeScript errors instead of ignoring them'
        });
      }
    });
  }

  checkPythonSpecific(content, lines) {
    // Check for missing type hints in function definitions
    const funcPattern = /def\s+\w+\([^)]*\)/g;
    lines.forEach((line, idx) => {
      if (funcPattern.test(line) && !/->/.test(line) && line.trim() !== 'def __init__') {
        this.suggestions.push({
          line: idx + 1,
          type: 'TYPE_HINTS',
          message: 'Missing type hints',
          suggestion: 'Add type hints for better code documentation'
        });
      }
    });
  }

  checkDocumentation(content, lines) {
    if (!this.config.checkDocumentation) return;

    // Check for functions without docstrings/comments
    const functionPattern = /^(async\s+)?function\s+\w+|^(export\s+)?(const|let)\s+\w+\s*=\s*(\(.*\)|async)/;
    const pythonFuncPattern = /^def\s+\w+/;

    lines.forEach((line, idx) => {
      if (functionPattern.test(line.trim()) || pythonFuncPattern.test(line.trim())) {
        const prevLine = idx > 0 ? lines[idx - 1].trim() : '';
        if (!prevLine.startsWith('//') && !prevLine.startsWith('/*') && !prevLine.startsWith('*') && !prevLine.startsWith('#')) {
          this.suggestions.push({
            line: idx + 1,
            type: 'DOCUMENTATION',
            message: 'Function lacks documentation',
            suggestion: 'Add comments to explain function purpose and parameters'
          });
        }
      }
    });
  }

  generateReport(filePath) {
    console.log('\n' + '='.repeat(80));
    console.log(`CODE REVIEW REPORT: ${filePath}`);
    console.log('='.repeat(80));

    if (this.issues.length === 0 && this.warnings.length === 0 && this.suggestions.length === 0) {
      console.log('\n✅ Great job! No issues found.');
      return;
    }

    if (this.issues.length > 0) {
      console.log('\n🚨 ISSUES (Must Fix):');
      this.issues.forEach(issue => {
        console.log(`\n  [${issue.severity}] Line ${issue.line || 'N/A'}: ${issue.message}`);
        if (issue.code) console.log(`  Code: ${issue.code}`);
        if (issue.suggestion) console.log(`  💡 ${issue.suggestion}`);
      });
    }

    if (this.warnings.length > 0) {
      console.log('\n⚠️  WARNINGS (Should Fix):');
      this.warnings.forEach(warning => {
        console.log(`\n  [${warning.severity || 'MEDIUM'}] Line ${warning.line || 'N/A'}: ${warning.message}`);
        if (warning.suggestion) console.log(`  💡 ${warning.suggestion}`);
      });
    }

    if (this.suggestions.length > 0) {
      console.log('\n💡 SUGGESTIONS (Consider):');
      this.suggestions.forEach(suggestion => {
        console.log(`\n  Line ${suggestion.line || 'N/A'}: ${suggestion.message}`);
        if (suggestion.suggestion) console.log(`  💡 ${suggestion.suggestion}`);
      });
    }

    console.log('\n' + '='.repeat(80));
    console.log(`Summary: ${this.issues.length} issues, ${this.warnings.length} warnings, ${this.suggestions.length} suggestions`);
    console.log('='.repeat(80) + '\n');
  }

  analyzeDirectory(dirPath, recursive = true) {
    const files = fs.readdirSync(dirPath);

    files.forEach(file => {
      const fullPath = path.join(dirPath, file);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory() && recursive) {
        if (!file.startsWith('.') && file !== 'node_modules' && file !== '__pycache__') {
          this.analyzeDirectory(fullPath, recursive);
        }
      } else if (stat.isFile()) {
        const ext = path.extname(file);
        if (['.js', '.jsx', '.ts', '.tsx', '.py', '.java'].includes(ext)) {
          this.analyzeFile(fullPath);
        }
      }
    });
  }
}

// CLI Interface
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log(`
🎬 AI Director - Code Review Tool

Usage:
  node ai-director.js <file-or-directory> [options]

Options:
  --no-security       Disable security checks
  --no-complexity     Disable complexity checks
  --no-best-practices Disable best practices checks
  --no-recursive      Don't analyze subdirectories

Examples:
  node ai-director.js myfile.js
  node ai-director.js src/
  node ai-director.js . --no-recursive
    `);
    process.exit(0);
  }

  const target = args[0];
  const config = {
    checkSecurity: !args.includes('--no-security'),
    checkComplexity: !args.includes('--no-complexity'),
    checkBestPractices: !args.includes('--no-best-practices')
  };
  const recursive = !args.includes('--no-recursive');

  const director = new AIDirector(config);

  try {
    const stat = fs.statSync(target);
    if (stat.isDirectory()) {
      console.log(`🎬 AI Director starting analysis of directory: ${target}\n`);
      director.analyzeDirectory(target, recursive);
    } else {
      console.log(`🎬 AI Director starting analysis...\n`);
      director.analyzeFile(target);
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
}

module.exports = AIDirector;
